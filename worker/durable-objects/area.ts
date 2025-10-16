/**
 * Area Durable Object
 *
 * Manages all data for a specific area (building/community/campus).
 * Each area is completely isolated with its own storage.
 */

import { DurableObject } from 'cloudflare:workers'
import { MigrationManager } from './base-migration'
import { areaMigrations, AREA_CURRENT_VERSION } from './area-migrations'

export interface AreaMetadata {
	id: string
	name: string
	type: 'COMMUNITY' | 'BUILDING' | 'CAMPUS' | 'COMPLEX'
	legalEntity?: {
		name: string
		taxId: string
		address: string
	}
	createdAt: Date
	updatedAt: Date
}

export interface Unit {
	id: string
	areaId: string
	displayName: string
	type: 'VILLA' | 'APARTMENT' | 'OFFICE' | 'COMMON_AREA' | 'PARKING'
	specifications?: {
		bedrooms?: number
		bathrooms?: number
		internalSqm?: number
		externalSqm?: number
		floor?: number
	}
	status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE'
	createdAt: Date
	updatedAt: Date
}

export interface UnitPermission {
	id: string
	userId: string
	accessType: 'OWNER' | 'RESIDENT' | 'TENANT' | 'GUEST'
	startDate?: Date
	endDate?: Date
	grantedBy: string
	grantedAt: Date
}

export interface WorkOrder {
	id: string
	areaId: string
	unitId: string
	referenceNumber: string
	title: string
	description: string
	category: string
	priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT'
	status: 'DRAFT' | 'SUBMITTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
	submittedBy: string
	assignedTo?: string
	createdAt: Date
	updatedAt: Date
}

export class Area extends DurableObject {
	private migrationManager: MigrationManager

	constructor(state: DurableObjectState, env: Env) {
		super(state, env)

		// Initialize migration manager
		this.migrationManager = new MigrationManager(state.storage, {
			migrations: areaMigrations,
			currentVersion: AREA_CURRENT_VERSION,
		})

		// Run migrations during initialization (blocks until complete)
		state.blockConcurrencyWhile(async () => {
			await this.migrationManager.runMigrations()
		})
	}

	/**
	 * Initialize a new Area with metadata
	 * Called when Area is first created
	 */
	async initialize(metadata: Omit<AreaMetadata, 'createdAt' | 'updatedAt'>): Promise<void> {
		const existing = await this.ctx.storage.get<AreaMetadata>('area:metadata')
		if (existing) {
			throw new Error(`Area ${metadata.id} already initialized`)
		}

		const now = new Date()
		const fullMetadata: AreaMetadata = {
			...metadata,
			createdAt: now,
			updatedAt: now,
		}

		await this.ctx.storage.put('area:metadata', fullMetadata)

		// Register with Global DO for indexing and discovery
		await this.registerWithGlobal(fullMetadata)
	}

	// ═══════════════════════════════════════════
	//  METADATA
	// ═══════════════════════════════════════════

	async getMetadata(): Promise<AreaMetadata | null> {
		return await this.ctx.storage.get<AreaMetadata>('area:metadata')
	}

	async updateMetadata(updates: Partial<Omit<AreaMetadata, 'id' | 'createdAt'>>): Promise<AreaMetadata> {
		const metadata = await this.getMetadata()
		if (!metadata) {
			throw new Error('Area not initialized')
		}

		const updated: AreaMetadata = {
			...metadata,
			...updates,
			updatedAt: new Date(),
		}

		await this.ctx.storage.put('area:metadata', updated)

		// Update Global DO index
		await this.registerWithGlobal(updated)

		return updated
	}

	// ═══════════════════════════════════════════
	//  UNITS
	// ═══════════════════════════════════════════

	async getUnits(): Promise<Unit[]> {
		const unitIds = (await this.ctx.storage.get<string[]>('unit:list')) || []
		const units: Unit[] = []

		for (const unitId of unitIds) {
			const unit = await this.ctx.storage.get<Unit>(`units:${unitId}`)
			if (unit) units.push(unit)
		}

		return units
	}

	async getUnit(unitId: string): Promise<Unit | null> {
		return await this.ctx.storage.get<Unit>(`units:${unitId}`)
	}

	async createUnit(input: Omit<Unit, 'areaId' | 'createdAt' | 'updatedAt'>): Promise<Unit> {
		const metadata = await this.getMetadata()
		if (!metadata) {
			throw new Error('Area not initialized')
		}

		const now = new Date()
		const unit: Unit = {
			...input,
			areaId: metadata.id,
			createdAt: now,
			updatedAt: now,
		}

		// Save unit
		await this.ctx.storage.put(`units:${unit.id}`, unit)

		// Add to list
		const unitList = (await this.ctx.storage.get<string[]>('unit:list')) || []
		unitList.push(unit.id)
		await this.ctx.storage.put('unit:list', unitList)

		// Initialize empty permissions
		await this.ctx.storage.put(`unit:permissions:${unit.id}`, [])

		// Update Global DO with new unit count
		await this.registerWithGlobal(metadata)

		return unit
	}

	// ═══════════════════════════════════════════
	//  UNIT PERMISSIONS
	// ═══════════════════════════════════════════

	async getUnitPermissions(unitId: string): Promise<UnitPermission[]> {
		return (await this.ctx.storage.get<UnitPermission[]>(`unit:permissions:${unitId}`)) || []
	}

