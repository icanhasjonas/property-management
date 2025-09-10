import { sign, verify, decode } from '@tsndr/cloudflare-worker-jwt'
import type { JWTPayload, User, Tenant } from './types'

/**
 * Extract JWT token from Authorization header
 */
export function extractBearerToken(request: Request): string | null {
	const authHeader = request.headers.get('Authorization')
	if (!authHeader || !authHeader.startsWith('Bearer ')) {
		return null
	}
	return authHeader.substring(7) // Remove "Bearer " prefix
}

/**
 * Verify and decode JWT token (simplified version)
 * In production, use a proper JWT library with signature verification
 */
export async function verifyJWT(token: string, secret: string): Promise<JWTPayload | null> {
	try {
		// For now, we'll use a simple base64 decode for demo purposes
		// In production, use proper JWT verification with crypto APIs
		const payload = JSON.parse(atob(token.split('.')[1]))
		
		// Check expiration
		if (payload.exp && payload.exp < Date.now() / 1000) {
			return null
		}
		
		return payload as JWTPayload
	} catch (error) {
		console.error('JWT verification failed:', error)
		return null
	}
}

/**
 * Create a demo JWT token (for testing)
 * In production, this would be done by your auth service
 */
export function createDemoJWT(user: User): string {
	const payload: JWTPayload = {
		sub: user.id,
		email: user.email,
		name: user.name,
		role: user.role,
		tenantId: user.tenantId,
		iat: Math.floor(Date.now() / 1000),
		exp: Math.floor(Date.now() / 1000) + 24 * 60 * 60 // 24 hours
	}
	
	// Simple base64 encoding for demo (not secure!)
	// In production, use proper JWT signing
	const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
	const payloadEncoded = btoa(JSON.stringify(payload))
	const signature = btoa('demo-signature') // In production, use HMAC-SHA256
	
	return `${header}.${payloadEncoded}.${signature}`
}

/**
 * Extract tenant from domain
 */
export function extractTenantFromHost(host: string): string {
	const parts = host.split('.')
	
	// Handle different domain patterns:
	// tenant.malee.com -> "tenant"
	// malee.com -> "main"
	// localhost:8787 -> "main" (for development)
	if (parts.length === 1 || host.includes('localhost')) {
		return 'main'
	}
	
	if (parts[0] === 'www') {
		return 'main'
	}
	
	return parts[0]
}

/**
 * Create mock tenant (replace with D1 database lookup)
 */
export function createMockTenant(tenantId: string): Tenant {
	return {
		id: tenantId,
		domain: `${tenantId}.malee.com`,
		name: `${tenantId.charAt(0).toUpperCase() + tenantId.slice(1)} Beach Community`,
		createdAt: new Date('2024-01-01')
	}
}

/**
 * Convert JWT payload to User object
 */
export function jwtPayloadToUser(payload: JWTPayload): User {
	return {
		id: payload.sub,
		email: payload.email,
		name: payload.name,
		role: payload.role as User['role'],
		tenantId: payload.tenantId,
		createdAt: new Date(), // In production, fetch from database
		updatedAt: new Date()
	}
}

/**
 * ========================================
 * D1 DATABASE INTEGRATION FUNCTIONS
 * ========================================
 */

/**
 * Verify JWT token using proper cryptographic verification
 */
export async function verifyJWTSecure(token: string, secret: string): Promise<JWTPayload | null> {
	try {
		const isValid = await verify(token, secret)
		if (!isValid) {
			return null
		}

		const payload = decode(token)
		return payload.payload as JWTPayload
	} catch (error) {
		console.error('JWT verification error:', error)
		return null
	}
}

/**
 * Generate secure JWT token for user
 */
export async function generateJWTSecure(user: User, tenant: Tenant, secret: string, expiresIn = '7d'): Promise<string> {
	const now = Math.floor(Date.now() / 1000)
	const expirationTime = now + (7 * 24 * 60 * 60) // 7 days in seconds

	const payload: JWTPayload = {
		sub: user.id,
		email: user.email,
		name: user.name,
		role: user.role,
		tenantId: tenant.id,
		iat: now,
		exp: expirationTime
	}

	return await sign(payload, secret, { algorithm: 'HS256' })
}

/**
 * Extract tenant information from domain
 */
