import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { createYoga } from 'graphql-yoga'
import { makeExecutableSchema } from '@graphql-tools/schema'
import { typeDefs } from './schema'
import { resolvers } from './resolvers'
import { extractBearerToken, verifyJWT, extractTenantFromHost, createMockTenant, jwtPayloadToUser, createDemoJWT } from './auth'
import type { Env, GraphQLContext, User } from './types'

const app = new Hono<{ Bindings: Env }>()

// Add CORS middleware
app.use('*', cors({
	origin: ['http://localhost:3001', 'http://localhost:5173', 'https://malee.com', 'https://*.malee.com'],
	credentials: true,
	allowHeaders: ['Content-Type', 'Authorization'],
	allowMethods: ['GET', 'POST', 'OPTIONS']
}))

// Multi-tenant + Auth middleware
app.use('*', async (c, next) => {
	// Extract tenant from domain
	const host = c.req.header('host') || 'main.malee.com'
	const tenantId = extractTenantFromHost(host)
	const tenant = createMockTenant(tenantId)
	
	// Store tenant in context
	c.set('tenant', tenant)
	
	// Extract and verify JWT token
	const token = extractBearerToken(c.req.raw)
	if (token) {
		const jwtSecret = c.env.JWT_SECRET || 'demo-secret'
		const payload = await verifyJWT(token, jwtSecret)
		
		if (payload && payload.tenantId === tenantId) {
			const user = jwtPayloadToUser(payload)
			c.set('user', user)
		}
	}
	
	await next()
})

// Create executable GraphQL schema
const schema = makeExecutableSchema({
	typeDefs,
	resolvers
})

// Create GraphQL Yoga instance
const yoga = createYoga({
	schema,
	context: (context) => {
		// Context will be populated by the Hono handler
		return context
	},
	graphiQL: {
		title: 'Malee Beach Community Portal - GraphQL API',
		defaultQuery: `# 🎮 Welcome to Malee Beach Community Portal GraphQL API!
# 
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
      pendingWorkOrders
      completedWorkOrders
    }
  }
}

# 3. Get all properties (requires authentication)
query GetProperties {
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

# 🔐 AUTHENTICATION STEPS:
# 1. Get a demo token first:
#    curl -X POST http://localhost:8787/auth/login \\
#      -H "Content-Type: application/json" \\
#      -d '{"email": "test@example.com", "password": "test"}'
#
# 2. Copy the token from the response
# 3. Add this header in the "Headers" tab below:
#    {
#      "Authorization": "Bearer YOUR_JWT_TOKEN_HERE"
#    }
# 4. Run your queries!

# 🚀 Quick test without auth:
query IntrospectionTest {
  __schema {
    queryType {
      name
    }
  }
}`,
		headers: {
			'Authorization': 'Bearer demo-token-here'
		}
	},
	multipart: false, // Disable file uploads for now
})

// GraphQL endpoint - handle both GET and POST
app.all('/graphql', async (c) => {
	// Pass Hono context to Yoga
	const tenant = c.get('tenant')
	const user = c.get('user')
	
	// Get tenant-specific database binding
	let db: D1Database | undefined
	if (tenant?.id && tenant.id !== 'main') {
		const dbKey = `D1_${tenant.id.toUpperCase()}`
		db = c.env[dbKey as keyof Env] as D1Database
	} else {
		db = c.env.D1_MAIN
	}
	
	const response = await yoga.fetch(c.req.raw, {
		tenant,
		user,
		db
	})
	
	return response
})

// Demo auth endpoints for testing
app.post('/auth/login', async (c) => {
	const body = await c.req.json()
	const { email, password } = body
	
	// Mock authentication - replace with real auth logic
	const tenant = c.get('tenant')
	if (!tenant) {
		return c.json({ error: 'Tenant not found' }, 400)
	}
	
	// Mock user lookup
	const mockUser: User = {
		id: '1',
		email,
		name: 'Demo User',
		role: 'OWNER',
		tenantId: tenant.id,
		createdAt: new Date(),
		updatedAt: new Date()
	}
	
	const token = createDemoJWT(mockUser)
	
	return c.json({
		token,
		user: mockUser,
		tenant
	})
})

// Health check endpoint
app.get('/health', (c) => {
	return c.json({ 
		status: 'ok', 
		timestamp: new Date().toISOString(),
		tenant: c.get('tenant')?.id || 'unknown'
	})
})

// Legacy REST API endpoints (keep for backward compatibility)
app.get('/api/properties', (c) => {
	const user = c.get('user')
	if (!user) {
		return c.json({ error: 'Not authenticated' }, 401)
	}
	
	return c.json([
		{
			id: 'E9',
			displayName: 'Villa E9',
			type: 'HOUSE',
			status: 'ACTIVE'
		}
	])
})

// Serve static assets (React app) for all other routes
app.get('*', async (c) => {
	const assets = c.env.ASSETS
	if (assets) {
		const url = new URL(c.req.url)
		const assetResponse = await assets.fetch(c.req.raw)
		return assetResponse
	}
	
	return c.text('Not found', 404)
})

export default {
	fetch: app.fetch
}

