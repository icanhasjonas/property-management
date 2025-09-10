// Basic resolver map type - no external dependency needed
import type { GraphQLContext } from './types'

// Extended types that include properties from mock data not defined in GraphQL schema  
interface PropertyWithOwner {
	id: string
	displayName: string
	type: string
	status: string
	specifications: any
	description: string
	tenantId: string
	ownerId: string // Additional property for resolvers
	createdAt: Date
	updatedAt: Date
}

interface WorkOrderWithSubmitter {
	id: string
	referenceNumber: string
	propertyId: string
	title: string
	description: string
	priority: string
	status: string
	submittedById: string // Additional property for resolvers
	createdAt: Date
	updatedAt: Date
}

// Mock data - replace with D1 database calls
const mockUsers = [
	{
		id: '1',
		email: 'owner@maleebeach.com',
		name: 'Property Owner',
		role: 'OWNER',
		tenantId: 'app',
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
	{
		id: '2', 
		email: 'agent@maleebeach.com',
		name: 'Property Agent',
		role: 'AGENT',
		tenantId: 'app',
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	}
]

const mockProperties = [
	{
		id: 'E9',
		displayName: 'Villa E9',
		type: 'HOUSE',
		status: 'ACTIVE',
		specifications: {
			bedrooms: 3,
			bathrooms: 2,
			maxOccupancy: 6,
			internalSqm: 120.5,
			plotSizeSqm: 300.0,
		},
		description: 'Beautiful 3-bedroom villa with pool and garden',
		tenantId: 'app',
		ownerId: '1',
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
	{
		id: 'A12',
		displayName: 'Apartment A12',
		type: 'APARTMENT',
		status: 'ACTIVE',
		specifications: {
			bedrooms: 2,
			bathrooms: 1,
			maxOccupancy: 4,
			internalSqm: 85.0,
			plotSizeSqm: 0,
		},
		description: 'Cozy 2-bedroom apartment with sea view',
		tenantId: 'app',
		ownerId: '2',
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	}
]

const mockWorkOrders = [
	{
		id: '1',
		referenceNumber: 'WO-2024-001',
		propertyId: 'E9',
		title: 'Fix leaky faucet in kitchen',
		description: 'The kitchen faucet has been leaking for several days. Needs immediate repair.',
		priority: 'NORMAL',
		status: 'SUBMITTED',
		submittedById: '1',
		createdAt: new Date('2024-01-10'),
		updatedAt: new Date('2024-01-10'),
	},
	{
		id: '2',
		referenceNumber: 'WO-2024-002',
		propertyId: 'E9',
		title: 'Pool pump not working',
		description: 'Pool pump stopped working yesterday. Water circulation has stopped.',
		priority: 'URGENT',
		status: 'IN_PROGRESS',
		submittedById: '1',
		createdAt: new Date('2024-01-12'),
		updatedAt: new Date('2024-01-12'),
	}
]

export const resolvers = {
	Query: {
		me: (_, __, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}
			return context.user
		},

		property: (_, { id }, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}

			const property = mockProperties.find(p => 
				p.id === id && p.tenantId === context.tenant?.id
			)
			
			if (!property) {
				throw new Error('Property not found')
			}

			return property
		},

		properties: (_, __, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}

			return mockProperties.filter(p => p.tenantId === context.tenant?.id)
		},

		propertyDashboard: async (_, { propertyId }, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}

			const property = mockProperties.find(p => 
				p.id === propertyId && p.tenantId === context.tenant?.id
			)
			
			if (!property) {
				throw new Error('Property not found')
			}

			const workOrders = mockWorkOrders.filter(wo => wo.propertyId === propertyId)
			const recentWorkOrders = workOrders.slice(0, 5)
			
			return {
				property,
				recentWorkOrders,
				workOrdersCount: workOrders.length,
				stats: {
					totalWorkOrders: workOrders.length,
					openWorkOrders: workOrders.filter(wo => 
						['SUBMITTED', 'ACKNOWLEDGED', 'IN_PROGRESS'].includes(wo.status)
					).length,
					completedWorkOrders: workOrders.filter(wo => wo.status === 'COMPLETED').length,
				}
			}
		},

		workOrder: (_, { id }, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}

			const workOrder = mockWorkOrders.find(wo => wo.id === id)
			if (!workOrder) {
				throw new Error('Work order not found')
			}

			return workOrder
		},

		workOrders: (_, { propertyId }, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}

			let workOrders = mockWorkOrders
			
			if (propertyId) {
				workOrders = workOrders.filter(wo => wo.propertyId === propertyId)
			}

			return workOrders
		},
	},

	Mutation: {
		submitWorkOrder: (_, { input }, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}

			// Validate property belongs to user's tenant
			const property = mockProperties.find(p => 
				p.id === input.propertyId && p.tenantId === context.tenant?.id
			)
			
			if (!property) {
				throw new Error('Property not found')
			}

			// Create new work order
			const workOrder = {
				id: String(mockWorkOrders.length + 1),
				referenceNumber: `WO-${new Date().getFullYear()}-${String(mockWorkOrders.length + 1).padStart(3, '0')}`,
				propertyId: input.propertyId,
				title: input.title,
				description: input.description,
				priority: input.priority,
				status: 'SUBMITTED' as const,
				submittedById: context.user.id,
				createdAt: new Date(),
				updatedAt: new Date(),
			}

			mockWorkOrders.push(workOrder)

			return workOrder
		},

		updateWorkOrderStatus: (_, { id, status }, context) => {
			if (!context.user) {
				throw new Error('Not authenticated')
			}

			const workOrder = mockWorkOrders.find(wo => wo.id === id)
			if (!workOrder) {
				throw new Error('Work order not found')
			}

			// Update status
			workOrder.status = status
			workOrder.updatedAt = new Date()

			return workOrder
		},
	},

	// Field resolvers for complex types
	Property: {
		owner: (property: PropertyWithOwner) => {
			return mockUsers.find(u => u.id === property.ownerId)
		},
		
		agents: (property) => {
			// For now, return empty array. In real implementation, 
			// query property_agents table
			return []
		},

		workOrders: (property) => {
			return mockWorkOrders.filter(wo => wo.propertyId === property.id)
		},

		recentWorkOrders: (property, { limit = 5 }) => {
			return mockWorkOrders
				.filter(wo => wo.propertyId === property.id)
				.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
				.slice(0, limit)
		},
	},

	WorkOrder: {
		submittedBy: (workOrder: WorkOrderWithSubmitter) => {
			return mockUsers.find(u => u.id === workOrder.submittedById)
		},

		property: (workOrder) => {
			return mockProperties.find(p => p.id === workOrder.propertyId)
		},
	},

	User: {
		properties: (user, _, context) => {
			if (user.role === 'OWNER') {
				return mockProperties.filter(p => (p as PropertyWithOwner).ownerId === user.id)
			} else if (user.role === 'AGENT') {
				// For agents, return properties they manage
				// In real implementation, query property_agents table
				return mockProperties.filter(p => p.tenantId === user.tenantId)
			}
			return []
		},
	},

	// Subscription resolvers (placeholder)
	Subscription: {
		propertyUpdated: {
			// This will be implemented when we add SSE subscriptions
			subscribe: () => {
				throw new Error('Subscriptions not yet implemented')
			},
		},

		workOrderStatusChanged: {
			subscribe: () => {
				throw new Error('Subscriptions not yet implemented')
			},
		},
	},
}