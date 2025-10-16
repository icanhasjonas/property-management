import { describe, it, expect, beforeEach, vi } from 'vitest'
import {
	generateEnhancedJWT,
	verifyEnhancedJWT,
	refreshUserToken,
	loginWithEmail,
	authenticateWithPasskey,
	extractBearerToken,
} from '../auth-enhanced'
import type { Env } from '../types'

/**
 * Mock implementations for testing
 */
const mockUserDO = {
	getProfile: vi.fn(async () => ({
		id: 'user-123',
		email: 'test@example.com',
		name: 'Test User',
		role: 'OWNER',
		status: 'ACTIVE',
		phoneNumber: '+1234567890',
		preferredLanguage: 'en',
		timezone: 'UTC',
		notificationPreferences: {
			email: true,
			sms: false,
			push: true,
		},
		createdAt: new Date(),
		updatedAt: new Date(),
	})),
	getUnitAccess: vi.fn(async () => [
		{
			unitId: 'unit-1',
			areaId: 'area-1',
			accessType: 'OWNER' as const,
			startDate: new Date(),
		},
		{
			unitId: 'unit-2',
			areaId: 'area-1',
			accessType: 'RESIDENT' as const,
			startDate: new Date(),
		},
	]),
	getTeamMemberships: vi.fn(async () => [
		{
			teamId: 'team-1',
			isAdmin: true,
			joinedAt: new Date(),
		},
		{
			teamId: 'team-2',
			isAdmin: false,
			joinedAt: new Date(),
		},
	]),
}

const mockGlobalDO = {
	findUserByEmail: vi.fn(async (email: string) => {
		if (email === 'test@example.com') {
			return {
				userId: 'user-123',
				email: 'test@example.com',
				name: 'Test User',
				status: 'ACTIVE',
				role: 'OWNER',
				hasPasskey: true,
				createdAt: new Date(),
				lastUpdated: new Date(),
			}
		}
		return null
	}),
	findUserByCredential: vi.fn(async (credentialId: string) => {
		if (credentialId === 'valid-cred-123') {
			return {
				userId: 'user-123',
				email: 'test@example.com',
				credentialType: 'PASSKEY',
			}
		}
		return null
	}),
	canRefreshToken: vi.fn(async () => ({ allowed: true })),
	recordTokenRefresh: vi.fn(async () => {}),
}

const mockEnv: Env = {
	JWT_SECRET: 'test-secret-key-for-testing-purposes',
	ENVIRONMENT: 'test',
	D1_MAIN: {} as any,
	R2_BUCKET: {} as any,
	AREA: {
		get: vi.fn(() => mockUserDO),
		idFromName: vi.fn(),
		idFromString: vi.fn(),
	} as any,
	USER: {
		get: vi.fn(() => mockUserDO),
		idFromName: vi.fn(),
		idFromString: vi.fn(),
	} as any,
	MANAGEMENT_TEAM: {} as any,
	GLOBAL: {
		get: vi.fn(() => mockGlobalDO),
		idFromName: vi.fn(() => ({ toString: () => 'global' })),
		idFromString: vi.fn(),
	} as any,
}

