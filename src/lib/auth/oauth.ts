'use client'

export type OAuthProvider = 'google' | 'microsoft'

export interface OAuthConfig {
	clientId: string
	redirectUri: string
	scope: string
	responseType: 'code'
	state?: string
}

export interface OAuthUser {
	id: string
	email: string
	name: string
	picture?: string
	provider: OAuthProvider
}

/**
 * OAuth configuration for different providers
 * Lazy-loaded to avoid window access at module evaluation time
 */
function getOAuthConfigs(): Record<OAuthProvider, Omit<OAuthConfig, 'state'>> {
	return {
		google: {
			clientId: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || 'demo-google-client-id',
			redirectUri: `${window.location.origin}/auth/callback/google`,
			scope: 'openid email profile',
			responseType: 'code'
		},
		microsoft: {
			clientId: process.env.NEXT_PUBLIC_MICROSOFT_CLIENT_ID || 'demo-microsoft-client-id',
			redirectUri: `${window.location.origin}/auth/callback/microsoft`,
			scope: 'openid email profile User.Read',
			responseType: 'code'
		}
	}
}

/**
 * Generate OAuth authorization URL
 */
export function getOAuthAuthorizationUrl(provider: OAuthProvider): string {
	const config = getOAuthConfigs()[provider]
	const state = generateRandomState()
	
	// Store state in localStorage for CSRF protection
	localStorage.setItem(`oauth_state_${provider}`, state)
	
	const params = new URLSearchParams({
		client_id: config.clientId,
		redirect_uri: config.redirectUri,
		scope: config.scope,
		response_type: config.responseType,
		state,
		...(provider === 'microsoft' && { 
			response_mode: 'query',
			prompt: 'select_account'
		})
	})

	const authUrl = provider === 'google' 
		? 'https://accounts.google.com/o/oauth2/v2/auth'
		: 'https://login.microsoftonline.com/common/oauth2/v2.0/authorize'

	return `${authUrl}?${params.toString()}`
}

/**
 * Initiate OAuth flow by redirecting to provider
 * NOTE: Must use window.location.href for external OAuth redirects to Google/Microsoft
 * This is different from internal navigation which uses Next.js router
 */
export function initiateOAuthFlow(provider: OAuthProvider): void {
	const authUrl = getOAuthAuthorizationUrl(provider)
	// External redirect to OAuth provider - cannot use Next.js router for this
	window.location.href = authUrl
}

/**
 * Handle OAuth callback and exchange code for tokens
 */
export async function handleOAuthCallback(
	provider: OAuthProvider, 
	code: string, 
	state: string
): Promise<OAuthUser> {
	// Verify state parameter for CSRF protection
	const storedState = localStorage.getItem(`oauth_state_${provider}`)
	if (!storedState || storedState !== state) {
		throw new Error('Invalid OAuth state parameter')
	}

	// Clean up stored state
	localStorage.removeItem(`oauth_state_${provider}`)

	// Exchange code for tokens via our API
	const response = await fetch('/api/auth/oauth/callback', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			provider,
			code,
			redirectUri: getOAuthConfigs()[provider].redirectUri
		})
	})

	if (!response.ok) {
		throw new Error(`OAuth callback failed: ${response.statusText}`)
	}

	const result = await response.json()
	
	if (!result.success) {
		throw new Error(result.error || 'OAuth authentication failed')
	}

	return result.user
}

/**
 * Generate a random state parameter for CSRF protection
 */
function generateRandomState(): string {
	const array = new Uint32Array(4)
	crypto.getRandomValues(array)
	return Array.from(array, dec => dec.toString(16).padStart(8, '0')).join('')
}

/**
 * Check if we're currently handling an OAuth callback
 */
export function isOAuthCallback(): { provider: OAuthProvider; code: string; state: string } | null {
	const urlParams = new URLSearchParams(window.location.search)
	const code = urlParams.get('code')
	const state = urlParams.get('state')
	
	if (!code || !state) {
		return null
	}

	// Determine provider from current path
	const path = window.location.pathname
	if (path.includes('/auth/callback/google')) {
		return { provider: 'google', code, state }
	} else if (path.includes('/auth/callback/microsoft')) {
		return { provider: 'microsoft', code, state }
	}

	return null
}

/**
 * Get provider-specific branding information
 */
export function getProviderInfo(provider: OAuthProvider) {
	switch (provider) {
		case 'google':
			return {
				name: 'Google',
				color: '#4285f4',
				icon: '🔵',
				buttonText: 'Continue with Google'
			}
		case 'microsoft':
			return {
				name: 'Microsoft',
				color: '#0078d4',
				icon: '🔷',
				buttonText: 'Continue with Microsoft'
			}
		default:
			return {
				name: 'OAuth Provider',
				color: '#6b7280',
				icon: '🔑',
				buttonText: 'Continue with OAuth'
			}
	}
}

/**
 * Mock OAuth implementation for development/demo
 */
export const mockOAuth = {
	async authenticate(provider: OAuthProvider): Promise<OAuthUser> {
		// Simulate OAuth flow delay
		await new Promise(resolve => setTimeout(resolve, 2000))
		
		const providerInfo = getProviderInfo(provider)
		
		return {
			id: `${provider}_user_123`,
			email: `demo@${provider}.com`,
			name: `Demo ${providerInfo.name} User`,
			picture: `https://ui-avatars.com/api/?name=${providerInfo.name}+User&background=random`,
			provider
		}
	},

	isCallback: (): boolean => {
		return window.location.search.includes('code=') && 
			   window.location.search.includes('state=')
	}
}