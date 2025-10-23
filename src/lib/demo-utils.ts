import { mockAuthMethods, mockProperties, mockUsers } from '@/lib/api/mock-data'
import { useAppStore } from '@/lib/stores/app-store'

/**
 * Demo login utility - logs in the first demo user with properties
 */
export function loginDemoUser() {
	const { login, setProperties, setCurrentProperty } = useAppStore.getState()

	// Get demo user and auth methods
	const demoUser = mockUsers[0] // John Smith
	const userAuthMethods = mockAuthMethods.filter(auth => auth.userId === demoUser.id)

	// Login the user
	login(demoUser, userAuthMethods)

	// Set properties (filter to properties this user can access)
	const userProperties = mockProperties.filter(
		property =>
			// For demo, John Smith can access property E9
			property.id === 'E9',
	)

	setProperties(userProperties)

	// Set current property to the first one
	if (userProperties.length > 0) {
		setCurrentProperty(userProperties[0])
	}

	// Store in localStorage for persistence
	localStorage.setItem('auth-token', `demo-token-${Date.now()}`)
	localStorage.setItem(
		'user-info',
		JSON.stringify({
			id: demoUser.id,
			email: demoUser.email,
			name: demoUser.name,
		}),
	)

	return {
		user: demoUser,
		properties: userProperties,
		authMethods: userAuthMethods,
	}
}

/**
 * Demo logout utility
 */
export function logoutDemoUser() {
	const { logout } = useAppStore.getState()

	logout()

	// Clear localStorage
	localStorage.removeItem('auth-token')
	localStorage.removeItem('user-info')
}

/**
 * Check if demo mode is enabled (for development)
 */
export function isDemoMode(): boolean {
	return (
		process.env.NODE_ENV === 'development' ||
		(typeof window !== 'undefined' && window.location.hostname === 'localhost')
	)
}
