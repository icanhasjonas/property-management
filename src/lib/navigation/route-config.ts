import {
	Activity,
	Bell,
	BookOpen,
	Building,
	Calendar,
	ClipboardList,
	FileText,
	Home,
	Info,
	List,
	MapPin,
	ScrollText,
	Settings,
	Shield,
	Users,
	Wrench,
} from 'lucide-react'
import type React from 'react'
import { PA } from '@/lib/permissions/parser'
import type { PolicyAssertion } from '@/lib/permissions/types'

/**
 * Enhanced route configuration with permission assertions
 */
export interface RouteConfig {
	/** Unique identifier for the route */
	id: string

	/** Display name for navigation */
	name: string

	/** Route path or dynamic path function */
	path: string | (() => string)

	/** Icon component for navigation */
	icon: React.ComponentType<{ className?: string }>

	/** Optional badge text/number */
	badge?: string | number

	/** Navigation section grouping */
	section: 'main' | 'account' | 'management'

	/** Policy assertion required to access this route */
	requiredPermissions?: PolicyAssertion

	/** Additional metadata */
	metadata?: {
		description?: string
		keywords?: string[]
		order?: number
	}
}

/**
 * Main application routes with permission assertions
 */
export const ROUTE_CONFIG: RouteConfig[] = [
	// Main Navigation Routes
	{
		id: 'dashboard',
		name: 'Dashboard',
		path: '/dashboard',
		icon: Home,
		section: 'main',
		// No specific permission required - available to all authenticated users
		metadata: {
			description: 'Overview of properties and recent activity',
			keywords: ['dashboard', 'overview', 'home'],
			order: 1,
		},
	},
	{
		id: 'property-info',
		name: 'Property Info',
		path: () => '/properties', // Will be resolved dynamically
		icon: Info,
		section: 'main',
		requiredPermissions: PA.can('can-view-property'),
		metadata: {
			description: 'Detailed property information and specifications',
			keywords: ['property', 'details', 'info'],
			order: 2,
		},
	},
	{
		id: 'services',
		name: 'Services',
		path: () => '/services', // Will be resolved dynamically
		icon: Wrench,
		section: 'main',
		requiredPermissions: PA.some(
			[PA.can('can-view-property'), PA.can('can-modify-services')],
			'View or manage property services',
		),
		metadata: {
			description: 'Manage property services and subscriptions',
			keywords: ['services', 'subscriptions', 'maintenance'],
			order: 3,
		},
	},
	{
		id: 'service-scheduling',
		name: 'Service Scheduling',
		path: '/scheduling',
		icon: Calendar,
		section: 'main',
		requiredPermissions: PA.some(
			[PA.can('can-submit-work-orders'), PA.can('can-approve-work-orders'), PA.can('can-modify-services')],
			'Schedule or manage service appointments',
		),
		metadata: {
			description: 'Schedule and manage service appointments',
			keywords: ['scheduling', 'calendar', 'appointments'],
			order: 4,
		},
	},
	{
		id: 'work-orders',
		name: 'Work Orders',
		path: () => '/work-orders', // Will be resolved dynamically
		icon: ClipboardList,
		section: 'main',
		badge: 2,
		requiredPermissions: PA.canManageWorkOrders(),
		metadata: {
			description: 'Submit and track maintenance requests',
			keywords: ['work orders', 'maintenance', 'requests'],
			order: 5,
		},
	},
	{
		id: 'invoices',
		name: 'Invoices',
		path: () => '/invoices', // Will be resolved dynamically
		icon: FileText,
		section: 'main',
		requiredPermissions: PA.can('can-view-invoices'),
		metadata: {
			description: 'View and manage billing information',
			keywords: ['invoices', 'billing', 'payments'],
			order: 6,
		},
	},
	{
		id: 'contracts',
		name: 'Contracts',
		path: () => '/contracts', // Will be resolved dynamically
		icon: ScrollText,
		section: 'main',
		badge: 'New',
		requiredPermissions: PA.can('can-view-contracts'),
		metadata: {
			description: 'View contracts and agreements',
			keywords: ['contracts', 'agreements', 'legal'],
			order: 7,
		},
	},
	{
		id: 'usage-tracking',
		name: 'Usage Tracking',
		path: () => '/usage', // Will be resolved dynamically
		icon: Activity,
		section: 'main',
		requiredPermissions: PA.can('can-view-property'),
		metadata: {
			description: 'Monitor property usage and analytics',
			keywords: ['usage', 'analytics', 'tracking'],
			order: 8,
		},
	},
	{
		id: 'community-resources',
		name: 'Community Resources',
		path: '/community/resources',
		icon: BookOpen,
		section: 'main',
		// No specific permission required - community content
		metadata: {
			description: 'Community guides and resources',
			keywords: ['community', 'resources', 'guides'],
			order: 9,
		},
	},
	{
		id: 'announcements',
		name: 'Announcements',
		path: '/community/announcements',
		icon: Bell,
		section: 'main',
		// No specific permission required - community content
		metadata: {
			description: 'Community announcements and updates',
			keywords: ['announcements', 'news', 'updates'],
			order: 10,
		},
	},

	// Account Navigation Routes
	{
		id: 'account-properties',
		name: 'My Properties',
		path: '/account/properties',
		icon: List,
		section: 'account',
		// No specific permission required - users can always view their own properties
		metadata: {
			description: 'Manage your property portfolio',
			keywords: ['properties', 'account', 'portfolio'],
			order: 1,
		},
	},
	{
		id: 'account-settings',
		name: 'Account Settings',
		path: '/settings',
		icon: Settings,
		section: 'account',
		// No specific permission required - users can always access their settings
		metadata: {
			description: 'Manage your account preferences',
			keywords: ['settings', 'preferences', 'profile'],
			order: 2,
		},
	},

	// Management Navigation Routes
	{
		id: 'management-properties',
		name: 'All Properties',
		path: '/management/properties',
		icon: MapPin,
		section: 'management',
		requiredPermissions: PA.can('can-view-all-properties'),
		metadata: {
			description: 'Manage all properties in the system',
			keywords: ['management', 'all properties', 'admin'],
			order: 1,
		},
	},
	{
		id: 'user-invitations',
		name: 'User Invitations',
		path: '/invitations',
		icon: Users,
		section: 'management',
		requiredPermissions: PA.can('can-manage-users'),
		metadata: {
			description: 'Invite and manage user access',
			keywords: ['invitations', 'users', 'access'],
			order: 2,
		},
	},
	{
		id: 'delegation-management',
		name: 'Delegation Management',
		path: '/management/delegations',
		icon: Shield,
		section: 'management',
		requiredPermissions: PA.can('can-manage-permissions'),
		metadata: {
			description: 'Manage permission delegations',
			keywords: ['delegations', 'permissions', 'admin'],
			order: 3,
		},
	},
]

/**
 * Get routes filtered by section
 */
export function getRoutesBySection(section: RouteConfig['section']): RouteConfig[] {
	return ROUTE_CONFIG.filter(route => route.section === section).sort(
		(a, b) => (a.metadata?.order || 0) - (b.metadata?.order || 0),
	)
}

/**
 * Get a specific route by ID
 */
export function getRouteById(id: string): RouteConfig | undefined {
	return ROUTE_CONFIG.find(route => route.id === id)
}

/**
 * Get all routes that require specific permissions
 */
export function getProtectedRoutes(): RouteConfig[] {
	return ROUTE_CONFIG.filter(route => route.requiredPermissions)
}

/**
 * Get routes that have no permission requirements
 */
export function getPublicRoutes(): RouteConfig[] {
	return ROUTE_CONFIG.filter(route => !route.requiredPermissions)
}
