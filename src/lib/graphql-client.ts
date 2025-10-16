/**
 * URQL GraphQL Client Configuration
 *
 * This client connects to the deployed GraphQL API on Cloudflare Workers.
 * It handles authentication, caching, and error handling.
 */

import { createClient, cacheExchange, fetchExchange, Client } from 'urql'
import { authExchange } from '@urql/exchange-auth'
import { devtoolsExchange } from '@urql/devtools'

// GraphQL endpoint configuration
const GRAPHQL_ENDPOINT = import.meta.env.PROD
	? 'https://app.maleebeach.com/graphql'  // Production endpoint
	: '/graphql'  // Development proxy

/**
 * Get auth token from localStorage (matches existing auth store)
 */
function getAuthToken(): string | null {
	try {
		const authState = localStorage.getItem('auth-storage')
		if (!authState) return null

		const parsed = JSON.parse(authState)
		return parsed.state?.token || null
	} catch (error) {
		console.error('Failed to get auth token:', error)
		return null
	}
}

/**
 * Create URQL client with authentication and caching
 */
export function createGraphQLClient(): Client {
	const client = createClient({
		url: GRAPHQL_ENDPOINT,
		exchanges: [
			// Development tools (only in dev mode)
			...(import.meta.env.DEV ? [devtoolsExchange] : []),

			// Cache exchange for performance
			cacheExchange,

			// Auth exchange for JWT token injection
			authExchange(async (utils) => {
				return {
					addAuthToOperation(operation) {
						const token = getAuthToken()
						if (!token) return operation

						return utils.appendHeaders(operation, {
							Authorization: `Bearer ${token}`,
						})
					},
					didAuthError(error) {
						// Check if error is authentication related
						return error.graphQLErrors.some(
							e => e.extensions?.code === 'UNAUTHENTICATED'
						)
					},
					async refreshAuth() {
						// TODO: Implement token refresh logic if needed
						// For now, just clear the token and redirect to login
						localStorage.removeItem('auth-storage')
						window.location.href = '/login'
					},
				}
			}),

			// Fetch exchange for HTTP requests
			fetchExchange,
		],

		// Request options
		fetchOptions: () => {
			const token = getAuthToken()
			return {
				headers: {
					authorization: token ? `Bearer ${token}` : '',
					'content-type': 'application/json',
				},
			}
		},
	})

	return client
}

/**
 * Singleton URQL client instance
 */
export const graphqlClient = createGraphQLClient()
