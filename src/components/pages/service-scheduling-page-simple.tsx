import React from 'react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { useAppStore } from '@/lib/stores/app-store'

export function ServiceSchedulingPageSimple() {
	const { currentProperty, isAuthenticated, user } = useAppStore()

	// Show demo login option if not authenticated and in demo mode
	if (!isAuthenticated || !user) {
		return (
			<PageWrapper>
				<div className="flex items-center justify-center min-h-[400px]">
					<Card className="w-full max-w-md">
						<CardHeader>
							<CardTitle>Authentication Required</CardTitle>
							<CardDescription>
								You need to be logged in to access service scheduling features.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<p className="text-sm text-muted-foreground">
								Please login to access this feature.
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
						Track scheduled services, view history, and manage alerts
						{currentProperty ? ` for ${currentProperty.displayName}` : ''}
					</p>
				</div>

				<Card>
					<CardHeader>
						<CardTitle>Service Scheduling</CardTitle>
						<CardDescription>
							Calendar view and service management coming soon.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<p className="text-muted-foreground">
							This feature is currently under development. Check back soon for:
						</p>
						<ul className="mt-2 list-disc list-inside space-y-1 text-sm text-muted-foreground">
							<li>Calendar view of scheduled services</li>
							<li>Service history tracking</li>
							<li>Alert management</li>
							<li>Export functionality</li>
						</ul>
					</CardContent>
				</Card>
			</div>
		</PageWrapper>
	)
}

export default ServiceSchedulingPageSimple