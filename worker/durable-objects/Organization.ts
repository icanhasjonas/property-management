import { DurableObject } from 'cloudflare:workers'
import { createSchema, createYoga } from 'graphql-yoga'
import type { WorkOrder } from '../../src/types'
import { resolvers } from '../resolvers'
import { typeDefs } from '../schema'
import type { GraphQLContext } from '../types'
import { TypedStorage } from './typed-storage'

export interface OrganizationEnv {
	D1_MAIN: D1Database
	JWT_SECRET: string
}

/**
 * Organization Durable Object - Per-tenant business logic and data storage
 *
 * Each tenant gets their own Organization instance for:
 * - Tenant-specific data storage (properties, work orders, invoices)
 * - GraphQL API endpoints with tenant context
 * - Real-time WebSocket subscriptions
 * - Per-tenant caching and performance optimization
 */
export class Organization extends DurableObject {
	private storage: DurableObjectStorage
	private typedStorage: TypedStorage
	private env: OrganizationEnv
	private organizationId: string
	private yoga: ReturnType<typeof createYoga>

	constructor(ctx: DurableObjectContext, env: OrganizationEnv) {
		super(ctx, env)
		this.storage = ctx.storage
		this.typedStorage = new TypedStorage(ctx.storage)
		this.env = env

		// Extract organization ID from Durable Object ID
		this.organizationId = ctx.id.toString()

		// Initialize GraphQL Yoga for this organization
		this.yoga = createYoga({
			schema: createSchema({
				typeDefs,
				resolvers: this.createOrganizationResolvers(),
			}),
			context: async ({ request }): Promise<GraphQLContext> => {
				return {
					request,
					organizationId: this.organizationId,
					storage: this.storage,
					db: this.env.D1_MAIN,
					// User will be populated by authentication middleware
					user: undefined,
					tenant: undefined,
				}
			},
			cors: {
				origin: ['http://localhost:3001', 'https://app.maleebeach.com'],
				credentials: true,
			},
		})
	}

