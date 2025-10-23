import { useRouterState } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

/**
 * Hook for managing page transition states and animations
 */
export function usePageTransition() {
	const routerState = useRouterState()
	const pathname = routerState.location.pathname
	const [isTransitioning, setIsTransitioning] = useState(false)
	const [previousPath, setPreviousPath] = useState<string | null>(null)

	useEffect(() => {
		// Start transition when pathname changes
		if (previousPath && previousPath !== pathname) {
			setIsTransitioning(true)

			// End transition after animation completes
			const timer = setTimeout(() => {
				setIsTransitioning(false)
			}, 300) // Match CSS transition duration

			return () => clearTimeout(timer)
		}

		setPreviousPath(pathname)
	}, [pathname, previousPath])

	return {
		isTransitioning,
		currentPath: pathname,
		previousPath,
	}
}

/**
 * Hook for managing loading states during navigation
 */
export function useNavigationLoading() {
	const [isLoading, setIsLoading] = useState(false)
	const routerState = useRouterState()
	const pathname = routerState.location.pathname

	useEffect(() => {
		setIsLoading(false)
	}, [pathname])

	const startLoading = () => setIsLoading(true)
	const stopLoading = () => setIsLoading(false)

	return {
		isLoading,
		startLoading,
		stopLoading,
	}
}

/**
 * Hook for managing breadcrumb navigation
 */
export function useBreadcrumbs() {
	const routerState = useRouterState()
	const pathname = routerState.location.pathname

	const generateBreadcrumbs = () => {
		const segments = pathname.split('/').filter(Boolean)
		const breadcrumbs = []

		// Always start with dashboard
		breadcrumbs.push({
			label: 'Dashboard',
			href: '/dashboard',
			isActive: pathname === '/dashboard',
		})

		// Generate breadcrumbs from path segments
		let currentPath = ''
		segments.forEach((segment, index) => {
			currentPath += `/${segment}`

			// Skip dashboard since it's already added
			if (segment === 'dashboard') return

			const isLast = index === segments.length - 1
			const label = formatBreadcrumbLabel(segment)

			breadcrumbs.push({
				label,
				href: currentPath,
				isActive: isLast,
			})
		})

		return breadcrumbs
	}

	return {
		breadcrumbs: generateBreadcrumbs(),
		currentPath: pathname,
	}
}

function formatBreadcrumbLabel(segment: string): string {
	// Handle specific segments
	switch (segment) {
		case 'work-orders':
			return 'Work Orders'
		case 'invoices':
			return 'Invoices'
		case 'services':
			return 'Services'
		case 'properties':
			return 'Properties'
		case 'settings':
			return 'Settings'
		case 'admin':
			return 'Admin'
		default:
			// Capitalize first letter and replace hyphens with spaces
			return segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')
	}
}
