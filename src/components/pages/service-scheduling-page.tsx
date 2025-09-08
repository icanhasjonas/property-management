"use client"

import React from 'react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { ServiceCalendar } from '@/components/services/service-calendar'
import { ServiceHistory } from '@/components/services/service-history'
import { ServiceAlerts } from '@/components/services/service-alerts'
import { useAppStore } from '@/lib/stores/app-store'
import { loginDemoUser, isDemoMode } from '@/lib/demo-utils'
import { Calendar, History, Bell, User, LogIn } from 'lucide-react'

export function ServiceSchedulingPage() {
	const { currentProperty, isAuthenticated, user } = useAppStore()

	const handleDemoLogin = () => {
		try {
			loginDemoUser()
			// Force page refresh to update the authentication state
			window.location.reload()
		} catch (error) {
			console.error('Demo login failed:', error)
		}
	}

	// Show demo login option if not authenticated and in demo mode
	if (!isAuthenticated || !user) {
		return (
			<PageWrapper>
				<div className="flex items-center justify-center min-h-[400px]">
					<Card className="w-full max-w-md">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<User className="h-6 w-6" />
								Authentication Required
							</CardTitle>
							<CardDescription>
								You need to be logged in to access service scheduling features.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{isDemoMode() && (
								<div className="space-y-3">
									<p className="text-sm text-muted-foreground">
										For demo purposes, you can login with demo credentials:
									</p>
									<Button 
										onClick={handleDemoLogin}
										className="w-full"
									>
										<LogIn className="h-4 w-4 mr-2" />
										Demo Login (John Smith)
									</Button>
								</div>
							)}
							<div className="pt-3 border-t">
								<p className="text-sm text-muted-foreground">
									In production, use the login page to authenticate with your account.
								</p>
							</div>
						</CardContent>
					</Card>
				</div>
			</PageWrapper>
		)
	}

	if (!currentProperty) {
		return (
			<PageWrapper>
				<div className="flex items-center justify-center min-h-[400px]">
					<Card className="w-full max-w-md">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<Calendar className="h-6 w-6" />
								No Property Selected
							</CardTitle>
							<CardDescription>
								Please select a property to view service scheduling.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-muted-foreground">
								Use the property selector in the header to choose which property you want to manage services for.
							</p>
						</CardContent>
					</Card>
				</div>
			</PageWrapper>
		)
	}

	return (
		<PageWrapper>
			<div className="space-y-8">
				<div>
					<h1 className="text-3xl font-bold">Service Scheduling & Alerts</h1>
					<p className="text-muted-foreground mt-2">
						Track scheduled services, view history, and manage alerts for {currentProperty.displayName}
					</p>
				</div>

				<Tabs defaultValue="calendar" className="space-y-6">
					<TabsList className="grid w-full grid-cols-3">
						<TabsTrigger value="calendar" className="flex items-center gap-2">
							<Calendar className="h-4 w-4" />
							Calendar & Schedule
						</TabsTrigger>
						<TabsTrigger value="history" className="flex items-center gap-2">
							<History className="h-4 w-4" />
							Service History
						</TabsTrigger>
						<TabsTrigger value="alerts" className="flex items-center gap-2">
							<Bell className="h-4 w-4" />
							Alerts & Notifications
						</TabsTrigger>
					</TabsList>

					<TabsContent value="calendar" className="space-y-6">
						<ServiceCalendar 
							propertyId={currentProperty.id} 
							className="w-full"
						/>
					</TabsContent>

					<TabsContent value="history" className="space-y-6">
						<ServiceHistory 
							propertyId={currentProperty.id} 
							className="w-full"
						/>
					</TabsContent>

					<TabsContent value="alerts" className="space-y-6">
						<ServiceAlerts 
							propertyId={currentProperty.id} 
							className="w-full"
						/>
					</TabsContent>
				</Tabs>
			</div>
		</PageWrapper>
	)
}