import React, { useState, useEffect, useCallback } from 'react'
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
	LucideIcon,
} from 'lucide-react'
import {
	CommandDialog,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandShortcut,
} from '@/components/ui/command'
import { useNavigation } from '@/lib/navigation'
import { useProperties } from '@/lib/stores/app-store'
import debug from 'debug'

const logger = debug('app:component:command-palette')

interface Command {
	id: string
	label: string
	description?: string
	group: 'navigation' | 'properties' | 'admin'
	action: () => void
	icon: LucideIcon
	keywords: string[]
	shortcut?: string
}

interface CommandPaletteProps {
	open: boolean
	onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
	const [search, setSearch] = useState('')
	const { navigate } = useNavigation()
	const { properties } = useProperties()

	const navigationCommands: Command[] = [
		{
			id: 'nav-dashboard',
			label: 'Dashboard',
			description: 'Go to dashboard',
			group: 'navigation',
			action: () => navigate('/dashboard'),
			icon: Home,
			keywords: ['dashboard', 'home', 'main'],
		},
		{
			id: 'nav-properties',
			label: 'Properties',
			description: 'Manage your properties',
			group: 'navigation',
			action: () => navigate('/properties'),
			icon: Building,
			keywords: ['properties', 'buildings', 'units'],
		},
		{
			id: 'nav-services',
			label: 'Services',
			description: 'View and manage services',
			group: 'navigation',
			action: () => navigate('/services'),
			icon: Wrench,
			keywords: ['services', 'maintenance', 'repairs'],
		},
		{
			id: 'nav-scheduling',
			label: 'Service Scheduling',
			description: 'Schedule services and appointments',
			group: 'navigation',
			action: () => navigate('/scheduling'),
			icon: Calendar,
			keywords: ['scheduling', 'appointments', 'calendar', 'book'],
		},
		{
			id: 'nav-work-orders',
			label: 'Work Orders',
			description: 'Submit and track work orders',
			group: 'navigation',
			action: () => navigate('/work-orders'),
			icon: ClipboardList,
			keywords: ['work', 'orders', 'requests', 'maintenance', 'repairs'],
		},
		{
			id: 'nav-invoices',
			label: 'Invoices',
			description: 'View invoices and payments',
			group: 'navigation',
			action: () => navigate('/invoices'),
			icon: FileText,
			keywords: ['invoices', 'bills', 'payments', 'finance'],
		},
		{
			id: 'nav-contracts',
			label: 'Contracts',
			description: 'Manage contracts and agreements',
			group: 'navigation',
			action: () => navigate('/contracts'),
			icon: ScrollText,
			keywords: ['contracts', 'agreements', 'legal'],
		},
		{
			id: 'nav-invitations',
			label: 'User Invitations',
			description: 'Manage user invitations',
			group: 'admin',
			action: () => navigate('/invitations'),
			icon: Users,
			keywords: ['invitations', 'users', 'invite', 'admin', 'management'],
		},
		{
			id: 'nav-settings',
			label: 'Settings',
			description: 'Application settings',
			group: 'admin',
			action: () => navigate('/settings'),
			icon: Settings,
			keywords: ['settings', 'config', 'preferences', 'admin'],
		},
	]

