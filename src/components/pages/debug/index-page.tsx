import { Bug, Code, FileCode, Loader2, Wrench } from 'lucide-react'
import { useEffect, useState } from 'react'
import { SmoothLink } from '@/components/navigation/smooth-link'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { DebugPageInfo } from '@/lib/navigation/debug-router'
import { getDebugPageInfo } from '@/lib/navigation/debug-router'

// Get descriptions for debug pages (fallback for legacy pages)
const pageDescriptions: Record<string, string> = {}

export default function DebugIndexPage() {
	const [debugPages, setDebugPages] = useState<DebugPageInfo[]>([])
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		async function loadDebugPages() {
			try {
				const pages = await getDebugPageInfo()
				setDebugPages(pages)
			} catch (err) {
				console.error('Failed to load debug pages:', err)
				setError('Failed to load debug pages')
			} finally {
				setLoading(false)
			}
		}

		loadDebugPages()
	}, [])

	if (loading) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<div className="flex items-center space-x-2">
					<Loader2 className="w-6 h-6 animate-spin" />
					<span>Loading debug pages...</span>
				</div>
			</div>
		)
	}

	if (error) {
		return (
			<div className="flex items-center justify-center min-h-[400px]">
				<Card className="border-red-200 bg-red-50">
					<CardContent className="pt-6">
						<div className="text-center">
							<Bug className="w-8 h-8 text-red-600 mx-auto mb-2" />
							<p className="text-red-700">{error}</p>
						</div>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center space-x-3">
				<Bug className="w-8 h-8 text-orange-600" />
				<div>
					<h1 className="text-3xl font-bold">Debug Center</h1>
					<p className="text-muted-foreground">Development tools and debugging utilities</p>
				</div>
			</div>

			{/* System Status */}
			<Card className="border-orange-200 bg-orange-50/30">
				<CardHeader>
					<CardTitle className="flex items-center space-x-2">
						<Wrench className="w-5 h-5 text-orange-600" />
						<span>Development Mode</span>
					</CardTitle>
					<CardDescription>These tools are only available in development mode</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
						<div>
							<p className="font-medium">Node ENV</p>
							<Badge variant="secondary">{process.env.NODE_ENV || 'development'}</Badge>
						</div>
						<div>
							<p className="font-medium">Vite Mode</p>
							<Badge variant="secondary">{import.meta.env.MODE}</Badge>
						</div>
						<div>
							<p className="font-medium">React Version</p>
							<Badge variant="secondary">19.x</Badge>
						</div>
						<div>
							<p className="font-medium">TypeScript</p>
							<Badge variant="secondary">5.x</Badge>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Debug Pages Grid */}
			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
				{debugPages.map(page => {
					const Icon = page.icon || FileCode
					const description = page.description || pageDescriptions[page.name] || `Debug tools for ${page.displayName}`

					return (
						<SmoothLink key={page.path} href={page.path}>
							<Card className="h-full hover:shadow-md transition-shadow cursor-pointer">
								<CardHeader>
									<div className="flex items-center space-x-2">
										<Icon className="w-5 h-5" />
										<CardTitle className="text-lg">{page.displayName}</CardTitle>
									</div>
									<CardDescription>{description}</CardDescription>
								</CardHeader>
								<CardContent>
									<p className="text-xs text-muted-foreground">
										Click to access {page.displayName.toLowerCase()} debugging tools
									</p>
								</CardContent>
							</Card>
						</SmoothLink>
					)
				})}
			</div>

			{/* Quick Actions */}
			<Card>
				<CardHeader>
					<CardTitle className="flex items-center space-x-2">
						<Code className="w-5 h-5" />
						<span>Quick Actions</span>
					</CardTitle>
					<CardDescription>Common debugging tasks and utilities</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="space-y-2">
						<button type="button" onClick={() => console.clear()} className="text-sm text-blue-600 hover:underline">
							Clear Console
						</button>
						<button
							type="button"
							onClick={() => console.log('Current route:', window.location.pathname)}
							className="text-sm text-blue-600 hover:underline block"
						>
							Log Current Route
						</button>
						<button
							type="button"
							// biome-ignore lint/suspicious/noExplicitAny: Debug page - accessing global window object for debugging
							onClick={() => console.log('App store state:', (window as any).appStore?.getState?.())}
							className="text-sm text-blue-600 hover:underline block"
						>
							Log App Store State
						</button>
						<button
							type="button"
							onClick={() => console.log('Environment:', import.meta.env)}
							className="text-sm text-blue-600 hover:underline block"
						>
							Log Environment Variables
						</button>
					</div>
				</CardContent>
			</Card>

			{/* Footer */}
			<div className="text-center text-xs text-muted-foreground pt-4 border-t">
				<p>
					Debug tools are automatically discovered from <code>src/components/pages/debug/</code>
				</p>
				<p>
					Add new debug pages following the <code>*-page.tsx</code> naming convention
				</p>
			</div>
		</div>
	)
}
