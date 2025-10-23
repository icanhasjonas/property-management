import { useNavigate, useRouterState } from '@tanstack/react-router'
import debug from 'debug'
import { useCallback } from 'react'

const logger = debug('app:lib:navigation')

/**
 * Enhanced navigation utilities for smooth page transitions
 */

export interface NavigationOptions {
	scroll?: boolean
	replace?: boolean
	prefetch?: boolean
}

export function useNavigation() {
	const navigateFunction = useNavigate()
	const routerState = useRouterState()
	const pathname = routerState.location.pathname

	const navigate = useCallback(
		(path: string, options: NavigationOptions = {}) => {
			logger('navigate called with path:', path, 'options:', options, 'current pathname:', pathname)
			const { replace = false } = options

			logger('calling navigateFunction with path:', path, 'replace:', replace)
			navigateFunction({ to: path, replace })
			logger('navigateFunction called successfully')
		},
		[navigateFunction, pathname],
	)

	const navigateBack = useCallback(() => {
		window.history.back()
	}, [])

	const navigateForward = useCallback(() => {
		window.history.forward()
	}, [])

	const prefetch = useCallback((_path: string) => {
		// TanStack Router handles prefetching automatically with defaultPreload
		// This is a no-op for compatibility
	}, [])

	const isCurrentPath = useCallback(
		(path: string) => {
			return pathname === path
		},
		[pathname],
	)

	const isPathActive = useCallback(
		(path: string) => {
			return pathname.startsWith(path)
		},
		[pathname],
	)

	return {
		navigate,
		navigateBack,
		navigateForward,
		prefetch,
		isCurrentPath,
		isPathActive,
		currentPath: pathname,
	}
}

/**
 * Property context navigation utilities
 */
export function usePropertyNavigation() {
	const { navigate, isPathActive } = useNavigation()

	const goToPropertyDashboard = useCallback(
		(propertyId?: string) => {
			// Pure client-side routing - no dynamic routes needed
			const path = propertyId ? `/properties?id=${propertyId}` : '/properties'
			navigate(path)
		},
		[navigate],
	)

	const goToPropertyServices = useCallback(
		(propertyId: string) => {
			navigate(`/properties/${propertyId}/services`)
		},
		[navigate],
	)

	const goToPropertyWorkOrders = useCallback(
		(propertyId: string) => {
			navigate(`/properties/${propertyId}/work-orders`)
		},
		[navigate],
	)

	const goToPropertyInvoices = useCallback(
		(propertyId: string) => {
			navigate(`/properties/${propertyId}/invoices`)
		},
		[navigate],
	)

	const goToPropertySettings = useCallback(
		(propertyId: string) => {
			navigate(`/properties/${propertyId}/settings`)
		},
		[navigate],
	)

	const isPropertySection = useCallback(
		(section: string) => {
			return isPathActive(`/properties`) && isPathActive(`/${section}`)
		},
		[isPathActive],
	)

	return {
		goToPropertyDashboard,
		goToPropertyServices,
		goToPropertyWorkOrders,
		goToPropertyInvoices,
		goToPropertySettings,
		isPropertySection,
	}
}

/**
 * Main navigation utilities for app sections
 */
export function useMainNavigation() {
	const { navigate, isPathActive } = useNavigation()

	const goToDashboard = useCallback(() => {
		navigate('/dashboard')
	}, [navigate])

	const goToProperties = useCallback(() => {
		navigate('/properties')
	}, [navigate])

	const goToServices = useCallback(() => {
		navigate('/services')
	}, [navigate])

	const goToWorkOrders = useCallback(() => {
		navigate('/work-orders')
	}, [navigate])

	const goToInvoices = useCallback(() => {
		navigate('/invoices')
	}, [navigate])

	const goToSettings = useCallback(() => {
		navigate('/settings')
	}, [navigate])

	const goToAdmin = useCallback(() => {
		navigate('/admin')
	}, [navigate])

	const isDashboardActive = useCallback(() => {
		return isPathActive('/dashboard')
	}, [isPathActive])

	const isPropertiesActive = useCallback(() => {
		return isPathActive('/properties')
	}, [isPathActive])

	const isServicesActive = useCallback(() => {
		return isPathActive('/services')
	}, [isPathActive])

	const isWorkOrdersActive = useCallback(() => {
		return isPathActive('/work-orders')
	}, [isPathActive])

	const isInvoicesActive = useCallback(() => {
		return isPathActive('/invoices')
	}, [isPathActive])

	const isSettingsActive = useCallback(() => {
		return isPathActive('/settings')
	}, [isPathActive])

	const isAdminActive = useCallback(() => {
		return isPathActive('/admin')
	}, [isPathActive])

	return {
		goToDashboard,
		goToProperties,
		goToServices,
		goToWorkOrders,
		goToInvoices,
		goToSettings,
		goToAdmin,
		isDashboardActive,
		isPropertiesActive,
		isServicesActive,
		isWorkOrdersActive,
		isInvoicesActive,
		isSettingsActive,
		isAdminActive,
	}
}