	const propertyCommands: Command[] = properties.length > 0 ? properties.flatMap((property) => {
		const displayName = property.displayName || property.id
		return [
			{
				id: `property-${property.id}`,
				label: displayName,
				description: `Go to ${displayName}`,
				group: 'properties',
				action: () => navigate(`/properties/${property.id}`),
				icon: Building,
				keywords: [property.id, displayName.toLowerCase(), 'property'],
			},
			{
				id: `property-${property.id}-services`,
				label: `${displayName} Services`,
				description: `Services for ${displayName}`,
				group: 'properties',
				action: () => navigate(`/services?property=${property.id}`),
				icon: Wrench,
				keywords: [property.id, displayName.toLowerCase(), 'services'],
			},
			{
				id: `property-${property.id}-work-orders`,
				label: `${displayName} Work Orders`,
				description: `Work orders for ${displayName}`,
				group: 'properties',
				action: () => navigate(`/work-orders?property=${property.id}`),
				icon: ClipboardList,
				keywords: [property.id, displayName.toLowerCase(), 'work orders'],
			},
			{
				id: `property-${property.id}-invoices`,
				label: `${displayName} Invoices`,
				description: `Invoices for ${displayName}`,
				group: 'properties',
				action: () => navigate(`/invoices?property=${property.id}`),
				icon: FileText,
				keywords: [property.id, displayName.toLowerCase(), 'invoices'],
			},
		]
	}) : []

	const allCommands = [...navigationCommands, ...propertyCommands]

	const filteredCommands = React.useMemo(() => {
		if (!search) {
			return allCommands
		}
		
		const searchLower = search.toLowerCase()
		return allCommands.filter((command) => {
			return (
				command.label.toLowerCase().includes(searchLower) ||
				command.description?.toLowerCase().includes(searchLower) ||
				command.keywords.some(keyword => 
					keyword.toLowerCase().includes(searchLower)
				)
			)
		})
	}, [search, allCommands])

	const handleSelect = useCallback((command: Command) => {
		logger('Executing command:', command.id, command.label)
		command.action()
		onOpenChange(false)
		setSearch('')
	}, [onOpenChange])

	const runCommand = useCallback((command: Command) => {
		handleSelect(command)
	}, [handleSelect])

	useEffect(() => {
		if (!open) {
			setSearch('')
		}
	}, [open])

	const groupedCommands = React.useMemo(() => {
		const groups: Record<string, Command[]> = {}
		
		filteredCommands.forEach((command) => {
			if (!groups[command.group]) {
				groups[command.group] = []
			}
			groups[command.group].push(command)
		})
		
		return groups
	}, [filteredCommands])

	const getGroupLabel = (group: string) => {
		switch (group) {
			case 'navigation': return 'Navigation'
			case 'properties': return 'Properties'
			case 'admin': return 'Administration'
			default: return group
		}
	}

	return (
		<CommandDialog open={open} onOpenChange={onOpenChange}>
			<CommandInput
				placeholder="Type a command or search..."
				value={search}
				onValueChange={setSearch}
			/>
			<CommandList>
				<CommandEmpty>No results found.</CommandEmpty>
				
				{Object.entries(groupedCommands).map(([group, commands]) => (
					<CommandGroup key={group} heading={getGroupLabel(group)}>
						{commands.map((command) => {
							const Icon = command.icon
							return (
								<CommandItem
									key={command.id}
									onSelect={() => runCommand(command)}
									className="flex items-center gap-2 cursor-pointer"
								>
									<Icon className="w-4 h-4" />
									<div className="flex flex-col">
										<span>{command.label}</span>
										{command.description && (
											<span className="text-xs text-muted-foreground">
												{command.description}
											</span>
										)}
									</div>
									{command.shortcut && (
										<CommandShortcut>{command.shortcut}</CommandShortcut>
									)}
								</CommandItem>
							)
						})}
					</CommandGroup>
				))}
			</CommandList>
		</CommandDialog>
	)
}

interface CommandPaletteProviderProps {
	children: React.ReactNode
}

export function CommandPaletteProvider({ children }: CommandPaletteProviderProps) {
	const [open, setOpen] = useState(false)

	useEffect(() => {
		const down = (e: KeyboardEvent) => {
			if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
				e.preventDefault()
				setOpen((open) => !open)
				logger('Command palette toggled via keyboard shortcut')
			}
		}
		
		document.addEventListener('keydown', down)
		return () => document.removeEventListener('keydown', down)
	}, [])

	return (
		<>
			{children}
			<CommandPalette open={open} onOpenChange={setOpen} />
		</>
	)
}