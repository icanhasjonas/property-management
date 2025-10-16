/**
 * Global Durable Object
 *
 * THE ONE GLOBAL DO - Central index and registry for all other DOs.
 *
 * Purpose:
 * - Fast user lookup for authentication (email, passkey credentials)
 * - Area/Unit discovery and search
 * - Management team registry
 * - Token refresh rate limiting
 *
 * Usage:
 * - Single instance: env.GLOBAL.get(env.GLOBAL.idFromName('global'))
 * - Other DOs register themselves here when created/updated
 * - Auth flow queries this for user lookup, then routes to user's DO
 */

import { DurableObject } from 'cloudflare:workers'
import { MigrationManager } from './base-migration'
import { globalMigrations, GLOBAL_CURRENT_VERSION } from './global-migrations'

// ═══════════════════════════════════════════
//  USER INDEX TYPES
// ═══════════════════════════════════════════

export interface GlobalUserIndex {
	userId: string
	email: string
	name: string
	status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
	role: 'OWNER' | 'RESIDENT' | 'AGENT' | 'ADMIN'
	hasPasskey: boolean
	lastLogin?: Date
	createdAt: Date
	lastUpdated: Date
}

export interface GlobalUserCredential {
	userId: string
	email: string
	credentialType: 'PASSKEY' | 'OAUTH' | 'MAGIC_LINK'
}

export interface GlobalUserSearchResult {
	userId: string
	email: string
	name: string
	role: string
	searchTerms: string // Lowercased concatenated search fields
}

// ═══════════════════════════════════════════
//  AREA INDEX TYPES
// ═══════════════════════════════════════════

export interface GlobalAreaIndex {
	areaId: string
	name: string
	type: 'COMMUNITY' | 'BUILDING' | 'CAMPUS' | 'COMPLEX'
	unitCount: number
	managementTeamId?: string
	createdAt: Date
	lastUpdated: Date
}

export interface GlobalAreaSearchResult {
	areaId: string
	name: string
	type: string
	searchTerms: string
}

// ═══════════════════════════════════════════
//  MANAGEMENT TEAM INDEX TYPES
// ═══════════════════════════════════════════

export interface GlobalTeamIndex {
	teamId: string
	name: string
	areaIds: string[]
	memberCount: number
	createdAt: Date
	lastUpdated: Date
}

// ═══════════════════════════════════════════
//  RATE LIMITING TYPES
// ═══════════════════════════════════════════

export interface TokenRefreshLimiter {
	lastRefresh: Date
	count: number
	windowStart: Date
}

export class Global extends DurableObject {
	private migrationManager: MigrationManager

	constructor(state: DurableObjectState, env: Env) {
		super(state, env)

		this.migrationManager = new MigrationManager(state.storage, {
			migrations: globalMigrations,
			currentVersion: GLOBAL_CURRENT_VERSION,
		})

		state.blockConcurrencyWhile(async () => {
			await this.migrationManager.runMigrations()
		})
	}

	// ═══════════════════════════════════════════
	//  USER REGISTRATION & LOOKUP
	// ═══════════════════════════════════════════

	/**
	 * Register or update a user in the global index
	 * Called by User DO when created/updated
	 */
	async registerUser(user: GlobalUserIndex): Promise<void> {
		// Store by email for login lookup
		await this.ctx.storage.put(`global:users:by-email:${user.email.toLowerCase()}`, user)

		// Add to list if new
		const userList = (await this.ctx.storage.get<string[]>('global:users:list')) || []
		if (!userList.includes(user.userId)) {
			userList.push(user.userId)
			await this.ctx.storage.put('global:users:list', userList)
		}

		// Update search index
		await this.updateUserSearchIndex(user)
	}

	/**
	 * Register a user credential (passkey, OAuth, etc.)
	 * Called by User DO when auth method is added
	 */
	async registerUserCredential(
		credentialId: string,
		credential: GlobalUserCredential
	): Promise<void> {
		await this.ctx.storage.put(`global:users:by-credential:${credentialId}`, credential)
	}

