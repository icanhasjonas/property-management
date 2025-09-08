import { UserAuthentication } from '@/types'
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
	if (typeof window === 'undefined') return false
	
	return !!(
		window?.PublicKeyCredential &&
		typeof window.PublicKeyCredential === 'function' &&
		typeof navigator?.credentials?.create === 'function' &&
		typeof navigator?.credentials?.get === 'function'
	)
}

/**
 * Check if platform authenticator is available
 */
export async function isPlatformAuthenticatorAvailable(): Promise<boolean> {
	if (!isPasskeySupported()) {
		return false
	}

	try {
		const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
		return available
	} catch (error) {
		logger('Platform authenticator check failed:', error)
		return true // Assume available for demo
	}
}

/**
 * Get a user-friendly device name based on user agent
 */
function getDeviceName(): string {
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
 * Register a new demo passkey
 */
export async function registerDemoPasskey(
	userId: string,
	userName: string,
	userDisplayName: string
): Promise<{ success: boolean; credentialId?: string; error?: string }> {
	logger('Registering demo passkey for user:', userId, userName)
	
	if (!isPasskeySupported()) {
		return { success: false, error: 'Passkeys not supported in this browser' }
	}

	try {
		// Check if platform authenticator is available
		const platformAvailable = await isPlatformAuthenticatorAvailable()
		if (!platformAvailable) {
			logger('Platform authenticator not available, continuing with demo')
		}

		// Create WebAuthn credential creation options
		const challenge = crypto.getRandomValues(new Uint8Array(32))
		const userId_bytes = new TextEncoder().encode(userId)
		
		const createOptions: PublicKeyCredentialCreationOptions = {
			challenge,
			rp: {
				name: "Malee Beach Community Portal",
				id: window.location.hostname,
			},
			user: {
				id: userId_bytes,
				name: userName,
				displayName: userDisplayName,
			},
			pubKeyCredParams: [
				{ alg: -7, type: "public-key" }, // ES256
				{ alg: -257, type: "public-key" }, // RS256
			],
			timeout: 60000,
			attestation: "none",
			authenticatorSelection: {
				authenticatorAttachment: "platform",
				userVerification: "preferred",
				residentKey: "preferred",
			},
			excludeCredentials: [], // Could exclude existing credentials
		}

		logger('Creating WebAuthn credential...')
		
		// Try to create a real WebAuthn credential
		const credential = await navigator.credentials.create({
			publicKey: createOptions
		}) as PublicKeyCredential | null

		if (!credential) {
			throw new Error('Failed to create credential')
		}

		const credentialId = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)))
		const deviceName = getDeviceName()
		
		// Store the demo passkey
		const passkeys = getStoredPasskeys()
		const newPasskey: DemoPasskey = {
			id: `passkey_${Date.now()}`,
			userId,
			credentialId,
			deviceName,
			publicKey: generateMockPublicKey(), // In real implementation, extract from credential
			createdAt: new Date().toISOString(),
			lastUsedAt: new Date().toISOString(),
		}
		
		passkeys.push(newPasskey)
		storePasskeys(passkeys)
		
		logger('Successfully registered demo passkey:', credentialId)
		
		return { success: true, credentialId }
		
	} catch (error) {
		logger('Demo passkey registration failed:', error)
		
		// For demo purposes, if WebAuthn fails, create a mock credential
		if (error instanceof Error && error.message.includes('cancelled')) {
			return { success: false, error: 'Registration was cancelled by user' }
		}
		
		// Fallback to mock credential for demo
		const credentialId = `demo_${userId}_${Date.now()}`
		const deviceName = getDeviceName()
		
		const passkeys = getStoredPasskeys()
		const newPasskey: DemoPasskey = {
			id: `passkey_${Date.now()}`,
			userId,
			credentialId,
			deviceName: `${deviceName} (Demo)`,
			publicKey: generateMockPublicKey(),
			createdAt: new Date().toISOString(),
			lastUsedAt: new Date().toISOString(),
		}
		
		passkeys.push(newPasskey)
		storePasskeys(passkeys)
		
		logger('Created fallback demo passkey:', credentialId)
		return { success: true, credentialId }
	}
}

/**
 * Authenticate with a demo passkey
 */
export async function authenticateWithDemoPasskey(
	userName?: string
): Promise<{ success: boolean; userId?: string; credentialId?: string; error?: string }> {
	logger('Authenticating with demo passkey for user:', userName)
	
	if (!isPasskeySupported()) {
		return { success: false, error: 'Passkeys not supported in this browser' }
	}

	try {
		// Clean expired sessions first
		cleanExpiredSessions()
		
		// Get stored passkeys
		const passkeys = getStoredPasskeys()
		if (passkeys.length === 0) {
			return { success: false, error: 'No passkeys registered for demo' }
		}

		// Create WebAuthn authentication options
		const challenge = crypto.getRandomValues(new Uint8Array(32))
		
		const allowCredentials = passkeys.map(passkey => ({
			id: Uint8Array.from(atob(passkey.credentialId), c => c.charCodeAt(0)),
			type: "public-key" as const,
			transports: ["internal"] as const,
		}))

		const getOptions: PublicKeyCredentialRequestOptions = {
			challenge,
			timeout: 60000,
			rpId: window.location.hostname,
			allowCredentials,
			userVerification: "preferred",
		}

		logger('Getting WebAuthn credential...')
		
		// Try to get a real WebAuthn credential
		const credential = await navigator.credentials.get({
			publicKey: getOptions
		}) as PublicKeyCredential | null

		if (!credential) {
			throw new Error('Failed to get credential')
		}

		const credentialId = btoa(String.fromCharCode(...new Uint8Array(credential.rawId)))
		
		// Find the matching passkey
		const matchingPasskey = passkeys.find(p => p.credentialId === credentialId)
		if (!matchingPasskey) {
			throw new Error('Credential not found in demo storage')
		}

		// Update last used time
		matchingPasskey.lastUsedAt = new Date().toISOString()
		storePasskeys(passkeys)
		
		// Create session
		const sessions = getStoredSessions()
		const newSession: DemoPasskeySession = {
			credentialId,
			userId: matchingPasskey.userId,
			createdAt: new Date().toISOString(),
			expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
		}
		sessions.push(newSession)
		storeSessions(sessions)
		
		logger('Successfully authenticated with demo passkey:', credentialId)
		
		return { 
			success: true, 
			userId: matchingPasskey.userId, 
			credentialId 
		}
		
	} catch (error) {
		logger('Demo passkey authentication failed:', error)
		
		if (error instanceof Error && error.message.includes('cancelled')) {
			return { success: false, error: 'Authentication was cancelled by user' }
		}
		
		// For demo purposes, if no real WebAuthn works, simulate success
		const passkeys = getStoredPasskeys()
		if (passkeys.length > 0) {
			const firstPasskey = passkeys[0]
			
			// Update last used time
			firstPasskey.lastUsedAt = new Date().toISOString()
			storePasskeys(passkeys)
			
			logger('Simulated demo passkey authentication for:', firstPasskey.userId)
			
			return { 
				success: true, 
				userId: firstPasskey.userId, 
				credentialId: firstPasskey.credentialId 
			}
		}
		
		return { success: false, error: 'No passkeys available for demo authentication' }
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