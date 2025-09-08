'use client'

import { useState, useEffect } from 'react'
import { usePathname } from 'next/navigation'

// Import all page components
import LoginPage from '@/components/pages/login-page'
import DashboardPage from '@/components/pages/dashboard-page'
import PropertiesPage from '@/components/pages/properties-page'

// Layout imports
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { AppProviders } from '@/components/providers/app-providers'
import { getCurrentUser } from '@/lib/actions/client-auth-actions'

export function SPARouter() {
	const [currentRoute, setCurrentRoute] = useState('/')
	const [isAuthenticated, setIsAuthenticated] = useState(false)

	// Listen for route changes
	useEffect(() => {
		const updateRoute = () => {
			setCurrentRoute(window.location.pathname)
		}

		// Initial route
		updateRoute()

		// Listen for navigation events
		window.addEventListener('popstate', updateRoute)
		
		// Listen for pushState/replaceState events
		const originalPushState = history.pushState
		const originalReplaceState = history.replaceState

		history.pushState = function(...args) {
			originalPushState.apply(history, args)
			updateRoute()
		}

		history.replaceState = function(...args) {
			originalReplaceState.apply(history, args)
			updateRoute()
		}

		return () => {
			window.removeEventListener('popstate', updateRoute)
			history.pushState = originalPushState
			history.replaceState = originalReplaceState
		}
	}, [])

	// Check authentication status
	useEffect(() => {
		const user = getCurrentUser()
		setIsAuthenticated(!!user)
	}, [currentRoute])

	// Handle authentication redirects
	useEffect(() => {
		if (currentRoute === '/') {
			if (isAuthenticated) {
				window.history.replaceState(null, '', '/dashboard')
				setCurrentRoute('/dashboard')
			} else {
				window.history.replaceState(null, '', '/login')
				setCurrentRoute('/login')
			}
		}

		// Protect dashboard routes
		if (currentRoute.startsWith('/dashboard') || currentRoute.startsWith('/properties')) {
			if (!isAuthenticated) {
				window.history.replaceState(null, '', '/login')
				setCurrentRoute('/login')
			}
		}

		// Redirect authenticated users away from login
		if (currentRoute === '/login' && isAuthenticated) {
			window.history.replaceState(null, '', '/dashboard')
			setCurrentRoute('/dashboard')
		}
	}, [currentRoute, isAuthenticated])

	// Render appropriate component based on route
	const renderPage = () => {
		// For static generation, show login page for root route
		if (currentRoute === '/' && !isAuthenticated) {
			return <LoginPage />
		}
		
		switch (currentRoute) {
			case '/login':
				return <LoginPage />
			case '/dashboard':
				return <DashboardPage />
			case '/properties':
				return <PropertiesPage />
			default:
				// Handle unknown routes
				if (currentRoute.startsWith('/dashboard')) {
					return <DashboardPage />
				}
				if (currentRoute.startsWith('/properties')) {
					return <PropertiesPage />
				}
				// For root route, show login page instead of 404
				if (currentRoute === '/') {
					return <LoginPage />
				}
				return <div className="p-6">Page not found</div>
		}
	}

	// Determine if we need dashboard layout
	const needsDashboardLayout = currentRoute !== '/login' && currentRoute !== '/'

	if (needsDashboardLayout && isAuthenticated) {
		return (
			<AppProviders>
				<div className="h-screen flex overflow-hidden">
					<Sidebar />
					<div className="flex-1 flex flex-col overflow-hidden">
						<Header />
						<main className="flex-1 overflow-auto bg-gray-50">
							{renderPage()}
						</main>
					</div>
				</div>
			</AppProviders>
		)
	}

	return (
		<AppProviders>
			{renderPage()}
		</AppProviders>
	)
}