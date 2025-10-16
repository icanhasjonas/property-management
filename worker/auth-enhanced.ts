/**
 * Enhanced Authentication with DO-aware JWTs
 *
 * This module handles authentication flows with JWTs that contain
 * DO routing information for direct access to user's DOs.
 */

import type { Env, JWTPayload, JWTGrant } from './types'
import type { UserProfile, UserUnitAccess, TeamMembership } from './durable-objects/user'
import { getGlobalDO, getUserDO } from './durable-objects/helpers'

/**
 * Generate enhanced JWT with DO routing information
 *
 * The JWT contains:
 * - User DO ID for routing
 * - Unified grants array with resource permissions
 * - This allows direct routing to DOs without additional lookups
 *
 * Grant types follow pattern: resource:action
 * Examples: area:owner, unit:resident, team:admin, team:member
 */
export async function generateEnhancedJWT(
	userId: string,
	env: Env,
	expiresInSeconds: number = 7 * 24 * 60 * 60 // 7 days default
): Promise<string> {
	// Get user DO to fetch current state
	const userDO = getUserDO(env, userId)
	const [profile, unitAccess, teamMemberships] = await Promise.all([
		userDO.getProfile(),
		userDO.getUnitAccess(),
		userDO.getTeamMemberships(),
	])

	if (!profile) {
		throw new Error('User profile not found')
	}

	// Build unified grants array
	const grants: JWTGrant[] = []

	// Add area/unit access grants
	const areaMap = new Map<string, Set<string>>() // areaId -> Set of unitIds

	for (const access of unitAccess) {
		if (!areaMap.has(access.areaId)) {
			areaMap.set(access.areaId, new Set())
		}
		areaMap.get(access.areaId)!.add(access.unitId)

		// Unit-level grant with context
		grants.push({
			type: `unit:${access.accessType.toLowerCase()}`,
			sub: access.unitId,
			selector: { areaId: access.areaId }
		})
	}

	// Add area-level grants (aggregated from units)
	for (const [areaId, unitIds] of areaMap.entries()) {
		// Find highest access level for this area
		const areaAccess = unitAccess.filter(a => a.areaId === areaId)
		const accessTypes = areaAccess.map(a => a.accessType)
		const highestAccess = accessTypes.includes('OWNER') ? 'owner' :
							  accessTypes.includes('RESIDENT') ? 'resident' :
							  accessTypes.includes('TENANT') ? 'tenant' : 'guest'

		grants.push({
			type: `area:${highestAccess}`,
			sub: areaId,
			selector: { unitIds: Array.from(unitIds) }
		})
	}

	// Add management team grants
	for (const membership of teamMemberships) {
		const grantType = membership.isAdmin ? 'team:admin' : 'team:member'
		grants.push({
			type: grantType,
			sub: membership.teamId,
		})
	}

	const now = Math.floor(Date.now() / 1000)

	const payload: JWTPayload = {
		// User identification
		sub: userId,
		email: profile.email,
		name: profile.name,
		role: profile.role,

		// Unified grants
		grants,

		// Standard JWT fields
		iat: now,
		exp: now + expiresInSeconds,
	}

	// Sign JWT
	const secret = new TextEncoder().encode(env.JWT_SECRET)
	const header = { alg: 'HS256', typ: 'JWT' }

	const encodedHeader = base64UrlEncode(JSON.stringify(header))
	const encodedPayload = base64UrlEncode(JSON.stringify(payload))

	const signature = await signJWT(`${encodedHeader}.${encodedPayload}`, secret)

	return `${encodedHeader}.${encodedPayload}.${signature}`
}

/**
 * Verify and decode JWT
 */
export async function verifyEnhancedJWT(token: string, secret: string): Promise<JWTPayload | null> {
	try {
		const [encodedHeader, encodedPayload, signature] = token.split('.')
		if (!encodedHeader || !encodedPayload || !signature) {
			return null
		}

		// Verify signature
		const secretKey = new TextEncoder().encode(secret)
		const expectedSignature = await signJWT(`${encodedHeader}.${encodedPayload}`, secretKey)

		if (signature !== expectedSignature) {
			return null
		}

		// Decode and validate payload
		const payload = JSON.parse(base64UrlDecode(encodedPayload)) as JWTPayload

		// Check expiration
		const now = Math.floor(Date.now() / 1000)
		if (payload.exp < now) {
			return null
		}

		return payload
	} catch (error) {
		console.error('JWT verification error:', error)
		return null
	}
}

