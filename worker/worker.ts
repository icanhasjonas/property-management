import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createYoga } from 'graphql-yoga'
import { makeExecutableSchema } from '@graphql-tools/schema'
import { typeDefs } from './schema'
import { resolvers } from './resolvers'
import {
	extractBearerToken,
	generateJWT,
	verifyJWT,
	refreshUserToken,
	loginWithEmail,
	authenticateWithPasskey
} from './auth'
import type { Env, GraphQLContext, User } from './types'

// Import Durable Objects
import { Organization } from './durable-objects/Organization'
import { Area } from './durable-objects/area'
import { User as UserDO } from './durable-objects/user'
import { ManagementTeam } from './durable-objects/management-team'
import { Global } from './durable-objects/global'

const app = new Hono<{ Bindings: Env }>()

// Add CORS middleware
app.use('*', cors({
	origin: ['http://localhost:3001', 'http://localhost:5173', 'https://malee.com', 'https://*.malee.com'],
	credentials: true,
	allowHeaders: ['Content-Type', 'Authorization'],
	allowMethods: ['GET', 'POST', 'OPTIONS']
}))

/**
 * Three-Layer Architecture Middleware:
 * 1. Worker Layer: Domain-based tenant resolution & JWT validation
 * 2. D1 Layer: Global tenant registry lookup 
 * 3. Durable Object Layer: Per-tenant business logic
 */
app.use('*', async (c, next) => {
	// === LAYER 1: Worker - Domain Resolution ===
	const tenantDomain = extractTenantDomain(c.req.raw)
	
	// === LAYER 2: D1 - Tenant Lookup ===
	const tenant = await resolveTenant(tenantDomain, c.env.D1_MAIN)
	
	if (!tenant && !tenantDomain.includes('demo') && !tenantDomain.includes('localhost')) {
		return c.json({ error: 'Tenant not found' }, 404)
	}
	
	// Fall back to demo mode for development
	const finalTenant = tenant || createMockTenant('demo')
	c.set('tenant', finalTenant)
	
	// === LAYER 1: Worker - JWT Authentication ===
	const token = extractBearerToken(c.req.raw)
	if (token) {
		// Try D1 authentication first
		if (tenant) {
			const auth = await authenticateUserD1(token, c.env.JWT_SECRET, c.env.D1_MAIN)
			if (auth && auth.tenant.id === tenant.id) {
				c.set('user', auth.user)
			}
		} else {
			// Fall back to demo auth for development
			const payload = await verifyJWT(token, c.env.JWT_SECRET || 'demo-secret')
			if (payload && payload.tenantId === finalTenant.id) {
				c.set('user', jwtPayloadToUser(payload))
			}
		}
	}
	
	await next()
})

/**
 * === RATE LIMITING MIDDLEWARE: GraphQL API ===
 * Per-user rate limiting using JWT sub claim (userId)
 * Limit: 100 requests per 60 seconds per authenticated user
 */
app.use('/api/graphql', async (c, next) => {
	const user = c.get('user')

	if (!user) {
		// Unauthenticated GraphQL requests not allowed
		return c.json({ error: 'Authentication required for GraphQL API' }, 401)
	}

	// Rate limit per userId (from JWT sub claim)
	const rateLimitKey = `graphql:user:${user.id}`
	const { success } = await c.env.GRAPHQL_RATE_LIMITER.limit({ key: rateLimitKey })

	if (!success) {
		const response = c.json(
			{
				error: 'Rate limit exceeded. Too many GraphQL requests.',
				retryAfter: 60 // Try again in 60 seconds
			},
			429
		)
		response.headers.set('Retry-After', '60')
		return response
	}

	await next()
})

// Legacy GraphQL schema for fallback
const legacySchema = makeExecutableSchema({
	typeDefs,
	resolvers
})