	/**
	 * Find user by email (for login)
	 */
	async findUserByEmail(email: string): Promise<GlobalUserIndex | null> {
		const result = await this.ctx.storage.get<GlobalUserIndex>(
			`global:users:by-email:${email.toLowerCase()}`
		)
		return result ?? null
	}

	/**
	 * Find user by credential ID (for passkey auth)
	 */
	async findUserByCredential(credentialId: string): Promise<GlobalUserCredential | null> {
		const result = await this.ctx.storage.get<GlobalUserCredential>(
			`global:users:by-credential:${credentialId}`
		)
		return result ?? null
	}

	/**
	 * Search users (admin only)
	 */
	async searchUsers(query: string): Promise<GlobalUserSearchResult[]> {
		const searchIndex =
			(await this.ctx.storage.get<GlobalUserSearchResult[]>('global:users:search-index')) || []
		const lowerQuery = query.toLowerCase()

		return searchIndex.filter((user) => user.searchTerms.includes(lowerQuery))
	}

	/**
	 * Get all users (admin only, paginated)
	 */
	async getAllUsers(limit: number = 100, offset: number = 0): Promise<string[]> {
		const userList = (await this.ctx.storage.get<string[]>('global:users:list')) || []
		return userList.slice(offset, offset + limit)
	}

	private async updateUserSearchIndex(user: GlobalUserIndex): Promise<void> {
		const searchIndex =
			(await this.ctx.storage.get<GlobalUserSearchResult[]>('global:users:search-index')) || []

		// Remove old entry
		const filtered = searchIndex.filter((u) => u.userId !== user.userId)

		// Add new entry
		const searchTerms = `${user.email} ${user.name} ${user.role}`.toLowerCase()
		filtered.push({
			userId: user.userId,
			email: user.email,
			name: user.name,
			role: user.role,
			searchTerms,
		})

		await this.ctx.storage.put('global:users:search-index', filtered)
	}

	// ═══════════════════════════════════════════
	//  AREA REGISTRATION & LOOKUP
	// ═══════════════════════════════════════════

	/**
	 * Register or update an area in the global index
	 * Called by Area DO when created/updated
	 */
	async registerArea(area: GlobalAreaIndex): Promise<void> {
		await this.ctx.storage.put(`global:areas:by-id:${area.areaId}`, area)

		// Add to list if new
		const areaList = (await this.ctx.storage.get<string[]>('global:areas:list')) || []
		if (!areaList.includes(area.areaId)) {
			areaList.push(area.areaId)
			await this.ctx.storage.put('global:areas:list', areaList)
		}

		// Update search index
		await this.updateAreaSearchIndex(area)
	}

	/**
	 * Find area by ID
	 */
	async findAreaById(areaId: string): Promise<GlobalAreaIndex | null> {
		const result = await this.ctx.storage.get<GlobalAreaIndex>(`global:areas:by-id:${areaId}`)
		return result ?? null
	}

	/**
	 * Search areas
	 */
	async searchAreas(query: string): Promise<GlobalAreaSearchResult[]> {
		const searchIndex =
			(await this.ctx.storage.get<GlobalAreaSearchResult[]>('global:areas:search-index')) || []
		const lowerQuery = query.toLowerCase()

		return searchIndex.filter((area) => area.searchTerms.includes(lowerQuery))
	}

	/**
	 * Get all areas (paginated)
	 */
	async getAllAreas(limit: number = 100, offset: number = 0): Promise<string[]> {
		const areaList = (await this.ctx.storage.get<string[]>('global:areas:list')) || []
		return areaList.slice(offset, offset + limit)
	}

	private async updateAreaSearchIndex(area: GlobalAreaIndex): Promise<void> {
		const searchIndex =
			(await this.ctx.storage.get<GlobalAreaSearchResult[]>('global:areas:search-index')) || []

		// Remove old entry
		const filtered = searchIndex.filter((a) => a.areaId !== area.areaId)

		// Add new entry
		const searchTerms = `${area.name} ${area.type}`.toLowerCase()
		filtered.push({
			areaId: area.areaId,
			name: area.name,
			type: area.type,
			searchTerms,
		})

		await this.ctx.storage.put('global:areas:search-index', filtered)
	}

