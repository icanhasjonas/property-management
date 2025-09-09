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