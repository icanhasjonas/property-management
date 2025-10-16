/**
 * Services & Subscriptions Resolvers
 * GraphQL IDs: service-query-catalog, service-query-property-subscriptions,
 *              service-query-schedules, service-query-events,
 *              service-mutation-subscribe, service-mutation-unsubscribe
 */

import type { GraphQLContext } from '../types'
import { mockServices, mockPropertyServices } from './mock-data'

export const serviceQueries = {
	// service-query-catalog
	services: (_, { propertyType }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		let services = mockServices.filter(s => s.isVisible)

		// Filter by property type if provided
		if (propertyType) {
			services = services.filter(s =>
				s.availableForTypes.includes(propertyType)
			)
		}

		// Filter admin-only services
		if (context.user.role !== 'ADMIN') {
			services = services.filter(s => !s.adminOnly)
		}

		return services
	},

	// Single service by ID
	service: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const service = mockServices.find(s => s.id === id)

		if (!service) {
			throw new Error('Service not found')
		}

		// Check visibility
		if (!service.isVisible && context.user.role !== 'ADMIN') {
			throw new Error('Service not available')
		}

		return service
	},

	// service-query-property-subscriptions
	propertyServices: (_, { propertyId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Check user has access to property

		return mockPropertyServices.filter(ps => ps.propertyId === propertyId)
	},

	// service-query-schedules
	serviceSchedules: (_, { propertyId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Implement service schedules
		// For now, return empty array
		return []
	},

	// service-query-events
	serviceEvents: (_, { propertyId, filter }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Implement service events
		// For now, return empty array
		return []
	},
}

export const serviceMutations = {
	// service-mutation-subscribe
	subscribeToService: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Check user has access to property
		// TODO: Validate service exists and is available
		// TODO: Handle approval workflow if required

		const service = mockServices.find(s => s.id === input.serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const tier = service.tiers.find(t => t.id === input.tierId) || null

		const newSubscription = {
			id: `ps-${mockPropertyServices.length + 1}`,
			propertyId: input.propertyId,
			serviceId: input.serviceId,
			tierId: input.tierId || null,
			status: service.approvalRequired ? 'PENDING_APPROVAL' : 'ACTIVE',
			customConfiguration: input.customConfiguration || null,
			startDate: new Date(),
			endDate: null,
			nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
			currentRate: tier?.price || service.basePricing.baseAmount,
			billingFrequency: service.billingFrequency,
			lastBilledAmount: null,
			lastBilledDate: null,
			notes: input.notes || null,
			approvedBy: service.approvalRequired ? null : context.user.id,
			approvedAt: service.approvalRequired ? null : new Date(),
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockPropertyServices.push(newSubscription)

		return newSubscription
	},

	// service-mutation-unsubscribe
	unsubscribeFromService: (_, { id, reason }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const subscription = mockPropertyServices.find(ps => ps.id === id)

		if (!subscription) {
			throw new Error('Subscription not found')
		}

		// TODO: Check user has access to property

		subscription.status = 'PENDING_CANCELLATION'
		subscription.notes = reason || 'Cancellation requested'
		subscription.updatedAt = new Date()

		return subscription
	},

	// Rate a completed service event
	rateServiceEvent: (_, { id, rating, comment }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Implement service event rating
		// For now, return mock response
		return {
			id,
			propertyServiceId: 'ps-1',
			service: mockServices[0],
			status: 'COMPLETED',
			scheduledDate: new Date(),
			actualDate: new Date(),
			duration: 120,
			technicianNotes: 'Service completed successfully',
			userRating: rating,
			completionPhotos: [],
			originalDate: null,
			rescheduleReason: null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}
	},
}

// Field resolvers for PropertyService type
export const propertyServiceFieldResolvers = {
	service: (propertyService) => {
		return mockServices.find(s => s.id === propertyService.serviceId)
	},

	tier: (propertyService) => {
		if (!propertyService.tierId) return null

		const service = mockServices.find(s => s.id === propertyService.serviceId)
		if (!service) return null

		return service.tiers.find(t => t.id === propertyService.tierId) || null
	},
}
