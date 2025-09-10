'use client'

export interface MagicLinkRequest {
	email: string
	redirectUrl?: string
	expiresIn?: number // seconds
}

export interface MagicLinkResponse {
	success: boolean
	message: string
	requestId?: string
}

export interface MagicLinkVerification {
	token: string
	email: string
}

export interface MagicLinkVerifyResult {
	success: boolean
	user: {
		id: string
		email: string
		name: string
	}
	token: string
	expiresAt: string
}

/**
 * Request a magic link to be sent to the user's email
 */
export async function requestMagicLink(
	email: string, 
	redirectUrl?: string
): Promise<MagicLinkResponse> {
	try {
		const response = await fetch('/api/auth/magic-link/request', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				email,
				redirectUrl: redirectUrl || `${window.location.origin}/auth/magic-link/verify`,
				expiresIn: 15 * 60 // 15 minutes
			} as MagicLinkRequest)
		})

		const result = await response.json()

		if (!response.ok) {
			throw new Error(result.error || 'Failed to send magic link')
		}

		return result
	} catch (error) {
		console.error('Magic link request failed:', error)
		throw error
	}
}

/**
 * Verify a magic link token and authenticate the user
 */
export async function verifyMagicLink(token: string): Promise<MagicLinkVerifyResult> {
	try {
		const response = await fetch('/api/auth/magic-link/verify', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({ token })
		})

		const result = await response.json()

		if (!response.ok) {
			throw new Error(result.error || 'Magic link verification failed')
		}

		return result
	} catch (error) {
		console.error('Magic link verification failed:', error)
		throw error
	}
}

/**
 * Check if the current URL contains a magic link token
 */
export function getMagicLinkToken(): string | null {
	const urlParams = new URLSearchParams(window.location.search)
	return urlParams.get('token')
}

/**
 * Validate email format for magic link
 */
export function isValidEmail(email: string): boolean {
	const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
	return emailRegex.test(email)
}

/**
 * Check rate limiting for magic link requests
 * Returns the remaining time in seconds until next request is allowed
 */
export function checkMagicLinkRateLimit(email: string): number {
	const key = `magic_link_${email}`
	const lastRequest = localStorage.getItem(key)
	
	if (!lastRequest) {
		return 0 // No previous request, can send immediately
	}

	const lastRequestTime = parseInt(lastRequest, 10)
	const now = Date.now()
	const timeDiff = (now - lastRequestTime) / 1000 // Convert to seconds
	const rateLimit = 60 // 1 minute between requests
	
	return Math.max(0, rateLimit - timeDiff)
}

/**
 * Record a magic link request for rate limiting
 */
export function recordMagicLinkRequest(email: string): void {
	const key = `magic_link_${email}`
	localStorage.setItem(key, Date.now().toString())
}

/**
 * Get user-friendly error messages for magic link operations
 */
export function getMagicLinkErrorMessage(error: Error): string {
	const message = error.message.toLowerCase()
	
	if (message.includes('rate limit') || message.includes('too many requests')) {
		return 'Too many magic link requests. Please wait before trying again.'
	} else if (message.includes('invalid email')) {
		return 'Please enter a valid email address.'
	} else if (message.includes('expired') || message.includes('invalid token')) {
		return 'This magic link has expired or is invalid. Please request a new one.'
	} else if (message.includes('not found')) {
		return 'This email address is not registered. Please sign up first.'
	}
	
	return 'Something went wrong. Please try again.'
}

/**
 * Mock magic link implementation for development/demo
 */
export const mockMagicLink = {
	async request(email: string): Promise<MagicLinkResponse> {
		// Simulate API delay
		await new Promise(resolve => setTimeout(resolve, 1000))
		
		// Simulate rate limiting
		const remainingTime = checkMagicLinkRateLimit(email)
		if (remainingTime > 0) {
			throw new Error(`Rate limit exceeded. Please wait ${Math.ceil(remainingTime)} seconds.`)
		}
		
		recordMagicLinkRequest(email)
		
		return {
			success: true,
			message: `Magic link sent to ${email}`,
			requestId: `mock_request_${Date.now()}`
		}
	},

	async verify(token: string): Promise<MagicLinkVerifyResult> {
		// Simulate API delay
		await new Promise(resolve => setTimeout(resolve, 800))
		
		// Mock verification - in real implementation, this would validate the token
		if (!token || token.length < 10) {
			throw new Error('Invalid or expired magic link')
		}
		
		return {
			success: true,
			user: {
				id: 'user_magic_123',
				email: 'demo@maleebeach.com',
				name: 'Magic Link User'
			},
			token: `session_${Date.now()}`,
			expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours
		}
	},

	generateMockToken(): string {
		// Generate a mock token for demo purposes
		const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
		let token = ''
		for (let i = 0; i < 32; i++) {
			token += characters.charAt(Math.floor(Math.random() * characters.length))
		}
		return token
	}
}