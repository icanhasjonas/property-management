// GraphQL Context types
export interface GraphQLContext {
	request: Request
	tenant?: Tenant
	user?: User
	db?: D1Database
	organizationId?: string
	storage?: DurableObjectStorage
	// Durable Object bindings
	env?: Env
	areaId?: string // Current area context
	managementTeamId?: string // Current management team context
}

// Database and domain types
export interface Tenant {
	id: string
	domain: string
	name: string
	createdAt: Date
}

export interface User {
	id: string
	email: string
	name: string
	role: 'OWNER' | 'AGENT' | 'ADMIN' | 'FAMILY'
	tenantId: string
	createdAt: Date
	updatedAt: Date
}

export interface Property {
	id: string
	displayName: string
	type: 'HOUSE' | 'APARTMENT' | 'ROW_HOUSE'
	status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE'
	specifications: PropertySpecifications
	description?: string
	tenantId: string
	ownerId?: string
	createdAt: Date
	updatedAt: Date
}

export interface PropertySpecifications {
	bedrooms: number
	bathrooms: number
	maxOccupancy: number
	internalSqm: number
	plotSizeSqm: number
}

export interface WorkOrder {
	id: string
	referenceNumber: string
	propertyId: string
	title: string
	description: string
	priority: 'LOW' | 'NORMAL' | 'URGENT' | 'DANGEROUS'
	status: 'DRAFT' | 'SUBMITTED' | 'ACKNOWLEDGED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'
	submittedById: string
	createdAt: Date
	updatedAt: Date
}

// JWT Grant - Unified permission structure
export interface JWTGrant {
	type: string // Grant type: 'area:read', 'area:write', 'unit:access', 'team:member', 'team:admin', etc.
	sub: string // Resource ID (areaId, unitId, teamId, etc.)
	selector?: Record<string, any> // Optional additional context/filtering
}

// JWT Token payload - Enhanced with DO routing information
export interface JWTPayload {
	// User identification (sub is the standard JWT field for userId/DO ID)
	sub: string // userId (DO ID) - route to this User DO
	email: string
	name: string
	role: 'OWNER' | 'RESIDENT' | 'AGENT' | 'ADMIN'

	// Unified permission grants
	grants: JWTGrant[]

	// Standard JWT fields
	iat: number // Issued at
	exp: number // Expires at
}

// Rate Limiter binding interface
export interface RateLimiter {
	limit(options: { key: string }): Promise<{ success: boolean }>
}

// Environment variables
export interface Env {
	// Database bindings
	D1_MAIN: D1Database

	// Durable Object bindings
	ORGANIZATION: DurableObjectNamespace
	AREA: DurableObjectNamespace
	USER: DurableObjectNamespace
	MANAGEMENT_TEAM: DurableObjectNamespace
	GLOBAL: DurableObjectNamespace

	// Rate Limiter bindings
	GRAPHQL_RATE_LIMITER: RateLimiter
	AUTH_IDENTIFIER_RATE_LIMITER: RateLimiter
	AUTH_IP_RATE_LIMITER: RateLimiter

	// Assets binding for static files
	ASSETS?: Fetcher

	// JWT Secret for token verification
	JWT_SECRET: string

	// Environment
	ENVIRONMENT: string
}
