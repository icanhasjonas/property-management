import { execute } from '@graphql-tools/executor'
import { makeExecutableSchema } from '@graphql-tools/schema'
import type { GraphQLSchema } from 'graphql'
import gql from 'graphql-tag'
import { resolvers } from '../resolvers'
import { typeDefs } from '../schema'
import type { GraphQLContext, Tenant, User } from '../types'

// Create test schema
export const testSchema: GraphQLSchema = makeExecutableSchema({
	typeDefs,
	resolvers,
})

// Mock tenant data for testing
export const mockTenant: Tenant = {
	id: 'test-tenant',
	domain: 'test.malee.com',
	name: 'Test Beach Community',
	createdAt: new Date('2024-01-01'),
}

// Mock user data for testing
export const mockUser: User = {
	id: '1',
	email: 'test@example.com',
	name: 'Test User',
	role: 'OWNER',
	tenantId: 'test-tenant',
	createdAt: new Date('2024-01-01'),
	updatedAt: new Date('2024-01-01'),
}

export const mockAgent: User = {
	id: '2',
	email: 'agent@example.com',
	name: 'Test Agent',
	role: 'AGENT',
	tenantId: 'test-tenant',
	createdAt: new Date('2024-01-01'),
	updatedAt: new Date('2024-01-01'),
}

// GraphQL test execution helper
export async function executeGraphQL(options: {
	query: string
	variables?: Record<string, any>
	user?: User | null
	tenant?: Tenant
}) {
	const { query, variables, user = mockUser, tenant = mockTenant } = options

	const context: GraphQLContext = {
		request: new Request('http://localhost:8787/graphql'),
		user,
		tenant,
		db: undefined, // Mock D1 database would go here
	}

	const result = await execute({
		schema: testSchema,
		document: gql(query),
		variableValues: variables,
		contextValue: context,
	})

	return result
}

// Test helper for authenticated queries
export async function executeAuthenticatedQuery(query: string, variables?: Record<string, any>, user: User = mockUser) {
	return executeGraphQL({
		query,
		variables,
		user,
		tenant: mockTenant,
	})
}

// Test helper for unauthenticated queries (should fail)
export async function executeUnauthenticatedQuery(query: string, variables?: Record<string, any>) {
	return executeGraphQL({
		query,
		variables,
		user: null,
		tenant: mockTenant,
	})
}

// Test helper for different tenant
export async function executeCrossTenantQuery(
	query: string,
	variables?: Record<string, any>,
	tenantId: string = 'different-tenant',
) {
	const differentTenant: Tenant = {
		id: tenantId,
		domain: `${tenantId}.malee.com`,
		name: `${tenantId} Beach Community`,
		createdAt: new Date('2024-01-01'),
	}

	return executeGraphQL({
		query,
		variables,
		user: { ...mockUser, tenantId },
		tenant: differentTenant,
	})
}

// Common GraphQL query fragments for testing
export const queries = {
	ME: `
		query Me {
			me {
				id
				name
				email
				role
			}
		}
	`,

	PROPERTIES: `
		query Properties {
			properties {
				id
				displayName
				type
				status
				specifications {
					bedrooms
					bathrooms
					maxOccupancy
				}
			}
		}
	`,

	PROPERTY_DASHBOARD: `
		query PropertyDashboard($propertyId: ID!) {
			propertyDashboard(propertyId: $propertyId) {
				property {
					id
					displayName
					type
					specifications {
						bedrooms
						bathrooms
						maxOccupancy
					}
				}
				workOrdersCount
				recentWorkOrders {
					id
					title
					priority
					status
				}
				stats {
					totalWorkOrders
					openWorkOrders
					completedWorkOrders
				}
			}
		}
	`,

	WORK_ORDERS: `
		query WorkOrders($propertyId: String) {
			workOrders(propertyId: $propertyId) {
				id
				referenceNumber
				title
				description
				priority
				status
				createdAt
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
	`,
}

export const mutations = {
	SUBMIT_WORK_ORDER: `
		mutation SubmitWorkOrder($input: WorkOrderInput!) {
			submitWorkOrder(input: $input) {
				id
				referenceNumber
				title
				description
				priority
				status
				createdAt
				property {
					id
					displayName
				}
			}
		}
	`,

	UPDATE_WORK_ORDER_STATUS: `
		mutation UpdateWorkOrderStatus($id: ID!, $status: WorkOrderStatus!) {
			updateWorkOrderStatus(id: $id, status: $status) {
				id
				status
				updatedAt
			}
		}
	`,
}

// Test data generators
export function generateWorkOrderInput(overrides: Partial<any> = {}) {
	return {
		propertyId: 'E9',
		title: 'Test work order',
		description: 'This is a test work order for automated testing',
		priority: 'NORMAL',
		...overrides,
	}
}

// Assertion helpers
export function expectGraphQLSuccess(result: any) {
	expect(result.errors).toBeUndefined()
	expect(result.data).toBeDefined()
	return result.data
}

export function expectGraphQLError(result: any, expectedMessage?: string) {
	expect(result.errors).toBeDefined()
	expect(result.errors.length).toBeGreaterThan(0)

	if (expectedMessage) {
		expect(result.errors[0].message).toContain(expectedMessage)
	}

	return result.errors[0]
}

// Schema introspection helpers
export async function getSchemaTypes() {
	const introspectionQuery = `
		query IntrospectionQuery {
			__schema {
				types {
					name
					kind
					description
				}
			}
		}
	`

	return executeGraphQL({
		query: introspectionQuery,
		user: null, // Introspection doesn't require auth
	})
}

export async function getQueryFields() {
	const queryFieldsQuery = `
		query QueryFields {
			__schema {
				queryType {
					fields {
						name
						type {
							name
						}
						args {
							name
							type {
								name
							}
						}
					}
				}
			}
		}
	`

	return executeGraphQL({
		query: queryFieldsQuery,
		user: null,
	})
}
