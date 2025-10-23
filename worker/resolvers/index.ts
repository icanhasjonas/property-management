/**
 * Combined GraphQL Resolvers
 *
 * This file aggregates all domain-specific resolvers into a single resolver map
 * that can be used with GraphQL Yoga.
 */

import { assetFieldResolvers, assetMutations, assetQueries, assetServiceRecordFieldResolvers } from './assets'
// Import query resolvers
import { authMutations, authQueries, userFieldResolvers } from './auth'
import {
	contractFieldResolvers,
	contractMutations,
	contractQueries,
	warrantyFieldResolvers,
	warrantyMutations,
	warrantyQueries,
} from './contracts-warranties'
import { invoiceFieldResolvers, invoiceMutations, invoiceQueries } from './invoices'
import {
	announcementFieldResolvers,
	announcementMutations,
	announcementQueries,
	calendarQueries,
	dashboardQueries,
	permissionMutations,
	permissionQueries,
} from './misc'
import { projectFieldResolvers, projectMutations, projectQueries, quotationFieldResolvers } from './projects'
import { propertyFieldResolvers, propertyMutations, propertyQueries } from './properties'
import { propertyServiceFieldResolvers, serviceMutations, serviceQueries } from './services'
import {
	rfqFieldResolvers,
	vendorFieldResolvers,
	vendorMutations,
	vendorQueries,
	vendorReviewFieldResolvers,
} from './vendors'
import { workOrderFieldResolvers, workOrderMutations, workOrderQueries } from './work-orders'

// Custom scalars
const dateScalar = {
	Date: {
		serialize(value: Date) {
			return value.toISOString()
		},
		parseValue(value: string) {
			return new Date(value)
		},
		parseLiteral(ast: any) {
			if (ast.kind === 'StringValue') {
				return new Date(ast.value)
			}
			return null
		},
	},
}

const jsonScalar = {
	JSON: {
		serialize(value: any) {
			return value
		},
		parseValue(value: any) {
			return value
		},
		parseLiteral(ast: any) {
			if (ast.kind === 'ObjectValue') {
				return ast.value
			}
			return null
		},
	},
}

// Combine all resolvers
export const resolvers = {
	// Custom scalars
	...dateScalar,
	...jsonScalar,

	// Queries
	Query: {
		// Authentication & Users
		...authQueries,

		// Properties
		...propertyQueries,

		// Services
		...serviceQueries,

		// Work Orders
		...workOrderQueries,

		// Invoices
		...invoiceQueries,

		// Contracts & Warranties
		...contractQueries,
		...warrantyQueries,

		// Assets
		...assetQueries,

		// Vendors
		...vendorQueries,

		// Projects
		...projectQueries,

		// Announcements
		...announcementQueries,

		// Calendar
		...calendarQueries,

		// Permissions
		...permissionQueries,

		// Dashboard
		...dashboardQueries,
	},

	// Mutations
	Mutation: {
		// Authentication
		...authMutations,

		// Properties
		...propertyMutations,

		// Services
		...serviceMutations,

		// Work Orders
		...workOrderMutations,

		// Invoices
		...invoiceMutations,

		// Contracts & Warranties
		...contractMutations,
		...warrantyMutations,

		// Assets
		...assetMutations,

		// Vendors
		...vendorMutations,

		// Projects
		...projectMutations,

		// Announcements
		...announcementMutations,

		// Permissions
		...permissionMutations,
	},

	// Subscriptions (placeholder for now)
	Subscription: {
		propertyUpdated: {
			subscribe: () => {
				throw new Error('Subscriptions not yet implemented')
			},
		},
		workOrderStatusChanged: {
			subscribe: () => {
				throw new Error('Subscriptions not yet implemented')
			},
		},
		newInvoice: {
			subscribe: () => {
				throw new Error('Subscriptions not yet implemented')
			},
		},
		serviceAlert: {
			subscribe: () => {
				throw new Error('Subscriptions not yet implemented')
			},
		},
		newAnnouncement: {
			subscribe: () => {
				throw new Error('Subscriptions not yet implemented')
			},
		},
	},

	// Field resolvers for complex types
	User: userFieldResolvers,
	Property: propertyFieldResolvers,
	PropertyService: propertyServiceFieldResolvers,
	WorkOrder: workOrderFieldResolvers,
	Invoice: invoiceFieldResolvers,
	Contract: contractFieldResolvers,
	Warranty: warrantyFieldResolvers,
	Asset: assetFieldResolvers,
	AssetServiceRecord: assetServiceRecordFieldResolvers,
	Vendor: vendorFieldResolvers,
	VendorReview: vendorReviewFieldResolvers,
	RFQ: rfqFieldResolvers,
	Project: projectFieldResolvers,
	Quotation: quotationFieldResolvers,
	Announcement: announcementFieldResolvers,
}
