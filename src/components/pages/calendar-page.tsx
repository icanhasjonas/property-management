import {
	AlertTriangle,
	Bell,
	Calendar as CalendarDayIcon,
	Calendar as CalendarIcon,
	ChevronLeft,
	ChevronRight,
	DollarSign,
	FileText,
	Filter,
	List,
	Shield,
	Users,
	Wrench,
} from 'lucide-react'
import { useMemo, useState } from 'react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { mockAssets, mockContracts, mockProjects, mockWarranties } from '@/lib/api/mock-data'
import { aggregateCalendarEvents } from '@/lib/calendar-utils'
import { useProperties } from '@/lib/stores/app-store'
import { cn } from '@/lib/utils'
import type { CalendarEvent, CalendarEventCategory, CalendarViewMode } from '@/types'

// Category configuration with colors and icons
// biome-ignore lint/suspicious/noExplicitAny: Lucide React icons don't export a specific icon type
const categoryConfig: Record<CalendarEventCategory, { label: string; icon: any; color: string; bgColor: string }> = {
	task_due: {
		label: 'Task Due',
		icon: CalendarDayIcon,
		color: 'text-blue-700',
		bgColor: 'bg-blue-50 border-blue-200 hover:bg-blue-100',
	},
	task_alert: {
		label: 'Task Alert',
		icon: Bell,
		color: 'text-yellow-700',
		bgColor: 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100',
	},
	warranty_expiry: {
		label: 'Warranty Expiry',
		icon: Shield,
		color: 'text-purple-700',
		bgColor: 'bg-purple-50 border-purple-200 hover:bg-purple-100',
	},
	service_renewal: {
		label: 'Service Renewal',
		icon: Wrench,
		color: 'text-green-700',
		bgColor: 'bg-green-50 border-green-200 hover:bg-green-100',
	},
	asset_maintenance: {
		label: 'Asset Maintenance',
		icon: Wrench,
		color: 'text-orange-800 dark:text-orange-200',
		bgColor:
			'bg-orange-100 dark:bg-orange-900 border-orange-300 dark:border-orange-700 hover:bg-orange-200 dark:hover:bg-orange-800',
	},
	contract_renewal: {
		label: 'Contract Renewal',
		icon: FileText,
		color: 'text-indigo-700',
		bgColor: 'bg-indigo-50 border-indigo-200 hover:bg-indigo-100',
	},
	contract_expiry: {
		label: 'Contract Expiry',
		icon: FileText,
		color: 'text-red-700',
		bgColor: 'bg-red-50 border-red-200 hover:bg-red-100',
	},
	community_event: {
		label: 'Community Event',
		icon: Users,
		color: 'text-teal-700',
		bgColor: 'bg-teal-50 border-teal-200 hover:bg-teal-100',
	},
	inspection: {
		label: 'Inspection',
		icon: AlertTriangle,
		color: 'text-amber-700',
		bgColor: 'bg-amber-50 border-amber-200 hover:bg-amber-100',
	},
	payment_due: {
		label: 'Payment Due',
		icon: DollarSign,
		color: 'text-rose-700',
		bgColor: 'bg-rose-50 border-rose-200 hover:bg-rose-100',
	},
}

