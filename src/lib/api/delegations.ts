// Delegation Management API

export type DelegationType = 'family' | 'agent' | 'temporary'
export type DelegationStatus = 'active' | 'pending' | 'expired' | 'revoked'

export interface Delegation {
	id: string
	propertyId: string
	delegatedTo: string // User ID
	delegatedToEmail: string
	delegatedToName: string
	delegatedBy: string // User ID (property owner)
	delegationType: DelegationType
	permissions: string[] // Array of permission IDs
	
	// Time-based validity
	startDate: Date
	endDate?: Date // null = permanent
	
	// Status and lifecycle
	status: DelegationStatus
	createdAt: Date
	lastModifiedAt: Date
	revokedAt?: Date
	revokedBy?: string
	
	// Additional metadata
	notes?: string
	lastAccessedAt?: Date
	notificationsSent: DelegationNotification[]
}

export interface DelegationNotification {
	type: 'created' | 'modified' | 'expiring' | 'expired' | 'revoked'
	sentAt: Date
	sentTo: string[]
	content: string
}

export interface DelegationTemplate {
	id: string
	name: string
	description: string
	permissions: string[]
	suggestedDuration?: number // days
	delegationType: DelegationType
}

export interface DelegationAuditEntry {
	id: string
	delegationId: string
	action: 'created' | 'modified' | 'accessed' | 'revoked'
	performedBy: string
	performedAt: Date
	details: { [key: string]: string | number | boolean | Date | string[] | object }
	ipAddress?: string
}

class DelegationsAPI {
	// Mock delegation templates
	private mockTemplates: DelegationTemplate[] = [
		{
			id: 'template-family',
			name: 'Family Member',
			description: 'Standard access for family members to view property info and submit basic requests',
			permissions: ['view_property', 'view_invoices', 'submit_work_orders'],
			delegationType: 'family',
		},
		{
			id: 'template-agent',
			name: 'Property Agent',
			description: 'Full management access for professional property agents',
			permissions: [
				'view_property', 'view_invoices', 'view_contracts', 
				'submit_work_orders', 'modify_services'
			],
			delegationType: 'agent',
		},
		{
			id: 'template-caretaker',
			name: 'Temporary Caretaker',
			description: 'Limited time access for emergency situations or temporary management',
			permissions: ['view_property', 'submit_work_orders'],
			suggestedDuration: 30, // 30 days
			delegationType: 'temporary',
		},
	]

	// Mock delegations data
	private mockDelegations: Delegation[] = [
		{
			id: 'del-1',
			propertyId: 'E9',
			delegatedTo: 'user-family-1',
			delegatedToEmail: 'sarah.johnson@email.com',
			delegatedToName: 'Sarah Johnson',
			delegatedBy: 'current-user',
			delegationType: 'family',
			permissions: ['view_property', 'view_invoices', 'submit_work_orders'],
			startDate: new Date('2024-11-01'),
			status: 'active',
			createdAt: new Date('2024-11-01'),
			lastModifiedAt: new Date('2024-11-01'),
			notes: 'My daughter - emergency contact and property oversight',
			lastAccessedAt: new Date('2025-01-08'),
			notificationsSent: [
				{
					type: 'created',
					sentAt: new Date('2024-11-01'),
					sentTo: ['sarah.johnson@email.com'],
					content: 'You have been granted access to Villa E9'
				}
			],
		},
		{
			id: 'del-2',
			propertyId: 'E9',
			delegatedTo: 'user-agent-1',
			delegatedToEmail: 'mike.agent@kolanta.com',
			delegatedToName: 'Mike Thompson - Ko Lanta Property Management',
			delegatedBy: 'current-user',
			delegationType: 'agent',
			permissions: [
				'view_property', 'view_invoices', 'view_contracts', 
				'submit_work_orders', 'modify_services'
			],
			startDate: new Date('2024-12-01'),
			endDate: new Date('2025-06-01'),
			status: 'active',
			createdAt: new Date('2024-12-01'),
			lastModifiedAt: new Date('2024-12-15'),
			notes: 'Professional property management for rental season',
			lastAccessedAt: new Date('2025-01-09'),
			notificationsSent: [
				{
					type: 'created',
					sentAt: new Date('2024-12-01'),
					sentTo: ['mike.agent@kolanta.com'],
					content: 'You have been assigned as property agent for Villa E9'
				}
			],
		},
		{
			id: 'del-3',
			propertyId: 'A123',
			delegatedTo: 'user-temp-1',
			delegatedToEmail: 'temp.caretaker@email.com',
			delegatedToName: 'Tom Wilson',
			delegatedBy: 'current-user',
			delegationType: 'temporary',
			permissions: ['view_property', 'submit_work_orders'],
			startDate: new Date('2024-10-01'),
			endDate: new Date('2024-10-31'),
			status: 'expired',
			createdAt: new Date('2024-10-01'),
			lastModifiedAt: new Date('2024-10-01'),
			notes: 'Temporary caretaker while away',
			notificationsSent: [
				{
					type: 'created',
					sentAt: new Date('2024-10-01'),
					sentTo: ['temp.caretaker@email.com'],
					content: 'You have temporary access to Property A123'
				},
				{
					type: 'expired',
					sentAt: new Date('2024-11-01'),
					sentTo: ['temp.caretaker@email.com', 'current-user@email.com'],
					content: 'Temporary access to Property A123 has expired'
				}
			],
		},
	]

