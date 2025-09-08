import { UserAuthentication } from '@/types'
import { client, utils } from '@passwordless-id/webauthn'
import debug from 'debug'

const logger = debug('app:lib:auth:demo-passkey')

// Demo passkey storage key
const DEMO_PASSKEYS_KEY = 'malee_demo_passkeys'
const DEMO_PASSKEY_SESSIONS_KEY = 'malee_demo_passkey_sessions'

interface DemoPasskey {
	id: string
	userId: string
	credentialId: string
	deviceName: string
	publicKey: string // Base64 encoded mock public key
	createdAt: string
	lastUsedAt: string
}

interface DemoPasskeySession {
	credentialId: string
	userId: string
	createdAt: string
	expiresAt: string
}

/**
 * Check if WebAuthn/Passkeys are supported in the current browser
 */
export function isPasskeySupported(): boolean {
	return client.isAvailable()
}

/**
 * Check if platform authenticator is available
 */
export async function isPlatformAuthenticatorAvailable(): Promise<boolean> {
	if (!isPasskeySupported()) {
		return false
	}

	try {
		return await client.isLocalAuthenticator()
	} catch (error) {
		logger('Platform authenticator check failed:', error)
		return true // Assume available for demo
	}
}

/**
 * Get a user-friendly device name based on user agent
 */
export function getAuthenticatorName(): string {
	if (typeof navigator === 'undefined') return 'Unknown Device'
	
	const userAgent = navigator.userAgent
	
	if (userAgent.includes('Mac')) {
		return 'MacBook (Touch ID)'
	} else if (userAgent.includes('Windows')) {
		return 'Windows PC (Windows Hello)'
	} else if (userAgent.includes('Android')) {
		return 'Android Device (Fingerprint)'
	} else if (userAgent.includes('iPhone')) {
		return 'iPhone (Face ID)'
	} else if (userAgent.includes('iPad')) {
		return 'iPad (Face ID / Touch ID)'
	} else if (userAgent.includes('Chrome')) {
		return 'Chrome Browser'
	} else if (userAgent.includes('Firefox')) {
		return 'Firefox Browser'
	} else if (userAgent.includes('Safari')) {
		return 'Safari Browser'
	}
	
	return 'Device Authenticator'
}

/**
 * Get a user-friendly device name based on user agent
 */
function getDeviceName(): string {
	return getAuthenticatorName()
}

/**
 * Generate a mock base64 public key for demo purposes
 */
function generateMockPublicKey(): string {
	const bytes = new Uint8Array(64)
	crypto.getRandomValues(bytes)
	return btoa(String.fromCharCode(...bytes))
}

/**
 * Get stored demo passkeys from localStorage
 */
function getStoredPasskeys(): DemoPasskey[] {
	try {
		const stored = localStorage.getItem(DEMO_PASSKEYS_KEY)
		return stored ? JSON.parse(stored) : []
	} catch (error) {
		logger('Error reading stored passkeys:', error)
		return []
	}
}

/**
 * Store demo passkeys to localStorage
 */
function storePasskeys(passkeys: DemoPasskey[]): void {
	try {
		localStorage.setItem(DEMO_PASSKEYS_KEY, JSON.stringify(passkeys))
	} catch (error) {
		logger('Error storing passkeys:', error)
		throw new Error('Failed to store passkey')
	}
}

/**
 * Get stored demo passkey sessions
 */
function getStoredSessions(): DemoPasskeySession[] {
	try {
		const stored = localStorage.getItem(DEMO_PASSKEY_SESSIONS_KEY)
		return stored ? JSON.parse(stored) : []
	} catch (error) {
		logger('Error reading stored sessions:', error)
		return []
	}
}

/**
 * Store demo passkey sessions
 */
function storeSessions(sessions: DemoPasskeySession[]): void {
	try {
		localStorage.setItem(DEMO_PASSKEY_SESSIONS_KEY, JSON.stringify(sessions))
	} catch (error) {
		logger('Error storing sessions:', error)
	}
}

/**
 * Clean expired sessions
 */
function cleanExpiredSessions(): void {
	const sessions = getStoredSessions()
	const now = new Date().toISOString()
	const validSessions = sessions.filter(session => session.expiresAt > now)
	
	if (validSessions.length !== sessions.length) {
		storeSessions(validSessions)
		logger('Cleaned expired passkey sessions')
	}
}

