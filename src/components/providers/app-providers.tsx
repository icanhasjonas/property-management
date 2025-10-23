import type React from 'react'
import { useEffect } from 'react'
import { Toaster } from '@/components/ui/sonner'
import { getUserProperties } from '@/lib/api/client-properties'
import { useAuth, useProperties } from '@/lib/stores/app-store'

function AppInitializer({ children }: { children: React.ReactNode }) {
	const { user, isAuthenticated, login } = useAuth()
	const { setProperties, initializePropertyContext } = useProperties()

	useEffect(() => {
		// Initialize app state from cookies/localStorage
		const initializeApp = async () => {
			try {
				// Get user from cookie (set by server action)
				const userInfo = document.cookie
					.split('; ')
					.find(row => row.startsWith('user-info='))
					?.split('=')[1]

				if (userInfo && !isAuthenticated) {
					const parsedUser = JSON.parse(decodeURIComponent(userInfo))
					login(parsedUser, []) // Login without auth methods for now
				}

				// Load user's properties if authenticated
				if (isAuthenticated && user) {
					const properties = await getUserProperties(user.id)
					setProperties(properties)

					// Initialize property context with validation
					initializePropertyContext()
				}
			} catch (error) {
				console.error('Failed to initialize app:', error)
			}
		}

		initializeApp()
	}, [isAuthenticated, user, login, setProperties, initializePropertyContext])

	return <>{children}</>
}

export function AppProviders({ children }: { children: React.ReactNode }) {
	return (
		<AppInitializer>
			{children}
			<Toaster position="top-right" />
		</AppInitializer>
	)
}
