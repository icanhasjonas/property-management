

import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { 
	Search,
	Bell,
	Menu,
	Building,
	User,
	Settings,
	LogOut,
	Plus,
	Wrench,
	FileText,
	CreditCard,
} from 'lucide-react'
import { useAuth, useProperties, useUI } from '@/lib/stores/app-store'
import { logoutAction } from '@/lib/actions/client-auth-actions'
import { useNavigation } from '@/lib/navigation'
import { ThemeToggle } from '../theme-toggle'
import debug from 'debug'

const logger = debug('app:component:header')
import { Property } from '@/types'
import { PropertySelectorCompact } from '@/components/properties/property-selector'

interface PropertySelectorProps {
	properties: Property[]
	currentProperty: Property | null
	onPropertyChange: (propertyId: string) => void
}

function PropertySelector({ properties, currentProperty, onPropertyChange }: PropertySelectorProps) {
	if (properties.length <= 1) return null

	return (
		<div className="flex items-center space-x-2">
			<Building className="w-4 h-4 text-gray-500" />
			<Select 
				value={currentProperty?.id || ''}
				onValueChange={onPropertyChange}
			>
				<SelectTrigger className="w-48">
					<SelectValue placeholder="Select property">
						{currentProperty ? (
							<div className="flex items-center space-x-2">
								<span className="font-medium">{currentProperty.displayName}</span>
								<Badge variant="outline" className="text-xs">
									{currentProperty.type}
								</Badge>
							</div>
						) : (
							'Select property'
						)}
					</SelectValue>
				</SelectTrigger>
				<SelectContent>
					{properties.map((property) => (
						<SelectItem key={property.id} value={property.id}>
							<div className="flex items-center justify-between w-full">
								<span className="font-medium">{property.displayName}</span>
								<div className="flex items-center space-x-1 ml-2">
									<Badge variant="outline" className="text-xs">
										{property.type}
									</Badge>
									{property.rental.enabled && (
										<Badge variant="secondary" className="text-xs">
											Rental
										</Badge>
									)}
								</div>
							</div>
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	)
}

function CommandPaletteTrigger() {
	const [open, setOpen] = useState(false)

	const handleClick = () => {
		// Trigger the command palette by dispatching the keyboard event
		const event = new KeyboardEvent('keydown', {
			key: 'k',
			metaKey: true,
			bubbles: true,
		})
		document.dispatchEvent(event)
	}

	const getShortcutText = () => {
		const isMac = navigator.platform.toLowerCase().includes('mac')
		return isMac ? '⌘K' : 'Ctrl+K'
	}

	return (
		<Button 
			variant="outline" 
			className="relative max-w-sm justify-start text-sm text-muted-foreground"
			onClick={handleClick}
		>
			<Search className="mr-2 h-4 w-4" />
			<span className="hidden lg:inline-flex">Search or jump to...</span>
			<span className="lg:hidden">Search...</span>
			<kbd className="pointer-events-none absolute right-1.5 top-1.5 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 sm:flex">
				{getShortcutText()}
			</kbd>
		</Button>
	)
}

function NotificationsDropdown() {
	// Mock notifications
	const notifications = [
		{
			id: 1,
			title: 'Water Shut Off',
			description: 'Water will be shut off Sunday 11am to 2pm for maintenance',
			time: '1 hour ago',
			unread: true,
		},
		{
			id: 2,
			title: 'Planned Electricity Outage',
			description: 'Electricity outage scheduled 5 days from now, 9am to 5pm',
			time: '3 hours ago',
			unread: true,
		},
		{
			id: 3,
			title: 'Work Order Completed',
			description: 'Pool maintenance for Villa E9 has been completed',
			time: '5 min ago',
			unread: true,
		},
		{
			id: 4,
			title: 'Invoice Due Soon',
			description: 'Invoice INV-2024-09-E9 is due in 3 days',
			time: '2 hours ago',
			unread: true,
		},
		{
			id: 5,
			title: 'Service Approved',
			description: 'Garden maintenance subscription has been approved',
			time: '1 day ago',
			unread: false,
		},
	]

	const unreadCount = notifications.filter(n => n.unread).length

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="sm" className="relative">
					<Bell className="w-4 h-4" />
					{unreadCount > 0 && (
						<Badge 
							className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center text-xs"
						>
							{unreadCount}
						</Badge>
					)}
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-80">
				<DropdownMenuLabel className="flex items-center justify-between">
					Notifications
					{unreadCount > 0 && (
						<Badge variant="secondary">{unreadCount} new</Badge>
					)}
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				{notifications.map((notification) => (
					<DropdownMenuItem key={notification.id} className="flex-col items-start p-3">
						<div className="flex w-full justify-between items-start">
							<div className="flex-1">
								<p className="font-medium text-sm">{notification.title}</p>
								<p className="text-sm text-muted-foreground mt-1">
									{notification.description}
								</p>
								<p className="text-xs text-muted-foreground mt-1">
									{notification.time}
								</p>
							</div>
							{notification.unread && (
								<div className="w-2 h-2 bg-blue-600 rounded-full ml-2" />
							)}
						</div>
					</DropdownMenuItem>
				))}
				<DropdownMenuSeparator />
				<DropdownMenuItem className="justify-center">
					View all notifications
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	)
}

function QuickAddMenu() {
	const { navigate } = useNavigation()
	const { currentProperty } = useProperties()

	const quickAddOptions = [
		{
			label: 'Work Order',
			icon: Wrench,
			action: () => {
				// Navigate to work orders page and trigger the modal
				navigate('/work-orders')
				// Dispatch a custom event to open the modal with current property
				setTimeout(() => {
					window.dispatchEvent(new CustomEvent('open-work-order-modal', {
						detail: { propertyId: currentProperty?.id }
					}))
				}, 100)
			},
			description: 'Submit a maintenance request'
		},
		{
			label: 'Service Request',
			icon: FileText,
			action: () => navigate('/services'),
			description: 'Request a new service'
		},
		{
			label: 'Invoice Query',
			icon: CreditCard,
			action: () => navigate('/invoices'),
			description: 'Ask about an invoice'
		}
	]

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="sm" className="hidden lg:flex">
					<Plus className="w-4 h-4 mr-2" />
					Quick Add
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end" className="w-56">
				<DropdownMenuLabel>Quick Actions</DropdownMenuLabel>
				<DropdownMenuSeparator />
				{quickAddOptions.map((option) => (
					<DropdownMenuItem key={option.label} onClick={option.action}>
						<option.icon className="w-4 h-4 mr-2" />
						<div>
							<div className="font-medium">{option.label}</div>
							<div className="text-xs text-muted-foreground">{option.description}</div>
						</div>
					</DropdownMenuItem>
				))}
			</DropdownMenuContent>
		</DropdownMenu>
	)
}

function UserMenu() {
	const { user, logout } = useAuth()
	const { navigate } = useNavigation()

	const handleLogout = async () => {
		logger('handleLogout called, clearing auth data...')
		
		// Clear localStorage first
		await logoutAction()
		logger('logoutAction completed - localStorage cleared')
		
		// Clear Zustand store
		logout()
		logger('logout() completed - Zustand store cleared')
		
		// Navigate to login page
		logger('Navigating to /login...')
		navigate('/login', { replace: true })
		logger('Navigation to /login completed')
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" className="p-1">
					<Avatar className="w-8 h-8">
						<AvatarImage src="/api/avatar" />
						<AvatarFallback>
							{user?.name?.split(' ').map(n => n[0]).join('') || 'U'}
						</AvatarFallback>
					</Avatar>
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				<DropdownMenuLabel>
					<div className="flex flex-col">
						<span>{user?.name}</span>
						<span className="text-sm text-muted-foreground font-normal">
							{user?.email}
						</span>
					</div>
				</DropdownMenuLabel>
				<DropdownMenuSeparator />
				<DropdownMenuItem>
					<User className="w-4 h-4 mr-2" />
					Profile
				</DropdownMenuItem>
				<DropdownMenuItem onClick={() => navigate('/settings')}>
					<Settings className="w-4 h-4 mr-2" />
					Account Settings
				</DropdownMenuItem>
				<DropdownMenuSeparator />
				<DropdownMenuItem onClick={handleLogout} className="text-red-600">
					<LogOut className="w-4 h-4 mr-2" />
					Sign Out
				</DropdownMenuItem>
			</DropdownMenuContent>
		</DropdownMenu>
	)
}

export function Header() {
	const { currentProperty, properties, switchProperty } = useProperties()
	const { sidebarCollapsed, toggleSidebar } = useUI()

	return (
		<header className="bg-background border-b border-border px-4 lg:px-6 py-3">
			<div className="flex items-center justify-between">
				{/* Left side */}
				<div className="flex items-center space-x-4">
					{/* Mobile menu button */}
					<Button 
						variant="ghost" 
						size="sm" 
						className="md:hidden"
						onClick={toggleSidebar}
					>
						<Menu className="w-4 h-4" />
					</Button>

					{/* Property Selector */}
					<PropertySelectorCompact />
				</div>

				{/* Center - Command Palette Trigger */}
				<div className="hidden md:block flex-1 max-w-md mx-4">
					<CommandPaletteTrigger />
				</div>

				{/* Right side */}
				<div className="flex items-center space-x-2">
					{/* Quick Actions */}
					<QuickAddMenu />

					{/* Theme Toggle */}
					<ThemeToggle />

					{/* Notifications */}
					<NotificationsDropdown />

					{/* User Menu */}
					<UserMenu />
				</div>
			</div>

			{/* Mobile Command Palette Trigger */}
			<div className="mt-3 md:hidden">
				<CommandPaletteTrigger />
			</div>
		</header>
	)
}