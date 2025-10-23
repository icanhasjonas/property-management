import { RouterProvider } from '@tanstack/react-router'
import debug from 'debug'
import React from 'react'
import ReactDOM from 'react-dom/client'
import { Provider as URQLProvider } from 'urql'
import { ThemeProvider } from './components/theme-provider'
import { AppErrorBoundary } from './components/ui/error-boundary'
import { graphqlClient } from './lib/graphql-client'
import { router } from './router'

// Font imports
import '@fontsource/geist/400.css'
import '@fontsource/geist/500.css'
import '@fontsource/geist/600.css'
import '@fontsource/geist/700.css'
import '@fontsource/geist-mono/400.css'
import '@fontsource/geist-mono/500.css'

// Global styles
import './globals.css'

// Setup debug enabler for development
if (typeof window !== 'undefined') {
	window.app = {
		debug: {
			enable: (ns = 'app:*') => {
				debug.enable(ns)
				console.log(`Debug enabled for namespace: ${ns}`)
				console.log('Available namespaces: app:page:*, app:lib:*, app:component:*')
			},
		},
	}
}

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<URQLProvider value={graphqlClient}>
			<ThemeProvider defaultTheme="light" storageKey="malee-ui-theme">
				<AppErrorBoundary>
					<RouterProvider router={router} />
				</AppErrorBoundary>
			</ThemeProvider>
		</URQLProvider>
	</React.StrictMode>,
)
