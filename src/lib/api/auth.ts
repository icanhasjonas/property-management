import { User, UserAuthentication } from '@/types'
import { mockUsers, mockAuthMethods } from './mock-data'

// Simulate API delay
function delay(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms))
}

// Mock authentication
export async function authenticateUser(
	email: string,
	method: 'passkey' | 'google' | 'microsoft' | 'magic_link'
): Promise<{ 
	success: boolean
	user?: User
	token?: string
	message?: string 
}> {
	await delay(800) // Simulate auth processing time
	
	const user = mockUsers.find(u => u.email === email && u.status === 'active')
	if (!user) {
		return { success: false, message: 'User not found' }
	}
	
	// Check if user has this authentication method
	const hasMethod = mockAuthMethods.some(
		auth => auth.userId === user.id && auth.method === method
	)
	
	if (!hasMethod && method !== 'magic_link') {
		return { success: false, message: 'Authentication method not set up for this user' }
	}
	
	// Mock successful authentication
	const token = `mock-token-${Date.now()}-${user.id}`
	
	// Update last login
	user.lastLoginAt = new Date()
	
	return {
		success: true,
		user,
		token,
		message: 'Authentication successful'
	}
}

// Get user authentication methods
export async function getUserAuthMethods(userId: string): Promise<UserAuthentication[]> {
	await delay(200)
	return mockAuthMethods.filter(auth => auth.userId === userId)
}

// Add authentication method
export async function addAuthMethod({
	userId,
	method,
	credentialId,
	deviceName,
}: {
	userId: string
	method: 'passkey' | 'google' | 'microsoft'
	credentialId?: string
	deviceName?: string
}): Promise<{ success: boolean; message: string }> {
	await delay(1000) // Simulate setup time
	
	// Check if method already exists
	const existingMethod = mockAuthMethods.find(
		auth => auth.userId === userId && auth.method === method
	)
	
	if (existingMethod) {
		return { success: false, message: 'Authentication method already exists' }
	}
	
	// Add new method
	const newMethod: UserAuthentication = {
		id: `auth-${Date.now()}`,
		userId,
		method,
		credentialId,
		deviceName: deviceName || `${method} device`,
		lastUsedAt: new Date(),
		createdAt: new Date(),
	}
	
	mockAuthMethods.push(newMethod)
	
	return { success: true, message: 'Authentication method added successfully' }
}

// Remove authentication method
export async function removeAuthMethod(authId: string): Promise<{ success: boolean; message: string }> {
	await delay(300)
	
	const authIndex = mockAuthMethods.findIndex(auth => auth.id === authId)
	if (authIndex === -1) {
		return { success: false, message: 'Authentication method not found' }
	}
	
	const auth = mockAuthMethods[authIndex]
	const userMethods = mockAuthMethods.filter(a => a.userId === auth.userId)
	
	// Don't allow removing the last authentication method
	if (userMethods.length === 1) {
		return { success: false, message: 'Cannot remove the last authentication method' }
	}
	
	mockAuthMethods.splice(authIndex, 1)
	
	return { success: true, message: 'Authentication method removed successfully' }
}

// Request magic link
export async function requestMagicLink(email: string): Promise<{ success: boolean; message: string }> {
	await delay(500)
	
	const user = mockUsers.find(u => u.email === email && u.status === 'active')
	if (!user) {
		// Don't reveal if email exists for security
		return { success: true, message: 'If the email exists, a magic link has been sent' }
	}
	
	// In real implementation, this would send an email
	console.log(`Magic link sent to ${email}`)
	
	return { 
		success: true, 
		message: 'Magic link sent to your email. Please check your inbox.' 
	}
}

// Verify magic link token
export async function verifyMagicLink(token: string): Promise<{ 
	success: boolean
	user?: User
	message?: string 
}> {
	await delay(300)
	
	// Mock token verification
	if (!token.startsWith('magic-')) {
		return { success: false, message: 'Invalid magic link' }
	}
	
	// Extract user ID from mock token
	const parts = token.split('-')
	if (parts.length < 3) {
		return { success: false, message: 'Invalid magic link format' }
	}
	
	const userId = parts[2]
	const user = mockUsers.find(u => u.id === userId && u.status === 'active')
	
	if (!user) {
		return { success: false, message: 'User not found' }
	}
	
	// Check if token is expired (mock: 15 minutes)
	const tokenTime = parseInt(parts[1])
	const now = Date.now()
	const fifteenMinutes = 15 * 60 * 1000
	
	if (now - tokenTime > fifteenMinutes) {
		return { success: false, message: 'Magic link has expired' }
	}
	
	// Update last login
	user.lastLoginAt = new Date()
	
	return {
		success: true,
		user,
		message: 'Magic link verified successfully'
	}
}

// Validate session token
export async function validateSession(token: string): Promise<{ 
	valid: boolean
	user?: User 
}> {
	await delay(100)
	
	// Mock token validation
	if (!token.startsWith('mock-token-')) {
		return { valid: false }
	}
	
	const parts = token.split('-')
	if (parts.length < 4) {
		return { valid: false }
	}
	
	const userId = parts[3]
	const user = mockUsers.find(u => u.id === userId && u.status === 'active')
	
	if (!user) {
		return { valid: false }
	}
	
	// Check token age (mock: 7 days for regular tokens)
	const tokenTime = parseInt(parts[2])
	const now = Date.now()
	const sevenDays = 7 * 24 * 60 * 60 * 1000
	
	if (now - tokenTime > sevenDays) {
		return { valid: false }
	}
	
	return { valid: true, user }
}