/**
 * Work Orders Resolvers
 * GraphQL IDs: workorder-query-list, workorder-mutation-create
 */

import type { GraphQLContext } from '../types'
import { mockWorkOrders, mockUsers, mockProperties } from './mock-data'

export const workOrderQueries = {
	// workorder-query-by-id
	workOrder: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const workOrder = mockWorkOrders.find(wo => wo.id === id)

		if (!workOrder) {
			throw new Error('Work order not found')
		}

		// TODO: Check user has access to property

		return workOrder
	},

	// workorder-query-list
	workOrders: (_, { propertyId, filter }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		let workOrders = mockWorkOrders

		// Filter by property if provided
		if (propertyId) {
			workOrders = workOrders.filter(wo => wo.propertyId === propertyId)
		}

		// Apply filters
		if (filter) {
			if (filter.status) {
				workOrders = workOrders.filter(wo => wo.status === filter.status)
			}
			if (filter.priority) {
				workOrders = workOrders.filter(wo => wo.priority === filter.priority)
			}
			if (filter.category) {
				workOrders = workOrders.filter(wo => wo.category === filter.category)
			}
		}

		return workOrders
	},
}

export const workOrderMutations = {
	// workorder-mutation-create
	createWorkOrder: async (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Validate property exists
		const property = mockProperties.find(p => p.id === input.propertyId)
		if (!property) {
			throw new Error('Property not found')
		}

		// TODO: Check user has permission to submit work orders

		// Generate reference number
		const year = new Date().getFullYear()
		const nextNumber = mockWorkOrders.length + 1
		const referenceNumber = `WO-${year}-${String(nextNumber).padStart(3, '0')}`

		const newWorkOrder = {
			id: `wo-${nextNumber}`,
			referenceNumber,
			propertyId: input.propertyId,
			title: input.title,
			description: input.description,
			category: input.category,
			priority: input.priority,
			status: 'SUBMITTED',
			submittedById: context.user.id,
			assignedToId: null,
			preferredDate: input.preferredDate || null,
			scheduledDate: null,
			completedDate: null,
			estimatedCost: null,
			actualCost: null,
			images: [], // TODO: Handle image uploads
			notes: null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockWorkOrders.push(newWorkOrder)

		return newWorkOrder
	},

	// Update work order status
	updateWorkOrderStatus: (_, { id, status }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const workOrder = mockWorkOrders.find(wo => wo.id === id)

		if (!workOrder) {
			throw new Error('Work order not found')
		}

		// TODO: Check permissions (only admin/agent can update status)

		workOrder.status = status
		workOrder.updatedAt = new Date()

		if (status === 'COMPLETED') {
			workOrder.completedDate = new Date()
		}

		return workOrder
	},

	// Upload work order image
	uploadWorkOrderImage: async (_, { workOrderId, file }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const workOrder = mockWorkOrders.find(wo => wo.id === workOrderId)

		if (!workOrder) {
			throw new Error('Work order not found')
		}

		// TODO: Upload to R2

		const imageUrl = `https://r2.example.com/work-orders/${workOrderId}/${Date.now()}.jpg`
		workOrder.images.push(imageUrl)

		return imageUrl
	},
}

// Field resolvers for WorkOrder type
export const workOrderFieldResolvers = {
	submittedBy: (workOrder) => {
		return mockUsers.find(u => u.id === workOrder.submittedById)
	},

	assignedTo: (workOrder) => {
		if (!workOrder.assignedToId) return null
		return mockUsers.find(u => u.id === workOrder.assignedToId) || null
	},

	property: (workOrder) => {
		return mockProperties.find(p => p.id === workOrder.propertyId)
	},
}
