import { describe, it, expect, beforeEach, vi } from 'vitest'
import { Global } from '../global'
import type { GlobalUserIndex, GlobalAreaIndex, GlobalUserCredential } from '../global'

/**
 * Mock DurableObjectState for testing
 */
function createMockStorage() {
	const storage = new Map<string, any>()

	return {
		get: vi.fn(async (key: string) => storage.get(key)),
		put: vi.fn(async (key: string, value: any) => {
			storage.set(key, value)
		}),
		delete: vi.fn(async (key: string) => storage.delete(key)),
		list: vi.fn(async () => storage),
		transaction: vi.fn(async (callback: any) => callback()),
		clear: () => storage.clear(),
	}
}

function createMockEnv(): any {
	return {
		JWT_SECRET: 'test-secret-key',
		ENVIRONMENT: 'test',
	}
}

function createMockContext(): any {
	const storage = createMockStorage()
	return {
		id: { toString: () => 'global', name: 'global' },
		storage,
		blockConcurrencyWhile: vi.fn(async (callback: any) => callback()),
		waitUntil: vi.fn(),
	}
}

describe('Global Durable Object', () => {
	let global: Global
	let mockContext: any

	beforeEach(() => {
		mockContext = createMockContext()
		const env = createMockEnv()
		global = new Global(mockContext, env)
	})

	describe('User Registration and Lookup', () => {
		const testUser: GlobalUserIndex = {
			userId: 'user-123',
			email: 'test@example.com',
			name: 'Test User',
			status: 'ACTIVE',
			role: 'OWNER',
			hasPasskey: false,
			createdAt: new Date(),
			lastUpdated: new Date(),
		}

		it('should register a user', async () => {
			await global.registerUser(testUser)

			// Verify user was stored
			const userList = await mockContext.storage.get('global:users:list')
			expect(userList).toContain(testUser.userId)

			// Verify email index
			const emailIndex = await mockContext.storage.get(`global:users:by-email:${testUser.email}`)
			expect(emailIndex).toEqual(testUser)
		})

		it('should find user by email', async () => {
			await global.registerUser(testUser)

			const found = await global.findUserByEmail(testUser.email)
			expect(found).toEqual(testUser)
		})

		it('should return null for non-existent user email', async () => {
			const found = await global.findUserByEmail('nonexistent@example.com')
			expect(found).toBeNull()
		})

		it('should update existing user registration', async () => {
			await global.registerUser(testUser)

			const updated = { ...testUser, name: 'Updated Name' }
			await global.registerUser(updated)

			const found = await global.findUserByEmail(testUser.email)
			expect(found?.name).toBe('Updated Name')
		})
	})

	describe('Credential Registration and Lookup', () => {
		const testCredential: GlobalUserCredential = {
			userId: 'user-123',
			email: 'test@example.com',
			credentialType: 'PASSKEY',
		}

		it('should register a credential', async () => {
			const credentialId = 'cred-abc123'
			await global.registerUserCredential(credentialId, testCredential)

			// Verify credential was stored
			const stored = await mockContext.storage.get(`global:users:by-credential:${credentialId}`)
			expect(stored).toEqual(testCredential)
		})

		it('should find user by credential', async () => {
			const credentialId = 'cred-abc123'
			await global.registerUserCredential(credentialId, testCredential)

			const found = await global.findUserByCredential(credentialId)
			expect(found).toEqual(testCredential)
		})

		it('should return null for non-existent credential', async () => {
			const found = await global.findUserByCredential('nonexistent-cred')
			expect(found).toBeNull()
		})
	})

	describe('Area Registration and Lookup', () => {
		const testArea: GlobalAreaIndex = {
			areaId: 'area-123',
			name: 'Test Community',
			type: 'COMMUNITY',
			unitCount: 10,
			createdAt: new Date(),
			lastUpdated: new Date(),
		}

		it('should register an area', async () => {
			await global.registerArea(testArea)

			// Verify area was stored
			const areaList = await mockContext.storage.get('global:areas:list')
			expect(areaList).toContain(testArea.areaId)

			// Verify area index
			const areaIndex = await mockContext.storage.get(`global:areas:by-id:${testArea.areaId}`)
			expect(areaIndex).toEqual(testArea)
		})

		it('should find area by ID', async () => {
			await global.registerArea(testArea)

			const found = await global.findAreaById(testArea.areaId)
			expect(found).toEqual(testArea)
		})

		it('should return null for non-existent area', async () => {
			const found = await global.findAreaById('nonexistent-area')
			expect(found).toBeNull()
		})

		it('should update existing area registration', async () => {
			await global.registerArea(testArea)

			const updated = { ...testArea, name: 'Updated Community', unitCount: 15 }
			await global.registerArea(updated)

			const found = await global.findAreaById(testArea.areaId)
			expect(found?.name).toBe('Updated Community')
			expect(found?.unitCount).toBe(15)
		})
	})

	describe('Token Refresh Rate Limiting', () => {
		const userId = 'user-123'

		it('should allow token refresh when no limit exists', async () => {
			const result = await global.canRefreshToken(userId)
			expect(result.allowed).toBe(true)
			expect(result.retryAfter).toBeUndefined()
		})

		it('should allow token refresh within rate limit', async () => {
			// Record 5 refreshes
			for (let i = 0; i < 5; i++) {
				await global.recordTokenRefresh(userId)
			}

			const result = await global.canRefreshToken(userId)
			expect(result.allowed).toBe(true)
		})

		it('should block token refresh after exceeding rate limit', async () => {
			// Record 10 refreshes (the limit)
			for (let i = 0; i < 10; i++) {
				await global.recordTokenRefresh(userId)
			}

			const result = await global.canRefreshToken(userId)
			expect(result.allowed).toBe(false)
			expect(result.retryAfter).toBeGreaterThan(0)
		})

		it('should reset rate limit after window expires', async () => {
			// Record 10 refreshes with old timestamp
			const oldDate = new Date(Date.now() - 6 * 60 * 1000) // 6 minutes ago
			await mockContext.storage.put(`global:token-refresh:${userId}`, {
				count: 10,
				windowStart: oldDate,
				lastRefresh: oldDate,
			})

			const result = await global.canRefreshToken(userId)
			expect(result.allowed).toBe(true)
		})
	})

	describe('Search Functionality', () => {
		beforeEach(async () => {
			// Register test users
			await global.registerUser({
				userId: 'user-1',
				email: 'john.doe@example.com',
				name: 'John Doe',
				status: 'ACTIVE',
				role: 'OWNER',
				hasPasskey: true,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})

			await global.registerUser({
				userId: 'user-2',
				email: 'jane.smith@example.com',
				name: 'Jane Smith',
				status: 'ACTIVE',
				role: 'RESIDENT',
				hasPasskey: false,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})

			// Register test areas
			await global.registerArea({
				areaId: 'area-1',
				name: 'Sunset Beach Community',
				type: 'COMMUNITY',
				unitCount: 20,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})

			await global.registerArea({
				areaId: 'area-2',
				name: 'Ocean View Apartments',
				type: 'BUILDING',
				unitCount: 50,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})
		})

		it('should search users by name', async () => {
			const results = await global.searchUsers('John')
			expect(results).toHaveLength(1)
			expect(results[0].name).toBe('John Doe')
		})

		it('should search users by email', async () => {
			const results = await global.searchUsers('jane.smith')
			expect(results).toHaveLength(1)
			expect(results[0].email).toBe('jane.smith@example.com')
		})

		it('should return empty array for no matches', async () => {
			const results = await global.searchUsers('nonexistent')
			expect(results).toHaveLength(0)
		})

		it('should search areas by name', async () => {
			const results = await global.searchAreas('Beach')
			expect(results).toHaveLength(1)
			expect(results[0].name).toBe('Sunset Beach Community')
		})

		it('should search areas case-insensitively', async () => {
			const results = await global.searchAreas('ocean view')
			expect(results).toHaveLength(1)
			expect(results[0].name).toBe('Ocean View Apartments')
		})
	})

	describe('Statistics', () => {
		beforeEach(async () => {
			// Register test data
			await global.registerUser({
				userId: 'user-1',
				email: 'user1@example.com',
				name: 'User 1',
				status: 'ACTIVE',
				role: 'OWNER',
				hasPasskey: false,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})

			await global.registerUser({
				userId: 'user-2',
				email: 'user2@example.com',
				name: 'User 2',
				status: 'ACTIVE',
				role: 'RESIDENT',
				hasPasskey: false,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})

			await global.registerArea({
				areaId: 'area-1',
				name: 'Area 1',
				type: 'COMMUNITY',
				unitCount: 10,
				createdAt: new Date(),
				lastUpdated: new Date(),
			})
		})

		it('should return accurate statistics', async () => {
			const stats = await global.getStatistics()

			expect(stats.totalUsers).toBe(2)
			expect(stats.totalAreas).toBe(1)
			expect(stats.totalTeams).toBe(0)
		})
	})
})
