import debug from 'debug'
import {
	Activity,
	Bell,
	BookOpen,
	Building,
	Calendar,
	ClipboardList,
	FileText,
	Home,
	type LucideIcon,
	Plus,
	ScrollText,
	Settings,
	Shield,
	Users,
	Wrench,
} from 'lucide-react'
import React, { useCallback, useEffect, useState } from 'react'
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
import { useProperties, useWorkOrderDialog } from '@/lib/stores/app-store'

const logger = debug('app:component:command-palette')

interface Command {
	id: string
	label: string
	description?: string
	group: 'navigation' | 'properties' | 'admin' | 'property-actions'
	action?: () => void
	icon: LucideIcon
	keywords: string[]
	shortcut?: string
	onSelect?: () => void // For nested navigation
}

interface CommandPaletteProps {
	open: boolean
	onOpenChange: (open: boolean) => void
}

export function CommandPalette({ open, onOpenChange }: CommandPaletteProps) {
	const [search, setSearch] = useState('')
	const [pages, setPages] = useState<string[]>([])
	const { navigate } = useNavigation()
	const { properties, switchProperty, currentProperty } = useProperties()
	const { openDialog } = useWorkOrderDialog()

	const page = pages[pages.length - 1]

	const navigationCommands = React.useMemo(
		() =>
			[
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
					id: 'nav-create-work-order',
					label: 'Create Work Order...',
					description: currentProperty
						? `Submit a work order for ${currentProperty.displayName || currentProperty.id}`
						: 'Submit a work order',
					group: 'navigation',
					action: () => {
						onOpenChange(false)
						const success = openDialog()
						if (!success) {
							// Fallback: navigate to work orders page
							navigate('/work-orders')
						}
					},
					icon: Plus,
					keywords: ['create', 'new', 'work', 'order', 'request', 'maintenance', 'submit'],
					shortcut: 'O',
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
				{
					id: 'nav-community-resources',
					label: 'Community Resources',
					description: 'View community information and contacts',
					group: 'navigation',
					action: () => navigate('/community/resources'),
					icon: BookOpen,
					keywords: ['community', 'resources', 'contacts', 'emergency', 'local'],
				},
				{
					id: 'nav-announcements',
					label: 'Announcements',
					description: 'Community announcements and updates',
					group: 'navigation',
					action: () => navigate('/community/announcements'),
					icon: Bell,
					keywords: ['announcements', 'news', 'updates', 'community'],
				},
				{
					id: 'nav-usage-tracking',
					label: 'Usage Tracking',
					description: 'View utility usage and meter readings',
					group: 'navigation',
					action: () => {
						if (currentProperty) {
							navigate(`/properties/${currentProperty.id}/usage`)
						}
					},
					icon: Activity,
					keywords: ['usage', 'tracking', 'meters', 'water', 'electricity', 'utilities'],
				},
				{
					id: 'nav-delegations',
					label: 'Delegation Management',
					description: 'Manage property access and permissions',
					group: 'admin',
					action: () => navigate('/management/delegations'),
					icon: Shield,
					keywords: ['delegation', 'permissions', 'access', 'family', 'agent'],
				},
			] as Command[],
		[navigate, currentProperty, onOpenChange, openDialog],
	)

	// For multiple properties, create navigation items, for single property, create direct commands
	const propertyCommands = React.useMemo(
		() =>
			properties.length > 1
				? properties.map(property => {
						const displayName = property.displayName || property.id
						return {
							id: `property-${property.id}`,
							label: displayName,
							description: `Navigate to ${displayName}`,
							group: 'properties' as const,
							onSelect: () => setPages([...pages, `property-${property.id}`]),
							icon: Building,
							keywords: [property.id, displayName.toLowerCase(), 'property'],
						}
					})
				: properties.flatMap(property => {
						const displayName = property.displayName || property.id
						return [
							{
								id: `property-${property.id}`,
								label: displayName,
								description: `Go to ${displayName}`,
								group: 'properties' as const,
								action: () => {
									switchProperty(property.id)
									navigate(`/properties/${property.id}`)
								},
								icon: Building,
								keywords: [property.id, displayName.toLowerCase(), 'property'],
							},
							{
								id: `property-${property.id}-services`,
								label: `${displayName} Services`,
								description: `Services for ${displayName}`,
								group: 'properties' as const,
								action: () => {
									switchProperty(property.id)
									navigate(`/services`)
								},
								icon: Wrench,
								keywords: [property.id, displayName.toLowerCase(), 'services'],
							},
							{
								id: `property-${property.id}-work-orders`,
								label: `${displayName} Work Orders`,
								description: `Work orders for ${displayName}`,
								group: 'properties' as const,
								action: () => {
									switchProperty(property.id)
									navigate(`/work-orders`)
								},
								icon: ClipboardList,
								keywords: [property.id, displayName.toLowerCase(), 'work orders'],
							},
							{
								id: `property-${property.id}-invoices`,
								label: `${displayName} Invoices`,
								description: `Invoices for ${displayName}`,
								group: 'properties' as const,
								action: () => {
									switchProperty(property.id)
									navigate(`/invoices`)
								},
								icon: FileText,
								keywords: [property.id, displayName.toLowerCase(), 'invoices'],
							},
						]
					}),
		[properties, pages, switchProperty, navigate],
	)

	// Function to get nested page commands
	const getPageCommands = useCallback(
		(currentPage: string): Command[] => {
			if (currentPage.startsWith('property-')) {
				const propertyId = currentPage.replace('property-', '')
				const property = properties.find(p => p.id === propertyId)
				if (!property) return []

				const displayName = property.displayName || property.id
				return [
					{
						id: `${currentPage}-overview`,
						label: 'Property Overview',
						description: `View ${displayName} details`,
						group: 'property-actions' as const,
						action: () => {
							switchProperty(property.id)
							navigate(`/properties/${property.id}`)
						},
						icon: Building,
						keywords: ['overview', 'details', 'property'],
					},
					{
						id: `${currentPage}-services`,
						label: 'Services',
						description: `Services for ${displayName}`,
						group: 'property-actions' as const,
						action: () => {
							switchProperty(property.id)
							navigate(`/services`)
						},
						icon: Wrench,
						keywords: ['services', 'maintenance', 'repairs'],
					},
					{
						id: `${currentPage}-work-orders`,
						label: 'Work Orders',
						description: `Work orders for ${displayName}`,
						group: 'property-actions' as const,
						action: () => {
							switchProperty(property.id)
							navigate(`/work-orders`)
						},
						icon: ClipboardList,
						keywords: ['work', 'orders', 'requests', 'maintenance'],
					},
					{
						id: `${currentPage}-invoices`,
						label: 'Invoices',
						description: `Invoices for ${displayName}`,
						group: 'property-actions' as const,
						action: () => {
							switchProperty(property.id)
							navigate(`/invoices`)
						},
						icon: FileText,
						keywords: ['invoices', 'bills', 'payments'],
					},
					{
						id: `${currentPage}-usage`,
						label: 'Usage Tracking',
						description: `Usage tracking for ${displayName}`,
						group: 'property-actions' as const,
						action: () => {
							switchProperty(property.id)
							navigate(`/properties/${property.id}/usage`)
						},
						icon: Activity,
						keywords: ['usage', 'tracking', 'meters', 'water', 'electricity'],
					},
					{
						id: `${currentPage}-create-work-order`,
						label: 'Create Work Order...',
						description: `Submit a work order for ${displayName}`,
						group: 'property-actions' as const,
						action: () => {
							// Close command palette and open work order dialog
							onOpenChange(false)
							const success = openDialog(property.id)
							if (!success) {
								// Fallback: switch property and navigate to work orders page
								switchProperty(property.id)
								navigate('/work-orders')
							}
						},
						icon: Plus,
						keywords: ['create', 'new', 'work', 'order', 'request', 'maintenance'],
						shortcut: 'O',
					},
				]
			}
			return []
		},
		[properties, switchProperty, navigate, onOpenChange, openDialog],
	)

	const allCommands = React.useMemo(() => {
		return page ? getPageCommands(page) : [...navigationCommands, ...propertyCommands]
	}, [page, getPageCommands, navigationCommands, propertyCommands])

	const filteredCommands = React.useMemo(() => {
		if (!search) {
			return allCommands
		}

		const searchLower = search.toLowerCase()
		return allCommands.filter(command => {
			return (
				command.label.toLowerCase().includes(searchLower) ||
				command.description?.toLowerCase().includes(searchLower) ||
				command.keywords.some(keyword => keyword.toLowerCase().includes(searchLower))
			)
		})
	}, [search, allCommands])

	const handleSelect = useCallback(
		(command: Command) => {
			logger('Executing command:', command.id, command.label)
			if (command.onSelect) {
				command.onSelect()
				setSearch('')
			} else if (command.action) {
				command.action()
				onOpenChange(false)
				setSearch('')
				setPages([])
			}
		},
		[onOpenChange],
	)

	const runCommand = useCallback(
		(command: Command | ReturnType<typeof getPageCommands>[0]) => {
			handleSelect(command as Command)
		},
		[handleSelect],
	)

	useEffect(() => {
		if (!open) {
			setSearch('')
			setPages([])
		}
	}, [open])

	// Handle keyboard shortcuts within command palette
	useEffect(() => {
		if (!open) return

		const handleKeyDown = (e: KeyboardEvent) => {
			// Only handle shortcuts if no text is being typed (search is empty)
			if (search === '' && e.key.toLowerCase() === 'o' && !e.metaKey && !e.ctrlKey && !e.altKey && !e.shiftKey) {
				e.preventDefault()
				// Find the create work order command and execute it
				// Prioritize the top-level navigation command first
				const createWorkOrderCommand =
					filteredCommands.find(cmd => cmd.id === 'nav-create-work-order') ||
					filteredCommands.find(
						cmd =>
							cmd.id.includes('create-work-order') ||
							(cmd.keywords.includes('create') && cmd.keywords.includes('work')),
					)

				if (createWorkOrderCommand) {
					logger('Work order command executed via O shortcut')
					if ('action' in createWorkOrderCommand && createWorkOrderCommand.action) {
						createWorkOrderCommand.action()
					} else if ('onSelect' in createWorkOrderCommand && createWorkOrderCommand.onSelect) {
						createWorkOrderCommand.onSelect()
					}
				}
			}
		}

		document.addEventListener('keydown', handleKeyDown)
		return () => document.removeEventListener('keydown', handleKeyDown)
	}, [open, search, filteredCommands])

	const groupedCommands = React.useMemo(() => {
		const groups: Record<string, (Command | ReturnType<typeof getPageCommands>[0])[]> = {}

		filteredCommands.forEach(command => {
			if (!groups[command.group]) {
				groups[command.group] = []
			}
			groups[command.group].push(command)
		})

		return groups
	}, [filteredCommands])

	const getGroupLabel = (group: string) => {
		switch (group) {
			case 'navigation':
				return 'Navigation'
			case 'properties':
				return 'Properties'
			case 'admin':
				return 'Administration'
			case 'property-actions': {
				if (page && page.startsWith('property-')) {
					const propertyId = page.replace('property-', '')
					const property = properties.find(p => p.id === propertyId)
					return property?.displayName || propertyId
				}
				return 'Property Actions'
			}
			default: {
				// Handle dynamic property groups (property-{id})
				if (group.startsWith('property-')) {
					const propertyId = group.replace('property-', '')
					const property = properties.find(p => p.id === propertyId)
					return property?.displayName || propertyId
				}
				return group
			}
		}
	}

	return (
		<CommandDialog open={open} onOpenChange={onOpenChange}>
			<CommandInput
				placeholder={page ? 'Type a command or search...' : 'Type a command or search...'}
				value={search}
				onValueChange={setSearch}
			/>
			<CommandList>
				<CommandEmpty>No results found.</CommandEmpty>

				{Object.entries(groupedCommands).map(([group, commands]) => (
					<CommandGroup key={group} heading={getGroupLabel(group)}>
						{commands.map(command => {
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
											<span className="text-xs text-muted-foreground">{command.description}</span>
										)}
									</div>
									{command.shortcut && <CommandShortcut>{command.shortcut}</CommandShortcut>}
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
	const { openDialog } = useWorkOrderDialog()

	// Command palette toggle (Cmd/Ctrl+K)
	useEffect(() => {
		const down = (e: KeyboardEvent) => {
			if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
				e.preventDefault()
				setOpen(open => !open)
				logger('Command palette toggled via keyboard shortcut')
			}
		}

		document.addEventListener('keydown', down)
		return () => document.removeEventListener('keydown', down)
	}, [])

	// Global work order creation (Cmd/Ctrl+O)
	useEffect(() => {
		const down = (e: KeyboardEvent) => {
			if (e.key === 'o' && (e.metaKey || e.ctrlKey)) {
				e.preventDefault()
				const success = openDialog()
				logger(`Work order dialog opened via keyboard shortcut: ${success}`)
			}
		}

		document.addEventListener('keydown', down)
		return () => document.removeEventListener('keydown', down)
	}, [openDialog])

	return (
		<>
			{children}
			<CommandPalette open={open} onOpenChange={setOpen} />
		</>
	)
}
