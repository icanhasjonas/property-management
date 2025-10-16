/**
 * User Durable Object
 *
 * Manages user profile, unit access, team memberships, and WebSocket subscriptions.
 * Each user is completely isolated with their own storage.
 */

import { DurableObject } from 'cloudflare:workers'
import { MigrationManager } from './base-migration'
import { userMigrations, USER_CURRENT_VERSION } from './user-migrations'

export interface UserProfile {
	id: string
	email: string
	name: string
	phone?: string
	avatar?: string
	role: 'OWNER' | 'RESIDENT' | 'AGENT' | 'ADMIN'
	status: 'ACTIVE' | 'INACTIVE' | 'SUSPENDED'
	createdAt: Date
	updatedAt: Date
}

export interface UserUnitAccess {
	unitId: string
	areaId: string
	accessType: 'OWNER' | 'RESIDENT' | 'TENANT' | 'GUEST'
	startDate?: Date
	endDate?: Date
	grantedBy: string
	grantedAt: Date
}

export interface TeamMembership {
	teamId: string
	teamName: string
	role: 'MEMBER' | 'LEAD' | 'ADMIN'
	joinedAt: Date
}

export interface UserPreferences {
	language: string
	notifications: {
		email: boolean
		push: boolean
	}
	timezone: string
}

export interface UserEvent {
	type:
		| 'UNIT_ACCESS_GRANTED'
		| 'UNIT_ACCESS_REVOKED'
		| 'TEAM_JOINED'
		| 'TEAM_LEFT'
		| 'WORK_ORDER_CREATED'
		| 'WORK_ORDER_UPDATED'
		| 'INVOICE_ISSUED'
	payload: any
}

export class User extends DurableObject {
	private migrationManager: MigrationManager
	private connections: Map<string, WebSocket> = new Map()

	constructor(state: DurableObjectState, env: Env) {
		super(state, env)

		// Initialize migration manager
		this.migrationManager = new MigrationManager(state.storage, {
			migrations: userMigrations,
			currentVersion: USER_CURRENT_VERSION,
		})

		// Run migrations during initialization
		state.blockConcurrencyWhile(async () => {
			await this.migrationManager.runMigrations()
		})
	}

