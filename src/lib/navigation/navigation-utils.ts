import { RouteConfig, ROUTE_CONFIG, getRoutesBySection } from './route-config'
import { PolicyAssertion, PolicyContext, UserPermission } from '@/lib/permissions/types'
import { evaluatePermission } from '@/lib/permissions/evaluator'

/**
 * Navigation item for sidebar rendering
 */
export interface NavigationItem {
	id: string
	name: string
	href: string
	icon: React.ComponentType<{ className?: string }>
	badge?: string | number
	active?: boolean
	disabled?: boolean
	section: 'main' | 'account' | 'management'
	hasAccess: boolean
}

/**
 * Options for generating navigation items
 */
export interface NavigationOptions {
	/** Current pathname for active state */
	currentPath?: string
	
	/** Current property ID for dynamic path resolution */
	currentPropertyId?: string
	
	/** User permissions for access control */
	userPermissions?: UserPermission[]
	
	/** Permission evaluation context */
	context?: PolicyContext
	
	/** Whether to include routes without access */
	includeRestricted?: boolean
}

/**
 * Filter routes by user permissions
 */
export function filterRoutesByPermissions(
	routes: RouteConfig[],
	userPermissions: UserPermission[] = [],
	context?: PolicyContext
): RouteConfig[] {
	return routes.filter(route => {
		// If no permissions required, route is accessible
		if (!route.requiredPermissions) {
			return true
		}

		// Evaluate the permission assertion
		const result = evaluatePermission(userPermissions, route.requiredPermissions, context)
		return result.allowed
	})
}

/**
 * Resolve dynamic route paths
 */
export function resolveRoutePath(route: RouteConfig, options: NavigationOptions = {}): string {
	const { currentPropertyId } = options

	if (typeof route.path === 'function') {
		// Handle special dynamic routes
		switch (route.id) {
			case 'property-info':
				return currentPropertyId ? `/properties/${currentPropertyId}` : '/properties'
				
			case 'services':
				return currentPropertyId ? `/properties/${currentPropertyId}/services` : '/services'
				
			case 'work-orders':
				return currentPropertyId ? `/properties/${currentPropertyId}/work-orders` : '/work-orders'
				
			case 'invoices':
				return currentPropertyId ? `/properties/${currentPropertyId}/invoices` : '/invoices'
				
			case 'contracts':
				return currentPropertyId ? `/properties/${currentPropertyId}/contracts` : '/contracts'
				
			case 'usage-tracking':
				return currentPropertyId ? `/properties/${currentPropertyId}/usage` : '/usage'
				
			default:
				return route.path()
		}
	}
	
	return route.path
}

/**
 * Check if a route path is active
 */
export function isRouteActive(routePath: string, currentPath: string): boolean {
	if (routePath === currentPath) {
		return true
	}
	
	// Check if current path starts with route path (for nested routes)
	if (currentPath.startsWith(routePath) && routePath !== '/') {
		return true
	}
	
	return false
}

/**
 * Generate navigation items for a specific section
 */
export function generateSidebarItems(
	section: RouteConfig['section'],
	options: NavigationOptions = {}
): NavigationItem[] {
	const {
		currentPath = '',
		currentPropertyId,
		userPermissions = [],
		context,
		includeRestricted = false
	} = options

	// Get routes for the section
	const routes = getRoutesBySection(section)
	
	// Filter by permissions if specified
	const accessibleRoutes = includeRestricted 
		? routes 
		: filterRoutesByPermissions(routes, userPermissions, context)

	// Convert to navigation items
	return routes.map(route => {
		const href = resolveRoutePath(route, options)
		const hasAccess = !route.requiredPermissions || 
			evaluatePermission(userPermissions, route.requiredPermissions, context).allowed

		return {
			id: route.id,
			name: route.name,
			href,
			icon: route.icon,
			badge: route.badge,
			active: isRouteActive(href, currentPath),
			disabled: !hasAccess,
			section: route.section,
			hasAccess
		}
	}).filter(item => includeRestricted || item.hasAccess)
}

/**
 * Generate all navigation items grouped by section
 */
export function generateAllNavigationItems(options: NavigationOptions = {}): {
	main: NavigationItem[]
	account: NavigationItem[]
	management: NavigationItem[]
} {
	return {
		main: generateSidebarItems('main', options),
		account: generateSidebarItems('account', options),
		management: generateSidebarItems('management', options)
	}
}

/**
 * Get permission requirements for a route
 */
export function getRoutePermissionRequirements(routeId: string): PolicyAssertion | undefined {
	const route = ROUTE_CONFIG.find(r => r.id === routeId)
	return route?.requiredPermissions
}

/**
 * Check if user has access to a specific route
 */
export function hasRouteAccess(
	routeId: string,
	userPermissions: UserPermission[] = [],
	context?: PolicyContext
): boolean {
	const requirements = getRoutePermissionRequirements(routeId)
	
	if (!requirements) {
		return true // No permissions required
	}
	
	const result = evaluatePermission(userPermissions, requirements, context)
	return result.allowed
}

/**
 * Get accessible routes for a user
 */
export function getAccessibleRoutes(
	userPermissions: UserPermission[] = [],
	context?: PolicyContext
): RouteConfig[] {
	return filterRoutesByPermissions(ROUTE_CONFIG, userPermissions, context)
}

/**
 * Get routes that the user cannot access
 */
export function getInaccessibleRoutes(
	userPermissions: UserPermission[] = [],
	context?: PolicyContext
): RouteConfig[] {
	return ROUTE_CONFIG.filter(route => {
		if (!route.requiredPermissions) {
			return false // No permissions required, so accessible
		}
		
		const result = evaluatePermission(userPermissions, route.requiredPermissions, context)
		return !result.allowed
	})
}

/**
 * Generate breadcrumb items for current path
 */
export function generateBreadcrumbs(
	currentPath: string,
	options: NavigationOptions = {}
): Array<{ name: string; href: string }> {
	const breadcrumbs: Array<{ name: string; href: string }> = []
	
	// Find matching route
	const route = ROUTE_CONFIG.find(r => {
		const resolvedPath = resolveRoutePath(r, options)
		return isRouteActive(resolvedPath, currentPath)
	})
	
	if (!route) {
		return breadcrumbs
	}
	
	// Add root breadcrumb
	breadcrumbs.push({ name: 'Dashboard', href: '/dashboard' })
	
	// Add current route if it's not dashboard
	if (route.id !== 'dashboard') {
		const resolvedPath = resolveRoutePath(route, options)
		breadcrumbs.push({ name: route.name, href: resolvedPath })
	}
	
	return breadcrumbs
}

/**
 * Search routes by name or keywords
 */
export function searchRoutes(
	query: string,
	userPermissions: UserPermission[] = [],
	context?: PolicyContext
): RouteConfig[] {
	const accessibleRoutes = getAccessibleRoutes(userPermissions, context)
	const normalizedQuery = query.toLowerCase().trim()
	
	return accessibleRoutes.filter(route => {
		// Search in name
		if (route.name.toLowerCase().includes(normalizedQuery)) {
			return true
		}
		
		// Search in keywords
		if (route.metadata?.keywords?.some(keyword => 
			keyword.toLowerCase().includes(normalizedQuery)
		)) {
			return true
		}
		
		// Search in description
		if (route.metadata?.description?.toLowerCase().includes(normalizedQuery)) {
			return true
		}
		
		return false
	})
}