/**
 * Contracts & Warranties Resolvers
 * GraphQL IDs: contract-query-list, contract-mutation-create,
 *              warranty-query-list, warranty-mutation-create, warranty-mutation-file-claim
 */

import type { GraphQLContext } from '../types'
import { mockContracts, mockWarranties, mockProperties } from './mock-data'

// ============================================
// CONTRACTS
// ============================================

export const contractQueries = {
	contract: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const contract = mockContracts.find(c => c.id === id)

		if (!contract) {
			throw new Error('Contract not found')
		}

		// TODO: Check user has access

		return contract
	},

	contracts: (_, { propertyId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		if (propertyId) {
			return mockContracts.filter(c => c.propertyId === propertyId)
		}

		return mockContracts
	},
}

export const contractMutations = {
	createContract: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Check permissions

		const newContract = {
			id: `contract-${mockContracts.length + 1}`,
			propertyId: input.propertyId || null,
			type: input.type,
			status: 'DRAFT',
			title: input.title,
			description: input.description || null,
			parties: input.parties,
			startDate: input.startDate,
			endDate: input.endDate || null,
			renewalDate: null,
			autoRenew: input.autoRenew || false,
			terms: input.terms || null,
			value: input.value || null,
			currency: input.currency || 'THB',
			documents: [],
			notes: input.notes || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockContracts.push(newContract)

		return newContract
	},

	updateContract: (_, { id, input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const contract = mockContracts.find(c => c.id === id)

		if (!contract) {
			throw new Error('Contract not found')
		}

		// Update fields
		Object.assign(contract, input, { updatedAt: new Date() })

		return contract
	},
}

// ============================================
// WARRANTIES
// ============================================

export const warrantyQueries = {
	warranty: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const warranty = mockWarranties.find(w => w.id === id)

		if (!warranty) {
			throw new Error('Warranty not found')
		}

		// TODO: Check user has access

		return warranty
	},

	warranties: (_, { propertyId, assetId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		let warranties = mockWarranties

		if (propertyId) {
			warranties = warranties.filter(w => w.propertyId === propertyId)
		}

		if (assetId) {
			warranties = warranties.filter(w => w.assetId === assetId)
		}

		return warranties
	},
}

export const warrantyMutations = {
	createWarranty: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Check permissions

		const newWarranty = {
			id: `warranty-${mockWarranties.length + 1}`,
			propertyId: input.propertyId || null,
			assetId: input.assetId || null,
			type: input.type,
			status: 'ACTIVE',
			provider: input.provider,
			coverageType: input.coverageType,
			itemDescription: input.itemDescription,
			category: input.category || null,
			startDate: input.startDate,
			endDate: input.endDate,
			value: input.value || null,
			currency: input.currency || 'THB',
			policyNumber: input.policyNumber || null,
			contactName: input.contactName || null,
			contactEmail: input.contactEmail || null,
			contactPhone: input.contactPhone || null,
			documents: [],
			claims: [],
			notes: input.notes || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockWarranties.push(newWarranty)

		return newWarranty
	},

	fileWarrantyClaim: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const warranty = mockWarranties.find(w => w.id === input.warrantyId)

		if (!warranty) {
			throw new Error('Warranty not found')
		}

		// TODO: Check permissions

		const newClaim = {
			id: `claim-${Date.now()}`,
			warrantyId: input.warrantyId,
			claimNumber: `CLM-${Date.now()}`,
			status: 'SUBMITTED',
			description: input.description,
			claimDate: new Date(),
			resolvedDate: null,
			claimAmount: input.claimAmount || null,
			approvedAmount: null,
			notes: input.notes || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		warranty.claims.push(newClaim)
		warranty.status = 'CLAIMED'

		return newClaim
	},
}

// Field resolvers
export const contractFieldResolvers = {
	property: (contract) => {
		if (!contract.propertyId) return null
		return mockProperties.find(p => p.id === contract.propertyId) || null
	},
}

export const warrantyFieldResolvers = {
	property: (warranty) => {
		if (!warranty.propertyId) return null
		return mockProperties.find(p => p.id === warranty.propertyId) || null
	},

	asset: (warranty) => {
		if (!warranty.assetId) return null
		const { mockAssets } = require('./mock-data')
		return mockAssets.find(a => a.id === warranty.assetId) || null
	},
}
