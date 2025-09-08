"use client"

import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { History, Clock, Star, Camera, Search, Filter, Download } from 'lucide-react'
import { ServiceEvent } from '@/types'
import { mockServiceEvents } from '@/data/mock-service-schedules'
import { format } from 'date-fns'

interface ServiceHistoryProps {
	propertyId: string
	className?: string
}

export function ServiceHistory({ propertyId, className }: ServiceHistoryProps) {
	const [searchTerm, setSearchTerm] = useState('')
	const [statusFilter, setStatusFilter] = useState<string>('all')
	const [selectedEvent, setSelectedEvent] = useState<ServiceEvent | null>(null)

	// Filter events for the current property
	const propertyEvents = useMemo(() => {
		return mockServiceEvents
			.filter(event => event.propertyId === propertyId)
			.sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime())
	}, [propertyId])

	// Apply search and status filters
	const filteredEvents = useMemo(() => {
		return propertyEvents.filter(event => {
			const matchesSearch = searchTerm === '' || 
				event.serviceName.toLowerCase().includes(searchTerm.toLowerCase()) ||
				event.technicianNotes?.toLowerCase().includes(searchTerm.toLowerCase())
			
			const matchesStatus = statusFilter === 'all' || event.status === statusFilter
			
			return matchesSearch && matchesStatus
		})
	}, [propertyEvents, searchTerm, statusFilter])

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

	const getStatusIcon = (status: ServiceEvent['status']) => {
		switch (status) {
			case 'completed': return '✓'
			case 'scheduled': return '📅'
			case 'in_progress': return '⚙️'
			case 'cancelled': return '✗'
			case 'rescheduled': return '↻'
			default: return '•'
		}
	}

	const exportHistory = () => {
		// Create CSV content
		const csvContent = [
			['Date', 'Service', 'Status', 'Duration (mins)', 'Rating', 'Notes'].join(','),
			...filteredEvents.map(event => [
				format(new Date(event.scheduledDate), 'yyyy-MM-dd HH:mm'),
				`"${event.serviceName}"`,
				event.status,
				event.duration || '',
				event.userRating || '',
				`"${event.technicianNotes || ''}"`
			].join(','))
		].join('\n')

		const blob = new Blob([csvContent], { type: 'text/csv' })
		const url = URL.createObjectURL(blob)
		const link = document.createElement('a')
		link.href = url
		link.download = `service-history-${propertyId}.csv`
		document.body.appendChild(link)
		link.click()
		document.body.removeChild(link)
		URL.revokeObjectURL(url)
	}

	// Statistics
	const stats = useMemo(() => {
		const completed = propertyEvents.filter(event => event.status === 'completed')
		const averageRating = completed.reduce((sum, event) => sum + (event.userRating || 0), 0) / completed.length
		
		return {
			total: propertyEvents.length,
			completed: completed.length,
			scheduled: propertyEvents.filter(event => event.status === 'scheduled').length,
			cancelled: propertyEvents.filter(event => event.status === 'cancelled').length,
			averageRating: isNaN(averageRating) ? 0 : averageRating
		}
	}, [propertyEvents])

	return (
		<div className={className}>
			<div className="flex items-center justify-between mb-6">
				<div>
					<h2 className="text-2xl font-bold flex items-center gap-2">
						<History className="h-6 w-6" />
						Service History
					</h2>
					<p className="text-muted-foreground">
						Complete history of all service activities for your property
					</p>
				</div>
				<Button variant="outline" size="sm" onClick={exportHistory}>
					<Download className="h-4 w-4 mr-2" />
					Export CSV
				</Button>
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
				<Card>
					<CardContent className="p-4">
						<div className="text-2xl font-bold">{stats.total}</div>
						<div className="text-sm text-muted-foreground">Total Services</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="text-2xl font-bold text-green-600">{stats.completed}</div>
						<div className="text-sm text-muted-foreground">Completed</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="text-2xl font-bold text-blue-600">{stats.scheduled}</div>
						<div className="text-sm text-muted-foreground">Scheduled</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="text-2xl font-bold flex items-center gap-1">
							{stats.averageRating.toFixed(1)}
							<Star className="h-4 w-4 text-yellow-500 fill-current" />
						</div>
						<div className="text-sm text-muted-foreground">Avg Rating</div>
					</CardContent>
				</Card>
			</div>

			{/* Filters */}
			<Card className="mb-6">
				<CardContent className="p-4">
					<div className="flex flex-col sm:flex-row gap-4">
						<div className="flex-1 relative">
							<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
							<Input
								placeholder="Search services or notes..."
								value={searchTerm}
								onChange={(e) => setSearchTerm(e.target.value)}
								className="pl-10"
							/>
						</div>
						<div className="flex items-center gap-2">
							<Filter className="h-4 w-4 text-muted-foreground" />
							<Select value={statusFilter} onValueChange={setStatusFilter}>
								<SelectTrigger className="w-40">
									<SelectValue placeholder="Filter by status" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="all">All Status</SelectItem>
									<SelectItem value="completed">Completed</SelectItem>
									<SelectItem value="scheduled">Scheduled</SelectItem>
									<SelectItem value="in_progress">In Progress</SelectItem>
									<SelectItem value="cancelled">Cancelled</SelectItem>
									<SelectItem value="rescheduled">Rescheduled</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* History List */}
			<Card>
				<CardHeader>
					<CardTitle>Service Records</CardTitle>
					<CardDescription>
						{filteredEvents.length} of {propertyEvents.length} service records
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-4">
						{filteredEvents.length === 0 ? (
							<div className="text-center py-8">
								<History className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
								<p className="text-muted-foreground">
									{searchTerm || statusFilter !== 'all' 
										? 'No services match your filters' 
										: 'No service history available'
									}
								</p>
							</div>
						) : (
							filteredEvents.map(event => (
								<div
									key={event.id}
									className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent cursor-pointer transition-colors"
									onClick={() => setSelectedEvent(event)}
								>
									<div className="text-2xl mt-1">
										{getStatusIcon(event.status)}
									</div>
									<div className="flex-1">
										<div className="flex items-start justify-between mb-2">
											<div>
												<h4 className="font-medium">{event.serviceName}</h4>
												<div className="flex items-center gap-2 mt-1">
													<Badge variant={getEventBadgeVariant(event.status)}>
														{event.status}
													</Badge>
													{event.userRating && (
														<div className="flex items-center gap-1">
															<Star className="h-4 w-4 text-yellow-500 fill-current" />
															<span className="text-sm">{event.userRating}/5</span>
														</div>
													)}
												</div>
											</div>
											<div className="text-right text-sm text-muted-foreground">
												<div>{format(new Date(event.scheduledDate), 'MMM d, yyyy')}</div>
												<div>{format(new Date(event.scheduledDate), 'h:mm a')}</div>
											</div>
										</div>
										
										<div className="flex items-center gap-4 text-sm text-muted-foreground mb-2">
											{event.duration && (
												<div className="flex items-center gap-1">
													<Clock className="h-4 w-4" />
													{event.duration} mins
												</div>
											)}
											{event.completionPhotos && event.completionPhotos.length > 0 && (
												<div className="flex items-center gap-1">
													<Camera className="h-4 w-4" />
													{event.completionPhotos.length} photo{event.completionPhotos.length !== 1 ? 's' : ''}
												</div>
											)}
											{event.actualDate && event.actualDate !== event.scheduledDate && (
												<div className="text-orange-600">
													Completed: {format(new Date(event.actualDate), 'MMM d h:mm a')}
												</div>
											)}
										</div>

										{event.technicianNotes && (
											<p className="text-sm text-muted-foreground bg-muted p-2 rounded">
												{event.technicianNotes}
											</p>
										)}
									</div>
								</div>
							))
						)}
					</div>
				</CardContent>
			</Card>

			{/* Event Details Dialog */}
			{selectedEvent && (
				<Dialog open={!!selectedEvent} onOpenChange={() => setSelectedEvent(null)}>
					<DialogContent className="max-w-lg">
						<DialogHeader>
							<DialogTitle className="flex items-center gap-2">
								<span className="text-2xl">{getStatusIcon(selectedEvent.status)}</span>
								{selectedEvent.serviceName}
							</DialogTitle>
							<DialogDescription>
								{format(new Date(selectedEvent.scheduledDate), 'EEEE, MMMM d, yyyy')}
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

							{selectedEvent.actualDate && selectedEvent.actualDate !== selectedEvent.scheduledDate && (
								<div>
									<div className="font-medium mb-1">Actual Time</div>
									<div className="text-muted-foreground text-sm">
										{format(new Date(selectedEvent.actualDate), 'MMM d, yyyy h:mm a')}
									</div>
								</div>
							)}

							{selectedEvent.userRating && (
								<div>
									<div className="font-medium mb-1">Your Rating</div>
									<div className="flex items-center gap-1">
										{Array.from({ length: 5 }, (_, i) => (
											<Star
												key={i}
												className={`h-5 w-5 ${
													i < selectedEvent.userRating! 
														? 'text-yellow-500 fill-current' 
														: 'text-gray-300'
												}`}
											/>
										))}
										<span className="text-sm text-muted-foreground ml-2">
											{selectedEvent.userRating}/5
										</span>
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

							{selectedEvent.completionPhotos && selectedEvent.completionPhotos.length > 0 && (
								<div>
									<div className="font-medium mb-1">Completion Photos</div>
									<div className="grid grid-cols-2 gap-2">
										{selectedEvent.completionPhotos.map((photo, index) => (
											<div key={index} className="aspect-square bg-muted rounded-md flex items-center justify-center">
												<Camera className="h-8 w-8 text-muted-foreground" />
												{/* In a real app, this would be an actual image */}
											</div>
										))}
									</div>
								</div>
							)}

							{selectedEvent.originalDate && selectedEvent.rescheduleReason && (
								<div>
									<div className="font-medium mb-1">Rescheduling Info</div>
									<div className="text-sm bg-orange-50 border border-orange-200 p-3 rounded-md">
										<div className="font-medium text-orange-800 mb-1">
											Originally scheduled: {format(new Date(selectedEvent.originalDate), 'MMM d, yyyy h:mm a')}
										</div>
										<div className="text-orange-700">
											Reason: {selectedEvent.rescheduleReason}
										</div>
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