	// ═══════════════════════════════════════════
	//  MANAGEMENT TEAM REGISTRATION & LOOKUP
	// ═══════════════════════════════════════════

	/**
	 * Register or update a management team in the global index
	 * Called by ManagementTeam DO when created/updated
	 */
	async registerTeam(team: GlobalTeamIndex): Promise<void> {
		await this.ctx.storage.put(`global:teams:by-id:${team.teamId}`, team)

		// Add to list if new
		const teamList = (await this.ctx.storage.get<string[]>('global:teams:list')) || []
		if (!teamList.includes(team.teamId)) {
			teamList.push(team.teamId)
			await this.ctx.storage.put('global:teams:list', teamList)
		}
	}

	/**
	 * Find team by ID
	 */
	async findTeamById(teamId: string): Promise<GlobalTeamIndex | null> {
		return await this.ctx.storage.get<GlobalTeamIndex>(`global:teams:by-id:${teamId}`)
	}

	/**
	 * Get all teams (paginated)
	 */
	async getAllTeams(limit: number = 100, offset: number = 0): Promise<string[]> {
		const teamList = (await this.ctx.storage.get<string[]>('global:teams:list')) || []
		return teamList.slice(offset, offset + limit)
	}

	// ═══════════════════════════════════════════
	//  TOKEN REFRESH RATE LIMITING
	// ═══════════════════════════════════════════

	/**
	 * Check if user can refresh token (rate limit)
	 * Limit: 10 refreshes per 5 minutes
	 */
	async canRefreshToken(userId: string): Promise<{ allowed: boolean; retryAfter?: number }> {
		const limiter = await this.ctx.storage.get<TokenRefreshLimiter>(
			`global:token-refresh:${userId}`
		)

		const now = new Date()
		const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)

		// No previous refresh or window expired
		if (!limiter || new Date(limiter.windowStart) < fiveMinutesAgo) {
			return { allowed: true }
		}

		// Check if limit exceeded
		if (limiter.count >= 10) {
			const retryAfter = Math.ceil(
				(new Date(limiter.windowStart).getTime() + 5 * 60 * 1000 - now.getTime()) / 1000
			)
			return { allowed: false, retryAfter }
		}

		return { allowed: true }
	}

	/**
	 * Record a token refresh
	 */
	async recordTokenRefresh(userId: string): Promise<void> {
		const limiter = await this.ctx.storage.get<TokenRefreshLimiter>(
			`global:token-refresh:${userId}`
		)

		const now = new Date()
		const fiveMinutesAgo = new Date(now.getTime() - 5 * 60 * 1000)

		if (!limiter || new Date(limiter.windowStart) < fiveMinutesAgo) {
			// Start new window
			await this.ctx.storage.put(`global:token-refresh:${userId}`, {
				lastRefresh: now,
				count: 1,
				windowStart: now,
			})
		} else {
			// Increment count in current window
			await this.ctx.storage.put(`global:token-refresh:${userId}`, {
				lastRefresh: now,
				count: limiter.count + 1,
				windowStart: limiter.windowStart,
			})
		}
	}

	// ═══════════════════════════════════════════
	//  ADMIN STATISTICS
	// ═══════════════════════════════════════════

	async getStatistics(): Promise<{
		totalUsers: number
		totalAreas: number
		totalTeams: number
	}> {
		const [userList, areaList, teamList] = await Promise.all([
			this.ctx.storage.get<string[]>('global:users:list'),
			this.ctx.storage.get<string[]>('global:areas:list'),
			this.ctx.storage.get<string[]>('global:teams:list'),
		])

		return {
			totalUsers: userList?.length || 0,
			totalAreas: areaList?.length || 0,
			totalTeams: teamList?.length || 0,
		}
	}

	// ═══════════════════════════════════════════
	//  MIGRATION MANAGEMENT
	// ═══════════════════════════════════════════

	async getMigrationStatus() {
		return await this.migrationManager.getStatus()
	}
}
