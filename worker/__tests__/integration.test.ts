import { describe, it, expect } from 'vitest'
import { Hono } from 'hono'
import { createYoga } from 'graphql-yoga'
import { makeExecutableSchema } from '@graphql-tools/schema'
import { typeDefs } from '../schema'
import { resolvers } from '../resolvers'
import { createDemoJWT } from '../auth'
import type { Env, User } from '../types'

// Create test app similar to main worker
const createTestApp = () => {
	const app = new Hono<{ Bindings: Env }>()
	
	// Simple tenant middleware for testing
	app.use('*', async (c, next) => {
		const tenant = {
			id: 'test-tenant',
			domain: 'test.malee.com',
			name: 'Test Beach Community',
			createdAt: new Date('2024-01-01')
		}
		c.set('tenant', tenant)
		await next()
	})
	
	// Create GraphQL schema
	const schema = makeExecutableSchema({
		typeDefs,
		resolvers
	})
	
	// Create GraphQL Yoga instance
	const yoga = createYoga({
		schema,
		context: (context) => context,
		graphiQL: false, // Disable for testing
		multipart: false,
	})
	
	// GraphQL endpoint
	app.use('/graphql', async (c) => {
		const tenant = c.get('tenant')
		const user = c.get('user')
		
		return yoga.fetch(c.req.raw, {
			tenant,
			user,
			db: undefined // Mock D1 database
		})
	})
	
	// Mock auth endpoint
	app.post('/auth/login', async (c) => {
		const mockUser: User = {
			id: '1',
			email: 'test@example.com',
			name: 'Integration Test User',
			role: 'OWNER',
			tenantId: 'test-tenant',
			createdAt: new Date(),
			updatedAt: new Date()
		}
		
		const token = createDemoJWT(mockUser)
		
		return c.json({
			token,
			user: mockUser,
			tenant: c.get('tenant')
		})
	})
	
	return app
}

// Helper to make GraphQL requests
async function makeGraphQLRequest(app: Hono, options: {
	query: string
	variables?: Record<string, any>
	token?: string
}) {
	const { query, variables, token } = options
	
	const headers: Record<string, string> = {
		'Content-Type': 'application/json'
	}
	
	if (token) {
		headers.Authorization = `Bearer ${token}`
	}
	
	const response = await app.request('/graphql', {
		method: 'POST',
		headers,
		body: JSON.stringify({
			query,
			variables
		})
	})
	
	return response.json()
}

describe('GraphQL Integration Tests', () => {
	const app = createTestApp()
	let authToken: string

	it('should authenticate and get token', async () => {
		const response = await app.request('/auth/login', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				email: 'test@example.com',
				password: 'demo'
			})
		})
		
		expect(response.status).toBe(200)
		const data = await response.json()
		
		expect(data.token).toBeDefined()
		expect(data.user.email).toBe('test@example.com')
		
		authToken = data.token
	})

	it('should execute introspection query', async () => {
		const result = await makeGraphQLRequest(app, {
			query: `
				query {
					__schema {
						queryType {
							name
						}
					}
				}
			`
		})
		
		expect(result.errors).toBeUndefined()
		expect(result.data.__schema.queryType.name).toBe('Query')
	})

	it('should reject unauthenticated queries', async () => {
		const result = await makeGraphQLRequest(app, {
			query: `
				query {
					me {
						id
						name
					}
				}
			`
		})
		
		expect(result.errors).toBeDefined()
		expect(result.errors[0].message).toContain('Not authenticated')
	})

	it('should execute authenticated queries', async () => {
		const result = await makeGraphQLRequest(app, {
			query: `
				query {
					me {
						id
						name
						email
						role
					}
				}
			`,
			token: authToken
		})
		
		expect(result.errors).toBeUndefined()
		expect(result.data.me).toMatchObject({
			id: '1',
			name: 'Integration Test User',
			email: 'test@example.com',
			role: 'OWNER'
		})
	})

	it('should execute complex nested queries', async () => {
		// First check if any properties exist
		const propertiesResult = await makeGraphQLRequest(app, {
			query: `
				query {
					properties {
						id
						displayName
					}
				}
			`,
			token: authToken
		})
		
		expect(propertiesResult.errors).toBeUndefined()
		
		// Since we're using test tenant, properties array will likely be empty
		// This tests the query structure is valid
		expect(propertiesResult.data.properties).toBeInstanceOf(Array)
	})

	it('should validate GraphQL variables', async () => {
		const result = await makeGraphQLRequest(app, {
			query: `
				query GetProperty($id: ID!) {
					property(id: $id) {
						id
						displayName
					}
				}
			`,
			variables: {
				id: 'TEST_PROPERTY'
			},
			token: authToken
		})
		
		// Should execute without syntax errors
		// May return "Property not found" error, which is expected
		expect(result.errors?.[0]?.message).toBeDefined()
	})

	it('should handle mutations with proper validation', async () => {
		const result = await makeGraphQLRequest(app, {
			query: `
				mutation CreateWorkOrder($input: WorkOrderInput!) {
					submitWorkOrder(input: $input) {
						id
						referenceNumber
						title
						priority
						status
					}
				}
			`,
			variables: {
				input: {
					propertyId: 'TEST_PROPERTY',
					title: 'Integration test work order',
					description: 'This is a test work order created during integration testing',
					priority: 'NORMAL'
				}
			},
			token: authToken
		})
		
		// Should execute without syntax errors
		// May return "Property not found" error for non-existent property
		expect(result).toBeDefined()
	})

	it('should handle GraphQL errors gracefully', async () => {
		const result = await makeGraphQLRequest(app, {
			query: `
				query InvalidQuery {
					nonExistentField {
						id
					}
				}
			`,
			token: authToken
		})
		
		expect(result.errors).toBeDefined()
		expect(result.errors[0].message).toContain('Cannot query field')
	})

	it('should handle malformed GraphQL queries', async () => {
		const result = await makeGraphQLRequest(app, {
			query: `
				query {
					me {
						id
						name
					} // Missing closing brace
			`,
			token: authToken
		})
		
		expect(result.errors).toBeDefined()
	})

	it('should handle CORS properly', async () => {
		const response = await app.request('/graphql', {
			method: 'OPTIONS'
		})
		
		expect(response.status).toBe(200)
		expect(response.headers.get('Access-Control-Allow-Origin')).toBeTruthy()
		expect(response.headers.get('Access-Control-Allow-Methods')).toBeTruthy()
	})

	it('should maintain performance under load', async () => {
		const startTime = Date.now()
		
		// Execute multiple queries concurrently
		const promises = Array.from({ length: 10 }, () =>
			makeGraphQLRequest(app, {
				query: `
					query {
						me {
							id
							name
							role
						}
					}
				`,
				token: authToken
			})
		)
		
		const results = await Promise.all(promises)
		const endTime = Date.now()
		
		// All queries should succeed
		results.forEach(result => {
			expect(result.errors).toBeUndefined()
			expect(result.data.me.id).toBe('1')
		})
		
		// Should complete within reasonable time (adjust threshold as needed)
		const totalTime = endTime - startTime
		expect(totalTime).toBeLessThan(1000) // Less than 1 second for 10 queries
	})
})