/**
 * Register a new demo passkey using localStorage storage
 */
export async function registerDemoPasskey(
	userId: string,
	userName: string,
	userDisplayName: string
): Promise<{ success: boolean; credentialId?: string; error?: string }> {
	logger('Registering localStorage-based demo passkey for user:', userId, userName)
	
	if (!isPasskeySupported()) {
		return { success: false, error: 'Passkeys not supported in this browser' }
	}

	try {
		// Check if platform authenticator is available
		const platformAvailable = await isPlatformAuthenticatorAvailable()
		if (!platformAvailable) {
			logger('Platform authenticator not available, continuing with demo')
		}

		logger('Creating WebAuthn credential for localStorage demo...')
		
		// Generate a unique challenge using Web Crypto API
		const challengeBuffer = crypto.getRandomValues(new Uint8Array(32))
		const challenge = utils.toBase64url(challengeBuffer)
		
		logger('Challenge generated:', challenge.substring(0, 20) + '...')
		
		// Register with WebAuthn - this will create a real credential but we'll store our own metadata
		const registration = await client.register({
			challenge,
			user: userName,
			authenticatorType: 'auto', // Allow both platform and cross-platform
			userVerification: 'preferred',
			timeout: 60000,
			userHandle: userId
		})
		
		logger('WebAuthn registration successful, storing in localStorage')
		
		// Create our own credential ID for localStorage storage
		const credentialId = `demo_${Date.now()}_${Math.random().toString(36).slice(2)}`
		const deviceName = getDeviceName()
		
		// Store our demo passkey data in localStorage
		const passkeys = getStoredPasskeys()
		const newPasskey: DemoPasskey = {
			id: `passkey_${Date.now()}`,
			userId,
			credentialId,
			deviceName,
			publicKey: 'localStorage_demo_key', // Demo marker for localStorage storage
			createdAt: new Date().toISOString(),
			lastUsedAt: new Date().toISOString(),
		}
		
		passkeys.push(newPasskey)
		storePasskeys(passkeys)
		
		logger('Successfully registered localStorage demo passkey:', credentialId)
		
		return { success: true, credentialId }
		
	} catch (error) {
		logger('WebAuthn registration failed:', error)
		
		if (error instanceof Error && (error.message.includes('cancelled') || error.message.includes('NotAllowedError'))) {
			return { success: false, error: 'Registration was cancelled by user' }
		}
		
		if (error instanceof Error && error.message.includes('atob')) {
			logger('Base64 decoding error detected - clearing corrupted localStorage data:', error.message)
			clearAllDemoPasskeys()
			return { success: false, error: 'Corrupted passkey data detected and cleared. Please try registering again.' }
		}
		
		return { 
			success: false, 
			error: error instanceof Error ? error.message : 'WebAuthn registration failed'
		}
	}
}

/**
 * Authenticate with a demo passkey using localStorage storage
 */