export default function CalendarPage() {
	const { currentProperty } = useProperties()
	const [viewMode, setViewMode] = useState<CalendarViewMode>('agenda')
	const [selectedDate, setSelectedDate] = useState(new Date())
	const [selectedCategories, setSelectedCategories] = useState<CalendarEventCategory[]>([])
	const [showFilters, setShowFilters] = useState(false)

	// Aggregate all calendar events from different sources
	const calendarEvents: CalendarEvent[] = useMemo(() => {
		// Flatten all tasks from all projects
		const allTasks = mockProjects.flatMap(project => project.tasks)

		// Aggregate events from all sources
		return aggregateCalendarEvents(allTasks, mockWarranties, mockAssets, mockContracts, currentProperty?.id)
	}, [currentProperty])

	// Get current month/year info
	const currentMonth = selectedDate.getMonth()
	const currentYear = selectedDate.getFullYear()
	const monthName = new Date(currentYear, currentMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

	// Navigate months
	function previousMonth() {
		setSelectedDate(new Date(currentYear, currentMonth - 1, 1))
	}

	function nextMonth() {
		setSelectedDate(new Date(currentYear, currentMonth + 1, 1))
	}

	function goToToday() {
		setSelectedDate(new Date())
	}

	// Get days in month
	const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate()
	const firstDayOfMonth = new Date(currentYear, currentMonth, 1).getDay()

	// Generate calendar grid
	const calendarDays: (number | null)[] = []

	// Add empty cells for days before month starts
	for (let i = 0; i < firstDayOfMonth; i++) {
		calendarDays.push(null)
	}

	// Add days of month
	for (let day = 1; day <= daysInMonth; day++) {
		calendarDays.push(day)
	}

	// Get events for a specific day
	function getEventsForDay(day: number): CalendarEvent[] {
		const _dayDate = new Date(currentYear, currentMonth, day)
		return calendarEvents.filter(event => {
			const eventDate = new Date(event.date)
			return (
				eventDate.getDate() === day &&
				eventDate.getMonth() === currentMonth &&
				eventDate.getFullYear() === currentYear &&
				(selectedCategories.length === 0 || selectedCategories.includes(event.category))
			)
		})
	}

	// Check if day is today
	function isToday(day: number): boolean {
		const today = new Date()
		return day === today.getDate() && currentMonth === today.getMonth() && currentYear === today.getFullYear()
	}

	// Filter events for agenda view
	const filteredEvents = useMemo(() => {
		let events = calendarEvents
		if (selectedCategories.length > 0) {
			events = events.filter(e => selectedCategories.includes(e.category))
		}
		return events.sort((a, b) => a.date.getTime() - b.date.getTime())
	}, [calendarEvents, selectedCategories])

	// Group events by date for agenda view
	const eventsByDate = useMemo(() => {
		const grouped: Record<string, CalendarEvent[]> = {}
		filteredEvents.forEach(event => {
			const dateKey = event.date.toDateString()
			if (!grouped[dateKey]) {
				grouped[dateKey] = []
			}
			grouped[dateKey].push(event)
		})
		return grouped
	}, [filteredEvents])

	return (
		<PageWrapper title="Calendar" description="View all scheduled events, due dates, and reminders">
			<div className="space-y-6">
				{/* Header Controls */}
				<div className="flex items-center justify-between gap-4 flex-wrap">
					{/* Date Navigation */}
					<div className="flex items-center gap-2">
						<Button variant="outline" size="sm" onClick={previousMonth}>
							<ChevronLeft className="h-4 w-4" />
						</Button>
						<Button variant="outline" size="sm" onClick={goToToday}>
							Today
						</Button>
						<Button variant="outline" size="sm" onClick={nextMonth}>
							<ChevronRight className="h-4 w-4" />
						</Button>
						<h2 className="text-lg font-semibold ml-2">{monthName}</h2>
					</div>

					{/* View Mode & Filters */}
					<div className="flex items-center gap-2">
						<Button
							variant={showFilters ? 'default' : 'outline'}
							size="sm"
							onClick={() => setShowFilters(!showFilters)}
						>
							<Filter className="h-4 w-4 mr-2" />
							Filters
						</Button>

						<Select value={viewMode} onValueChange={value => setViewMode(value as CalendarViewMode)}>
							<SelectTrigger className="w-[140px]">
								<SelectValue />
							</SelectTrigger>
							<SelectContent>
								<SelectItem value="month">
									<div className="flex items-center gap-2">
										<CalendarIcon className="h-4 w-4" />
										Month
									</div>
								</SelectItem>
								<SelectItem value="agenda">
									<div className="flex items-center gap-2">
										<List className="h-4 w-4" />
										Agenda
									</div>
								</SelectItem>
							</SelectContent>
						</Select>
					</div>
				</div>

				{/* Filters */}
				{showFilters && (
					<Card>
						<CardHeader>
							<CardTitle className="text-base">Filter Events</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="flex flex-wrap gap-2">
								{(
									Object.entries(categoryConfig) as [
										CalendarEventCategory,
										(typeof categoryConfig)[CalendarEventCategory],
									][]
								).map(([key, config]) => {
									const Icon = config.icon
									const isSelected = selectedCategories.includes(key)
									return (
										<Button
											key={key}
											variant={isSelected ? 'default' : 'outline'}
											size="sm"
											onClick={() => {
												setSelectedCategories(prev => (isSelected ? prev.filter(c => c !== key) : [...prev, key]))
											}}
										>
											<Icon className="h-3 w-3 mr-1.5" />
											{config.label}
										</Button>
									)
								})}
								{selectedCategories.length > 0 && (
									<Button variant="ghost" size="sm" onClick={() => setSelectedCategories([])}>
										Clear All
									</Button>
								)}
							</div>
						</CardContent>
					</Card>
				)}

				{/* Calendar View */}
				{viewMode === 'month' && (
					<Card>
						<CardContent className="p-6">
							{/* Week Day Headers */}
							<div className="grid grid-cols-7 gap-2 mb-2">
								{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
									<div key={day} className="text-center text-sm font-semibold text-muted-foreground py-2">
										{day}
									</div>
								))}
							</div>

							{/* Calendar Grid */}
							<div className="grid grid-cols-7 gap-2">
								{calendarDays.map((day, dayIndex) => {
									if (day === null) {
										// biome-ignore lint/suspicious/noArrayIndexKey: Empty calendar cells are static placeholders with unique compound keys (year-month-index)
										return <div key={`empty-${currentYear}-${currentMonth}-${dayIndex}`} className="aspect-square" />
									}

									const dayEvents = getEventsForDay(day)
									const isCurrentDay = isToday(day)

									return (
										<div
											key={day}
											className={cn(
												'aspect-square border rounded-lg p-2 relative overflow-hidden transition-colors',
												isCurrentDay ? 'bg-blue-50 border-blue-200' : 'bg-background hover:bg-accent/50',
											)}
										>
											<div
												className={cn(
													'text-sm font-medium mb-1',
													isCurrentDay ? 'text-blue-700 font-bold' : 'text-foreground',
												)}
											>
												{day}
											</div>

											{/* Event indicators */}
											{dayEvents.length > 0 && (
												<div className="space-y-0.5">
													{dayEvents.slice(0, 3).map(event => {
														const config = categoryConfig[event.category]
														const Icon = config.icon
														return (
															<div
																key={event.id}
																className={cn(
																	'text-xs px-1 py-0.5 rounded flex items-center gap-1 border',
																	config.bgColor,
																)}
																title={event.title}
															>
																<Icon className={cn('h-2.5 w-2.5 flex-shrink-0', config.color)} />
																<span className={cn('truncate text-xs', config.color)}>{event.title}</span>
															</div>
														)
													})}
													{dayEvents.length > 3 && (
														<div className="text-xs text-muted-foreground px-1">+{dayEvents.length - 3} more</div>
													)}
												</div>
											)}
										</div>
									)
								})}
							</div>
						</CardContent>
					</Card>
				)}

				{/* Agenda View */}
				{viewMode === 'agenda' && (
					<div className="space-y-4">
						{Object.keys(eventsByDate).length === 0 ? (
							<Card>
								<CardContent className="py-12 text-center text-muted-foreground">
									<CalendarIcon className="h-12 w-12 mx-auto mb-4 opacity-50" />
									<p>No events scheduled</p>
								</CardContent>
							</Card>
						) : (
							Object.entries(eventsByDate).map(([dateKey, events]) => (
								<Card key={dateKey}>
									<CardHeader>
										<CardTitle className="text-base">
											{new Date(dateKey).toLocaleDateString('en-US', {
												weekday: 'long',
												year: 'numeric',
												month: 'long',
												day: 'numeric',
											})}
										</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="space-y-2">
											{events.map(event => {
												const config = categoryConfig[event.category]
												const Icon = config.icon
												return (
													<div
														key={event.id}
														className={cn('p-3 rounded-lg border flex items-start gap-3', config.bgColor)}
													>
														<Icon className={cn('h-5 w-5 mt-0.5 flex-shrink-0', config.color)} />
														<div className="flex-1 min-w-0">
															<div className="flex items-start justify-between gap-2">
																<div>
																	<h4 className={cn('font-medium', config.color)}>{event.title}</h4>
																	{event.description && (
																		<p className="text-sm text-muted-foreground mt-1">{event.description}</p>
																	)}
																</div>
																<Badge
																	variant="secondary"
																	className="flex-shrink-0 bg-white dark:bg-gray-800 text-gray-900 dark:text-gray-100 border border-gray-300 dark:border-gray-600 font-medium"
																>
																	{config.label}
																</Badge>
															</div>
															{event.priority && (
																<div className="mt-2">
																	<Badge
																		variant={
																			event.priority === 'urgent'
																				? 'destructive'
																				: event.priority === 'high'
																					? 'default'
																					: 'secondary'
																		}
																		className="text-xs"
																	>
																		{event.priority}
																	</Badge>
																</div>
															)}
														</div>
													</div>
												)
											})}
										</div>
									</CardContent>
								</Card>
							))
						)}
					</div>
				)}

				{/* Empty State */}
				{calendarEvents.length === 0 && (
					<Card>
						<CardContent className="py-12 text-center">
							<CalendarIcon className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
							<h3 className="text-lg font-semibold mb-2">No Events Yet</h3>
							<p className="text-muted-foreground max-w-md mx-auto">
								Your calendar will show task due dates, warranty expirations, service renewals, and other important
								dates across all your properties.
							</p>
						</CardContent>
					</Card>
				)}
			</div>
		</PageWrapper>
	)
}