// Legacy Yoga instance for demo mode
const legacyYoga = createYoga({
	schema: legacySchema,
	context: (context) => context,
	graphiQL: {
		title: 'Malee Beach Community Portal - GraphQL API (Legacy Demo Mode)',
		defaultQuery: `# 🎮 Welcome to Malee Beach Community Portal GraphQL API!
# 
# ⚠️  DEMO MODE - Using legacy resolvers with mock data
# 🚀 Production uses Organization Durable Objects per tenant
# 🌐 GraphQL Playground: http://localhost:8787/graphql
# 📝 Try these queries:

# 1. Get current user info (requires authentication)
query GetMe {
  me {
    id
    name
    email
    role
  }
}

# 2. Get property dashboard (requires authentication)  
query GetPropertyDashboard {
  propertyDashboard(propertyId: "E9") {
    property {
      id
      displayName
      type
    }
    stats {
      totalWorkOrders
      openWorkOrders
      completedWorkOrders
    }
  }
}

# 🔐 AUTHENTICATION:
# Get demo token: POST /auth/login with {"email": "test@demo.com", "password": "test"}`,
		headers: {
			'Authorization': 'Bearer demo-token-here'
		}
	},
	multipart: false
})

/**
 * === REST AUTH ENDPOINTS ===
 * Production-grade authentication using Global DO and enhanced JWTs
 */

// POST /api/auth/login - Email/password login
app.post('/api/auth/login', async (c) => {
	try {
		const body = await c.req.json()
		const { email, password } = body

		if (!email || !password) {
			return c.json({ error: 'Email and password are required' }, 400)
		}

		// === RATE LIMITING: Per-email (primary defense) ===
		const emailKey = `auth:email:${email.toLowerCase()}`
		const { success: emailRateLimitOk } = await c.env.AUTH_IDENTIFIER_RATE_LIMITER.limit({
			key: emailKey
		})

		if (!emailRateLimitOk) {
			const response = c.json(
				{
					error: 'Too many login attempts for this email address. Please try again in 5 minutes.',
					retryAfter: 300
				},
				429
			)
			response.headers.set('Retry-After', '300')
			return response
		}

		// === RATE LIMITING: Per-IP (secondary defense) ===
		const ip = c.req.header('CF-Connecting-IP') || 'unknown'
		const ipKey = `auth:ip:${ip}`
		const { success: ipRateLimitOk } = await c.env.AUTH_IP_RATE_LIMITER.limit({ key: ipKey })

		if (!ipRateLimitOk) {
			const response = c.json(
				{
					error: 'Too many authentication requests from your network. Please try again in 1 minute.',
					retryAfter: 60
				},
				429
			)
			response.headers.set('Retry-After', '60')
			return response
		}

		const result = await loginWithEmail(email, password, c.env)

		if (!result) {
			return c.json({ error: 'Invalid credentials' }, 401)
		}

		return c.json({
			token: result.token,
			userId: result.userId,
			expiresIn: result.expiresIn,
		})
	} catch (error) {
		console.error('Login error:', error)
		return c.json({ error: 'Authentication failed' }, 500)
	}
})

// POST /api/auth/passkey - Passkey authentication
app.post('/api/auth/passkey', async (c) => {
	try {
		const body = await c.req.json()
		const { credentialId } = body

		if (!credentialId) {
			return c.json({ error: 'Credential ID is required' }, 400)
		}

		// === RATE LIMITING: Per-credentialId (primary defense) ===
		const credKey = `auth:credential:${credentialId}`
		const { success: credRateLimitOk } = await c.env.AUTH_IDENTIFIER_RATE_LIMITER.limit({
			key: credKey
		})

		if (!credRateLimitOk) {
			const response = c.json(
				{
					error: 'Too many authentication attempts for this credential. Please try again in 5 minutes.',
					retryAfter: 300
				},
				429
			)
			response.headers.set('Retry-After', '300')
			return response
		}

		// === RATE LIMITING: Per-IP (secondary defense) ===
		const ip = c.req.header('CF-Connecting-IP') || 'unknown'
		const ipKey = `auth:ip:${ip}`
		const { success: ipRateLimitOk } = await c.env.AUTH_IP_RATE_LIMITER.limit({ key: ipKey })

		if (!ipRateLimitOk) {
			const response = c.json(
				{
					error: 'Too many authentication requests from your network. Please try again in 1 minute.',
					retryAfter: 60
				},
				429
			)
			response.headers.set('Retry-After', '60')
			return response
		}

		const result = await authenticateWithPasskey(credentialId, c.env)

		if (!result) {
			return c.json({ error: 'Invalid credential' }, 401)
		}

		return c.json({
			token: result.token,
			userId: result.userId,
			expiresIn: result.expiresIn,
		})
	} catch (error) {
		console.error('Passkey auth error:', error)
		return c.json({ error: 'Authentication failed' }, 500)
	}
})