	async grantUnitAccess(input: {
		unitId: string
		userId: string
		accessType: 'OWNER' | 'RESIDENT' | 'TENANT' | 'GUEST'
		startDate?: Date
		endDate?: Date
		grantedBy: string
	}): Promise<UnitPermission> {
		const { unitId, userId, accessType, startDate, endDate, grantedBy } = input

		// Get current permissions
		const permissions = await this.getUnitPermissions(unitId)

		// Check if access already exists
		const existing = permissions.find((p) => p.userId === userId)
		if (existing) {
			throw new Error(`User ${userId} already has access to unit ${unitId}`)
		}

		// Create permission
		const permission: UnitPermission = {
			id: crypto.randomUUID(),
			userId,
			accessType,
			startDate,
			endDate,
			grantedBy,
			grantedAt: new Date(),
		}

		permissions.push(permission)
		await this.ctx.storage.put(`unit:permissions:${unitId}`, permissions)

		// Notify user (cross-DO communication)
		const user = this.env.USER.get(this.env.USER.idFromName(userId))
		await user.addUnitAccess(unitId, permission)
		await user.broadcastEvent({
			type: 'UNIT_ACCESS_GRANTED',
			payload: { unitId, permission },
		})

		return permission
	}

	async revokeUnitAccess(unitId: string, userId: string): Promise<boolean> {
		const permissions = await this.getUnitPermissions(unitId)
		const filtered = permissions.filter((p) => p.userId !== userId)

		if (filtered.length === permissions.length) {
			return false // No permission found
		}

		await this.ctx.storage.put(`unit:permissions:${unitId}`, filtered)

		// Notify user (cross-DO communication)
		const user = this.env.USER.get(this.env.USER.idFromName(userId))
		await user.revokeUnitAccess(unitId)
		await user.broadcastEvent({
			type: 'UNIT_ACCESS_REVOKED',
			payload: { unitId },
		})

		return true
	}

	async checkUnitAccess(unitId: string, userId: string): Promise<UnitPermission | null> {
		const permissions = await this.getUnitPermissions(unitId)
		const permission = permissions.find((p) => p.userId === userId)

		if (!permission) return null

		// Check if expired
		if (permission.endDate && new Date(permission.endDate) < new Date()) {
			return null
		}

		return permission
	}

	// ═══════════════════════════════════════════
	//  WORK ORDERS
	// ═══════════════════════════════════════════

	async createWorkOrder(
		input: Omit<WorkOrder, 'id' | 'areaId' | 'referenceNumber' | 'createdAt' | 'updatedAt'>
	): Promise<WorkOrder> {
		const metadata = await this.getMetadata()
		if (!metadata) {
			throw new Error('Area not initialized')
		}

		const now = new Date()
		const workOrder: WorkOrder = {
			id: crypto.randomUUID(),
			areaId: metadata.id,
			referenceNumber: await this.generateWorkOrderNumber(),
			...input,
			createdAt: now,
			updatedAt: now,
		}

		// Save work order
		await this.ctx.storage.put(`workorder:${workOrder.id}`, workOrder)

		// Add to lists
		const allWorkOrders = (await this.ctx.storage.get<string[]>('workorder:list')) || []
		allWorkOrders.push(workOrder.id)
		await this.ctx.storage.put('workorder:list', allWorkOrders)

		const unitWorkOrders =
			(await this.ctx.storage.get<string[]>(`workorder:byUnit:${input.unitId}`)) || []
		unitWorkOrders.push(workOrder.id)
		await this.ctx.storage.put(`workorder:byUnit:${input.unitId}`, unitWorkOrders)

		// Notify submitter (cross-DO)
		const user = this.env.USER.get(this.env.USER.idFromName(input.submittedBy))
		await user.broadcastEvent({
			type: 'WORK_ORDER_CREATED',
			payload: { workOrder },
		})

		return workOrder
	}

	async getWorkOrders(): Promise<WorkOrder[]> {
		const workOrderIds = (await this.ctx.storage.get<string[]>('workorder:list')) || []
		const workOrders: WorkOrder[] = []

		for (const woId of workOrderIds) {
			const wo = await this.ctx.storage.get<WorkOrder>(`workorder:${woId}`)
			if (wo) workOrders.push(wo)
		}

		return workOrders
	}

	async getWorkOrdersByUnit(unitId: string): Promise<WorkOrder[]> {
		const workOrderIds = (await this.ctx.storage.get<string[]>(`workorder:byUnit:${unitId}`)) || []
		const workOrders: WorkOrder[] = []

		for (const woId of workOrderIds) {
			const wo = await this.ctx.storage.get<WorkOrder>(`workorder:${woId}`)
			if (wo) workOrders.push(wo)
		}

		return workOrders
	}

	// ═══════════════════════════════════════════
	//  MIGRATION MANAGEMENT
	// ═══════════════════════════════════════════

	async getMigrationStatus() {
		return await this.migrationManager.getStatus()
	}

	// ═══════════════════════════════════════════
	//  HELPERS
	// ═══════════════════════════════════════════

	private async generateWorkOrderNumber(): Promise<string> {
		const metadata = await this.getMetadata()
		if (!metadata) throw new Error('Area not initialized')

		const workOrders = await this.getWorkOrders()
		const count = workOrders.length + 1

		// Format: AREA-YYYY-0001
		const year = new Date().getFullYear()
		return `${metadata.id}-${year}-${String(count).padStart(4, '0')}`
	}

	/**
	 * Register this area with the Global DO for indexing and discovery
	 */
	private async registerWithGlobal(metadata: AreaMetadata): Promise<void> {
		const units = await this.getUnits()
		const global = this.env.GLOBAL.get(this.env.GLOBAL.idFromName('global'))

		await global.registerArea({
			areaId: metadata.id,
			name: metadata.name,
			type: metadata.type,
			unitCount: units.length,
			createdAt: metadata.createdAt,
			lastUpdated: metadata.updatedAt,
		})
	}
}
