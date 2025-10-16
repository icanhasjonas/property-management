/**
 * Assets Resolvers
 * GraphQL IDs: asset-query-list, asset-mutation-create,
 *              asset-mutation-add-service-record, asset-mutation-add-common-issue
 */

import type { GraphQLContext } from '../types'
import { mockAssets, mockProperties, mockVendors, mockWarranties } from './mock-data'

export const assetQueries = {
	asset: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const asset = mockAssets.find(a => a.id === id)

		if (!asset) {
			throw new Error('Asset not found')
		}

		// TODO: Check user has access to property

		return asset
	},

	assets: (_, { propertyId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		return mockAssets.filter(a => a.propertyId === propertyId)
	},
}

export const assetMutations = {
	createAsset: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Check permissions

		const newAsset = {
			id: `asset-${mockAssets.length + 1}`,
			propertyId: input.propertyId,
			category: input.category,
			name: input.name,
			manufacturer: input.manufacturer || null,
			model: input.model || null,
			serialNumber: input.serialNumber || null,
			purchaseDate: input.purchaseDate || null,
			purchasePrice: input.purchasePrice || null,
			installDate: input.installDate || null,
			warrantyId: input.warrantyId || null,
			location: input.location || null,
			operationalStatus: input.operationalStatus,
			lastServiceDate: null,
			nextServiceDate: null,
			serviceHistory: [],
			totalServiceCost: 0,
			vendorId: input.vendorId || null,
			vendor: null,
			serviceAgreements: [],
			specifications: input.specifications || {},
			manuals: [],
			photos: [],
			notes: input.notes || null,
			commonIssues: [],
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockAssets.push(newAsset)

		return newAsset
	},

	addAssetServiceRecord: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const asset = mockAssets.find(a => a.id === input.assetId)

		if (!asset) {
			throw new Error('Asset not found')
		}

		// TODO: Check permissions

		const newRecord = {
			id: `svc-${Date.now()}`,
			assetId: input.assetId,
			date: input.date,
			description: input.description,
			cost: input.cost,
			vendorId: input.vendorId || null,
			vendor: null,
			technicianName: input.technicianName || null,
			partsReplaced: input.partsReplaced || [],
			wasWarrantyWork: input.wasWarrantyWork || false,
			nextServiceDue: input.nextServiceDue || null,
			notes: input.notes || null,
			createdAt: new Date(),
		}

		asset.serviceHistory.push(newRecord)
		asset.totalServiceCost += input.cost
		asset.lastServiceDate = input.date
		if (input.nextServiceDue) {
			asset.nextServiceDate = input.nextServiceDue
		}
		asset.updatedAt = new Date()

		return newRecord
	},

	addAssetCommonIssue: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const asset = mockAssets.find(a => a.id === input.assetId)

		if (!asset) {
			throw new Error('Asset not found')
		}

		// TODO: Check permissions

		const newIssue = {
			id: `issue-${Date.now()}`,
			assetId: input.assetId,
			issue: input.issue,
			symptoms: input.symptoms,
			causes: input.causes,
			solutions: input.solutions,
			preventiveMeasures: input.preventiveMeasures || [],
			estimatedCost: input.estimatedCost || null,
			urgency: input.urgency || null,
			addedAt: new Date(),
		}

		asset.commonIssues.push(newIssue)
		asset.updatedAt = new Date()

		return newIssue
	},
}

// Field resolvers for Asset type
export const assetFieldResolvers = {
	property: (asset) => {
		return mockProperties.find(p => p.id === asset.propertyId)
	},

	warranty: (asset) => {
		if (!asset.warrantyId) return null
		return mockWarranties.find(w => w.id === asset.warrantyId) || null
	},

	vendor: (asset) => {
		if (!asset.vendorId) return null
		return mockVendors.find(v => v.id === asset.vendorId) || null
	},
}

// Field resolvers for AssetServiceRecord type
export const assetServiceRecordFieldResolvers = {
	vendor: (record) => {
		if (!record.vendorId) return null
		return mockVendors.find(v => v.id === record.vendorId) || null
	},
}