	private mockAuditEntries: DelegationAuditEntry[] = [
		{
			id: 'audit-1',
			delegationId: 'del-1',
			action: 'created',
			performedBy: 'current-user',
			performedAt: new Date('2024-11-01'),
			details: { delegationType: 'family', permissions: ['view_property', 'view_invoices', 'submit_work_orders'] },
		},
		{
			id: 'audit-2',
			delegationId: 'del-2',
			action: 'created',
			performedBy: 'current-user',
			performedAt: new Date('2024-12-01'),
			details: { delegationType: 'agent', endDate: '2025-06-01' },
		},
		{
			id: 'audit-3',
			delegationId: 'del-2',
			action: 'modified',
			performedBy: 'current-user',
			performedAt: new Date('2024-12-15'),
			details: { changes: { notes: 'Updated notes with rental season details' } },
		},
	]

	// API Methods
	async getDelegations(propertyId?: string): Promise<Delegation[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		
		let delegations = this.mockDelegations
		if (propertyId) {
			delegations = delegations.filter(d => d.propertyId === propertyId)
		}
		
		return delegations.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
	}

	async getActiveDelegations(propertyId?: string): Promise<Delegation[]> {
		const delegations = await this.getDelegations(propertyId)
		const now = new Date()
		
		return delegations.filter(delegation => 
			delegation.status === 'active' &&
			(!delegation.endDate || delegation.endDate > now)
		)
	}

	async getDelegationTemplates(): Promise<DelegationTemplate[]> {
		await new Promise(resolve => setTimeout(resolve, 200))
		return this.mockTemplates
	}

	async createDelegation(
		propertyId: string,
		delegatedToEmail: string,
		delegatedToName: string,
		templateId: string,
		customPermissions?: string[],
		startDate?: Date,
		endDate?: Date,
		notes?: string
	): Promise<Delegation> {
		await new Promise(resolve => setTimeout(resolve, 500))

		const template = this.mockTemplates.find(t => t.id === templateId)
		if (!template) {
			throw new Error('Template not found')
		}

		const newDelegation: Delegation = {
			id: `del-${Date.now()}`,
			propertyId,
			delegatedTo: `user-${Date.now()}`, // Would be actual user ID
			delegatedToEmail,
			delegatedToName,
			delegatedBy: 'current-user',
			delegationType: template.delegationType,
			permissions: customPermissions || template.permissions,
			startDate: startDate || new Date(),
			endDate,
			status: 'active',
			createdAt: new Date(),
			lastModifiedAt: new Date(),
			notes,
			notificationsSent: [
				{
					type: 'created',
					sentAt: new Date(),
					sentTo: [delegatedToEmail],
					content: `You have been granted ${template.name.toLowerCase()} access to property ${propertyId}`
				}
			],
		}

		this.mockDelegations.push(newDelegation)

		// Add audit entry
		this.mockAuditEntries.push({
			id: `audit-${Date.now()}`,
			delegationId: newDelegation.id,
			action: 'created',
			performedBy: 'current-user',
			performedAt: new Date(),
			details: { 
				templateId, 
				delegationType: template.delegationType,
				permissions: newDelegation.permissions 
			},
		})

		return newDelegation
	}

