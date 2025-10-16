/**
 * Miscellaneous Resolvers (Announcements, Calendar, Permissions, Dashboard)
 * These are grouped together as they're smaller feature domains
 */

import type { GraphQLContext } from '../types'
import {
	mockAnnouncements,
	mockPermissions,
	mockUsers,
	mockProperties,
	mockWorkOrders,
	mockInvoices,
	mockPropertyServices,
	mockAssets,
} from './mock-data'

// ============================================
// ANNOUNCEMENTS
// ============================================

export const announcementQueries = {
	announcement: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const announcement = mockAnnouncements.find(a => a.id === id)

		if (!announcement) {
			throw new Error('Announcement not found')
		}

		return announcement
	},

	announcements: (_, { category }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		let announcements = mockAnnouncements

		if (category) {
			announcements = announcements.filter(a => a.category === category)
		}

		// Filter by target audience
		// TODO: Implement proper audience filtering

		return announcements
	},
}

export const announcementMutations = {
	createAnnouncement: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Only admins can create announcements
		if (context.user.role !== 'ADMIN') {
			throw new Error('Unauthorized: Only admins can create announcements')
		}

		const newAnnouncement = {
			id: `ann-${mockAnnouncements.length + 1}`,
			title: input.title,
			content: input.content,
			category: input.category,
			priority: input.priority,
			authorId: context.user.id,
			targetAudience: input.targetAudience,
			scheduledDate: input.scheduledDate || null,
			publishedDate: input.scheduledDate || new Date(),
			expiryDate: input.expiryDate || null,
			attachments: [], // TODO: Handle file uploads
			readBy: [],
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockAnnouncements.push(newAnnouncement)

		return newAnnouncement
	},

	markAnnouncementRead: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const announcement = mockAnnouncements.find(a => a.id === id)

		if (!announcement) {
			throw new Error('Announcement not found')
		}

		if (!announcement.readBy.includes(context.user.id)) {
			announcement.readBy.push(context.user.id)
		}

		return announcement
	},
}

// Field resolvers for Announcement type
export const announcementFieldResolvers = {
	author: (announcement) => {
		return mockUsers.find(u => u.id === announcement.authorId)
	},
}

// ============================================
// CALENDAR
// ============================================

export const calendarQueries = {
	calendarEvents: (_, { filter }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const events: any[] = []

		// Aggregate events from various sources
		const { dateFrom, dateTo, propertyId, types } = filter

		// Task due dates & alerts
		const { mockProjectTasks } = require('./mock-data')
		mockProjectTasks.forEach((task: any) => {
			if (task.dueDate) {
				events.push({
					id: `task-due-${task.id}`,
					title: task.title,
					type: 'task-due',
					date: task.dueDate,
					endDate: null,
					description: task.body || null,
					propertyId: null,
					relatedId: task.id,
					color: '#3b82f6',
					icon: 'checkbox',
					urgency: task.priority,
				})
			}

			task.alerts?.forEach((alert: any) => {
				events.push({
					id: `task-alert-${alert.id}`,
					title: `Alert: ${task.title}`,
					type: 'task-alert',
					date: alert.date,
					endDate: null,
					description: alert.note,
					propertyId: null,
					relatedId: task.id,
					color: '#f59e0b',
					icon: 'bell',
					urgency: 'normal',
				})
			})
		})

		// Warranty expirations
		const { mockWarranties } = require('./mock-data')
		mockWarranties.forEach((warranty: any) => {
			events.push({
				id: `warranty-exp-${warranty.id}`,
				title: `Warranty Expiry: ${warranty.itemDescription}`,
				type: 'warranty-expiry',
				date: warranty.endDate,
				endDate: null,
				description: `${warranty.provider} warranty expires`,
				propertyId: warranty.propertyId,
				relatedId: warranty.id,
				color: '#ef4444',
				icon: 'shield',
				urgency: 'high',
			})
		})

		// Service schedules (mock some)
		mockPropertyServices.forEach((ps: any) => {
			if (ps.nextBillingDate) {
				events.push({
					id: `service-billing-${ps.id}`,
					title: 'Service Billing Due',
					type: 'service-billing',
					date: ps.nextBillingDate,
					endDate: null,
					description: `Billing for ${ps.serviceId}`,
					propertyId: ps.propertyId,
					relatedId: ps.id,
					color: '#8b5cf6',
					icon: 'dollar-sign',
					urgency: 'normal',
				})
			}
		})

		// Contract renewals
		const { mockContracts } = require('./mock-data')
		mockContracts.forEach((contract: any) => {
			if (contract.renewalDate) {
				events.push({
					id: `contract-renewal-${contract.id}`,
					title: `Contract Renewal: ${contract.title}`,
					type: 'contract-renewal',
					date: contract.renewalDate,
					endDate: null,
					description: 'Contract renewal date',
					propertyId: contract.propertyId,
					relatedId: contract.id,
					color: '#06b6d4',
					icon: 'file-text',
					urgency: 'normal',
				})
			}
		})

		// Filter events by date range
		let filteredEvents = events.filter(e =>
			e.date >= dateFrom && e.date <= dateTo
		)

		// Filter by property
		if (propertyId) {
			filteredEvents = filteredEvents.filter(e =>
				e.propertyId === propertyId || e.propertyId === null
			)
		}

		// Filter by types
		if (types && types.length > 0) {
			filteredEvents = filteredEvents.filter(e =>
				types.includes(e.type)
			)
		}

		// Sort by date
		filteredEvents.sort((a, b) => a.date.getTime() - b.date.getTime())

		return filteredEvents
	},
}