export function extractTenantDomain(request: Request): string {
	const url = new URL(request.url)
	const hostname = url.hostname

	// Handle different domain patterns:
	// - maleebeach.com -> maleebeach
	// - demo.maleebeach.com -> demo
	// - app.maleebeach.com -> maleebeach (main domain)
	// - localhost:8787 -> demo (development)

	if (hostname === 'localhost' || hostname.startsWith('127.0.0.1')) {
		return 'demo' // Development default
	}

	if (hostname === 'maleebeach.com' || hostname === 'app.maleebeach.com') {
		return 'maleebeach'
	}

	// Extract subdomain
	const parts = hostname.split('.')
	if (parts.length >= 3) {
		return parts[0] // First part is subdomain
	}

	// Fallback to full hostname without TLD
	return hostname.split('.')[0]
}

/**
 * Resolve tenant from domain using D1 database
 */
export async function resolveTenant(domain: string, db: D1Database): Promise<Tenant | null> {
	try {
		const result = await db.prepare(`
			SELECT id, domain, name, created_at
			FROM tenants 
			WHERE domain = ? AND status = 'active'
		`).bind(domain).first()

		if (!result) {
			return null
		}

		return {
			id: result.id as string,
			domain: result.domain as string,
			name: result.name as string,
			createdAt: new Date(result.created_at as string)
		}
	} catch (error) {
		console.error('Error resolving tenant:', error)
		return null
	}
}

/**
 * Get organization ID for tenant
 */
export async function getOrganizationId(tenantId: string, db: D1Database): Promise<string | null> {
	try {
		const result = await db.prepare(`
			SELECT organization_id 
			FROM tenants 
			WHERE id = ? AND status = 'active'
		`).bind(tenantId).first()

		return result?.organization_id as string || null
	} catch (error) {
		console.error('Error getting organization ID:', error)
		return null
	}
}

/**
 * Authenticate user from JWT token using D1 database
 */
export async function authenticateUserD1(token: string, secret: string, db: D1Database): Promise<{ user: User; tenant: Tenant } | null> {
	// Verify JWT
	const payload = await verifyJWTSecure(token, secret)
	if (!payload) {
		return null
	}

	try {
		// Get user from database
		const userResult = await db.prepare(`
			SELECT u.id, u.email, u.name, u.phone, u.alternate_phone, 
				   u.preferred_language, u.tenant_id, u.role, u.status,
				   u.last_login_at, u.created_at, u.updated_at,
				   t.id as tenant_id, t.domain, t.name as tenant_name, t.created_at as tenant_created_at
			FROM users u
			JOIN tenants t ON u.tenant_id = t.id
			WHERE u.id = ? AND u.status = 'active' AND t.status = 'active'
		`).bind(payload.sub).first()

		if (!userResult) {
			return null
		}

		const user: User = {
			id: userResult.id as string,
			email: userResult.email as string,
			name: userResult.name as string,
			phone: userResult.phone as string || undefined,
			alternatePhone: userResult.alternate_phone as string || undefined,
			preferredLanguage: userResult.preferred_language as string,
			role: userResult.role as User['role'],
			tenantId: userResult.tenant_id as string,
			createdAt: new Date(userResult.created_at as string),
			updatedAt: new Date(userResult.updated_at as string),
			lastLoginAt: userResult.last_login_at ? new Date(userResult.last_login_at as string) : undefined,
			status: userResult.status as User['status']
		}

		const tenant: Tenant = {
			id: userResult.tenant_id as string,
			domain: userResult.domain as string,
			name: userResult.tenant_name as string,
			createdAt: new Date(userResult.tenant_created_at as string)
		}

		// Update last login time
		await db.prepare(`
			UPDATE users 
			SET last_login_at = CURRENT_TIMESTAMP 
			WHERE id = ?
		`).bind(user.id).run()

		return { user, tenant }
	} catch (error) {
		console.error('Error authenticating user:', error)
		return null
	}
}

/**
 * Create authentication context for GraphQL
 */
export async function createAuthenticatedContext(request: Request, env: { D1_MAIN: D1Database; JWT_SECRET: string }): Promise<{ user?: User; tenant?: Tenant }> {
	const token = extractBearerToken(request)
	if (!token) {
		return {}
	}

	const auth = await authenticateUserD1(token, env.JWT_SECRET, env.D1_MAIN)
	if (!auth) {
		return {}
	}

	return auth
}

/**
 * Hash token for secure storage
 */
export async function hashToken(token: string): Promise<string> {
	const encoder = new TextEncoder()
	const data = encoder.encode(token)
	const hash = await crypto.subtle.digest('SHA-256', data)
	const hashArray = Array.from(new Uint8Array(hash))
	return hashArray.map(b => b.toString(16).padStart(2, '0')).join('')
}