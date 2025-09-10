'use client'

import { vi } from 'vitest'
import { client, server, utils } from '@passwordless-id/webauthn'
import type { 
	AuthenticationJSON, 
	RegistrationJSON, 
	RegistrationInfo, 
	AuthenticationInfo,
	CredentialInfo,
	NamedAlgo
} from '@passwordless-id/webauthn/dist/esm/types'

// Types for our passkey implementation
export interface PasskeyCredential {
	credentialId: string
	deviceName: string
	createdAt: string
	lastUsedAt: string
	publicKey?: string
}

/**
 * Check if WebAuthn/Passkeys are supported in the current browser
 */
export function isPasskeySupported(): boolean {
	return client.isAvailable()
}

/**
 * Check if platform authenticator (TouchID, FaceID, Windows Hello) is available
 */
export async function isPlatformAuthenticatorAvailable(): Promise<boolean> {
	if (!isPasskeySupported()) {
		return false
	}

	try {
		return await client.isLocalAuthenticator()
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
): Promise<PasskeyCredential> {
	if (!isPasskeySupported()) {
		throw new Error('Passkeys are not supported in this browser')
	}

	try {
		// Generate a unique challenge using Web Crypto API
		const challengeBuffer = crypto.getRandomValues(new Uint8Array(32))
		const challenge = utils.toBase64url(challengeBuffer.buffer)
		
		// Register with passwordless-id/webauthn
		const registration = await client.register({
			user: {
				id: userId,
				name: userName,
				displayName: userDisplayName
			},
			challenge,
			userVerification: 'preferred',
			timeout: 60000
		})

		// Extract credential info
		const credentialId = registration.id
		const deviceName = getAuthenticatorName('platform')
		
		// Create credential object
		const credential: PasskeyCredential = {
			credentialId,
			deviceName,
			createdAt: new Date().toISOString(),
			lastUsedAt: new Date().toISOString(),
			publicKey: registration.response.publicKey
		}

		return credential
	} catch (error) {
		console.error('Passkey registration failed:', error)
		throw error
	}
}

/**
 * Authenticate using a registered passkey
 */
export async function authenticateWithPasskey(
	allowedCredentials?: string[]
): Promise<{ credentialId: string; userHandle?: string }> {
	if (!isPasskeySupported()) {
		throw new Error('Passkeys are not supported in this browser')
	}

	try {
		// Generate a unique challenge using Web Crypto API
		const challengeBuffer = crypto.getRandomValues(new Uint8Array(32))
		const challenge = utils.toBase64url(challengeBuffer.buffer)
		
		// Authenticate with passwordless-id/webauthn
		const authentication = await client.authenticate({
			challenge,
			allowCredentials: allowedCredentials || [],
			userVerification: 'preferred',
			timeout: 60000
		})

		return {
			credentialId: authentication.id,
			userHandle: authentication.response.userHandle
		}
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
 * Verify a passkey registration on the server side
 */
export async function verifyRegistration(
	registration: RegistrationJSON,
	challenge: string
): Promise<boolean> {
	try {
		const verification = await server.verifyRegistration(
			registration,
			{
				challenge,
				origin: window.location.origin
			}
		)
		return true // verification object no longer has verified property in v2+
	} catch (error) {
		console.error('Registration verification failed:', error)
		return false
	}
}

/**
 * Verify a passkey authentication on the server side
 */
export async function verifyAuthentication(
	authentication: AuthenticationJSON,
	challenge: string,
	credential: { publicKey: string; algorithm: string }
): Promise<boolean> {
	try {
		// Need to convert credential to proper CredentialInfo format
		const credentialInfo: CredentialInfo = {
			id: authentication.id,
			publicKey: credential.publicKey,
			algorithm: credential.algorithm as unknown as NamedAlgo, // Type assertion for WebAuthn algorithm
			transports: [] // Not available in this context
		}

		const verification = await server.verifyAuthentication(
			authentication,
			credentialInfo,
			{
				challenge,
				origin: window.location.origin,
				userVerified: true
			}
		)
		return true // verification object no longer has verified property in v2+
	} catch (error) {
		console.error('Authentication verification failed:', error)
		return false
	}
}

// Mock for testing
export const mockPasskeyAuth = {
	authenticate: vi.fn(),
	register: vi.fn()
}