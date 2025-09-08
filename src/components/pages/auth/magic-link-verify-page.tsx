import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

export default function MagicLinkVerifyPage() {
	const navigate = useNavigate()
	const [searchParams] = useSearchParams()

	useEffect(() => {
		const token = searchParams.get('token')
		const email = searchParams.get('email')

		if (!token || !email) {
			navigate('/login?error=invalid_magic_link', { replace: true })
			return
		}

		// Handle magic link verification
		// This would typically make an API call to verify the token
		console.log('Magic link verification:', { token, email })
		
		// For now, redirect to dashboard
		// In a real implementation, you'd verify the token with the backend
		navigate('/dashboard', { replace: true })
	}, [navigate, searchParams])

	return (
		<div className="flex items-center justify-center min-h-screen">
			<div className="text-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
				<p className="mt-4 text-sm text-muted-foreground">Verifying magic link...</p>
			</div>
		</div>
	)
}