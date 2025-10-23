import React from 'react'
import { Outlet, useRouterState } from '@tanstack/react-router'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { SmoothLink } from '@/components/navigation/smooth-link'
import { PageErrorBoundary } from '@/components/ui/error-boundary'
import { 
	Bug,
	Home,
	ChevronRight
} from 'lucide-react'
import { getDebugPageInfo, isDebugModeEnabled } from '@/lib/navigation/debug-router'

export function DebugLayout() {
	const routerState = useRouterState()
	const location = routerState.location
	const [debugPages, setDebugPages] = React.useState<Array<{name: string, path: string, displayName: string}>>([])
	const isDebugIndex = location.pathname === '/debug' || location.pathname === '/debug/'

	React.useEffect(() => {
		getDebugPageInfo().then(setDebugPages)
	}, [])
	
	// Only show debug layout in development mode
	if (!isDebugModeEnabled()) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<Card className="max-w-md">
					<CardContent className="p-6 text-center">
						<Bug className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
						<h2 className="text-xl font-semibold mb-2">Debug Mode Disabled</h2>
						<p className="text-muted-foreground">
							Debug tools are only available in development mode.
						</p>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-background">
			{/* Debug Header */}
			<header className="border-b bg-card/50 backdrop-blur">
				<div className="container mx-auto px-4 py-4">
					<div className="flex items-center justify-between">
						<div className="flex items-center space-x-4">
							{/* Breadcrumbs */}
							<nav className="flex items-center space-x-2 text-sm">
								<SmoothLink 
									href="/dashboard" 
									className="flex items-center space-x-1 text-muted-foreground hover:text-foreground"
								>
									<Home className="w-3 h-3" />
									<span>Dashboard</span>
								</SmoothLink>
								<ChevronRight className="w-3 h-3 text-muted-foreground" />
								<SmoothLink 
									href="/debug" 
									className={`flex items-center space-x-1 ${
										isDebugIndex ? 'text-foreground' : 'text-muted-foreground hover:text-foreground'
									}`}
								>
									<Bug className="w-3 h-3" />
									<span>Debug</span>
								</SmoothLink>
								{!isDebugIndex && (
									<>
										<ChevronRight className="w-3 h-3 text-muted-foreground" />
										<span className="text-foreground capitalize">
											{location.pathname.split('/').pop()?.replace('-', ' ')}
										</span>
									</>
								)}
							</nav>
						</div>
						
						<div className="flex items-center space-x-2">
							<Badge variant="outline" className="text-xs">
								{import.meta.env.MODE}
							</Badge>
							<Badge variant="secondary" className="text-xs">
								Dev Tools
							</Badge>
						</div>
					</div>
				</div>
			</header>

			<div className="container mx-auto px-4 py-6">
				{/* Quick Navigation (only show on non-index pages) */}
				{!isDebugIndex && debugPages.length > 0 && (
					<Card className="mb-6 bg-muted/30">
						<CardContent className="p-4">
							<div className="flex items-center space-x-2 text-sm">
								<span className="text-muted-foreground">Debug Pages:</span>
								<SmoothLink 
									href="/debug" 
									className="text-blue-600 hover:underline"
								>
									Overview
								</SmoothLink>
								{debugPages.map(page => (
									<React.Fragment key={page.path}>
										<span className="text-muted-foreground">•</span>
										<SmoothLink 
											href={page.path}
											className={`hover:underline ${
												location.pathname === page.path 
													? 'text-foreground font-medium' 
													: 'text-blue-600'
											}`}
										>
											{page.displayName}
										</SmoothLink>
									</React.Fragment>
								))}
							</div>
						</CardContent>
					</Card>
				)}

				{/* Main Content */}
				<PageErrorBoundary>
					<Outlet />
				</PageErrorBoundary>
			</div>
		</div>
	)
}