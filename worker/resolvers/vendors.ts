/**
 * Vendors & RFQs Resolvers
 * GraphQL IDs: vendor-query-list, vendor-mutation-create,
 *              rfq-mutation-create, vendor-mutation-submit-review
 */

import type { GraphQLContext } from '../types'
import { mockProperties, mockUsers, mockVendors } from './mock-data'

// Mock RFQs (not in mock-data yet)
const mockRFQs: any[] = []

export const vendorQueries = {
	vendor: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const vendor = mockVendors.find(v => v.id === id)

		if (!vendor) {
			throw new Error('Vendor not found')
		}

		return vendor
	},

	vendors: (_, { category, registrationType }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		let vendors = mockVendors

		if (category) {
			vendors = vendors.filter(v => v.categories.includes(category))
		}

		if (registrationType) {
			vendors = vendors.filter(v => v.registrationType === registrationType)
		}

		return vendors
	},

	rfq: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const rfq = mockRFQs.find(r => r.id === id)

		if (!rfq) {
			throw new Error('RFQ not found')
		}

		return rfq
	},

	rfqs: (_, { propertyId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		if (propertyId) {
			return mockRFQs.filter(r => r.propertyId === propertyId)
		}

		return mockRFQs
	},
}

export const vendorMutations = {
	createVendor: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Only admins can create registered vendors
		if (input.registrationType === 'REGISTERED' && context.user.role !== 'ADMIN') {
			throw new Error('Unauthorized: Only admins can create registered vendors')
		}

		const newVendor = {
			id: `vendor-${mockVendors.length + 1}`,
			registrationType: input.registrationType,
			name: input.name,
			categories: input.categories,
			description: input.description || null,
			contactName: input.contactName,
			email: input.email,
			phone: input.phone,
			emergencyPhone: input.emergencyPhone || null,
			website: input.website || null,
			address: input.address || null,
			serviceAreas: input.serviceAreas || [],
			credentials: [],
			rating: null,
			acceptsRFQ: input.acceptsRFQ || false,
			averageResponseTime: null,
			insurancePolicyNumber: input.insurancePolicyNumber || null,
			insuranceExpiry: input.insuranceExpiry || null,
			reviews: [],
			scopeNotes: input.scopeNotes || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockVendors.push(newVendor)

		return newVendor
	},

	submitVendorReview: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const vendor = mockVendors.find(v => v.id === input.vendorId)

		if (!vendor) {
			throw new Error('Vendor not found')
		}

		const newReview = {
			id: `review-${Date.now()}`,
			vendorId: input.vendorId,
			reviewerId: context.user.id,
			reviewer: context.user,
			rating: input.rating,
			quality: input.quality,
			timeliness: input.timeliness,
			communication: input.communication,
			value: input.value,
			comment: input.comment || null,
			workOrderId: input.workOrderId || null,
			createdAt: new Date(),
		}

		vendor.reviews.push(newReview)

		// Recalculate vendor rating
		const reviews = vendor.reviews
		const count = reviews.length
		const overall = reviews.reduce((sum, r) => sum + r.rating, 0) / count
		const quality = reviews.reduce((sum, r) => sum + r.quality, 0) / count
		const timeliness = reviews.reduce((sum, r) => sum + r.timeliness, 0) / count
		const communication = reviews.reduce((sum, r) => sum + r.communication, 0) / count
		const value = reviews.reduce((sum, r) => sum + r.value, 0) / count

		vendor.rating = {
			overall,
			count,
			quality,
			timeliness,
			communication,
			value,
		}

		return newReview
	},

	createRFQ: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Validate property exists
		const property = mockProperties.find(p => p.id === input.propertyId)
		if (!property) {
			throw new Error('Property not found')
		}

		const newRFQ = {
			id: `rfq-${mockRFQs.length + 1}`,
			rfqNumber: `RFQ-${Date.now()}`,
			propertyId: input.propertyId,
			property,
			title: input.title,
			description: input.description,
			category: input.category,
			serviceType: input.serviceType,
			urgency: input.urgency,
			preferredStartDate: input.preferredStartDate || null,
			budgetRange:
				input.budgetMin && input.budgetMax
					? {
							min: input.budgetMin,
							max: input.budgetMax,
							currency: 'THB',
						}
					: null,
			siteVisitRequired: input.siteVisitRequired,
			contactName: input.contactName,
			contactEmail: input.contactEmail,
			contactPhone: input.contactPhone,
			status: 'SUBMITTED',
			responses: [],
			selectedVendorId: null,
			notes: input.notes || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockRFQs.push(newRFQ)

		return newRFQ
	},
}

// Field resolvers for Vendor type
export const vendorFieldResolvers = {
	// Nothing needed here since reviews is already included in the vendor object
}

// Field resolvers for VendorReview type
export const vendorReviewFieldResolvers = {
	reviewer: review => {
		return mockUsers.find(u => u.id === review.reviewerId)
	},
}

// Field resolvers for RFQ type
export const rfqFieldResolvers = {
	property: rfq => {
		return mockProperties.find(p => p.id === rfq.propertyId)
	},
}
