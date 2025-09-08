

import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useLocation } from 'react-router-dom'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
	Home,
	Building,
	Wrench,
	ClipboardList,
	FileText,
	ScrollText,
	Settings,
	Menu,
	X,
	ChevronLeft,
	ChevronRight,
} from 'lucide-react'
import { useUI } from '@/lib/stores/app-store'

interface NavigationItem {
	name: string
	href: string
	icon: React.ComponentType<{ className?: string }>
	badge?: string | number
	adminOnly?: boolean
}

const navigation: NavigationItem[] = [
	{
		name: 'Dashboard',
		href: '/dashboard',
		icon: Home,
	},
	{
		name: 'Properties',
		href: '/properties',
		icon: Building,
	},
	{
		name: 'Services',
		href: '/services',
		icon: Wrench,
	},
	{
		name: 'Work Orders',
		href: '/work-orders',
		icon: ClipboardList,
		badge: 2, // Mock active work orders count
	},
	{
		name: 'Invoices',
		href: '/invoices',
		icon: FileText,
	},
	{
		name: 'Contracts',
		href: '/contracts',
		icon: ScrollText,
		badge: 'New',
	},
	{
		name: 'Admin',
		href: '/admin',
		icon: Settings,
		adminOnly: true,
	},
]

export function Sidebar() {
	const location = useLocation()
	const pathname = location.pathname
	const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useUI()
	const [isMobile, setIsMobile] = useState(false)

	useEffect(() => {
		const checkScreenSize = () => {
			const mobile = window.innerWidth < 768
			setIsMobile(mobile)
			
			// Auto-collapse on mobile
			if (mobile && !sidebarCollapsed) {
				setSidebarCollapsed(true)
			}
		}

		checkScreenSize()
		window.addEventListener('resize', checkScreenSize)
		return () => window.removeEventListener('resize', checkScreenSize)
	}, [setSidebarCollapsed, sidebarCollapsed])

	return (
		<>
			{/* Mobile Overlay */}
			{!sidebarCollapsed && isMobile && (
				<div 
					className="fixed inset-0 bg-black/50 z-40 md:hidden"
					onClick={() => setSidebarCollapsed(true)}
				/>
			)}

			{/* Sidebar */}
			<div className={cn(
				'fixed left-0 top-0 z-50 h-screen bg-white border-r border-gray-200 transition-all duration-300 ease-in-out md:relative md:z-0',
				sidebarCollapsed ? 'w-16' : 'w-64',
				// Mobile positioning
				isMobile && sidebarCollapsed && '-translate-x-full',
				isMobile && !sidebarCollapsed && 'w-64'
			)}>
				{/* Header */}
				<div className="flex items-center justify-between p-4 border-b">
					{!sidebarCollapsed && (
						<div className="flex items-center space-x-2">
							<div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
								<Building className="w-4 h-4 text-white" />
							</div>
							<span className="font-semibold text-lg">Malee Beach</span>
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

				{/* Navigation */}
				<nav className="p-2 space-y-1 overflow-y-auto" style={{height: 'calc(100vh - 140px)'}}>
					{navigation.map((item) => {
						const isActive = pathname === item.href || pathname?.startsWith(item.href + '/')
						const Icon = item.icon

						return (
							<Link
								key={item.name}
								to={item.href}
								className={cn(
									'group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors',
									isActive
										? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
										: 'text-gray-700 hover:bg-gray-50 hover:text-gray-900',
									sidebarCollapsed && 'justify-center px-2'
								)}
								title={sidebarCollapsed ? item.name : undefined}
							>
								<Icon className={cn(
									'flex-shrink-0 w-5 h-5',
									!sidebarCollapsed && 'mr-3'
								)} />
								
								{!sidebarCollapsed && (
									<>
										<span className="flex-1">{item.name}</span>
										{item.badge && (
											<Badge 
												variant={isActive ? "default" : "secondary"}
												className="ml-2 text-xs"
											>
												{item.badge}
											</Badge>
										)}
									</>
								)}
							</Link>
						)
					})}
				</nav>

				{/* Footer */}
				{!sidebarCollapsed && (
					<div className="absolute bottom-0 left-0 right-0 p-4 border-t bg-gray-50">
						<div className="text-xs text-gray-500">
							<p className="font-medium">Demo Mode</p>
							<p>Version 1.0.0</p>
						</div>
					</div>
				)}
			</div>
		</>
	)
}