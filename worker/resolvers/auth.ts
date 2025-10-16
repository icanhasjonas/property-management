/**
 * Authentication & Users Resolvers
 * GraphQL IDs: auth-query-current-user, auth-query-user-by-id, auth-query-user-auth-methods,
 *              auth-mutation-passkey-register, auth-mutation-oauth-authenticate,
 *              auth-mutation-magic-link-request, auth-mutation-logout
 */

import type { GraphQLContext } from '../types'
import { mockUsers, mockAuthMethods } from './mock-data'

export const authQueries = {
	// auth-query-current-user
	me: (_, __, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}
		return context.user
	},

	// auth-query-user-by-id (admin only)
	user: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		if (context.user.role !== 'ADMIN') {
			throw new Error('Unauthorized: Admin access required')
		}

		const user = mockUsers.find(u =>
			u.id === id && u.tenantId === context.tenant?.id
		)

		if (!user) {
			throw new Error('User not found')
		}

		return user
	},

	// users query (admin only)
	users: (_, __, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		if (context.user.role !== 'ADMIN') {
			throw new Error('Unauthorized: Admin access required')
		}

		return mockUsers.filter(u => u.tenantId === context.tenant?.id)
	},
}

export const authMutations = {
	// auth-mutation-passkey-register
	registerPasskey: (_, { input }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const newAuthMethod = {
			id: `auth-${mockAuthMethods.length + 1}`,
			userId: context.user.id,
			method: 'PASSKEY',
			credentialId: input.credentialId,
			deviceName: input.deviceName,
			lastUsedAt: null,
			createdAt: new Date(),
		}

		mockAuthMethods.push(newAuthMethod)

		return newAuthMethod
	},

	// auth-mutation-oauth-authenticate
	authenticateOAuth: async (_, { input }, context: GraphQLContext) => {
		// In production, this would:
		// 1. Verify OAuth code with provider
		// 2. Get user info from provider
		// 3. Create or update user in database
		// 4. Generate JWT token

		// For now, mock the response
		const user = mockUsers[0]

		return {
			token: 'mock-jwt-token',
			user,
			session: {
				expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
			},
		}
	},

	// auth-mutation-magic-link-request
	requestMagicLink: async (_, { email }, context: GraphQLContext) => {
		// In production, this would:
		// 1. Verify email exists in tenant
		// 2. Generate magic link token
		// 3. Send email with magic link
		// 4. Track cooldown period

		const user = mockUsers.find(u =>
			u.email === email && u.tenantId === context.tenant?.id
		)

		if (!user) {
			// Don't reveal if email exists
			return {
				success: true,
				message: 'If an account exists with this email, a magic link has been sent',
				cooldownSeconds: 60,
			}
		}

		return {
			success: true,
			message: 'Magic link sent to your email',
			cooldownSeconds: 60,
		}
	},

	// auth-mutation-logout
	logout: (_, __, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// In production, this would:
		// 1. Invalidate JWT token
		// 2. Clear session from database
		// 3. Log logout event

		return {
			success: true,
		}
	},
}

// Field resolvers for User type
export const userFieldResolvers = {
	properties: (user, _, context: GraphQLContext) => {
		// Import properties mock data to avoid circular dependencies
		const { mockProperties } = require('./mock-data')

		if (user.role === 'OWNER') {
			return mockProperties.filter(p => p.ownerId === user.id)
		} else if (user.role === 'AGENT') {
			// For agents, return properties they manage
			return mockProperties.filter(p => p.tenantId === user.tenantId)
		}
		return []
	},

	authMethods: (user) => {
		// auth-query-user-auth-methods
		return mockAuthMethods
			.filter(a => a.userId === user.id)
			.map(a => a.method)
	},
}
