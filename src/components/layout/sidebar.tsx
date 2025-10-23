import React, { useState, useEffect } from 'react'
import { Link } from '@tanstack/react-router'
import { useLocation } from '@tanstack/react-router'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
	Home,
	Building,
	Wrench,
	Calendar,
	ClipboardList,
	FileText,
	ScrollText,
	Settings,
	Users,
	ChevronLeft,
	ChevronRight,
	Info,
	List,
	MapPin,
	BookOpen,
	Bell,
	Activity,
	Shield,
	Briefcase,
	Box,
	Store,
} from 'lucide-react'
import { useUI, useProperties } from '@/lib/stores/app-store'

interface NavigationItem {
	name: string
	href: string | (() => string)  // Allow dynamic href function
	icon: React.ComponentType<{ className?: string }>
	badge?: string | number
	adminOnly?: boolean
	section?: 'main' | 'account' | 'management'
}

// Main navigation items
const mainNavigation: NavigationItem[] = [
	{
		name: 'Dashboard',
		href: '/dashboard',
		icon: Home,
		section: 'main',
	},
	{
		name: 'Property Info',
		href: () => {
			// This will be resolved dynamically in the component
			return '/properties' // fallback
		},
		icon: Info,
		section: 'main',
	},
	{
		name: 'Services',
		href: () => {
			// This will be resolved dynamically in the component
			return '/services' // fallback
		},
		icon: Wrench,
		section: 'main',
	},
	{
		name: 'Service Scheduling',
		href: '/scheduling',
		icon: Calendar,
		section: 'main',
	},
	{
		name: 'Work Orders',
		href: () => {
			// This will be resolved dynamically in the component
			return '/work-orders' // fallback
		},
		icon: ClipboardList,
		badge: 2,
		section: 'main',
	},
	{
		name: 'Invoices',
		href: () => {
			// This will be resolved dynamically in the component
			return '/invoices' // fallback
		},
		icon: FileText,
		section: 'main',
	},
	{
		name: 'Contracts',
		href: () => {
			// This will be resolved dynamically in the component
			return '/contracts' // fallback
		},
		icon: ScrollText,
		badge: 'New',
		section: 'main',
	},
	{
		name: 'Assets',
		href: () => {
			// This will be resolved dynamically in the component
			return '/assets' // fallback
		},
		icon: Box,
		section: 'main',
	},
	{
		name: 'Projects',
		href: '/projects',
		icon: Briefcase,
		section: 'main',
	},
	{
		name: 'Vendors',
		href: '/vendors',
		icon: Store,
		section: 'main',
	},
	{
		name: 'Calendar',
		href: '/calendar',
		icon: Calendar,
		section: 'main',
	},
	{
		name: 'Usage Tracking',
		href: () => {
			// This will be resolved dynamically in the component
			return '/usage' // fallback
		},
		icon: Activity,
		section: 'main',
	},
	{
		name: 'Community Resources',
		href: '/community/resources',
		icon: BookOpen,
		section: 'main',
	},
	{
		name: 'Announcements',
		href: '/community/announcements',
		icon: Bell,
		section: 'main',
	},
]

// Account section items
const accountNavigation: NavigationItem[] = [
	{
		name: 'My Properties',
		href: '/account/properties',
		icon: List,
		section: 'account',
	},
	{
		name: 'Account Settings',
		href: '/settings',
		icon: Settings,
		section: 'account',
	},
]

// Management section items (admin only)
const managementNavigation: NavigationItem[] = [
	{
		name: 'All Properties',
		href: '/management/properties',
		icon: MapPin,
		adminOnly: true,
		section: 'management',
	},
	{
		name: 'User Invitations',
		href: '/invitations',
		icon: Users,
		adminOnly: true,
		section: 'management',
	},
	{
		name: 'Delegation Management',
		href: '/management/delegations',
		icon: Shield,
		section: 'management',
	},
]