// POST /api/auth/refresh - Refresh JWT token with rate limiting
app.post('/api/auth/refresh', async (c) => {
	try {
		const token = extractBearerToken(c.req.raw)
		if (!token) {
			return c.json({ error: 'No token provided' }, 401)
		}

		// Verify current token
		const payload = await verifyJWT(token, c.env.JWT_SECRET)
		if (!payload) {
			return c.json({ error: 'Invalid or expired token' }, 401)
		}

		// === RATE LIMITING: Per-userId (primary defense) ===
		const userKey = `auth:refresh:${payload.sub}`
		const { success: userRateLimitOk } = await c.env.AUTH_IDENTIFIER_RATE_LIMITER.limit({
			key: userKey
		})

		if (!userRateLimitOk) {
			const response = c.json(
				{
					error: 'Too many token refresh attempts. Please try again in 5 minutes.',
					retryAfter: 300
				},
				429
			)
			response.headers.set('Retry-After', '300')
			return response
		}

		// === RATE LIMITING: Per-IP (secondary defense) ===
		const ip = c.req.header('CF-Connecting-IP') || 'unknown'
		const ipKey = `auth:ip:${ip}`
		const { success: ipRateLimitOk } = await c.env.AUTH_IP_RATE_LIMITER.limit({ key: ipKey })

		if (!ipRateLimitOk) {
			const response = c.json(
				{
					error: 'Too many authentication requests from your network. Please try again in 1 minute.',
					retryAfter: 60
				},
				429
			)
			response.headers.set('Retry-After', '60')
			return response
		}

		// Generate new token (without old DO-based rate limiting)
		const result = await refreshUserToken(payload.sub, c.env, token)

		return c.json({
			token: result.token,
			expiresIn: result.expiresIn,
		})
	} catch (error: any) {
		console.error('Token refresh error:', error)
		return c.json({ error: 'Token refresh failed' }, 500)
	}
})

// GET /api/auth/me - Get current user info from JWT
app.get('/api/auth/me', async (c) => {
	try {
		const token = extractBearerToken(c.req.raw)
		if (!token) {
			return c.json({ error: 'No token provided' }, 401)
		}

		const payload = await verifyJWT(token, c.env.JWT_SECRET)
		if (!payload) {
			return c.json({ error: 'Invalid or expired token' }, 401)
		}

		return c.json({
			userId: payload.sub,
			email: payload.email,
			name: payload.name,
			role: payload.role,
			grants: payload.grants,
			exp: payload.exp,
		})
	} catch (error) {
		console.error('Get user info error:', error)
		return c.json({ error: 'Failed to get user info' }, 500)
	}
})

/**
 * === LAYER 3: GraphQL Endpoint - Route to Organization Durable Objects ===
 *
 * This is the core of our three-layer architecture:
 * 1. Worker validates tenant & auth (done in middleware above)
 * 2. D1 provides tenant → organizationId mapping
 * 3. Route GraphQL requests to the appropriate Organization Durable Object
 */
