import { useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { getCurrentUser } from '@/lib/actions/client-auth-actions'

interface AuthGuardProps {
	children: React.ReactNode
}

export function AuthGuard({ children }: AuthGuardProps) {
	const navigate = useNavigate()
	const location = useLocation()

	useEffect(() => {
		const user = getCurrentUser()
		
		// If not authenticated, redirect to login
		if (!user) {
			navigate('/login', { 
				replace: true,
				state: { from: location.pathname }
			})
		}
	}, [navigate, location.pathname])

	const user = getCurrentUser()
	
	// Don't render children until authentication is verified
	if (!user) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
			</div>
		)
	}

	return <>{children}</>
}