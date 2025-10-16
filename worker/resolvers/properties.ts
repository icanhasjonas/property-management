/**
 * Properties Resolvers
 * GraphQL IDs: property-query-list, property-query-by-id,
 *              property-mutation-update, property-mutation-upload-image
 */

import type { GraphQLContext } from '../types'
import { mockProperties, mockUsers } from './mock-data'

export const propertyQueries = {
	// property-query-by-id
	property: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const property = mockProperties.find(p =>
			p.id === id && p.tenantId === context.tenant?.id
		)

		if (!property) {
			throw new Error('Property not found')
		}

		// Check user has access to this property
		const hasAccess =
			context.user.role === 'ADMIN' ||
			property.ownerId === context.user.id ||
			context.user.role === 'AGENT'

		if (!hasAccess) {
			throw new Error('Unauthorized: You do not have access to this property')
		}

		return property
	},

	// property-query-list
	properties: (_, { filter }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		let properties = mockProperties.filter(p =>
			p.tenantId === context.tenant?.id
		)

		// Filter by user role
		if (context.user.role === 'OWNER') {
			properties = properties.filter(p => p.ownerId === context.user.id)
		}
		// Agents and Admins see all properties in tenant

		// Apply filters
		if (filter) {
			if (filter.type) {
				properties = properties.filter(p => p.type === filter.type)
			}
			if (filter.status) {
				properties = properties.filter(p => p.status === filter.status)
			}
			if (filter.hasPool !== undefined) {
				properties = properties.filter(p =>
					filter.hasPool ? p.pool !== null : p.pool === null
				)
			}
			if (filter.rentalEnabled !== undefined) {
				properties = properties.filter(p =>
					p.rental.enabled === filter.rentalEnabled
				)
			}
		}

		return properties
	},
}

export const propertyMutations = {
	// property-mutation-update
	updateProperty: (_, { id, input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const property = mockProperties.find(p =>
			p.id === id && p.tenantId === context.tenant?.id
		)

		if (!property) {
			throw new Error('Property not found')
		}

		// Check permissions
		const hasAccess =
			context.user.role === 'ADMIN' ||
			property.ownerId === context.user.id

		if (!hasAccess) {
			throw new Error('Unauthorized: You do not have permission to update this property')
		}

		// Update fields
		if (input.displayName !== undefined) {
			property.displayName = input.displayName
		}
		if (input.description !== undefined) {
			property.description = input.description
		}
		if (input.roomDescriptions !== undefined) {
			property.roomDescriptions = input.roomDescriptions
		}
		if (input.amenities !== undefined) {
			property.amenities = input.amenities
		}

		property.updatedAt = new Date()

		return property
	},

	// property-mutation-upload-image
	uploadPropertyImage: async (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const property = mockProperties.find(p =>
			p.id === input.propertyId && p.tenantId === context.tenant?.id
		)

		if (!property) {
			throw new Error('Property not found')
		}

		// Check permissions
		const hasAccess =
			context.user.role === 'ADMIN' ||
			property.ownerId === context.user.id

		if (!hasAccess) {
			throw new Error('Unauthorized: You do not have permission to upload images')
		}

		// In production, this would:
		// 1. Upload file to R2
		// 2. Generate optimized versions
		// 3. Store metadata in database

		const newImage = {
			id: `img-${Date.now()}`,
			category: input.category,
			roomName: input.roomName || null,
			url: `https://r2.example.com/properties/${input.propertyId}/${Date.now()}.jpg`,
			caption: input.caption || null,
			displayOrder: input.displayOrder || property.images.length + 1,
			uploadedAt: new Date(),
		}

		property.images.push(newImage)

		return newImage
	},
}

// Field resolvers for Property type
export const propertyFieldResolvers = {
	owner: (property) => {
		return mockUsers.find(u => u.id === property.ownerId) || null
	},

	agents: (property) => {
		// In production, query property_agents join table
		// For now, return agent if rental is enabled and agentId is set
		if (property.rental?.enabled && property.rental.agentId) {
			const agent = mockUsers.find(u => u.id === property.rental.agentId)
			return agent ? [agent] : []
		}
		return []
	},

	services: (property) => {
		const { mockPropertyServices } = require('./mock-data')
		return mockPropertyServices.filter(ps => ps.propertyId === property.id)
	},

	workOrders: (property) => {
		const { mockWorkOrders } = require('./mock-data')
		return mockWorkOrders.filter(wo => wo.propertyId === property.id)
	},

	recentWorkOrders: (property, { limit = 5 }) => {
		const { mockWorkOrders } = require('./mock-data')
		return mockWorkOrders
			.filter(wo => wo.propertyId === property.id)
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
			.slice(0, limit)
	},

	invoices: (property) => {
		const { mockInvoices } = require('./mock-data')
		return mockInvoices.filter(inv => inv.propertyId === property.id)
	},

	contracts: (property) => {
		const { mockContracts } = require('./mock-data')
		return mockContracts.filter(c => c.propertyId === property.id)
	},

	warranties: (property) => {
		const { mockWarranties } = require('./mock-data')
		return mockWarranties.filter(w => w.propertyId === property.id)
	},

	assets: (property) => {
		const { mockAssets } = require('./mock-data')
		return mockAssets.filter(a => a.propertyId === property.id)
	},
}
