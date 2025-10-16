/**
 * ManagementTeam Durable Object
 *
 * Manages property management team operations, vendor relationships,
 * and community-wide announcements.
 */

import { DurableObject } from 'cloudflare:workers'
import { MigrationManager } from './base-migration'
import { managementTeamMigrations, MANAGEMENT_TEAM_CURRENT_VERSION } from './management-team-migrations'

export interface TeamMetadata {
	id: string
	name: string
	companyInfo?: {
		legalName: string
		taxId: string
		address: string
		phone: string
		email: string
	}
	createdAt: Date
	updatedAt: Date
}

export interface TeamMember {
	userId: string
	userName: string
	email: string
	role: 'ADMIN' | 'MANAGER' | 'TECHNICIAN' | 'SUPPORT'
	permissions: string[]
	joinedAt: Date
	status: 'ACTIVE' | 'INACTIVE'
}

export interface VendorRelationship {
	id: string
	vendorId: string
	vendorName: string
	category: string
	rating?: number
	contractTerms?: string
	preferredAreas?: string[]
	notes?: string
	createdAt: Date
	updatedAt: Date
}

export interface Announcement {
	id: string
	title: string
	content: string
	priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
	targetAreas: string[] // Empty array = all areas
	createdBy: string
	createdAt: Date
	expiresAt?: Date
}

export class ManagementTeam extends DurableObject {
	private migrationManager: MigrationManager

	constructor(state: DurableObjectState, env: Env) {
		super(state, env)

		// Initialize migration manager
		this.migrationManager = new MigrationManager(state.storage, {
			migrations: managementTeamMigrations,
			currentVersion: MANAGEMENT_TEAM_CURRENT_VERSION,
		})

		// Run migrations during initialization
		state.blockConcurrencyWhile(async () => {
			await this.migrationManager.runMigrations()
		})
	}

	/**
	 * Initialize a new ManagementTeam with metadata
	 */
	async initialize(metadata: Omit<TeamMetadata, 'createdAt' | 'updatedAt'>): Promise<void> {
		const existing = await this.ctx.storage.get<TeamMetadata>('team:metadata')
		if (existing) {
			throw new Error(`ManagementTeam ${metadata.id} already initialized`)
		}

		const now = new Date()
		const fullMetadata: TeamMetadata = {
			...metadata,
			createdAt: now,
			updatedAt: now,
		}

		await this.ctx.storage.put('team:metadata', fullMetadata)
	}

	// ═══════════════════════════════════════════
	//  METADATA
	// ═══════════════════════════════════════════

	async getMetadata(): Promise<TeamMetadata | null> {
		return await this.ctx.storage.get<TeamMetadata>('team:metadata')
	}

	async updateMetadata(
		updates: Partial<Omit<TeamMetadata, 'id' | 'createdAt'>>
	): Promise<TeamMetadata> {
		const metadata = await this.getMetadata()
		if (!metadata) {
			throw new Error('ManagementTeam not initialized')
		}

		const updated: TeamMetadata = {
			...metadata,
			...updates,
			updatedAt: new Date(),
		}

		await this.ctx.storage.put('team:metadata', updated)
		return updated
	}

	// ═══════════════════════════════════════════
	//  TEAM MEMBERS
	// ═══════════════════════════════════════════

	async getMembers(): Promise<TeamMember[]> {
		return (await this.ctx.storage.get<TeamMember[]>('team:members')) || []
	}

	async addMember(member: Omit<TeamMember, 'joinedAt'>): Promise<TeamMember> {
		const members = await this.getMembers()

		// Check if already exists
		const existing = members.find((m) => m.userId === member.userId)
		if (existing) {
			throw new Error(`User ${member.userId} is already a team member`)
		}

		const fullMember: TeamMember = {
			...member,
			joinedAt: new Date(),
		}

		members.push(fullMember)
		await this.ctx.storage.put('team:members', members)

		// Notify user (cross-DO communication)
		const user = this.env.USER.get(this.env.USER.idFromName(member.userId))
		await user.addTeamMembership(
			(await this.getMetadata())?.id || 'unknown',
			{
				teamName: (await this.getMetadata())?.name || 'Management Team',
				role: member.role,
				joinedAt: fullMember.joinedAt,
			}
		)
		await user.broadcastEvent({
			type: 'TEAM_JOINED',
			payload: { member: fullMember },
		})

		return fullMember
	}

