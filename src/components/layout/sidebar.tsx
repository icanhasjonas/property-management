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
	Calendar,
	ClipboardList,
	FileText,
	ScrollText,
	Settings,
	Users,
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
		name: 'Service Scheduling',
		href: '/scheduling',
		icon: Calendar,
	},
	{
		name: 'Work Orders',
		href: '/work-orders',
		icon: ClipboardList,
		badge: 2,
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
		name: 'User Invitations',
		href: '/invitations',
		icon: Users,
		adminOnly: true,
	},
	{
		name: 'Account Settings',
		href: '/settings',
		icon: Settings,
	},
]

export function Sidebar() {
	const location = useLocation()
	const pathname = location.pathname
	const { sidebarCollapsed, toggleSidebar, setSidebarCollapsed } = useUI()
	const [isMobile, setIsMobile] = useState(false)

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
				'fixed top-0 left-0 h-full bg-white border-r border-gray-200 transition-all duration-300 ease-in-out md:relative md:z-0 z-50',
				sidebarCollapsed ? 'w-16' : 'w-64',
				// Mobile positioning
				isMobile && sidebarCollapsed && '-translate-x-full',
				isMobile && !sidebarCollapsed && 'w-64'
			)}>
				<div className="flex flex-col h-full">
					{/* Header */}
					<div className="flex items-center justify-between p-4 border-b flex-shrink-0">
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

					{/* Scrollable Content Area */}
					<div className="flex-1 overflow-auto">
						{/* Navigation */}
						<div className="p-2 space-y-1">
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
												: 'text-gray-700 hover:text-blue-600 hover:bg-blue-50',
											sidebarCollapsed && 'justify-center px-2'
										)}
									>
										<Icon className={cn(
											'flex-shrink-0 w-5 h-5',
											isActive ? 'text-blue-700' : 'text-gray-500 group-hover:text-blue-600',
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

						{/* Footer inside scrollable area */}
						{!sidebarCollapsed && (
							<div className="mt-auto p-4 border-t bg-gray-50 mx-2 rounded-lg mb-2">
								<div className="text-xs text-gray-500">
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