	async updateDelegation(
		delegationId: string,
		updates: Partial<Pick<Delegation, 'permissions' | 'endDate' | 'notes'>>
	): Promise<Delegation> {
		await new Promise(resolve => setTimeout(resolve, 400))

		const delegationIndex = this.mockDelegations.findIndex(d => d.id === delegationId)
		if (delegationIndex === -1) {
			throw new Error('Delegation not found')
		}

		const delegation = this.mockDelegations[delegationIndex]
		const previousValues = { ...delegation }

		// Apply updates
		Object.assign(delegation, updates, { lastModifiedAt: new Date() })

		// Add audit entry
		this.mockAuditEntries.push({
			id: `audit-${Date.now()}`,
			delegationId,
			action: 'modified',
			performedBy: 'current-user',
			performedAt: new Date(),
			details: { 
				changes: updates,
				previous: {
					permissions: previousValues.permissions,
					endDate: previousValues.endDate,
					notes: previousValues.notes,
				}
			},
		})

		return delegation
	}

	async revokeDelegation(delegationId: string, reason?: string): Promise<void> {
		await new Promise(resolve => setTimeout(resolve, 300))

		const delegationIndex = this.mockDelegations.findIndex(d => d.id === delegationId)
		if (delegationIndex === -1) {
			throw new Error('Delegation not found')
		}

		const delegation = this.mockDelegations[delegationIndex]
		delegation.status = 'revoked'
		delegation.revokedAt = new Date()
		delegation.revokedBy = 'current-user'
		delegation.lastModifiedAt = new Date()

		// Add notification
		delegation.notificationsSent.push({
			type: 'revoked',
			sentAt: new Date(),
			sentTo: [delegation.delegatedToEmail],
			content: `Your access to property ${delegation.propertyId} has been revoked${reason ? `: ${reason}` : ''}`
		})

		// Add audit entry
		this.mockAuditEntries.push({
			id: `audit-${Date.now()}`,
			delegationId,
			action: 'revoked',
			performedBy: 'current-user',
			performedAt: new Date(),
			details: { reason: reason || 'No reason provided' },
		})
	}

	async getDelegationAuditLog(delegationId: string): Promise<DelegationAuditEntry[]> {
		await new Promise(resolve => setTimeout(resolve, 200))
		
		return this.mockAuditEntries
			.filter(entry => entry.delegationId === delegationId)
			.sort((a, b) => b.performedAt.getTime() - a.performedAt.getTime())
	}

	async getExpiringDelegations(days: number = 7): Promise<Delegation[]> {
		await new Promise(resolve => setTimeout(resolve, 300))

		const cutoffDate = new Date()
		cutoffDate.setDate(cutoffDate.getDate() + days)

		return this.mockDelegations.filter(delegation => 
			delegation.status === 'active' &&
			delegation.endDate &&
			delegation.endDate <= cutoffDate &&
			delegation.endDate > new Date()
		)
	}

	async sendExpirationReminders(): Promise<void> {
		await new Promise(resolve => setTimeout(resolve, 500))
		
		const expiring = await this.getExpiringDelegations(7)
		
		expiring.forEach(delegation => {
			delegation.notificationsSent.push({
				type: 'expiring',
				sentAt: new Date(),
				sentTo: [delegation.delegatedToEmail, 'current-user@email.com'],
				content: `Your access to property ${delegation.propertyId} will expire on ${delegation.endDate?.toLocaleDateString()}`
			})
		})
	}
}

export const delegationsAPI = new DelegationsAPI()