export function Sidebar() {
	const location = useLocation()
	const pathname = location.pathname
	const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useUI()
	const { currentProperty } = useProperties()
	const [isMobile, setIsMobile] = useState(false)

	// Helper function to resolve navigation href
	const resolveHref = (item: NavigationItem): string => {
		if (typeof item.href === 'function') {
			// Special case for Property Info - link to current property
			if (item.name === 'Property Info' && currentProperty) {
				return `/properties/${currentProperty.id}`
			}
			// Special case for Usage Tracking - link to current property's usage
			if (item.name === 'Usage Tracking' && currentProperty) {
				return `/properties/${currentProperty.id}/usage`
			}
			// Special case for Services - link to current property's services
			if (item.name === 'Services' && currentProperty) {
				return `/properties/${currentProperty.id}/services`
			}
			// Special case for Work Orders - link to current property's work orders
			if (item.name === 'Work Orders' && currentProperty) {
				return `/properties/${currentProperty.id}/work-orders`
			}
			// Special case for Invoices - link to current property's invoices
			if (item.name === 'Invoices' && currentProperty) {
				return `/properties/${currentProperty.id}/invoices`
			}
			// Special case for Contracts - link to current property's contracts
			if (item.name === 'Contracts' && currentProperty) {
				return `/properties/${currentProperty.id}/contracts`
			}
			// Special case for Assets - link to current property's assets
			if (item.name === 'Assets' && currentProperty) {
				return `/properties/${currentProperty.id}/assets`
			}
			return item.href()
		}
		return item.href
	}

	// Helper function to render navigation section
	const renderNavigationSection = (items: NavigationItem[], title?: string) => {
		return (
			<div className="mb-4">
				{title && !sidebarCollapsed && (
					<div className="px-3 mb-2">
						<h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
							{title}
						</h3>
					</div>
				)}
				<div className="space-y-1">
					{items.map((item) => {
						const href = resolveHref(item)
						// Precise active state logic for nested property routes
						const isActive = pathname === href || (
							// Allow sub-routes but not when a more specific route exists
							pathname?.startsWith(href + '/') && 
							!items.some(otherItem => {
								const otherHref = resolveHref(otherItem)
								return otherItem !== item && pathname === otherHref
							})
						)
						const Icon = item.icon

						return (
							<Link
								key={item.name}
								to={href}
								className={cn(
									'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
									isActive
										? 'bg-sidebar-accent text-sidebar-accent-foreground border-r-2 border-sidebar-primary'
										: 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
									sidebarCollapsed && 'justify-center px-2'
								)}
							>
								<Icon className={cn(
									'flex-shrink-0 w-5 h-5',
									isActive ? 'text-sidebar-primary' : 'text-muted-foreground group-hover:text-sidebar-accent-foreground',
									!sidebarCollapsed && 'mr-3'
								)} />
								{!sidebarCollapsed && (
									<>
										<span className="truncate">{item.name}</span>
										{item.badge && (
											<Badge 
												variant="secondary" 
												className="ml-auto text-xs"
											>
												{item.badge}
											</Badge>
										)}
									</>
								)}
							</Link>
						)
					})}
				</div>
			</div>
		)
	}

	useEffect(() => {
		const handleResize = () => {
			const mobile = window.innerWidth < 768
			setIsMobile(mobile)
			
			// Auto-collapse on mobile
			if (mobile) {
				setSidebarCollapsed(true)
			}
		}

		handleResize()
		window.addEventListener('resize', handleResize)
		return () => window.removeEventListener('resize', handleResize)
	}, [setSidebarCollapsed])

	return (
		<>
			{/* Mobile Overlay */}
			{isMobile && !sidebarCollapsed && (
				<div 
					className="fixed inset-0 bg-black/50 z-40 md:hidden"
					onClick={() => setSidebarCollapsed(true)}
				/>
			)}

			{/* Sidebar */}
			<nav className={cn(
				'fixed top-0 left-0 h-full bg-sidebar border-r border-sidebar-border transition-all duration-300 ease-in-out md:relative md:z-0 z-50',
				sidebarCollapsed ? 'w-16' : 'w-64',
				// Mobile positioning
				isMobile && sidebarCollapsed && '-translate-x-full',
				isMobile && !sidebarCollapsed && 'w-64'
			)}>
				<div className="flex flex-col h-full">
					{/* Header */}
					<div className="flex items-center justify-between p-4 border-b border-sidebar-border flex-shrink-0">
						{!sidebarCollapsed && (
							<div className="flex items-center space-x-2">
								<div className="w-8 h-8 bg-sidebar-primary rounded-lg flex items-center justify-center">
									<Building className="w-4 h-4 text-sidebar-primary-foreground" />
								</div>
								<span className="font-semibold text-lg text-sidebar-foreground">Malee Beach</span>
							</div>
						)}
						
						<Button
							variant="ghost"
							size="sm"
							onClick={toggleSidebar}
							className={cn(
								'p-1.5 h-auto',
								sidebarCollapsed && 'w-full justify-center'
							)}
						>
							{sidebarCollapsed ? (
								<ChevronRight className="w-4 h-4" />
							) : (
								<ChevronLeft className="w-4 h-4" />
							)}
						</Button>
					</div>

					{/* Scrollable Content Area */}
					<div className="flex-1 overflow-auto">
						{/* Navigation */}
						<div className="p-2">
							{/* Main Navigation */}
							{renderNavigationSection(mainNavigation)}
							
							{/* Account Section */}
							{renderNavigationSection(accountNavigation, 'Account')}
							
							{/* Management Section - Only for admins */}
							{renderNavigationSection(managementNavigation, 'Management')}
						</div>

						{/* Footer inside scrollable area */}
						{!sidebarCollapsed && (
							<div className="mt-auto p-4 border-t border-sidebar-border bg-muted mx-2 rounded-lg mb-2">
								<div className="text-xs text-muted-foreground">
									<p className="font-medium">Demo Mode</p>
									<p>Version 1.0.0</p>
								</div>
							</div>
						)}
					</div>
				</div>
			</nav>
		</>
	)
}