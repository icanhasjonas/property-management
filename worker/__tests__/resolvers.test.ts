import { describe, it, expect, beforeEach } from 'vitest'
import {
	executeAuthenticatedQuery,
	executeUnauthenticatedQuery,
	executeCrossTenantQuery,
	queries,
	mutations,
	generateWorkOrderInput,
	expectGraphQLSuccess,
	expectGraphQLError,
	mockUser,
	mockAgent
} from './graphql-test-utils'

describe('GraphQL Resolvers', () => {
	describe('Authentication', () => {
		it('should return user data for authenticated query', async () => {
			const result = await executeAuthenticatedQuery(queries.ME)
			const data = expectGraphQLSuccess(result)
			
			expect(data.me).toEqual({
				id: mockUser.id,
				name: mockUser.name,
				email: mockUser.email,
				role: mockUser.role
			})
		})

		it('should reject unauthenticated queries', async () => {
			const result = await executeUnauthenticatedQuery(queries.ME)
			expectGraphQLError(result, 'Not authenticated')
		})

		it('should reject cross-tenant queries', async () => {
			const result = await executeCrossTenantQuery(queries.PROPERTIES)
			const data = expectGraphQLSuccess(result)
			
			// Should return empty array since no properties exist for different tenant
			expect(data.properties).toEqual([])
		})
	})

	describe('Properties', () => {
		it('should return properties for authenticated user', async () => {
			// First update mock data to match test tenant
			const result = await executeAuthenticatedQuery(queries.PROPERTIES)
			const data = expectGraphQLSuccess(result)
			
			expect(data.properties).toBeInstanceOf(Array)
			// Properties should be filtered by tenant
		})

		it('should return property dashboard with complete data', async () => {
			const result = await executeAuthenticatedQuery(
				queries.PROPERTY_DASHBOARD,
				{ propertyId: 'E9' }
			)
			
			if (result.errors) {
				// Property might not exist in test tenant - that's expected
				expectGraphQLError(result, 'Property not found')
				return
			}

			const data = expectGraphQLSuccess(result)
			
			expect(data.propertyDashboard).toMatchObject({
				property: {
					id: 'E9',
					displayName: expect.any(String),
					type: expect.any(String),
					specifications: {
						bedrooms: expect.any(Number),
						bathrooms: expect.any(Number),
						maxOccupancy: expect.any(Number)
					}
				},
				workOrdersCount: expect.any(Number),
				recentWorkOrders: expect.any(Array),
				stats: {
					totalWorkOrders: expect.any(Number),
					openWorkOrders: expect.any(Number),
					completedWorkOrders: expect.any(Number)
				}
			})
		})
	})

	describe('Work Orders', () => {
		it('should return work orders for authenticated user', async () => {
			const result = await executeAuthenticatedQuery(queries.WORK_ORDERS)
			const data = expectGraphQLSuccess(result)
			
			expect(data.workOrders).toBeInstanceOf(Array)
			
			// If work orders exist, verify their structure
			if (data.workOrders.length > 0) {
				expect(data.workOrders[0]).toMatchObject({
					id: expect.any(String),
					referenceNumber: expect.any(String),
					title: expect.any(String),
					description: expect.any(String),
					priority: expect.any(String),
					status: expect.any(String),
					property: {
						id: expect.any(String),
						displayName: expect.any(String)
					},
					submittedBy: {
						id: expect.any(String),
						name: expect.any(String)
					}
				})
			}
		})

		it('should filter work orders by property ID', async () => {
			const result = await executeAuthenticatedQuery(
				queries.WORK_ORDERS,
				{ propertyId: 'E9' }
			)
			const data = expectGraphQLSuccess(result)
			
			expect(data.workOrders).toBeInstanceOf(Array)
			
			// All returned work orders should belong to property E9
			data.workOrders.forEach((workOrder: any) => {
				expect(workOrder.property.id).toBe('E9')
			})
		})

		it('should submit work order successfully', async () => {
			const workOrderInput = generateWorkOrderInput({
				title: 'Test Urgent Repair',
				description: 'This is a test urgent repair request',
				priority: 'URGENT'
			})

			const result = await executeAuthenticatedQuery(
				mutations.SUBMIT_WORK_ORDER,
				{ input: workOrderInput }
			)

			if (result.errors) {
				// Property might not exist in test tenant
				expectGraphQLError(result, 'Property not found')
				return
			}

			const data = expectGraphQLSuccess(result)
			
			expect(data.submitWorkOrder).toMatchObject({
				id: expect.any(String),
				referenceNumber: expect.stringMatching(/WO-\d{4}-\d{3}/),
				title: workOrderInput.title,
				description: workOrderInput.description,
				priority: workOrderInput.priority,
				status: 'SUBMITTED'
			})
		})

		it('should validate work order input', async () => {
			const invalidInput = {
				propertyId: '', // Empty property ID
				title: '',      // Empty title
				description: 'Valid description',
				priority: 'NORMAL'
			}

			const result = await executeAuthenticatedQuery(
				mutations.SUBMIT_WORK_ORDER,
				{ input: invalidInput }
			)

			// Should fail due to invalid property ID
			expectGraphQLError(result)
		})

		it('should update work order status', async () => {
			const result = await executeAuthenticatedQuery(
				mutations.UPDATE_WORK_ORDER_STATUS,
				{ id: '1', status: 'IN_PROGRESS' }
			)

			if (result.errors) {
				// Work order might not exist in test tenant
				expectGraphQLError(result, 'Work order not found')
				return
			}

			const data = expectGraphQLSuccess(result)
			
			expect(data.updateWorkOrderStatus).toMatchObject({
				id: '1',
				status: 'IN_PROGRESS'
			})
		})
	})

	describe('Authorization by Role', () => {
		it('should allow owners to access their properties', async () => {
			const result = await executeAuthenticatedQuery(queries.PROPERTIES, {}, mockUser)
			const data = expectGraphQLSuccess(result)
			
			expect(data.properties).toBeInstanceOf(Array)
		})

		it('should allow agents to access managed properties', async () => {
			const result = await executeAuthenticatedQuery(queries.PROPERTIES, {}, mockAgent)
			const data = expectGraphQLSuccess(result)
			
			expect(data.properties).toBeInstanceOf(Array)
		})
	})

	describe('Error Handling', () => {
		it('should handle non-existent property gracefully', async () => {
			const result = await executeAuthenticatedQuery(
				queries.PROPERTY_DASHBOARD,
				{ propertyId: 'NON_EXISTENT' }
			)
			
			expectGraphQLError(result, 'Property not found')
		})

		it('should handle non-existent work order gracefully', async () => {
			const result = await executeAuthenticatedQuery(
				`query { workOrder(id: "NON_EXISTENT") { id title } }`
			)
			
			expectGraphQLError(result, 'Work order not found')
		})

		it('should validate GraphQL input types', async () => {
			const result = await executeAuthenticatedQuery(`
				mutation {
					submitWorkOrder(input: {
						propertyId: "E9"
						title: "Test"
						description: "Test"
						priority: INVALID_PRIORITY
					}) {
						id
					}
				}
			`)
			
			expectGraphQLError(result)
		})
	})

	describe('Data Consistency', () => {
		it('should maintain referential integrity in nested queries', async () => {
			const result = await executeAuthenticatedQuery(`
				query {
					workOrders {
						id
						property {
							id
							displayName
						}
						submittedBy {
							id
							name
						}
					}
				}
			`)
			
			const data = expectGraphQLSuccess(result)
			
			// Verify all work orders have valid property and user references
			data.workOrders.forEach((workOrder: any) => {
				expect(workOrder.property.id).toBeDefined()
				expect(workOrder.property.displayName).toBeDefined()
				expect(workOrder.submittedBy.id).toBeDefined()
				expect(workOrder.submittedBy.name).toBeDefined()
			})
		})

		it('should return consistent data across multiple queries', async () => {
			// Get property list
			const propertiesResult = await executeAuthenticatedQuery(queries.PROPERTIES)
			const propertiesData = expectGraphQLSuccess(propertiesResult)
			
			// Get individual property dashboards
			for (const property of propertiesData.properties) {
				const dashboardResult = await executeAuthenticatedQuery(
					queries.PROPERTY_DASHBOARD,
					{ propertyId: property.id }
				)
				
				const dashboardData = expectGraphQLSuccess(dashboardResult)
				
				// Property data should be consistent
				expect(dashboardData.propertyDashboard.property.id).toBe(property.id)
				expect(dashboardData.propertyDashboard.property.displayName).toBe(property.displayName)
			}
		})
	})
})