app.all('/api/graphql', async (c) => {
	const tenant = c.get('tenant')
	const user = c.get('user')
	
	if (!tenant) {
		return c.json({ error: 'Tenant not found' }, 404)
	}
	
	// === LAYER 2: D1 - Get Organization ID ===
	let organizationId: string | null = null
	
	if (tenant.id !== 'demo') {
		// Production: Get organization ID from D1
		organizationId = await getOrganizationId(tenant.id, c.env.D1_MAIN)
		
		if (!organizationId) {
			return c.json({ error: 'Organization not found' }, 404)
		}
	}
	
	// === LAYER 3: Durable Object - Route to Organization ===
	if (organizationId && c.env.ORGANIZATION) {
		// Production: Route to Organization Durable Object
		const objectId = c.env.ORGANIZATION.idFromName(organizationId)
		const organizationObject = c.env.ORGANIZATION.get(objectId)
		
		// Forward request to Organization Durable Object
		const response = await organizationObject.fetch(c.req.raw)
		return response
	} else {
		// Demo mode: Use legacy GraphQL with mock data
		const response = await legacyYoga.fetch(c.req.raw, {
			tenant,
			user,
			db: c.env.D1_MAIN,
			env: c.env
		})
		return response
	}
})

/**
 * === AUTHENTICATION ENDPOINTS ===
 * Handles login for both D1-backed production and demo modes
 */
app.post('/auth/login', async (c) => {
	const body = await c.req.json()
	const { email, password } = body
	
	const tenant = c.get('tenant')
	if (!tenant) {
		return c.json({ error: 'Tenant not found' }, 400)
	}
	
	// Production authentication with D1
	if (tenant.id !== 'demo') {
		try {
			// Real authentication would verify password here
			// For now, just check if user exists in D1
			const userResult = await c.env.D1_MAIN.prepare(`
				SELECT u.id, u.email, u.name, u.phone, u.alternate_phone, 
					   u.preferred_language, u.tenant_id, u.role, u.status,
					   u.created_at, u.updated_at
				FROM users u
				WHERE u.email = ? AND u.tenant_id = ? AND u.status = 'active'
			`).bind(email, tenant.id).first()
			
			if (!userResult) {
				return c.json({ error: 'Invalid credentials' }, 401)
			}
			
			const user: User = {
				id: userResult.id as string,
				email: userResult.email as string,
				name: userResult.name as string,
				phone: userResult.phone as string || undefined,
				alternatePhone: userResult.alternate_phone as string || undefined,
				preferredLanguage: userResult.preferred_language as string,
				role: userResult.role as User['role'],
				tenantId: userResult.tenant_id as string,
				createdAt: new Date(userResult.created_at as string),
				updatedAt: new Date(userResult.updated_at as string),
				status: userResult.status as User['status']
			}
			
			// Generate secure JWT
			const token = await generateJWTSecure(user, tenant, c.env.JWT_SECRET)
			
			return c.json({ token, user, tenant })
			
		} catch (error) {
			console.error('D1 authentication error:', error)
			return c.json({ error: 'Authentication failed' }, 500)
		}
	} else {
		// Demo mode authentication
		const mockUser: User = {
			id: 'demo-user-1',
			email,
			name: 'Demo User',
			role: 'OWNER',
			tenantId: tenant.id,
			createdAt: new Date(),
			updatedAt: new Date(),
			status: 'active'
		}
		
		const token = createDemoJWT(mockUser)
		
		return c.json({
			token,
			user: mockUser,
			tenant
		})
	}
})

/**
 * === HEALTH CHECK ENDPOINT ===
 * Shows system status and architecture layer information
 */
app.get('/health', async (c) => {
	const tenant = c.get('tenant')
	const user = c.get('user')
	
	let organizationId = null
	if (tenant && tenant.id !== 'demo') {
		organizationId = await getOrganizationId(tenant.id, c.env.D1_MAIN)
	}
	
	return c.json({ 
		status: 'ok', 
		timestamp: new Date().toISOString(),
		architecture: {
			layer1_worker: 'active',
			layer2_d1: tenant?.id !== 'demo' ? 'active' : 'demo_mode',
			layer3_durable_objects: organizationId ? 'active' : 'demo_mode'
		},
		tenant: tenant?.id || 'unknown',
		organizationId: organizationId || 'demo',
		authenticated: !!user,
		user: user?.id || null
	})
})

