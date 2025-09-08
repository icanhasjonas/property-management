'use client'

import { useRouter, usePathname } from 'next/navigation'
import { useCallback } from 'react'

/**
 * Enhanced navigation utilities for smooth page transitions
 */

export interface NavigationOptions {
	scroll?: boolean
	replace?: boolean
	prefetch?: boolean
}

export function useNavigation() {
	const router = useRouter()
	const pathname = usePathname()

	const navigate = useCallback((
		path: string, 
		options: NavigationOptions = {}
	) => {
		const { scroll = true, replace = false } = options

		if (replace) {
			router.replace(path, { scroll })
		} else {
			router.push(path, { scroll })
		}
	}, [router])

	const navigateBack = useCallback(() => {
		router.back()
	}, [router])

	const navigateForward = useCallback(() => {
		router.forward()
	}, [router])

	const prefetch = useCallback((path: string) => {
		router.prefetch(path)
	}, [router])

	const isCurrentPath = useCallback((path: string) => {
		return pathname === path
	}, [pathname])

	const isPathActive = useCallback((path: string) => {
		return pathname.startsWith(path)
	}, [pathname])

	return {
		navigate,
		navigateBack,
		navigateForward,
		prefetch,
		isCurrentPath,
		isPathActive,
		currentPath: pathname
	}
}

/**
 * Property context navigation utilities
 */
export function usePropertyNavigation() {
	const { navigate, isPathActive } = useNavigation()

	const goToPropertyDashboard = useCallback((propertyId?: string) => {
		// Pure client-side routing - no dynamic routes needed
		const path = propertyId 
			? `/properties?id=${propertyId}` 
			: '/properties'
		navigate(path)
	}, [navigate])

	const goToPropertyServices = useCallback((propertyId: string) => {
		navigate(`/properties/${propertyId}/services`)
	}, [navigate])

	const goToPropertyWorkOrders = useCallback((propertyId: string) => {
		navigate(`/properties/${propertyId}/work-orders`)
	}, [navigate])

	const goToPropertyInvoices = useCallback((propertyId: string) => {
		navigate(`/properties/${propertyId}/invoices`)
	}, [navigate])

	const goToPropertySettings = useCallback((propertyId: string) => {
		navigate(`/properties/${propertyId}/settings`)
	}, [navigate])

	const isPropertySection = useCallback((section: string) => {
		return isPathActive(`/properties`) && isPathActive(`/${section}`)
	}, [isPathActive])

	return {
		goToPropertyDashboard,
		goToPropertyServices,
		goToPropertyWorkOrders,
		goToPropertyInvoices,
		goToPropertySettings,
		isPropertySection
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
		isAdminActive
	}
}