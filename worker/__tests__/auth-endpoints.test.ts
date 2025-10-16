import { describe, it, expect, beforeEach, vi } from 'vitest'
import type { Env } from '../types'

/**
 * Mock the auth-enhanced module
 */
vi.mock('../auth-enhanced', () => ({
	generateEnhancedJWT: vi.fn(async () => 'mock-jwt-token'),
	verifyEnhancedJWT: vi.fn(async (token: string) => {
		if (token === 'valid-token') {
			return {
				sub: 'user-123',
				email: 'test@example.com',
				name: 'Test User',
				role: 'OWNER',
				grants: [
					{ type: 'area:owner', sub: 'area-1', selector: { unitIds: ['unit-1'] } },
					{ type: 'team:admin', sub: 'team-1' },
				],
				iat: Math.floor(Date.now() / 1000),
				exp: Math.floor(Date.now() / 1000) + 3600,
			}
		}
		return null
	}),
	loginWithEmail: vi.fn(async (email: string, password: string) => {
		if (email === 'test@example.com' && password === 'password123') {
			return {
				token: 'mock-jwt-token',
				userId: 'user-123',
				expiresIn: 7 * 24 * 60 * 60,
			}
		}
		return null
	}),
	authenticateWithPasskey: vi.fn(async (credentialId: string) => {
		if (credentialId === 'valid-cred-123') {
			return {
				token: 'mock-jwt-token',
				userId: 'user-123',
				expiresIn: 30 * 24 * 60 * 60,
			}
		}
		return null
	}),
	refreshUserToken: vi.fn(async (userId: string) => {
		if (userId === 'user-123') {
			return {
				token: 'new-mock-jwt-token',
				expiresIn: 7 * 24 * 60 * 60,
			}
		}
		throw new Error('Rate limit exceeded. Try again in 120 seconds.')
	}),
	extractBearerToken: vi.fn((request: Request) => {
		const authHeader = request.headers.get('Authorization')
		if (authHeader?.startsWith('Bearer ')) {
			return authHeader.substring(7)
		}
		return null
	}),
}))

/**
 * Helper to create a mock Hono app instance for testing
 */
async function createTestApp() {
	const { Hono } = await import('hono')
	const app = new Hono<{ Bindings: Env }>()

	const {
		generateEnhancedJWT,
		verifyEnhancedJWT,
		refreshUserToken,
		loginWithEmail,
		authenticateWithPasskey,
		extractBearerToken,
	} = await import('../auth-enhanced')

	// Mock env
	const mockEnv: Env = {
		JWT_SECRET: 'test-secret-key',
		ENVIRONMENT: 'test',
	} as any

	// POST /api/auth/login
	app.post('/api/auth/login', async (c) => {
		try {
			const body = await c.req.json()
			const { email, password } = body

			if (!email || !password) {
				return c.json({ error: 'Email and password are required' }, 400)
			}

			const result = await loginWithEmail(email, password, mockEnv)

			if (!result) {
				return c.json({ error: 'Invalid credentials' }, 401)
			}

			return c.json({
				token: result.token,
				userId: result.userId,
				expiresIn: result.expiresIn,
			})
		} catch (error) {
			return c.json({ error: 'Authentication failed' }, 500)
		}
	})

	// POST /api/auth/passkey
	app.post('/api/auth/passkey', async (c) => {
		try {
			const body = await c.req.json()
			const { credentialId } = body

			if (!credentialId) {
				return c.json({ error: 'Credential ID is required' }, 400)
			}

			const result = await authenticateWithPasskey(credentialId, mockEnv)

			if (!result) {
				return c.json({ error: 'Invalid credential' }, 401)
			}

			return c.json({
				token: result.token,
				userId: result.userId,
				expiresIn: result.expiresIn,
			})
		} catch (error) {
			return c.json({ error: 'Authentication failed' }, 500)
		}
	})

	// POST /api/auth/refresh
	app.post('/api/auth/refresh', async (c) => {
		try {
			const token = extractBearerToken(c.req.raw)
			if (!token) {
				return c.json({ error: 'No token provided' }, 401)
			}

			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)
			if (!payload) {
				return c.json({ error: 'Invalid or expired token' }, 401)
			}

			const result = await refreshUserToken(payload.sub, mockEnv, token)

			return c.json({
				token: result.token,
				expiresIn: result.expiresIn,
			})
		} catch (error: any) {
			if (error.message && error.message.includes('Rate limit')) {
				return c.json({ error: error.message }, 429)
			}
			return c.json({ error: 'Token refresh failed' }, 500)
		}
	})

	// GET /api/auth/me
	app.get('/api/auth/me', async (c) => {
		try {
			const token = extractBearerToken(c.req.raw)
			if (!token) {
				return c.json({ error: 'No token provided' }, 401)
			}

			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)
			if (!payload) {
				return c.json({ error: 'Invalid or expired token' }, 401)
			}

			return c.json({
				userId: payload.sub,
				email: payload.email,
				name: payload.name,
				role: payload.role,
				grants: payload.grants,
				exp: payload.exp,
			})
		} catch (error) {
			return c.json({ error: 'Failed to get user info' }, 500)
		}
	})

	return app
}