export async function authenticateWithDemoPasskey(
	userName?: string
): Promise<{ success: boolean; userId?: string; credentialId?: string; error?: string }> {
	logger('Authenticating with localStorage-based demo passkey for user:', userName)
	
	if (!isPasskeySupported()) {
		return { success: false, error: 'Passkeys not supported in this browser' }
	}

	// Early check - if no passkeys exist, return immediately
	const storedPasskeys = getStoredPasskeys()
	if (storedPasskeys.length === 0) {
		logger('No passkeys found in storage, returning early')
		return { success: false, error: 'No passkeys registered for demo. Please go to Account Settings to register a new passkey.' }
	}

	try {
		// Clean expired sessions first
		cleanExpiredSessions()
		
		logger('Found stored passkeys:', storedPasskeys.length)
		
		// For localStorage demo, we create a simple WebAuthn authentication challenge
		// but use our stored credential data for verification
		logger('Starting WebAuthn authentication challenge...')
		
		// Generate a unique challenge for security
		const challengeBuffer = crypto.getRandomValues(new Uint8Array(32))
		const challenge = utils.toBase64url(challengeBuffer)
		
		logger('Authentication challenge generated:', challenge.substring(0, 20) + '...')
		
		// Use WebAuthn to verify user presence/biometric without specific credentials
		// This will prompt for biometric verification
		const authentication = await client.authenticate({
			challenge,
			allowCredentials: [], // Empty array - allow any available authenticator
			authenticatorType: 'auto',
			userVerification: 'preferred',
			timeout: 60000
		})
		
		logger('WebAuthn biometric verification successful:', authentication.id)
		
		// Since we're using localStorage storage, pick the first available passkey
		// In a real implementation, you might match by user or device
		const selectedPasskey = storedPasskeys[0]
		
		logger('Selected passkey for demo:', selectedPasskey.id)
		
		// Update last used time
		selectedPasskey.lastUsedAt = new Date().toISOString()
		storePasskeys(storedPasskeys)
		
		// Create session
		const sessions = getStoredSessions()
		const newSession: DemoPasskeySession = {
			credentialId: selectedPasskey.credentialId,
			userId: selectedPasskey.userId,
			createdAt: new Date().toISOString(),
			expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
		}
		sessions.push(newSession)
		storeSessions(sessions)
		
		logger('Successfully authenticated with localStorage demo passkey:', selectedPasskey.credentialId)
		
		return { 
			success: true, 
			userId: selectedPasskey.userId, 
			credentialId: selectedPasskey.credentialId
		}
		
	} catch (error) {
		logger('WebAuthn biometric authentication failed:', error)
		
		if (error instanceof Error && (error.message.includes('cancelled') || error.message.includes('NotAllowedError'))) {
			return { success: false, error: 'Authentication was cancelled by user' }
		}
		
		if (error instanceof Error && error.message.includes('atob')) {
			logger('Base64 decoding error detected - clearing corrupted localStorage data:', error.message)
			clearAllDemoPasskeys()
			return { success: false, error: 'Corrupted passkey data detected and cleared. Please register a new passkey.' }
		}
		
		return { 
			success: false, 
			error: error instanceof Error ? error.message : 'WebAuthn authentication failed'
		}
	}
}

/**
 * Get demo passkeys for a user
 */
export function getDemoPasskeysForUser(userId: string): UserAuthentication[] {
	const passkeys = getStoredPasskeys()
	return passkeys
		.filter(p => p.userId === userId)
		.map(passkey => ({
			id: passkey.id,
			userId: passkey.userId,
			method: 'passkey' as const,
			credentialId: passkey.credentialId,
			deviceName: passkey.deviceName,
			lastUsedAt: new Date(passkey.lastUsedAt),
			createdAt: new Date(passkey.createdAt),
		}))
}

/**
 * Remove a demo passkey
 */
export function removeDemoPasskey(credentialId: string): boolean {
	try {
		const passkeys = getStoredPasskeys()
		const filteredPasskeys = passkeys.filter(p => p.credentialId !== credentialId)
		
		if (filteredPasskeys.length !== passkeys.length) {
			storePasskeys(filteredPasskeys)
			logger('Removed demo passkey:', credentialId)
			return true
		}
		
		return false
	} catch (error) {
		logger('Error removing demo passkey:', error)
		return false
	}
}

/**
 * Clear all demo passkeys (for testing)
 */
export function clearAllDemoPasskeys(): void {
	try {
		localStorage.removeItem(DEMO_PASSKEYS_KEY)
		localStorage.removeItem(DEMO_PASSKEY_SESSIONS_KEY)
		logger('Cleared all demo passkeys and sessions')
	} catch (error) {
		logger('Error clearing demo passkeys:', error)
	}
}

/**
 * Debug function to check localStorage data format
 */
export function debugPasskeyStorage(): void {
	try {
		const passkeys = localStorage.getItem(DEMO_PASSKEYS_KEY)
		const sessions = localStorage.getItem(DEMO_PASSKEY_SESSIONS_KEY)
		
		logger('Raw passkeys data:', passkeys)
		logger('Raw sessions data:', sessions)
		
		if (passkeys) {
			try {
				const parsed = JSON.parse(passkeys)
				logger('Parsed passkeys:', parsed)
			} catch (e) {
				logger('Failed to parse passkeys JSON:', e)
			}
		}
	} catch (error) {
		logger('Error debugging storage:', error)
	}
}

/**
 * Check if user has valid passkey session
 */
export function hasValidPasskeySession(userId: string): boolean {
	cleanExpiredSessions()
	const sessions = getStoredSessions()
	const now = new Date().toISOString()
	
	return sessions.some(session => 
		session.userId === userId && 
		session.expiresAt > now
	)
}