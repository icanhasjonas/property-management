import { useNavigate, useRouterState } from '@tanstack/react-router'
import debug from 'debug'
import type React from 'react'
import { useEffect } from 'react'
import { getCurrentUser } from '@/lib/actions/client-auth-actions'

const logger = debug('app:component:auth-guard')

interface AuthGuardProps {
	children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
	const navigate = useNavigate()
	const routerState = useRouterState()
	const location = routerState.location

	useEffect(() => {
		logger('AuthGuard useEffect triggered, checking user...')
		const user = getCurrentUser()
		logger('getCurrentUser() returned:', user)

		// If not authenticated, redirect to login
		if (!user) {
			logger('No user found, redirecting to login from:', location.pathname)
			navigate({
				to: '/login',
				replace: true,
				// TanStack Router doesn't use state in navigate, we can use search params instead
				// or handle this differently
			})
		} else {
			logger('User authenticated, allowing access to:', location.pathname)
		}
	}, [navigate, location.pathname])

	const user = getCurrentUser()
	logger('AuthGuard render check - user:', user)

	// Don't render children until authentication is verified
	if (!user) {
		logger('Rendering loading spinner (no user)')
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
			</div>
		)
	}

	logger('Rendering protected content for user:', user.name)
	return <>{children}</>
}