describe('Enhanced Authentication', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	describe('generateEnhancedJWT', () => {
		it('should generate JWT with correct structure', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)

			expect(token).toBeTruthy()
			expect(typeof token).toBe('string')
			expect(token.split('.')).toHaveLength(3) // header.payload.signature
		})

		it('should include user information in JWT', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)

			expect(payload).toBeTruthy()
			expect(payload!.sub).toBe('user-123')
			expect(payload!.email).toBe('test@example.com')
			expect(payload!.name).toBe('Test User')
			expect(payload!.role).toBe('OWNER')
		})

		it('should include grants array in JWT', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)

			expect(payload!.grants).toBeInstanceOf(Array)
			expect(payload!.grants.length).toBeGreaterThan(0)
		})

		it('should include area grants', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)

			const areaGrants = payload!.grants.filter(g => g.type.startsWith('area:'))
			expect(areaGrants.length).toBeGreaterThan(0)
			expect(areaGrants[0].sub).toBe('area-1')
			expect(areaGrants[0].type).toBe('area:owner') // Highest access level
		})

		it('should include unit grants', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)

			const unitGrants = payload!.grants.filter(g => g.type.startsWith('unit:'))
			expect(unitGrants.length).toBe(2) // unit-1 and unit-2
			expect(unitGrants[0].selector).toHaveProperty('areaId')
		})

		it('should include team grants', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)

			const teamGrants = payload!.grants.filter(g => g.type.startsWith('team:'))
			expect(teamGrants.length).toBe(2)

			const adminGrant = teamGrants.find(g => g.type === 'team:admin')
			const memberGrant = teamGrants.find(g => g.type === 'team:member')

			expect(adminGrant).toBeTruthy()
			expect(memberGrant).toBeTruthy()
		})

		it('should set correct expiration time', async () => {
			const expiresIn = 3600 // 1 hour
			const token = await generateEnhancedJWT('user-123', mockEnv, expiresIn)
			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)

			const now = Math.floor(Date.now() / 1000)
			expect(payload!.exp).toBeGreaterThan(now)
			expect(payload!.exp).toBeLessThanOrEqual(now + expiresIn + 5) // Allow 5s tolerance
		})
	})

	describe('verifyEnhancedJWT', () => {
		it('should verify valid JWT', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)

			expect(payload).toBeTruthy()
			expect(payload!.sub).toBe('user-123')
		})

		it('should reject JWT with invalid signature', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const parts = token.split('.')
			parts[2] = 'invalid-signature'
			const invalidToken = parts.join('.')

			const payload = await verifyEnhancedJWT(invalidToken, mockEnv.JWT_SECRET)
			expect(payload).toBeNull()
		})

		it('should reject JWT with wrong secret', async () => {
			const token = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const payload = await verifyEnhancedJWT(token, 'wrong-secret')

			expect(payload).toBeNull()
		})

		it('should reject expired JWT', async () => {
			// Create token that expires in 1 second
			const token = await generateEnhancedJWT('user-123', mockEnv, 1)

			// Wait for expiration
			await new Promise(resolve => setTimeout(resolve, 2000))

			const payload = await verifyEnhancedJWT(token, mockEnv.JWT_SECRET)
			expect(payload).toBeNull()
		})

		it('should reject malformed JWT', async () => {
			const payload = await verifyEnhancedJWT('not.a.valid.jwt', mockEnv.JWT_SECRET)
			expect(payload).toBeNull()
		})
	})

	describe('extractBearerToken', () => {
		it('should extract token from Authorization header', () => {
			const request = new Request('https://example.com', {
				headers: {
					Authorization: 'Bearer test-token-123',
				},
			})

			const token = extractBearerToken(request)
			expect(token).toBe('test-token-123')
		})

		it('should return null when no Authorization header', () => {
			const request = new Request('https://example.com')
			const token = extractBearerToken(request)
			expect(token).toBeNull()
		})

		it('should return null when Authorization is not Bearer', () => {
			const request = new Request('https://example.com', {
				headers: {
					Authorization: 'Basic dXNlcjpwYXNz',
				},
			})

			const token = extractBearerToken(request)
			expect(token).toBeNull()
		})
	})

	describe('loginWithEmail', () => {
		it('should login user with valid credentials', async () => {
			const result = await loginWithEmail('test@example.com', 'password123', mockEnv)

			expect(result).toBeTruthy()
			expect(result!.userId).toBe('user-123')
			expect(result!.token).toBeTruthy()
			expect(result!.expiresIn).toBe(7 * 24 * 60 * 60) // 7 days
		})

		it('should return null for non-existent user', async () => {
			const result = await loginWithEmail('nonexistent@example.com', 'password123', mockEnv)
			expect(result).toBeNull()
		})

		it('should return null for inactive user', async () => {
			mockGlobalDO.findUserByEmail.mockResolvedValueOnce({
				userId: 'user-123',
				email: 'inactive@example.com',
				name: 'Inactive User',
				status: 'INACTIVE',
				role: 'OWNER',
				hasPasskey: false,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})

			const result = await loginWithEmail('inactive@example.com', 'password123', mockEnv)
			expect(result).toBeNull()
		})

		it('should generate valid JWT token', async () => {
			const result = await loginWithEmail('test@example.com', 'password123', mockEnv)

			expect(result).toBeTruthy()
			const payload = await verifyEnhancedJWT(result!.token, mockEnv.JWT_SECRET)

			expect(payload).toBeTruthy()
			expect(payload!.email).toBe('test@example.com')
		})
	})

	describe('authenticateWithPasskey', () => {
		it('should authenticate with valid passkey credential', async () => {
			const result = await authenticateWithPasskey('valid-cred-123', mockEnv)

			expect(result).toBeTruthy()
			expect(result!.userId).toBe('user-123')
			expect(result!.token).toBeTruthy()
			expect(result!.expiresIn).toBe(30 * 24 * 60 * 60) // 30 days for passkey
		})

		it('should return null for invalid credential', async () => {
			const result = await authenticateWithPasskey('invalid-cred', mockEnv)
			expect(result).toBeNull()
		})

		it('should have longer expiration than email login', async () => {
			const passkeyResult = await authenticateWithPasskey('valid-cred-123', mockEnv)
			const emailResult = await loginWithEmail('test@example.com', 'password123', mockEnv)

			expect(passkeyResult!.expiresIn).toBeGreaterThan(emailResult!.expiresIn)
		})

		it('should generate valid JWT token', async () => {
			const result = await authenticateWithPasskey('valid-cred-123', mockEnv)

			expect(result).toBeTruthy()
			const payload = await verifyEnhancedJWT(result!.token, mockEnv.JWT_SECRET)

			expect(payload).toBeTruthy()
			expect(payload!.sub).toBe('user-123')
		})
	})

	describe('refreshUserToken', () => {
		it('should refresh token successfully', async () => {
			const originalToken = await generateEnhancedJWT('user-123', mockEnv, 3600)
			const result = await refreshUserToken('user-123', mockEnv, originalToken)

			expect(result).toBeTruthy()
			expect(result.token).toBeTruthy()
			expect(result.expiresIn).toBe(3600) // Should preserve original duration
		})

		it('should check rate limit via Global DO', async () => {
			await refreshUserToken('user-123', mockEnv)

			expect(mockGlobalDO.canRefreshToken).toHaveBeenCalledWith('user-123')
		})

		it('should record refresh in Global DO', async () => {
			await refreshUserToken('user-123', mockEnv)

			expect(mockGlobalDO.recordTokenRefresh).toHaveBeenCalledWith('user-123')
		})

		it('should throw error when rate limited', async () => {
			mockGlobalDO.canRefreshToken.mockResolvedValueOnce({
				allowed: false,
				retryAfter: 120,
			})

			await expect(
				refreshUserToken('user-123', mockEnv)
			).rejects.toThrow('Rate limit exceeded')
		})

		it('should generate new token with updated grants', async () => {
			// Mock updated unit access
			mockUserDO.getUnitAccess.mockResolvedValueOnce([
				{
					unitId: 'unit-1',
					areaId: 'area-1',
					accessType: 'OWNER' as const,
					startDate: new Date(),
				},
				{
					unitId: 'unit-3',
					areaId: 'area-2',
					accessType: 'TENANT' as const,
					startDate: new Date(),
				},
			])

			const result = await refreshUserToken('user-123', mockEnv)
			const payload = await verifyEnhancedJWT(result.token, mockEnv.JWT_SECRET)

			const unitGrants = payload!.grants.filter(g => g.type.startsWith('unit:'))
			expect(unitGrants.length).toBe(2)
		})
	})
})
