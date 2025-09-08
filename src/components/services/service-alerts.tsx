"use client"

import React, { useState, useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Bell, BellOff, Calendar, Clock, Settings, Trash2 } from 'lucide-react'
import { ServiceAlert } from '@/types'
import { mockServiceAlerts } from '@/data/mock-service-schedules'
import { format, formatDistanceToNow } from 'date-fns'

interface ServiceAlertsProps {
	propertyId: string
	className?: string
}

interface AlertSettings {
	upcomingService48h: boolean
	upcomingServiceDayOf: boolean
	renewalReminder30d: boolean
	renewalReminder14d: boolean
	renewalReminder7d: boolean
	serviceCompleted: boolean
	serviceCancelled: boolean
	emailNotifications: boolean
	pushNotifications: boolean
}

export function ServiceAlerts({ propertyId, className }: ServiceAlertsProps) {
	const [alertSettings, setAlertSettings] = useState<AlertSettings>({
		upcomingService48h: true,
		upcomingServiceDayOf: true,
		renewalReminder30d: true,
		renewalReminder14d: true,
		renewalReminder7d: true,
		serviceCompleted: true,
		serviceCancelled: false,
		emailNotifications: true,
		pushNotifications: true
	})

	// Mock alerts for the property (in a real app, this would come from an API)
	const propertyAlerts = useMemo(() => {
		return mockServiceAlerts
			.sort((a, b) => new Date(b.scheduledDate).getTime() - new Date(a.scheduledDate).getTime())
	}, [])

	// Group alerts by read status
	const { unreadAlerts, readAlerts } = useMemo(() => {
		const unread = propertyAlerts.filter(alert => !alert.isRead)
		const read = propertyAlerts.filter(alert => alert.isRead)
		return { unreadAlerts: unread, readAlerts: read }
	}, [propertyAlerts])

	const getPriorityColor = (priority: ServiceAlert['priority']) => {
		switch (priority) {
			case 'high': return 'destructive'
			case 'medium': return 'secondary'
			case 'low': return 'outline'
			default: return 'secondary'
		}
	}

	const getAlertIcon = (type: ServiceAlert['type']) => {
		switch (type) {
			case 'upcoming_service': return '📅'
			case 'renewal_reminder': return '🔔'
			case 'service_completed': return '✅'
			case 'service_cancelled': return '❌'
			default: return '🔔'
		}
	}

	const markAsRead = (alertId: string) => {
		// In a real app, this would update the backend
		console.log('Marking alert as read:', alertId)
	}

	const deleteAlert = (alertId: string) => {
		// In a real app, this would delete from the backend
		console.log('Deleting alert:', alertId)
	}

	const updateAlertSettings = (key: keyof AlertSettings, value: boolean) => {
		setAlertSettings(prev => ({ ...prev, [key]: value }))
		// In a real app, this would save to the backend
	}

	return (
		<div className={className}>
			<div className="flex items-center justify-between mb-6">
				<div>
					<h2 className="text-2xl font-bold flex items-center gap-2">
						<Bell className="h-6 w-6" />
						Service Alerts
					</h2>
					<p className="text-muted-foreground">
						Manage notifications and alerts for your property services
					</p>
				</div>
				<Dialog>
					<DialogTrigger asChild>
						<Button variant="outline" size="sm">
							<Settings className="h-4 w-4 mr-2" />
							Settings
						</Button>
					</DialogTrigger>
					<DialogContent className="max-w-md">
						<DialogHeader>
							<DialogTitle>Notification Settings</DialogTitle>
							<DialogDescription>
								Configure when and how you receive service notifications
							</DialogDescription>
						</DialogHeader>
						<div className="space-y-6">
							{/* Service Alert Types */}
							<div>
								<h4 className="font-medium mb-3">Service Notifications</h4>
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">48-hour advance notice</label>
											<p className="text-xs text-muted-foreground">Get notified 48 hours before service</p>
										</div>
										<Switch
											checked={alertSettings.upcomingService48h}
											onCheckedChange={(checked) => updateAlertSettings('upcomingService48h', checked)}
										/>
									</div>
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">Day-of reminder</label>
											<p className="text-xs text-muted-foreground">Get notified on service day</p>
										</div>
										<Switch
											checked={alertSettings.upcomingServiceDayOf}
											onCheckedChange={(checked) => updateAlertSettings('upcomingServiceDayOf', checked)}
										/>
									</div>
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">Service completed</label>
											<p className="text-xs text-muted-foreground">Get notified when service is done</p>
										</div>
										<Switch
											checked={alertSettings.serviceCompleted}
											onCheckedChange={(checked) => updateAlertSettings('serviceCompleted', checked)}
										/>
									</div>
								</div>
							</div>

							{/* Renewal Reminders */}
							<div>
								<h4 className="font-medium mb-3">Renewal Reminders</h4>
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">30 days before</label>
											<p className="text-xs text-muted-foreground">Early renewal reminder</p>
										</div>
										<Switch
											checked={alertSettings.renewalReminder30d}
											onCheckedChange={(checked) => updateAlertSettings('renewalReminder30d', checked)}
										/>
									</div>
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">14 days before</label>
											<p className="text-xs text-muted-foreground">Opt-out deadline reminder</p>
										</div>
										<Switch
											checked={alertSettings.renewalReminder14d}
											onCheckedChange={(checked) => updateAlertSettings('renewalReminder14d', checked)}
										/>
									</div>
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">7 days before</label>
											<p className="text-xs text-muted-foreground">Final renewal reminder</p>
										</div>
										<Switch
											checked={alertSettings.renewalReminder7d}
											onCheckedChange={(checked) => updateAlertSettings('renewalReminder7d', checked)}
										/>
									</div>
								</div>
							</div>

							{/* Delivery Methods */}
							<div>
								<h4 className="font-medium mb-3">Delivery Methods</h4>
								<div className="space-y-3">
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">Email notifications</label>
											<p className="text-xs text-muted-foreground">Receive alerts via email</p>
										</div>
										<Switch
											checked={alertSettings.emailNotifications}
											onCheckedChange={(checked) => updateAlertSettings('emailNotifications', checked)}
										/>
									</div>
									<div className="flex items-center justify-between">
										<div className="space-y-0.5">
											<label className="text-sm font-medium">Push notifications</label>
											<p className="text-xs text-muted-foreground">Browser push notifications</p>
										</div>
										<Switch
											checked={alertSettings.pushNotifications}
											onCheckedChange={(checked) => updateAlertSettings('pushNotifications', checked)}
										/>
									</div>
								</div>
							</div>
						</div>
					</DialogContent>
				</Dialog>
			</div>

			{/* Alert Summary */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Bell className="h-5 w-5 text-orange-500" />
							<div>
								<div className="text-2xl font-bold">{unreadAlerts.length}</div>
								<div className="text-sm text-muted-foreground">Unread Alerts</div>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Calendar className="h-5 w-5 text-blue-500" />
							<div>
								<div className="text-2xl font-bold">
									{propertyAlerts.filter(a => a.type === 'upcoming_service').length}
								</div>
								<div className="text-sm text-muted-foreground">Upcoming Services</div>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center gap-2">
							<Clock className="h-5 w-5 text-green-500" />
							<div>
								<div className="text-2xl font-bold">
									{propertyAlerts.filter(a => a.type === 'renewal_reminder').length}
								</div>
								<div className="text-sm text-muted-foreground">Renewal Reminders</div>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Unread Alerts */}
			{unreadAlerts.length > 0 && (
				<Card className="mb-6">
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Bell className="h-5 w-5" />
							Unread Alerts ({unreadAlerts.length})
						</CardTitle>
						<CardDescription>
							New notifications for your property services
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-3">
							{unreadAlerts.map(alert => (
								<div
									key={alert.id}
									className="flex items-start gap-3 p-4 border border-orange-200 bg-orange-50/50 rounded-lg"
								>
									<div className="text-xl mt-1">
										{getAlertIcon(alert.type)}
									</div>
									<div className="flex-1">
										<div className="flex items-start justify-between mb-2">
											<div className="flex items-center gap-2">
												<Badge variant={getPriorityColor(alert.priority)}>
													{alert.priority} priority
												</Badge>
												<span className="text-xs text-muted-foreground">
													{formatDistanceToNow(new Date(alert.scheduledDate))} ago
												</span>
											</div>
											<div className="flex items-center gap-1">
												<Button
													variant="ghost"
													size="sm"
													onClick={() => markAsRead(alert.id)}
													className="h-8 px-2"
												>
													Mark Read
												</Button>
												<Button
													variant="ghost"
													size="sm"
													onClick={() => deleteAlert(alert.id)}
													className="h-8 px-2"
												>
													<Trash2 className="h-3 w-3" />
												</Button>
											</div>
										</div>
										<p className="text-sm">{alert.message}</p>
										<div className="text-xs text-muted-foreground mt-1">
											{format(new Date(alert.scheduledDate), 'MMM d, yyyy h:mm a')}
										</div>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Alert History */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center gap-2">
						<BellOff className="h-5 w-5" />
						Alert History
					</CardTitle>
					<CardDescription>
						Previous notifications and alerts
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-3">
						{readAlerts.length === 0 ? (
							<div className="text-center py-8">
								<BellOff className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
								<p className="text-muted-foreground">No alert history available</p>
							</div>
						) : (
							readAlerts.map(alert => (
								<div
									key={alert.id}
									className="flex items-start gap-3 p-4 border rounded-lg opacity-70"
								>
									<div className="text-xl mt-1">
										{getAlertIcon(alert.type)}
									</div>
									<div className="flex-1">
										<div className="flex items-start justify-between mb-2">
											<div className="flex items-center gap-2">
												<Badge variant="outline" className="text-xs">
													{alert.priority} priority
												</Badge>
												<span className="text-xs text-muted-foreground">
													{formatDistanceToNow(new Date(alert.scheduledDate))} ago
												</span>
												{alert.sentAt && (
													<span className="text-xs text-muted-foreground">
														• Read {formatDistanceToNow(new Date(alert.sentAt))} ago
													</span>
												)}
											</div>
											<Button
												variant="ghost"
												size="sm"
												onClick={() => deleteAlert(alert.id)}
												className="h-8 px-2"
											>
												<Trash2 className="h-3 w-3" />
											</Button>
										</div>
										<p className="text-sm text-muted-foreground">{alert.message}</p>
										<div className="text-xs text-muted-foreground mt-1">
											{format(new Date(alert.scheduledDate), 'MMM d, yyyy h:mm a')}
										</div>
									</div>
								</div>
							))
						)}
					</div>
				</CardContent>
			</Card>
		</div>
	)
}