/**
 * Base64 URL encode (without padding)
 */
function base64UrlEncode(str: string): string {
	const base64 = btoa(str)
	return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '')
}

/**
 * Base64 URL decode
 */
function base64UrlDecode(str: string): string {
	// Add padding
	let base64 = str.replace(/-/g, '+').replace(/_/g, '/')
	while (base64.length % 4) {
		base64 += '='
	}
	return atob(base64)
}

/**
 * Sign JWT using HMAC SHA-256
 */
async function signJWT(data: string, secret: Uint8Array): Promise<string> {
	const key = await crypto.subtle.importKey(
		'raw',
		secret,
		{ name: 'HMAC', hash: 'SHA-256' },
		false,
		['sign']
	)

	const signature = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(data))

	return base64UrlEncode(String.fromCharCode(...new Uint8Array(signature)))
}

/**
 * Extract bearer token from Authorization header
 */
export function extractBearerToken(request: Request): string | null {
	const authHeader = request.headers.get('Authorization')
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return null
	}
	return authHeader.substring(7)
}

/**
 * Refresh user's JWT with updated permissions
 * Called when user's access changes (new unit granted, etc.)
 */
export async function refreshUserToken(
	userId: string,
	env: Env,
	currentToken?: string
): Promise<{ token: string; expiresIn: number }> {
	// Check rate limit via Global DO
	const globalDO = getGlobalDO(env)
	const rateLimitCheck = await globalDO.canRefreshToken(userId)

	if (!rateLimitCheck.allowed) {
		throw new Error(
			`Rate limit exceeded. Try again in ${rateLimitCheck.retryAfter} seconds.`
		)
	}

	// Record refresh
	await globalDO.recordTokenRefresh(userId)

	// Determine expiration based on original token or default
	let expiresInSeconds = 7 * 24 * 60 * 60 // 7 days default

	if (currentToken) {
		try {
			const payload = await verifyEnhancedJWT(currentToken, env.JWT_SECRET)
			if (payload) {
				// Preserve original expiration duration
				const originalDuration = payload.exp - payload.iat
				expiresInSeconds = originalDuration
			}
		} catch (error) {
			// Use default if current token invalid
		}
	}

	// Generate new token with updated permissions
	const token = await generateEnhancedJWT(userId, env, expiresInSeconds)

	return {
		token,
		expiresIn: expiresInSeconds,
	}
}

/**
 * Login flow using Global DO for user lookup
 */
export async function loginWithEmail(
	email: string,
	password: string, // In production, verify against hashed password
	env: Env
): Promise<{
	token: string
	userId: string
	expiresIn: number
} | null> {
	// Look up user in Global DO
	const globalDO = getGlobalDO(env)
	const userIndex = await globalDO.findUserByEmail(email)

	if (!userIndex || userIndex.status !== 'ACTIVE') {
		return null
	}

	// In production: verify password here
	// For now, just check user exists

	// Generate JWT
	const expiresInSeconds = 7 * 24 * 60 * 60 // 7 days
	const token = await generateEnhancedJWT(userIndex.userId, env, expiresInSeconds)

	return {
		token,
		userId: userIndex.userId,
		expiresIn: expiresInSeconds,
	}
}

/**
 * Passkey authentication using Global DO credential lookup
 */
export async function authenticateWithPasskey(
	credentialId: string,
	env: Env
): Promise<{
	token: string
	userId: string
	expiresIn: number
} | null> {
	// Look up credential in Global DO
	const globalDO = getGlobalDO(env)
	const credential = await globalDO.findUserByCredential(credentialId)

	if (!credential) {
		return null
	}

	// Verify user is active
	const userIndex = await globalDO.findUserByEmail(credential.email)
	if (!userIndex || userIndex.status !== 'ACTIVE') {
		return null
	}

	// Generate JWT with longer expiration for passkey (30 days)
	const expiresInSeconds = 30 * 24 * 60 * 60
	const token = await generateEnhancedJWT(credential.userId, env, expiresInSeconds)

	return {
		token,
		userId: credential.userId,
		expiresIn: expiresInSeconds,
	}
}
