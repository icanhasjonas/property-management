import React from 'react'
import ReactDOM from 'react-dom/client'
import { RouterProvider } from 'react-router-dom'
import { router } from './router'
import debug from 'debug'

// Font imports
import '@fontsource/geist/400.css'
import '@fontsource/geist/500.css'
import '@fontsource/geist/600.css'
import '@fontsource/geist/700.css'
import '@fontsource/geist-mono/400.css'
import '@fontsource/geist-mono/500.css'

// Global styles
import './app/globals.css'

// Setup debug enabler for development
if (typeof window !== 'undefined') {
	window.app = {
		debug: {
			enable: function(ns = 'app:*') {
				debug.enable(ns)
				console.log(`Debug enabled for namespace: ${ns}`)
				console.log('Available namespaces: app:page:*, app:lib:*, app:component:*')
			}
		}
	}
}

ReactDOM.createRoot(document.getElementById('root')!).render(
	<React.StrictMode>
		<RouterProvider router={router} />
	</React.StrictMode>
)