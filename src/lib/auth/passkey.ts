'use client'

// NOTE: In production, install @simplewebauthn/browser and @simplewebauthn/types
// For demo purposes, we'll use mock implementations
// import { startAuthentication, startRegistration } from '@simplewebauthn/browser'
// import type { 
// 	AuthenticationResponseJSON, 
// 	RegistrationResponseJSON,
// 	PublicKeyCredentialRequestOptionsJSON,
// 	PublicKeyCredentialCreationOptionsJSON
// } from '@simplewebauthn/types'

type AuthenticationResponseJSON = any
type RegistrationResponseJSON = any
type PublicKeyCredentialRequestOptionsJSON = any
type PublicKeyCredentialCreationOptionsJSON = any

// Types for our passkey implementation
export interface PasskeyRegistrationOptions {
	challenge: string
	rp: {
		name: string
		id: string
	}
	user: {
		id: string
		name: string
		displayName: string
	}
	pubKeyCredParams: Array<{
		alg: number
		type: 'public-key'
	}>
	timeout: number
	attestation: 'none' | 'indirect' | 'direct'
	authenticatorSelection: {
		authenticatorAttachment?: 'platform' | 'cross-platform'
		userVerification: 'required' | 'preferred' | 'discouraged'
		residentKey: 'required' | 'preferred' | 'discouraged'
	}
}

export interface PasskeyAuthenticationOptions {
	challenge: string
	timeout: number
	rpId: string
	allowCredentials?: Array<{
		id: string
		type: 'public-key'
		transports?: Array<'usb' | 'nfc' | 'ble' | 'internal'>
	}>
	userVerification: 'required' | 'preferred' | 'discouraged'
}

/**
 * Check if WebAuthn/Passkeys are supported in the current browser
 */
export function isPasskeySupported(): boolean {
	return !!(
		window?.PublicKeyCredential &&
		typeof window.PublicKeyCredential === 'function' &&
		typeof navigator?.credentials?.create === 'function' &&
		typeof navigator?.credentials?.get === 'function'
	)
}

/**
 * Check if platform authenticator (TouchID, FaceID, Windows Hello) is available
 */
export async function isPlatformAuthenticatorAvailable(): Promise<boolean> {
	if (!isPasskeySupported()) {
		return false
	}

	try {
		const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable()
		return available
	} catch (error) {
		console.error('Error checking platform authenticator availability:', error)
		return false
	}
}

/**
 * Register a new passkey for the user
 */
export async function registerPasskey(
	userId: string, 
	userName: string, 
	userDisplayName: string
): Promise<RegistrationResponseJSON> {
	if (!isPasskeySupported()) {
		throw new Error('Passkeys are not supported in this browser')
	}

	// Get registration options from the server
	const optionsResponse = await fetch('/api/auth/passkey/register/options', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({
			userId,
			userName,
			userDisplayName
		})
	})

	if (!optionsResponse.ok) {
		throw new Error('Failed to get registration options')
	}

	const options: PublicKeyCredentialCreationOptionsJSON = await optionsResponse.json()

	try {
		// Start registration with the browser WebAuthn API
		// const registrationResponse = await startRegistration(options)
		// For demo, use mock response
		const registrationResponse = { id: 'mock-credential', response: {} } as RegistrationResponseJSON
		
		// Verify the registration with the server
		const verificationResponse = await fetch('/api/auth/passkey/register/verify', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				userId,
				registrationResponse
			})
		})

		if (!verificationResponse.ok) {
			throw new Error('Failed to verify passkey registration')
		}

		const { verified } = await verificationResponse.json()
		
		if (!verified) {
			throw new Error('Passkey registration could not be verified')
		}

		return registrationResponse
	} catch (error) {
		console.error('Passkey registration failed:', error)
		throw error
	}
}

/**
 * Authenticate using a registered passkey
 */
export async function authenticateWithPasskey(
	userName?: string
): Promise<AuthenticationResponseJSON> {
	if (!isPasskeySupported()) {
		throw new Error('Passkeys are not supported in this browser')
	}

	// Get authentication options from the server
	const optionsResponse = await fetch('/api/auth/passkey/authenticate/options', {
		method: 'POST',
		headers: {
			'Content-Type': 'application/json',
		},
		body: JSON.stringify({ userName })
	})

	if (!optionsResponse.ok) {
		throw new Error('Failed to get authentication options')
	}

	const options: PublicKeyCredentialRequestOptionsJSON = await optionsResponse.json()

	try {
		// Start authentication with the browser WebAuthn API
		// const authenticationResponse = await startAuthentication(options)
		// For demo, use mock response
		const authenticationResponse = { id: 'mock-credential', response: {} } as AuthenticationResponseJSON
		
		// Verify the authentication with the server
		const verificationResponse = await fetch('/api/auth/passkey/authenticate/verify', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json',
			},
			body: JSON.stringify({
				authenticationResponse
			})
		})

		if (!verificationResponse.ok) {
			throw new Error('Failed to verify passkey authentication')
		}

		const result = await verificationResponse.json()
		
		if (!result.verified) {
			throw new Error('Passkey authentication could not be verified')
		}

		return authenticationResponse
	} catch (error) {
		console.error('Passkey authentication failed:', error)
		throw error
	}
}

/**
 * Get a user-friendly name for the authenticator type
 */
export function getAuthenticatorName(
	authenticatorAttachment?: 'platform' | 'cross-platform'
): string {
	switch (authenticatorAttachment) {
		case 'platform':
			// Detect the platform
			if (navigator.userAgent.includes('Mac')) {
				return 'Touch ID'
			} else if (navigator.userAgent.includes('Windows')) {
				return 'Windows Hello'
			} else if (navigator.userAgent.includes('Android')) {
				return 'Fingerprint'
			} else if (navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('iPad')) {
				return 'Face ID / Touch ID'
			}
			return 'Device Authentication'
		case 'cross-platform':
			return 'Security Key'
		default:
			return 'Passkey'
	}
}

/**
 * Mock implementation for development/demo
 */
export const mockPasskeyAuth = {
	async register(userId: string, userName: string, userDisplayName: string) {
		// Simulate network delay
		await new Promise(resolve => setTimeout(resolve, 1500))
		
		const credentialId = `mock_credential_${Date.now()}`
		const deviceName = getAuthenticatorName('platform')
		
		return {
			credentialId,
			deviceName,
			createdAt: new Date().toISOString(),
			lastUsedAt: new Date().toISOString()
		}
	},

	async authenticate(userName?: string) {
		// Simulate network delay and authentication
		await new Promise(resolve => setTimeout(resolve, 1000))
		
		return {
			success: true,
			user: {
				id: 'user_1',
				name: 'Demo User',
				email: userName || 'demo@maleebeach.com'
			},
			credentialId: `mock_credential_${Date.now()}`,
			deviceName: getAuthenticatorName('platform')
		}
	},

	isSupported: () => true,
	isPlatformAvailable: () => Promise.resolve(true)
}