// ============================================
// PERMISSIONS
// ============================================

export const permissionQueries = {
	myPermissions: (_, __, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		return mockPermissions.filter(p => p.userId === context.user.id)
	},

	checkPermission: (_, { propertyId, permission }, context: GraphQLContext) => {
		if (!context.user) {
			return {
				hasPermission: false,
				reason: 'Not authenticated',
			}
		}

		// Admin has all permissions
		if (context.user.role === 'ADMIN') {
			return {
				hasPermission: true,
				reason: 'Admin role',
			}
		}

		// Check if user has the permission
		const hasPermission = mockPermissions.some(p =>
			p.userId === context.user.id &&
			p.permission === permission &&
			(p.propertyId === propertyId || p.propertyId === null) &&
			(p.expiresAt === null || p.expiresAt > new Date())
		)

		return {
			hasPermission,
			reason: hasPermission ? 'Permission granted' : 'Permission not found',
		}
	},
}

export const permissionMutations = {
	grantPermission: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Only admins can grant permissions
		if (context.user.role !== 'ADMIN') {
			throw new Error('Unauthorized: Only admins can grant permissions')
		}

		const newPermission = {
			id: `perm-${mockPermissions.length + 1}`,
			userId: input.userId,
			propertyId: input.propertyId || null,
			permission: input.permission,
			grantedBy: context.user.id,
			grantedAt: new Date(),
			expiresAt: input.expiresAt || null,
		}

		mockPermissions.push(newPermission)

		return newPermission
	},

	revokePermission: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Only admins can revoke permissions
		if (context.user.role !== 'ADMIN') {
			throw new Error('Unauthorized: Only admins can revoke permissions')
		}

		const index = mockPermissions.findIndex(p => p.id === id)

		if (index === -1) {
			throw new Error('Permission not found')
		}

		mockPermissions.splice(index, 1)

		return true
	},
}

// ============================================
// DASHBOARD
// ============================================

export const dashboardQueries = {
	propertyDashboard: (_, { propertyId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const property = mockProperties.find(p => p.id === propertyId)

		if (!property) {
			throw new Error('Property not found')
		}

		// TODO: Check user has access

		// Get work orders
		const workOrders = mockWorkOrders.filter(wo => wo.propertyId === propertyId)
		const recentWorkOrders = workOrders
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
			.slice(0, 5)

		// Get invoices
		const invoices = mockInvoices.filter(inv => inv.propertyId === propertyId)
		const overdueInvoices = invoices.filter(inv =>
			inv.status !== 'PAID' && inv.dueDate < new Date()
		)

		// Get services
		const services = mockPropertyServices.filter(ps => ps.propertyId === propertyId)

		// Get assets
		const assets = mockAssets.filter(a => a.propertyId === propertyId)

		// Get recent announcements
		const recentAnnouncements = mockAnnouncements
			.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
			.slice(0, 3)

		return {
			property,
			recentWorkOrders,
			workOrdersCount: workOrders.length,
			stats: {
				totalWorkOrders: workOrders.length,
				openWorkOrders: workOrders.filter(wo =>
					['SUBMITTED', 'ACKNOWLEDGED', 'IN_PROGRESS'].includes(wo.status)
				).length,
				completedWorkOrders: workOrders.filter(wo =>
					wo.status === 'COMPLETED'
				).length,
				totalInvoices: invoices.length,
				paidInvoices: invoices.filter(inv => inv.status === 'PAID').length,
				overdueInvoices: overdueInvoices.length,
				activeServices: services.filter(s => s.status === 'ACTIVE').length,
				totalAssets: assets.length,
			},
			upcomingServices: [], // TODO: Implement service events
			overdueInvoices,
			recentAnnouncements,
		}
	},
}
