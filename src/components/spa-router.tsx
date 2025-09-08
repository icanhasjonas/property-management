

import { useState, useEffect } from 'react'
import { usePathname, useRouter } from 'next/navigation'

// Import all page components
import LoginPage from '@/components/pages/login-page'
import DashboardPage from '@/components/pages/dashboard-page'
import PropertiesPage from '@/components/pages/properties-page'
import ServicesPage from '@/components/pages/services-page'
import { ServiceSchedulingPage } from '@/components/pages/service-scheduling-page'

// Layout imports
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { AppProviders } from '@/components/providers/app-providers'
import { getCurrentUser } from '@/lib/actions/client-auth-actions'

export function SPARouter() {
	const pathname = usePathname()
	const router = useRouter()
	const [isAuthenticated, setIsAuthenticated] = useState(false)

	// Check authentication status when route changes
	useEffect(() => {
		const user = getCurrentUser()
		setIsAuthenticated(!!user)
	}, [pathname])

	// Handle authentication redirects using Next.js router
	useEffect(() => {
		if (pathname === '/') {
			if (isAuthenticated) {
				router.replace('/dashboard')
			} else {
				router.replace('/login')
			}
		}

		// Protect dashboard routes
		if (pathname.startsWith('/dashboard') || pathname.startsWith('/properties') || 
			pathname.startsWith('/services') || pathname.startsWith('/work-orders') || 
			pathname.startsWith('/invoices') || pathname.startsWith('/admin') ||
			pathname.startsWith('/scheduling')) {
			if (!isAuthenticated) {
				router.replace('/login')
			}
		}

		// Redirect authenticated users away from login
		if (pathname === '/login' && isAuthenticated) {
			router.replace('/dashboard')
		}
	}, [pathname, isAuthenticated, router])

	// Render appropriate component based on route
	const renderPage = () => {
		// For static generation, show login page for root route
		if (pathname === '/' && !isAuthenticated) {
			return <LoginPage />
		}
		
		switch (pathname) {
			case '/login':
				return <LoginPage />
			case '/dashboard':
				return <DashboardPage />
			case '/properties':
				return <PropertiesPage />
			case '/services':
				return <ServicesPage />
			case '/scheduling':
				return <ServiceSchedulingPage />
			default:
				// Handle unknown routes
				if (pathname.startsWith('/dashboard')) {
					return <DashboardPage />
				}
				if (pathname.startsWith('/properties')) {
					return <PropertiesPage />
				}
				if (pathname.startsWith('/services')) {
					return <ServicesPage />
				}
				if (pathname.startsWith('/scheduling')) {
					return <ServiceSchedulingPage />
				}
				// For root route, show login page instead of 404
				if (pathname === '/') {
					return <LoginPage />
				}
				return <div className="p-6">Page not found</div>
		}
	}

	// Determine if we need dashboard layout
	const needsDashboardLayout = pathname !== '/login' && pathname !== '/'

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