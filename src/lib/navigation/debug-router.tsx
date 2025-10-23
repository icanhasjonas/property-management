import type { RouteObject } from '@tanstack/react-router'
import debug from 'debug'
import type React from 'react'
import { lazy, Suspense } from 'react'

const logger = debug('app:lib:debug-router')

// Loading component for lazy pages
function PageLoader() {
	return (
		<div className="flex items-center justify-center min-h-screen">
			<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
		</div>
	)
}

// Wrapper for lazy loaded pages
function LazyPage({ children }: { children: React.ReactNode }) {
	return <Suspense fallback={<PageLoader />}>{children}</Suspense>
}

// Get all debug page modules using Vite's import.meta.glob
const debugPageModules = import.meta.glob('../../components/pages/debug/*-page.tsx', { eager: false })

interface DebugPageModule {
	default: React.ComponentType<unknown>
	displayName?: string
	description?: string
	icon?: React.ComponentType<{ className?: string }>
}
/**
 * Generate debug routes dynamically from the available modules
 */
function createDebugRoutes(): RouteObject[] {
	logger('Generating debug routes from modules:', Object.keys(debugPageModules))

	const routes: RouteObject[] = []

	// Process each debug page module
	Object.entries(debugPageModules).forEach(([path, moduleLoader]) => {
		// Extract page name from path (e.g., "../../components/pages/debug/charts-page.tsx" -> "charts")
		const match = path.match(/\/debug\/(.+)-page\.tsx$/)
		if (!match) {
			return
		}

		const pageName = match[1]

		// Create lazy component for this module
		const LazyComponent = lazy(moduleLoader as () => Promise<DebugPageModule>)

		// Handle index page specially
		if (pageName === 'index') {
			routes.push({
				index: true,
				element: (
					<LazyPage>
						<LazyComponent />
					</LazyPage>
				),
			})
		} else {
			routes.push({
				path: pageName,
				element: (
					<LazyPage>
						<LazyComponent />
					</LazyPage>
				),
			})
		}
	})
	return routes
}

// Generate routes at module level (compile time)
export const debugRoutes: RouteObject[] = createDebugRoutes()

/**
 * Get the dynamically generated debug routes
 */
export function generateDebugRoutes(): RouteObject[] {
	return debugRoutes
}

export interface DebugPageInfo {
	name: string
	path: string
	displayName: string
	description?: string
	icon?: React.ComponentType<{ className?: string }>
}

/**
 * Get available debug pages for navigation
 * This can be used to generate navigation menus or page lists
 */
export async function getDebugPageInfo(): Promise<Array<DebugPageInfo>> {
	const pages: Array<DebugPageInfo> = []

	for (const [path, moduleLoader] of Object.entries(debugPageModules)) {
		logger('processing path:', path)
		const match = path.match(/\/debug\/(.+)-page\.tsx$/)
		if (!match) {
			continue
		}

		const pageName = match[1]

		// Skip index page from the list
		if (pageName === 'index') {
			logger('skipping index page')
			continue
		}

		const loader = moduleLoader as () => Promise<DebugPageModule>
		const module = await loader()

		// Convert kebab-case to Title Case
		const displayName =
			module.displayName ??
			pageName
				.split('-')
				.map(word => word.charAt(0).toUpperCase() + word.slice(1))
				.join(' ')

		logger('adding page:', {
			name: pageName,
			path: `/debug/${pageName}`,
			displayName,
		})

		pages.push({
			name: pageName,
			path: `/debug/${pageName}`,
			displayName,
			description: module.description,
			icon: module.icon,
		})
	}

	logger('final pages array:', pages)
	return pages.sort((a, b) => a.displayName.localeCompare(b.displayName))
}

/**
 * Check if debug routes are available (development mode only)
 */
export function isDebugModeEnabled(): boolean {
	return import.meta.env.DEV || import.meta.env.MODE === 'development'
}
