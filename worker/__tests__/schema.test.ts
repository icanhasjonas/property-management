import { describe, it, expect } from 'vitest'
import { testSchema, getSchemaTypes, getQueryFields } from './graphql-test-utils'

describe('GraphQL Schema Validation', () => {
	it('should create schema without errors', () => {
		expect(testSchema).toBeDefined()
		expect(testSchema.getQueryType()).toBeDefined()
		expect(testSchema.getMutationType()).toBeDefined()
		expect(testSchema.getSubscriptionType()).toBeDefined()
	})

	it('should have all expected types', async () => {
		const result = await getSchemaTypes()
		expect(result.errors).toBeUndefined()
		
		const types = result.data.__schema.types.map((type: any) => type.name)
		
		// Core types
		expect(types).toContain('User')
		expect(types).toContain('Property')
		expect(types).toContain('WorkOrder')
		expect(types).toContain('PropertyDashboard')
		expect(types).toContain('PropertySpecifications')
		expect(types).toContain('PropertyStats')
		expect(types).toContain('Tenant')
		
		// Enums
		expect(types).toContain('PropertyType')
		expect(types).toContain('PropertyStatus')
		expect(types).toContain('UserRole')
		expect(types).toContain('WorkOrderPriority')
		expect(types).toContain('WorkOrderStatus')
		
		// Input types
		expect(types).toContain('WorkOrderInput')
		
		// Root types
		expect(types).toContain('Query')
		expect(types).toContain('Mutation')
		expect(types).toContain('Subscription')
	})

	it('should have all expected query fields', async () => {
		const result = await getQueryFields()
		expect(result.errors).toBeUndefined()
		
		const fields = result.data.__schema.queryType.fields.map((field: any) => field.name)
		
		expect(fields).toContain('me')
		expect(fields).toContain('property')
		expect(fields).toContain('properties')
		expect(fields).toContain('propertyDashboard')
		expect(fields).toContain('workOrder')
		expect(fields).toContain('workOrders')
	})

	it('should have propertyDashboard field with correct arguments', async () => {
		const result = await getQueryFields()
		const fields = result.data.__schema.queryType.fields
		const propertyDashboard = fields.find((field: any) => field.name === 'propertyDashboard')
		
		expect(propertyDashboard).toBeDefined()
		expect(propertyDashboard.args).toHaveLength(1)
		expect(propertyDashboard.args[0].name).toBe('propertyId')
	})

	it('should have workOrders field with optional propertyId argument', async () => {
		const result = await getQueryFields()
		const fields = result.data.__schema.queryType.fields
		const workOrders = fields.find((field: any) => field.name === 'workOrders')
		
		expect(workOrders).toBeDefined()
		expect(workOrders.args).toHaveLength(1)
		expect(workOrders.args[0].name).toBe('propertyId')
	})
})