	/**
	 * Handle all HTTP requests to this Organization
	 */
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url)

		// GraphQL endpoint
		if (url.pathname === '/graphql' || url.pathname.startsWith('/graphql')) {
			return this.yoga.handleRequest(request)
		}

		// WebSocket subscriptions for real-time updates
		if (url.pathname === '/subscriptions') {
			return this.handleWebSocket(request)
		}

		// Organization health check
		if (url.pathname === '/health') {
			return new Response(
				JSON.stringify({
					status: 'healthy',
					organizationId: this.organizationId,
					timestamp: new Date().toISOString(),
				}),
				{
					headers: { 'Content-Type': 'application/json' },
				},
			)
		}

		return new Response('Not Found', { status: 404 })
	}

	/**
	 * Create organization-specific GraphQL resolvers that use Durable Object storage
	 */
	private createOrganizationResolvers() {
		return {
			...resolvers,
			Query: {
				...resolvers.Query,

				// Override property queries to use Durable Object storage
				properties: async (_, __, context) => {
					if (!context.user) {
						throw new Error('Not authenticated')
					}

					return await this.typedStorage.getProperties()
				},

				property: async (_, { id }, context) => {
					if (!context.user) {
						throw new Error('Not authenticated')
					}

					const properties = await this.typedStorage.getProperties()
					const property = properties.find(p => p.id === id)

					if (!property) {
						throw new Error('Property not found')
					}

					return property
				},

				propertyDashboard: async (_, { propertyId }, context) => {
					if (!context.user) {
						throw new Error('Not authenticated')
					}

					const { properties, workOrders } = await this.typedStorage.getMultiple(['properties', 'workOrders'])

					const property = properties.find(p => p.id === propertyId)
					if (!property) {
						throw new Error('Property not found')
					}

					const propertyWorkOrders = workOrders.filter(wo => wo.propertyId === propertyId)
					const recentWorkOrders = propertyWorkOrders.slice(0, 5)

					return {
						property,
						recentWorkOrders,
						workOrdersCount: propertyWorkOrders.length,
						stats: {
							totalWorkOrders: propertyWorkOrders.length,
							openWorkOrders: propertyWorkOrders.filter(wo =>
								['SUBMITTED', 'ACKNOWLEDGED', 'IN_PROGRESS'].includes(wo.status),
							).length,
							completedWorkOrders: propertyWorkOrders.filter(wo => wo.status === 'COMPLETED').length,
						},
					}
				},

				workOrders: async (_, { propertyId }, context) => {
					if (!context.user) {
						throw new Error('Not authenticated')
					}

					const workOrders = await this.typedStorage.getWorkOrders()

					if (propertyId) {
						return workOrders.filter(wo => wo.propertyId === propertyId)
					}

					return workOrders
				},

				workOrder: async (_, { id }, context) => {
					if (!context.user) {
						throw new Error('Not authenticated')
					}

					const workOrders = await this.typedStorage.getWorkOrders()
					const workOrder = workOrders.find(wo => wo.id === id)

					if (!workOrder) {
						throw new Error('Work order not found')
					}

					return workOrder
				},
			},

			Mutation: {
				...resolvers.Mutation,

				// Override mutations to use Durable Object storage
				submitWorkOrder: async (_, { input }, context) => {
					if (!context.user) {
						throw new Error('Not authenticated')
					}

					// Get current data
					const { properties, workOrders } = await this.typedStorage.getMultiple(['properties', 'workOrders'])

					// Validate property exists
					const property = properties.find(p => p.id === input.propertyId)
					if (!property) {
						throw new Error('Property not found')
					}

					// Create new work order
					const workOrder = {
						id: crypto.randomUUID(),
						referenceNumber: `WO-${new Date().getFullYear()}-${String(workOrders.length + 1).padStart(3, '0')}`,
						propertyId: input.propertyId,
						title: input.title,
						description: input.description,
						priority: input.priority,
						status: 'SUBMITTED' as const,
						submittedById: context.user.id,
						createdAt: new Date().toISOString(),
						updatedAt: new Date().toISOString(),
					}

					// Save to storage
					const updatedWorkOrders = [...workOrders, workOrder]
					await this.typedStorage.putWorkOrders(updatedWorkOrders)

					// Broadcast to WebSocket subscribers
					await this.broadcastWorkOrderUpdate(workOrder, 'created')

					return workOrder
				},

				updateWorkOrderStatus: async (_, { id, status }, context) => {
					if (!context.user) {
						throw new Error('Not authenticated')
					}

					const workOrders = await this.typedStorage.getWorkOrders()
					const workOrderIndex = workOrders.findIndex(wo => wo.id === id)

					if (workOrderIndex === -1) {
						throw new Error('Work order not found')
					}

					// Update work order
					const updatedWorkOrder = {
						...workOrders[workOrderIndex],
						status,
						updatedAt: new Date().toISOString(),
					}

					workOrders[workOrderIndex] = updatedWorkOrder
					await this.typedStorage.putWorkOrders(workOrders)

					// Broadcast to WebSocket subscribers
					await this.broadcastWorkOrderUpdate(updatedWorkOrder, 'updated')

					return updatedWorkOrder
				},
			},
		}
	}

	/**
	 * Handle WebSocket connections for real-time subscriptions
	 */
	private async handleWebSocket(request: Request): Promise<Response> {
		const upgradeHeader = request.headers.get('Upgrade')
		if (!upgradeHeader || upgradeHeader !== 'websocket') {
			return new Response('Expected Upgrade: websocket', { status: 426 })
		}

		const webSocketPair = new WebSocketPair()
		const [client, server] = Object.values(webSocketPair)

		server.accept()

		// Store WebSocket connection for broadcasting
		const connectionId = crypto.randomUUID()
		await this.storage.put(`ws:${connectionId}`, {
			connected: true,
			connectedAt: new Date().toISOString(),
		})

		server.addEventListener('message', async event => {
			try {
				const message = JSON.parse(event.data as string)
				await this.handleWebSocketMessage(connectionId, message, server)
			} catch (error) {
				console.error('WebSocket message error:', error)
			}
		})

		server.addEventListener('close', async () => {
			await this.storage.delete(`ws:${connectionId}`)
		})

		return new Response(null, {
			status: 101,
			webSocket: client,
		})
	}

	/**
	 * Handle incoming WebSocket messages
	 */
	private async handleWebSocketMessage(connectionId: string, message: any, ws: WebSocket) {
		switch (message.type) {
			case 'subscribe':
				// Handle GraphQL subscriptions
				ws.send(
					JSON.stringify({
						type: 'subscription_ack',
						id: message.id,
					}),
				)
				break

			case 'ping':
				ws.send(JSON.stringify({ type: 'pong' }))
				break

			default:
				ws.send(
					JSON.stringify({
						type: 'error',
						message: 'Unknown message type',
					}),
				)
		}
	}

	/**
	 * Broadcast work order updates to all connected WebSocket clients
	 */
	private async broadcastWorkOrderUpdate(workOrder: WorkOrder, action: 'created' | 'updated' | 'deleted') {
		const connections = await this.storage.list({ prefix: 'ws:' })

		for (const [key] of connections) {
			try {
				// In a real implementation, we'd maintain WebSocket references
				// For now, this is the structure for future implementation
				console.log(`Would broadcast to ${key}:`, { workOrder, action })
			} catch (error) {
				console.error('Broadcast error:', error)
			}
		}
	}

	/**
	 * Initialize organization with default data
	 */
	async initializeOrganization(tenantData: import('./typed-storage').TenantData) {
		const initialized = await this.typedStorage.isInitialized()
		if (initialized) {
			return
		}

		// Initialize with empty arrays for data using typed storage
		await this.typedStorage.putMultiple({
			properties: [],
			workOrders: [],
			invoices: [],
			services: [],
			contracts: [],
			announcements: [],
			tenantInfo: tenantData,
		})

		await this.typedStorage.markInitialized()

		console.log(`Organization ${this.organizationId} initialized`)
	}

	/**
	 * Get organization statistics
	 */
	async getStats() {
		const { properties, workOrders, invoices } = await this.typedStorage.getMultiple([
			'properties',
			'workOrders',
			'invoices',
		])

		return {
			properties: properties.length,
			workOrders: workOrders.length,
			invoices: invoices.length,
			lastActivity: new Date().toISOString(),
		}
	}
}