/**
 * === TENANT MANAGEMENT ENDPOINTS ===
 * Administrative endpoints for managing tenants
 */
app.post('/admin/tenants', async (c) => {
	// In production, this would require admin authentication
	const body = await c.req.json()
	const { domain, name } = body
	
	try {
		const tenantId = crypto.randomUUID()
		const organizationId = `org-${tenantId}`
		
		// Insert new tenant into D1
		await c.env.D1_MAIN.prepare(`
			INSERT INTO tenants (id, domain, organization_id, name) 
			VALUES (?, ?, ?, ?)
		`).bind(tenantId, domain, organizationId, name).run()
		
		// Initialize the Organization Durable Object
		if (c.env.ORGANIZATION) {
			const objectId = c.env.ORGANIZATION.idFromName(organizationId)
			const organizationObject = c.env.ORGANIZATION.get(objectId)
			
			// Initialize with tenant data
			await organizationObject.fetch(new Request('http://internal/init', {
				method: 'POST',
				body: JSON.stringify({ tenantId, domain, name })
			}))
		}
		
		return c.json({
			id: tenantId,
			domain,
			organizationId,
			name,
			status: 'created'
		})
	} catch (error) {
		console.error('Error creating tenant:', error)
		return c.json({ error: 'Failed to create tenant' }, 500)
	}
})

/**
 * === WEBSOCKET SUBSCRIPTIONS ===
 * Route WebSocket connections to Organization Durable Objects
 */
app.all('/subscriptions', async (c) => {
	const tenant = c.get('tenant')
	if (!tenant) {
		return c.json({ error: 'Tenant not found' }, 404)
	}
	
	if (tenant.id !== 'demo') {
		const organizationId = await getOrganizationId(tenant.id, c.env.D1_MAIN)
		if (organizationId && c.env.ORGANIZATION) {
			const objectId = c.env.ORGANIZATION.idFromName(organizationId)
			const organizationObject = c.env.ORGANIZATION.get(objectId)
			
			return await organizationObject.fetch(c.req.raw)
		}
	}
	
	return c.json({ error: 'WebSocket subscriptions not available in demo mode' }, 400)
})

/**
 * === LEGACY REST API ENDPOINTS ===
 * Backward compatibility - route to appropriate layer
 */
app.get('/api/properties', async (c) => {
	const user = c.get('user')
	if (!user) {
		return c.json({ error: 'Not authenticated' }, 401)
	}
	
	const tenant = c.get('tenant')
	if (!tenant) {
		return c.json({ error: 'Tenant not found' }, 404)
	}
	
	// Route through GraphQL for consistency
	const graphqlQuery = {
		query: 'query { properties { id displayName type status } }'
	}
	
	const graphqlResponse = await fetch(c.req.url.replace('/api/properties', '/graphql'), {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
			'Authorization': c.req.header('Authorization') || ''
		},
		body: JSON.stringify(graphqlQuery)
	})
	
	const result = await graphqlResponse.json()
	return c.json(result.data?.properties || [])
})

/**
 * === STATIC ASSETS ===
 * Serve React app with SPA routing
 */
app.get('*', async (c) => {
	const assets = c.env.ASSETS
	if (assets) {
		const assetResponse = await assets.fetch(c.req.raw)
		return assetResponse
	}
	
	return c.text('Not found', 404)
})

/**
 * === WORKER EXPORT ===
 * Export both the fetch handler and Durable Object classes
 */
export default {
	fetch: app.fetch
}

// Export Durable Object classes for Cloudflare Workers runtime
export { Organization, Area, ManagementTeam, Global }
export { UserDO as User }

