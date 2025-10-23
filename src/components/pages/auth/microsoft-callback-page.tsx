import { useEffect } from 'react'
import { useNavigate, useRouterState } from '@tanstack/react-router'

export default function MicrosoftCallbackPage() {
	const navigate = useNavigate()
	const routerState = useRouterState()

	// TanStack Router: access search params from location.search
	const searchParams = new URLSearchParams(routerState.location.search as string)

	useEffect(() => {
		const code = searchParams.get('code')
		const error = searchParams.get('error')
		const state = searchParams.get('state')

		if (error) {
			console.error('Microsoft OAuth error:', error)
			navigate({ to: '/login', search: { error: 'oauth_error' }, replace: true })
			return
		}

		if (code) {
			// Handle OAuth code exchange
			// This would typically make an API call to exchange the code for tokens
			console.log('Microsoft OAuth code received:', code, 'state:', state)

			// For now, redirect to dashboard
			// In a real implementation, you'd exchange the code for tokens
			navigate({ to: '/dashboard', replace: true })
		} else {
			navigate({ to: '/login', search: { error: 'no_code' }, replace: true })
		}
	}, [navigate, searchParams])

	return (
		<div className="flex items-center justify-center min-h-screen">
			<div className="text-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
				<p className="mt-4 text-sm text-muted-foreground">Processing Microsoft authentication...</p>
			</div>
		</div>
	)
}