describe('REST Auth Endpoints', () => {
	let app: Awaited<ReturnType<typeof createTestApp>>

	beforeEach(async () => {
		vi.clearAllMocks()
		app = await createTestApp()
	})

	describe('POST /api/auth/login', () => {
		it('should login with valid credentials', async () => {
			const res = await app.request('/api/auth/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					email: 'test@example.com',
					password: 'password123',
				}),
			})

			expect(res.status).toBe(200)
			const data = await res.json()

			expect(data.token).toBeTruthy()
			expect(data.userId).toBe('user-123')
			expect(data.expiresIn).toBe(7 * 24 * 60 * 60)
		})

		it('should reject invalid credentials', async () => {
			const res = await app.request('/api/auth/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					email: 'invalid@example.com',
					password: 'wrongpassword',
				}),
			})

			expect(res.status).toBe(401)
			const data = await res.json()
			expect(data.error).toBe('Invalid credentials')
		})

		it('should require email and password', async () => {
			const res = await app.request('/api/auth/login', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					email: 'test@example.com',
				}),
			})

			expect(res.status).toBe(400)
			const data = await res.json()
			expect(data.error).toBe('Email and password are required')
		})
	})

	describe('POST /api/auth/passkey', () => {
		it('should authenticate with valid passkey', async () => {
			const res = await app.request('/api/auth/passkey', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					credentialId: 'valid-cred-123',
				}),
			})

			expect(res.status).toBe(200)
			const data = await res.json()

			expect(data.token).toBeTruthy()
			expect(data.userId).toBe('user-123')
			expect(data.expiresIn).toBe(30 * 24 * 60 * 60) // 30 days for passkey
		})

		it('should reject invalid passkey', async () => {
			const res = await app.request('/api/auth/passkey', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({
					credentialId: 'invalid-cred',
				}),
			})

			expect(res.status).toBe(401)
			const data = await res.json()
			expect(data.error).toBe('Invalid credential')
		})

		it('should require credential ID', async () => {
			const res = await app.request('/api/auth/passkey', {
				method: 'POST',
				headers: {
					'Content-Type': 'application/json',
				},
				body: JSON.stringify({}),
			})

			expect(res.status).toBe(400)
			const data = await res.json()
			expect(data.error).toBe('Credential ID is required')
		})
	})

	describe('POST /api/auth/refresh', () => {
		it('should refresh token with valid JWT', async () => {
			const res = await app.request('/api/auth/refresh', {
				method: 'POST',
				headers: {
					Authorization: 'Bearer valid-token',
				},
			})

			expect(res.status).toBe(200)
			const data = await res.json()

			expect(data.token).toBeTruthy()
			expect(data.expiresIn).toBeTruthy()
		})

		it('should require authorization header', async () => {
			const res = await app.request('/api/auth/refresh', {
				method: 'POST',
			})

			expect(res.status).toBe(401)
			const data = await res.json()
			expect(data.error).toBe('No token provided')
		})

		it('should reject invalid token', async () => {
			const res = await app.request('/api/auth/refresh', {
				method: 'POST',
				headers: {
					Authorization: 'Bearer invalid-token',
				},
			})

			expect(res.status).toBe(401)
			const data = await res.json()
			expect(data.error).toBe('Invalid or expired token')
		})

		it('should return 429 when rate limited', async () => {
			const { refreshUserToken } = await import('../auth-enhanced')

			// Mock rate limit error
			vi.mocked(refreshUserToken).mockRejectedValueOnce(
				new Error('Rate limit exceeded. Try again in 120 seconds.')
			)

			const res = await app.request('/api/auth/refresh', {
				method: 'POST',
				headers: {
					Authorization: 'Bearer valid-token',
				},
			})

			expect(res.status).toBe(429)
			const data = await res.json()
			expect(data.error).toContain('Rate limit')
		})
	})

	describe('GET /api/auth/me', () => {
		it('should return user info from JWT', async () => {
			const res = await app.request('/api/auth/me', {
				method: 'GET',
				headers: {
					Authorization: 'Bearer valid-token',
				},
			})

			expect(res.status).toBe(200)
			const data = await res.json()

			expect(data.userId).toBe('user-123')
			expect(data.email).toBe('test@example.com')
			expect(data.name).toBe('Test User')
			expect(data.role).toBe('OWNER')
			expect(data.grants).toBeInstanceOf(Array)
			expect(data.grants.length).toBeGreaterThan(0)
		})

		it('should require authorization header', async () => {
			const res = await app.request('/api/auth/me', {
				method: 'GET',
			})

			expect(res.status).toBe(401)
			const data = await res.json()
			expect(data.error).toBe('No token provided')
		})

		it('should reject invalid token', async () => {
			const res = await app.request('/api/auth/me', {
				method: 'GET',
				headers: {
					Authorization: 'Bearer invalid-token',
				},
			})

			expect(res.status).toBe(401)
			const data = await res.json()
			expect(data.error).toBe('Invalid or expired token')
		})

		it('should include grants in response', async () => {
			const res = await app.request('/api/auth/me', {
				method: 'GET',
				headers: {
					Authorization: 'Bearer valid-token',
				},
			})

			expect(res.status).toBe(200)
			const data = await res.json()

			expect(data.grants).toBeInstanceOf(Array)
			expect(data.grants[0]).toHaveProperty('type')
			expect(data.grants[0]).toHaveProperty('sub')
		})
	})
})
