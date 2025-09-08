"use client"

import React, { useState, useMemo } from 'react'
import { Calendar } from '@/components/ui/calendar'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { CalendarDays, Clock, MapPin, User, Download } from 'lucide-react'
import { ServiceEvent } from '@/types'
import { mockServiceEvents } from '@/data/mock-service-schedules'
import { format } from 'date-fns'

interface ServiceCalendarProps {
	propertyId: string
	className?: string
}

export function ServiceCalendar({ propertyId, className }: ServiceCalendarProps) {
	const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date())
	const [selectedEvent, setSelectedEvent] = useState<ServiceEvent | null>(null)
	const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar')

	// Filter events for the current property
	const propertyEvents = useMemo(() => {
		return mockServiceEvents.filter(event => event.propertyId === propertyId)
	}, [propertyId])

	// Get events for selected date
	const selectedDateEvents = useMemo(() => {
		if (!selectedDate) return []
		return propertyEvents.filter(event => {
			const eventDate = new Date(event.scheduledDate)
			return eventDate.toDateString() === selectedDate.toDateString()
		})
	}, [propertyEvents, selectedDate])

	// Get dates that have events for calendar highlighting
	const eventDates = useMemo(() => {
		return propertyEvents.map(event => new Date(event.scheduledDate))
	}, [propertyEvents])

	// Upcoming events (next 30 days)
	const upcomingEvents = useMemo(() => {
		const today = new Date()
		const thirtyDaysFromNow = new Date(today.getTime() + 30 * 24 * 60 * 60 * 1000)
		
		return propertyEvents
			.filter(event => {
				const eventDate = new Date(event.scheduledDate)
				return eventDate >= today && eventDate <= thirtyDaysFromNow
			})
			.sort((a, b) => new Date(a.scheduledDate).getTime() - new Date(b.scheduledDate).getTime())
	}, [propertyEvents])

	const getEventBadgeVariant = (status: ServiceEvent['status']) => {
		switch (status) {
			case 'completed': return 'default'
			case 'scheduled': return 'secondary'
			case 'in_progress': return 'destructive'
			case 'cancelled': return 'outline'
			case 'rescheduled': return 'secondary'
			default: return 'secondary'
		}
	}

	const exportToCalendar = () => {
		// Create iCal format
		const icsContent = [
			'BEGIN:VCALENDAR',
			'VERSION:2.0',
			'PRODID:-//Malee Beach Community//Service Calendar//EN',
			...upcomingEvents.map(event => [
				'BEGIN:VEVENT',
				`UID:${event.id}@malee.beach`,
				`DTSTART:${event.scheduledDate.toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
				`SUMMARY:${event.serviceName}`,
				`DESCRIPTION:Service scheduled for property ${event.propertyId}`,
				'END:VEVENT'
			]).flat(),
			'END:VCALENDAR'
		].join('\n')

		const blob = new Blob([icsContent], { type: 'text/calendar' })
		const url = URL.createObjectURL(blob)
		const link = document.createElement('a')
		link.href = url
		link.download = `service-calendar-${propertyId}.ics`
		document.body.appendChild(link)
		link.click()
		document.body.removeChild(link)
		URL.revokeObjectURL(url)
	}

	return (
		<div className={className}>
			<div className="flex items-center justify-between mb-6">
				<div>
					<h2 className="text-2xl font-bold">Service Calendar</h2>
					<p className="text-muted-foreground">
						Track scheduled services and maintenance for your property
					</p>
				</div>
				<div className="flex items-center gap-2">
					<Button variant="outline" size="sm" onClick={exportToCalendar}>
						<Download className="h-4 w-4 mr-2" />
						Export
					</Button>
					<Tabs value={viewMode} onValueChange={(value) => setViewMode(value as any)}>
						<TabsList>
							<TabsTrigger value="calendar">Calendar</TabsTrigger>
							<TabsTrigger value="list">List</TabsTrigger>
						</TabsList>
					</Tabs>
				</div>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
				{viewMode === 'calendar' && (
					<div className="lg:col-span-2">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<CalendarDays className="h-5 w-5" />
									Service Schedule
								</CardTitle>
								<CardDescription>
									Select a date to view scheduled services
								</CardDescription>
							</CardHeader>
							<CardContent>
								<Calendar
									mode="single"
									selected={selectedDate}
									onSelect={setSelectedDate}
									modifiers={{
										hasEvent: eventDates
									}}
									modifiersClassNames={{
										hasEvent: 'bg-primary/10 text-primary font-semibold'
									}}
									className="rounded-md border w-full"
								/>
							</CardContent>
						</Card>
					</div>
				)}

				{viewMode === 'list' && (
					<div className="lg:col-span-2">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<CalendarDays className="h-5 w-5" />
									Upcoming Services
								</CardTitle>
								<CardDescription>
									All scheduled services in the next 30 days
								</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									{upcomingEvents.length === 0 ? (
										<p className="text-muted-foreground text-center py-8">
											No upcoming services scheduled
										</p>
									) : (
										upcomingEvents.map(event => (
											<div
												key={event.id}
												className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
												onClick={() => setSelectedEvent(event)}
											>
												<div className="flex-1">
													<div className="flex items-center gap-2 mb-1">
														<h4 className="font-medium">{event.serviceName}</h4>
														<Badge variant={getEventBadgeVariant(event.status)}>
															{event.status}
														</Badge>
													</div>
													<div className="flex items-center gap-4 text-sm text-muted-foreground">
														<div className="flex items-center gap-1">
															<CalendarDays className="h-4 w-4" />
															{format(new Date(event.scheduledDate), 'MMM d, yyyy')}
														</div>
														<div className="flex items-center gap-1">
															<Clock className="h-4 w-4" />
															{format(new Date(event.scheduledDate), 'h:mm a')}
														</div>
														{event.duration && (
															<div className="flex items-center gap-1">
																<Clock className="h-4 w-4" />
																{event.duration} mins
															</div>
														)}
													</div>
												</div>
											</div>
										))
									)}
								</div>
							</CardContent>
						</Card>
					</div>
				)}

				<div className="space-y-4">
					{/* Selected Date Events */}
					{viewMode === 'calendar' && selectedDate && (
						<Card>
							<CardHeader>
								<CardTitle className="text-lg">
									{format(selectedDate, 'MMMM d, yyyy')}
								</CardTitle>
								<CardDescription>
									{selectedDateEvents.length} service{selectedDateEvents.length !== 1 ? 's' : ''} scheduled
								</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-3">
									{selectedDateEvents.length === 0 ? (
										<p className="text-muted-foreground text-sm">
											No services scheduled for this date
										</p>
									) : (
										selectedDateEvents.map(event => (
											<div
												key={event.id}
												className="flex items-center justify-between p-3 border rounded-md hover:bg-accent cursor-pointer transition-colors"
												onClick={() => setSelectedEvent(event)}
											>
												<div className="flex-1">
													<div className="flex items-center gap-2 mb-1">
														<h4 className="font-medium text-sm">{event.serviceName}</h4>
														<Badge variant={getEventBadgeVariant(event.status)} className="text-xs">
															{event.status}
														</Badge>
													</div>
													<div className="flex items-center gap-1 text-xs text-muted-foreground">
														<Clock className="h-3 w-3" />
														{format(new Date(event.scheduledDate), 'h:mm a')}
														{event.duration && ` • ${event.duration} mins`}
													</div>
												</div>
											</div>
										))
									)}
								</div>
							</CardContent>
						</Card>
					)}

					{/* Quick Stats */}
					<Card>
						<CardHeader>
							<CardTitle className="text-lg">Quick Stats</CardTitle>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								<div className="flex justify-between items-center">
									<span className="text-sm text-muted-foreground">Upcoming Services</span>
									<span className="font-medium">{upcomingEvents.length}</span>
								</div>
								<div className="flex justify-between items-center">
									<span className="text-sm text-muted-foreground">This Month</span>
									<span className="font-medium">
										{propertyEvents.filter(event => {
											const eventDate = new Date(event.scheduledDate)
											const now = new Date()
											return eventDate.getMonth() === now.getMonth() && 
												   eventDate.getFullYear() === now.getFullYear()
										}).length}
									</span>
								</div>
								<div className="flex justify-between items-center">
									<span className="text-sm text-muted-foreground">Completed</span>
									<span className="font-medium">
										{propertyEvents.filter(event => event.status === 'completed').length}
									</span>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			</div>

			{/* Event Details Dialog */}
			{selectedEvent && (
				<Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
					<DialogContent className="max-w-md">
						<DialogHeader>
							<DialogTitle className="flex items-center gap-2">
								<User className="h-5 w-5" />
								{selectedEvent.serviceName}
							</DialogTitle>
							<DialogDescription>
								Service details for {format(new Date(selectedEvent.scheduledDate), 'MMMM d, yyyy')}
							</DialogDescription>
						</DialogHeader>
						<div className="space-y-4">
							<div className="flex items-center gap-2">
								<Badge variant={getEventBadgeVariant(selectedEvent.status)}>
									{selectedEvent.status}
								</Badge>
								<span className="text-sm text-muted-foreground">
									Property {selectedEvent.propertyId}
								</span>
							</div>
							
							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<div className="font-medium mb-1">Scheduled Time</div>
									<div className="text-muted-foreground">
										{format(new Date(selectedEvent.scheduledDate), 'h:mm a')}
									</div>
								</div>
								{selectedEvent.duration && (
									<div>
										<div className="font-medium mb-1">Duration</div>
										<div className="text-muted-foreground">{selectedEvent.duration} minutes</div>
									</div>
								)}
							</div>

							{selectedEvent.actualDate && (
								<div>
									<div className="font-medium mb-1">Actual Time</div>
									<div className="text-muted-foreground text-sm">
										{format(new Date(selectedEvent.actualDate), 'MMM d, yyyy h:mm a')}
									</div>
								</div>
							)}

							{selectedEvent.technicianNotes && (
								<div>
									<div className="font-medium mb-1">Service Notes</div>
									<div className="text-muted-foreground text-sm bg-muted p-3 rounded-md">
										{selectedEvent.technicianNotes}
									</div>
								</div>
							)}

							{selectedEvent.userRating && (
								<div>
									<div className="font-medium mb-1">Your Rating</div>
									<div className="flex items-center gap-1">
										{Array.from({ length: 5 }, (_, i) => (
											<span
												key={i}
												className={`text-sm ${
													i < selectedEvent.userRating! ? 'text-yellow-500' : 'text-gray-300'
												}`}
											>
												★
											</span>
										))}
										<span className="text-sm text-muted-foreground ml-2">
											{selectedEvent.userRating}/5
										</span>
									</div>
								</div>
							)}
						</div>
					</DialogContent>
				</Dialog>
			)}
		</div>
	)
}