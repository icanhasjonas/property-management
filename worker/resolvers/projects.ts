/**
 * Projects & Tasks Resolvers
 * GraphQL IDs: project-query-list, project-mutation-create,
 *              project-mutation-add-task, project-mutation-update-task
 */

import type { GraphQLContext } from '../types'
import { mockProjects, mockProjectTasks, mockProperties, mockVendors } from './mock-data'

// Mock Quotations (not in mock-data yet)
const mockQuotations: any[] = []

export const projectQueries = {
	project: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const project = mockProjects.find(p => p.id === id)

		if (!project) {
			throw new Error('Project not found')
		}

		// TODO: Check user has access to property

		return project
	},

	projects: (_, { propertyId }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		return mockProjects.filter(p => p.propertyId === propertyId)
	},

	projectTask: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const task = mockProjectTasks.find(t => t.id === id)

		if (!task) {
			throw new Error('Task not found')
		}

		return task
	},

	quotation: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const quotation = mockQuotations.find(q => q.id === id)

		if (!quotation) {
			throw new Error('Quotation not found')
		}

		return quotation
	},
}

export const projectMutations = {
	createProject: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// TODO: Check permissions

		const newProject = {
			id: `project-${mockProjects.length + 1}`,
			propertyId: input.propertyId,
			name: input.name,
			description: input.description || null,
			status: 'PLANNING',
			startDate: input.startDate || null,
			endDate: input.endDate || null,
			budget: input.budget || null,
			currency: input.currency || 'THB',
			tasks: [],
			quotations: [],
			notes: input.notes || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockProjects.push(newProject)

		return newProject
	},

	createProjectTask: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const project = mockProjects.find(p => p.id === input.projectId)

		if (!project) {
			throw new Error('Project not found')
		}

		// TODO: Check permissions

		const newTask = {
			id: `task-${mockProjectTasks.length + 1}`,
			projectId: input.projectId,
			title: input.title,
			body: input.body || null,
			status: input.status || 'TODO',
			priority: input.priority || 'MEDIUM',
			dueDate: input.dueDate || null,
			estimatedHours: input.estimatedHours || null,
			actualHours: null,
			assignees: input.assignees || [],
			dependencies: input.dependencies || [],
			tags: input.tags || [],
			checklist: [],
			alerts: [],
			attachments: [],
			quotationId: input.quotationId || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockProjectTasks.push(newTask)

		return newTask
	},

	updateProjectTask: (_, { id, input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const task = mockProjectTasks.find(t => t.id === id)

		if (!task) {
			throw new Error('Task not found')
		}

		// TODO: Check permissions

		// Update fields
		Object.assign(task, input, { updatedAt: new Date() })

		return task
	},

	updateTaskChecklist: (_, { taskId, checklist }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const task = mockProjectTasks.find(t => t.id === taskId)

		if (!task) {
			throw new Error('Task not found')
		}

		// TODO: Check permissions

		task.checklist = checklist
		task.updatedAt = new Date()

		return task
	},

	updateTaskAlerts: (_, { taskId, alerts }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const task = mockProjectTasks.find(t => t.id === taskId)

		if (!task) {
			throw new Error('Task not found')
		}

		// TODO: Check permissions

		task.alerts = alerts
		task.updatedAt = new Date()

		return task
	},

	createQuotation: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Validate vendor exists
		const vendor = mockVendors.find(v => v.id === input.vendorId)
		if (!vendor) {
			throw new Error('Vendor not found')
		}

		// Calculate totals
		const subtotal = input.lineItems.reduce((sum, item) => sum + item.amount, 0)
		const tax = input.tax || 0
		const total = subtotal + tax

		const newQuotation = {
			id: `quot-${mockQuotations.length + 1}`,
			quotationNumber: `QUOT-${Date.now()}`,
			projectId: input.projectId || null,
			vendorId: input.vendorId,
			vendor,
			description: input.description,
			lineItems: input.lineItems,
			subtotal,
			tax,
			total,
			currency: input.currency,
			status: 'DRAFT',
			validUntil: input.validUntil || null,
			notes: input.notes || null,
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		mockQuotations.push(newQuotation)

		return newQuotation
	},

	updateQuotationStatus: (_, { id, status }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const quotation = mockQuotations.find(q => q.id === id)

		if (!quotation) {
			throw new Error('Quotation not found')
		}

		// TODO: Check permissions

		quotation.status = status
		quotation.updatedAt = new Date()

		return quotation
	},
}

// Field resolvers for Project type
export const projectFieldResolvers = {
	property: (project) => {
		return mockProperties.find(p => p.id === project.propertyId)
	},

	tasks: (project) => {
		return mockProjectTasks.filter(t => t.projectId === project.id)
	},

	quotations: (project) => {
		return mockQuotations.filter(q => q.projectId === project.id)
	},
}

// Field resolvers for Quotation type
export const quotationFieldResolvers = {
	vendor: (quotation) => {
		return mockVendors.find(v => v.id === quotation.vendorId)
	},
}
