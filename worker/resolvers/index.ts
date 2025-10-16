/**
 * Combined GraphQL Resolvers
 *
 * This file aggregates all domain-specific resolvers into a single resolver map
 * that can be used with GraphQL Yoga.
 */

// Import query resolvers
import { authQueries, authMutations, userFieldResolvers } from './auth'
import { propertyQueries, propertyMutations, propertyFieldResolvers } from './properties'
import {
	serviceQueries,
	serviceMutations,
	propertyServiceFieldResolvers,
} from './services'
import {
	workOrderQueries,
	workOrderMutations,
	workOrderFieldResolvers,
} from './work-orders'
import { invoiceQueries, invoiceMutations, invoiceFieldResolvers } from './invoices'
import {
	contractQueries,
	contractMutations,
	warrantyQueries,
	warrantyMutations,
	contractFieldResolvers,
	warrantyFieldResolvers,
} from './contracts-warranties'
import {
	assetQueries,
	assetMutations,
	assetFieldResolvers,
	assetServiceRecordFieldResolvers,
} from './assets'
import {
	vendorQueries,
	vendorMutations,
	vendorFieldResolvers,
	vendorReviewFieldResolvers,
	rfqFieldResolvers,
} from './vendors'
import {
	projectQueries,
	projectMutations,
	projectFieldResolvers,
	quotationFieldResolvers,
} from './projects'
import {
	announcementQueries,
	announcementMutations,
	announcementFieldResolvers,
	calendarQueries,
	permissionQueries,
	permissionMutations,
	dashboardQueries,
} from './misc'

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