	async removeMember(userId: string): Promise<boolean> {
		const members = await this.getMembers()
		const filtered = members.filter((m) => m.userId !== userId)

		if (filtered.length === members.length) {
			return false // Not found
		}

		await this.ctx.storage.put('team:members', filtered)

		// Notify user (cross-DO communication)
		const user = this.env.USER.get(this.env.USER.idFromName(userId))
		await user.removeTeamMembership((await this.getMetadata())?.id || 'unknown')
		await user.broadcastEvent({
			type: 'TEAM_LEFT',
			payload: { userId },
		})

		return true
	}

	async updateMemberRole(
		userId: string,
		role: TeamMember['role'],
		permissions?: string[]
	): Promise<TeamMember> {
		const members = await this.getMembers()
		const member = members.find((m) => m.userId === userId)

		if (!member) {
			throw new Error(`User ${userId} is not a team member`)
		}

		member.role = role
		if (permissions !== undefined) {
			member.permissions = permissions
		}

		await this.ctx.storage.put('team:members', members)
		return member
	}

	// ═══════════════════════════════════════════
	//  AREA MANAGEMENT
	// ═══════════════════════════════════════════

	async getAreas(): Promise<string[]> {
		return (await this.ctx.storage.get<string[]>('team:areas')) || []
	}

	async addArea(areaId: string): Promise<void> {
		const areas = await this.getAreas()
		if (!areas.includes(areaId)) {
			areas.push(areaId)
			await this.ctx.storage.put('team:areas', areas)
		}
	}

	async removeArea(areaId: string): Promise<boolean> {
		const areas = await this.getAreas()
		const filtered = areas.filter((a) => a !== areaId)

		if (filtered.length === areas.length) {
			return false // Not found
		}

		await this.ctx.storage.put('team:areas', filtered)
		return true
	}

	// ═══════════════════════════════════════════
	//  VENDOR RELATIONSHIPS
	// ═══════════════════════════════════════════

	async getVendorRelationships(): Promise<VendorRelationship[]> {
		return (await this.ctx.storage.get<VendorRelationship[]>('team:vendor-relationships')) || []
	}

	async addVendorRelationship(
		input: Omit<VendorRelationship, 'id' | 'createdAt' | 'updatedAt'>
	): Promise<VendorRelationship> {
		const relationships = await this.getVendorRelationships()

		const now = new Date()
		const relationship: VendorRelationship = {
			id: crypto.randomUUID(),
			...input,
			createdAt: now,
			updatedAt: now,
		}

		relationships.push(relationship)
		await this.ctx.storage.put('team:vendor-relationships', relationships)

		return relationship
	}

	async updateVendorRelationship(
		id: string,
		updates: Partial<Omit<VendorRelationship, 'id' | 'createdAt'>>
	): Promise<VendorRelationship> {
		const relationships = await this.getVendorRelationships()
		const relationship = relationships.find((r) => r.id === id)

		if (!relationship) {
			throw new Error(`Vendor relationship ${id} not found`)
		}

		Object.assign(relationship, updates, { updatedAt: new Date() })
		await this.ctx.storage.put('team:vendor-relationships', relationships)

		return relationship
	}

	async removeVendorRelationship(id: string): Promise<boolean> {
		const relationships = await this.getVendorRelationships()
		const filtered = relationships.filter((r) => r.id !== id)

		if (filtered.length === relationships.length) {
			return false // Not found
		}

		await this.ctx.storage.put('team:vendor-relationships', filtered)
		return true
	}

	// ═══════════════════════════════════════════
	//  ANNOUNCEMENTS
	// ═══════════════════════════════════════════

	async getAnnouncements(areaId?: string): Promise<Announcement[]> {
		const all = (await this.ctx.storage.get<Announcement[]>('team:announcements')) || []

		if (!areaId) {
			return all
		}

		// Filter for announcements targeting this area or all areas
		return all.filter(
			(a) => a.targetAreas.length === 0 || a.targetAreas.includes(areaId)
		)
	}

	async createAnnouncement(
		input: Omit<Announcement, 'id' | 'createdAt'>
	): Promise<Announcement> {
		const announcements = await this.getAnnouncements()

		const announcement: Announcement = {
			id: crypto.randomUUID(),
			...input,
			createdAt: new Date(),
		}

		announcements.push(announcement)
		await this.ctx.storage.put('team:announcements', announcements)

		return announcement
	}

	async deleteAnnouncement(id: string): Promise<boolean> {
		const announcements = await this.getAnnouncements()
		const filtered = announcements.filter((a) => a.id !== id)

		if (filtered.length === announcements.length) {
			return false // Not found
		}

		await this.ctx.storage.put('team:announcements', filtered)
		return true
	}

	// ═══════════════════════════════════════════
	//  MIGRATION MANAGEMENT
	// ═══════════════════════════════════════════

	async getMigrationStatus() {
		return await this.migrationManager.getStatus()
	}
}