	/**
	 * Route map for fetch() - only WebSocket upgrades need HTTP routing
	 */
	private routes: Record<string, (request: Request) => Promise<Response>> = {
		'/subscriptions': (req) => this.handleWebSocket(req),
	}

	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url)
		const handler = this.routes[url.pathname]

		if (handler) {
			return handler(request)
		}

		return new Response('Use direct method calls instead', { status: 400 })
	}

	/**
	 * Initialize a new User with profile
	 */
	async initialize(profile: Omit<UserProfile, 'createdAt' | 'updatedAt'>): Promise<void> {
		const existing = await this.ctx.storage.get<UserProfile>('user:profile')
		if (existing) {
			throw new Error(`User ${profile.id} already initialized`)
		}

		const now = new Date()
		const fullProfile: UserProfile = {
			...profile,
			createdAt: now,
			updatedAt: now,
		}

		await this.ctx.storage.put('user:profile', fullProfile)

		// Register with Global DO for indexing and auth lookup
		await this.registerWithGlobal(fullProfile)
	}

	// ═══════════════════════════════════════════
	//  PROFILE
	// ═══════════════════════════════════════════

	async getProfile(): Promise<UserProfile | null> {
		return await this.ctx.storage.get<UserProfile>('user:profile')
	}

	async updateProfile(
		updates: Partial<Omit<UserProfile, 'id' | 'createdAt'>>
	): Promise<UserProfile> {
		const profile = await this.getProfile()
		if (!profile) {
			throw new Error('User not initialized')
		}

		const updated: UserProfile = {
			...profile,
			...updates,
			updatedAt: new Date(),
		}

		await this.ctx.storage.put('user:profile', updated)

		// Update Global DO index
		await this.registerWithGlobal(updated)

		return updated
	}

	// ═══════════════════════════════════════════
	//  UNIT ACCESS (called by Area DO)
	// ═══════════════════════════════════════════

	async addUnitAccess(unitId: string, access: Omit<UserUnitAccess, 'unitId'>): Promise<void> {
		const unitAccess = (await this.ctx.storage.get<UserUnitAccess[]>('user:unit-access')) || []

		unitAccess.push({
			unitId,
			...access,
		})

		await this.ctx.storage.put('user:unit-access', unitAccess)
	}

	async revokeUnitAccess(unitId: string): Promise<void> {
		const unitAccess = (await this.ctx.storage.get<UserUnitAccess[]>('user:unit-access')) || []
		const filtered = unitAccess.filter((ua) => ua.unitId !== unitId)
		await this.ctx.storage.put('user:unit-access', filtered)
	}

	async getUnitAccess(): Promise<UserUnitAccess[]> {
		return (await this.ctx.storage.get<UserUnitAccess[]>('user:unit-access')) || []
	}

	async hasUnitAccess(unitId: string): Promise<boolean> {
		const access = await this.getUnitAccess()
		const unitAccess = access.find((ua) => ua.unitId === unitId)

		if (!unitAccess) return false

		// Check expiry
		if (unitAccess.endDate && new Date(unitAccess.endDate) < new Date()) {
			return false
		}

		return true
	}

	// ═══════════════════════════════════════════
	//  TEAM MEMBERSHIP (called by ManagementTeam DO)
	// ═══════════════════════════════════════════

	async addTeamMembership(teamId: string, membership: Omit<TeamMembership, 'teamId'>): Promise<void> {
		const memberships =
			(await this.ctx.storage.get<TeamMembership[]>('user:team-memberships')) || []

		memberships.push({
			teamId,
			...membership,
		})

		await this.ctx.storage.put('user:team-memberships', memberships)
	}

	async removeTeamMembership(teamId: string): Promise<void> {
		const memberships =
			(await this.ctx.storage.get<TeamMembership[]>('user:team-memberships')) || []
		const filtered = memberships.filter((m) => m.teamId !== teamId)
		await this.ctx.storage.put('user:team-memberships', filtered)
	}

	async getTeamMemberships(): Promise<TeamMembership[]> {
		return (await this.ctx.storage.get<TeamMembership[]>('user:team-memberships')) || []
	}

	// ═══════════════════════════════════════════
	//  PREFERENCES
	// ═══════════════════════════════════════════

	async getPreferences(): Promise<UserPreferences> {
		const prefs = await this.ctx.storage.get<UserPreferences>('user:preferences')
		if (!prefs) {
			// Return defaults if not set
			return {
				language: 'en',
				notifications: { email: true, push: true },
				timezone: 'UTC',
			}
		}
		return prefs
	}

	async updatePreferences(updates: Partial<UserPreferences>): Promise<UserPreferences> {
		const current = await this.getPreferences()
		const updated: UserPreferences = {
			...current,
			...updates,
		}
		await this.ctx.storage.put('user:preferences', updated)
		return updated
	}

	// ═══════════════════════════════════════════
	//  WEBSOCKET SUBSCRIPTIONS
	// ═══════════════════════════════════════════

	async handleWebSocket(request: Request): Promise<Response> {
		const pair = new WebSocketPair()
		const [client, server] = Object.values(pair)

		const connectionId = crypto.randomUUID()
		this.connections.set(connectionId, server)

		server.accept()

		server.addEventListener('message', (event) => {
			// Handle subscription requests
			const data = JSON.parse(event.data as string)
			// GraphQL subscription protocol handling could go here
		})

		server.addEventListener('close', () => {
			this.connections.delete(connectionId)
		})

		server.addEventListener('error', () => {
			this.connections.delete(connectionId)
		})

		return new Response(null, {
			status: 101,
			webSocket: client,
		})
	}

	async broadcastEvent(event: UserEvent): Promise<void> {
		const message = JSON.stringify(event)

		this.connections.forEach((ws, id) => {
			try {
				ws.send(message)
			} catch (err) {
				console.error(`Failed to send to ${id}:`, err)
				this.connections.delete(id)
			}
		})
	}

	// ═══════════════════════════════════════════
	//  GLOBAL DO REGISTRATION
	// ═══════════════════════════════════════════

	/**
	 * Register this user with the Global DO for indexing and auth lookup
	 */
	private async registerWithGlobal(profile: UserProfile): Promise<void> {
		const global = this.env.GLOBAL.get(this.env.GLOBAL.idFromName('global'))
		await global.registerUser({
			userId: profile.id,
			email: profile.email,
			name: profile.name,
			status: profile.status,
			role: profile.role,
			hasPasskey: false, // Will be updated when passkey is registered
			createdAt: profile.createdAt,
			lastUpdated: profile.updatedAt,
		})
	}

	/**
	 * Register a credential with the Global DO
	 * Called when user adds passkey, OAuth, etc.
	 */
	async registerCredential(
		credentialId: string,
		credentialType: 'PASSKEY' | 'OAUTH' | 'MAGIC_LINK'
	): Promise<void> {
		const profile = await this.getProfile()
		if (!profile) {
			throw new Error('User not initialized')
		}

		const global = this.env.GLOBAL.get(this.env.GLOBAL.idFromName('global'))
		await global.registerUserCredential(credentialId, {
			userId: profile.id,
			email: profile.email,
			credentialType,
		})

		// Update hasPasskey flag if it's a passkey
		if (credentialType === 'PASSKEY') {
			await global.registerUser({
				userId: profile.id,
				email: profile.email,
				name: profile.name,
				status: profile.status,
				role: profile.role,
				hasPasskey: true,
				createdAt: profile.createdAt,
				lastUpdated: new Date(),
			})
		}
	}

	// ═══════════════════════════════════════════
	//  MIGRATION MANAGEMENT
	// ═══════════════════════════════════════════

	async getMigrationStatus() {
		return await this.migrationManager.getStatus()
	}
}
