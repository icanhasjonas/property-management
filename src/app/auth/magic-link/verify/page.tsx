'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { verifyMagicLinkAction } from '@/lib/actions/client-auth-actions'
import { useAuth } from '@/lib/stores/app-store'
import { Alert, AlertDescription } from '@/components/ui/alert'

export default function MagicLinkVerifyPage() {
	const router = useRouter()
	const { login } = useAuth()
	const [status, setStatus] = useState<'verifying' | 'success' | 'error'>('verifying')
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		async function verifyToken() {
			try {
				const urlParams = new URLSearchParams(window.location.search)
				const token = urlParams.get('token')

				if (!token) {
					setStatus('error')
					setError('Missing verification token')
					return
				}

				// Verify the magic link token
				const result = await verifyMagicLinkAction(token)

				if (result.success && result.user) {
					// Update app store with user
					login(result.user, []) // Auth methods will be loaded separately
					
					setStatus('success')
					
					// Redirect to dashboard using Next.js router after short delay
					setTimeout(() => {
						router.push('/dashboard')
					}, 2000)
				} else {
					setStatus('error')
					setError(result.message || 'Verification failed')
				}

			} catch (error) {
				console.error('Magic link verification error:', error)
				setStatus('error')
				setError('Verification failed')
			}
		}

		verifyToken()
	}, [router, login])

	return (
		<div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
			<div className="w-full max-w-md p-6 bg-white rounded-lg shadow-lg">
				<div className="text-center">
					{status === 'verifying' && (
						<>
							<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
							<h2 className="mt-4 text-lg font-semibold">Verifying your magic link</h2>
							<p className="mt-2 text-sm text-muted-foreground">
								Please wait while we verify your access...
							</p>
						</>
					)}

					{status === 'success' && (
						<>
							<div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center mx-auto">
								<svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
								</svg>
							</div>
							<h2 className="mt-4 text-lg font-semibold text-green-600">Magic link verified!</h2>
							<p className="mt-2 text-sm text-muted-foreground">
								Redirecting you to the dashboard...
							</p>
						</>
					)}

					{status === 'error' && (
						<>
							<div className="w-8 h-8 bg-red-100 rounded-full flex items-center justify-center mx-auto">
								<svg className="w-5 h-5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
								</svg>
							</div>
							<h2 className="mt-4 text-lg font-semibold text-red-600">Verification failed</h2>
							{error && (
								<Alert variant="destructive" className="mt-4">
									<AlertDescription>{error}</AlertDescription>
								</Alert>
							)}
							<button
								onClick={() => router.push('/login')}
								className="mt-4 text-sm text-blue-600 hover:text-blue-800 underline"
							>
								Return to login
							</button>
						</>
					)}
				</div>
			</div>
		</div>
	)
}