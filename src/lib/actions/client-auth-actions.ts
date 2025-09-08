'use client'

// Client-side auth actions for static export
import debug from 'debug'

const logger = debug('app:lib:client-auth')
import { 
	authenticateUser, 
	requestMagicLink, 
	verifyMagicLink,
	addAuthMethod,
	removeAuthMethod 
} from '@/lib/api/auth'

export async function loginAction(formData: FormData) {
	const email = formData.get('email') as string
	const method = formData.get('method') as 'passkey' | 'google' | 'microsoft'
	
	if (!email || !method) {
		return { success: false, message: 'Email and method are required' }
	}
	
	try {
		const result = await authenticateUser(email, method)
		
		if (result.success && result.token && result.user) {
			// Store in localStorage for client-side auth
			localStorage.setItem('auth-token', result.token)
			localStorage.setItem('user-info', JSON.stringify({
				id: result.user.id,
				email: result.user.email,
				name: result.user.name,
			}))
			
			// Set cookie for easier access
			document.cookie = `user-info=${encodeURIComponent(JSON.stringify({
				id: result.user.id,
				email: result.user.email,
				name: result.user.name,
			}))}; path=/; max-age=${7 * 24 * 60 * 60}; samesite=lax`
			
			return { success: true, user: result.user }
		}
		
		return result
	} catch (error) {
		console.error('Login error:', error)
		return { success: false, message: 'Authentication failed' }
	}
}

export async function logoutAction() {
	logger('logoutAction called, clearing client storage...')
	
	// Clear client-side storage
	localStorage.removeItem('auth-token')
	localStorage.removeItem('user-info')
	logger('localStorage cleared (auth-token, user-info)')
	
	// Clear cookie
	document.cookie = 'user-info=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT'
	logger('Cookies cleared')
	
	// Redirect using client-side navigation
	// NOTE: In SPA, we let the router handle this, don't force window.location here
	logger('logoutAction completed successfully')
	return { success: true, redirect: '/login' }
}

export async function requestMagicLinkAction(formData: FormData) {
	const email = formData.get('email') as string
	
	if (!email) {
		return { success: false, message: 'Email is required' }
	}
	
	try {
		const result = await requestMagicLink(email)
		return result
	} catch (error) {
		console.error('Magic link request error:', error)
		return { success: false, message: 'Failed to send magic link' }
	}
}

export async function verifyMagicLinkAction(token: string) {
	if (!token) {
		return { success: false, message: 'Token is required' }
	}
	
	try {
		const result = await verifyMagicLink(token)
		
		if (result.success && result.user) {
			const sessionToken = `magic-${Date.now()}-${result.user.id}`
			
			localStorage.setItem('auth-token', sessionToken)
			localStorage.setItem('user-info', JSON.stringify({
				id: result.user.id,
				email: result.user.email,
				name: result.user.name,
			}))
			
			document.cookie = `user-info=${encodeURIComponent(JSON.stringify({
				id: result.user.id,
				email: result.user.email,
				name: result.user.name,
			}))}; path=/; max-age=${24 * 60 * 60}; samesite=lax`
			
			return { success: true, user: result.user }
		}
		
		return result
	} catch (error) {
		console.error('Magic link verification error:', error)
		return { success: false, message: 'Failed to verify magic link' }
	}
}

// Get current session info from client storage
export function getCurrentUser() {
	try {
		const userInfo = localStorage.getItem('user-info')
		if (!userInfo) return null
		
		const user = JSON.parse(userInfo)
		return user
	} catch {
		return null
	}
}

// Check if user is authenticated
export function isAuthenticated(): boolean {
	const token = localStorage.getItem('auth-token')
	const user = getCurrentUser()
	return !!(token && user)
}