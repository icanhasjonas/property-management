'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { handleOAuthCallback } from '@/lib/auth/oauth'
import { useAuth } from '@/lib/stores/app-store'

export default function MicrosoftCallbackPage() {
	const router = useRouter()
	const { login } = useAuth()

	useEffect(() => {
		async function handleCallback() {
			try {
				const urlParams = new URLSearchParams(window.location.search)
				const code = urlParams.get('code')
				const state = urlParams.get('state')
				const error = urlParams.get('error')

				if (error) {
					console.error('OAuth error:', error)
					router.push('/login?error=' + encodeURIComponent(error))
					return
				}

				if (!code || !state) {
					console.error('Missing code or state parameters')
					router.push('/login?error=missing_parameters')
					return
				}

				// Handle the OAuth callback
				const oauthUser = await handleOAuthCallback('microsoft', code, state)
				
				// Convert OAuthUser to User format for app store
				const user = {
					id: oauthUser.id,
					email: oauthUser.email,
					name: oauthUser.name,
					preferredLanguage: 'en' as const,
					createdAt: new Date(),
					updatedAt: new Date(),
					status: 'active' as const
				}
				
				// Update app store with user
				login(user, []) // Auth methods will be loaded separately

				// Redirect to dashboard using Next.js router
				router.push('/dashboard')

			} catch (error) {
				console.error('Microsoft OAuth callback error:', error)
				router.push('/login?error=' + encodeURIComponent('oauth_failed'))
			}
		}

		handleCallback()
	}, [router, login])

	return (
		<div className="flex items-center justify-center min-h-screen">
			<div className="text-center">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
				<p className="mt-4 text-sm text-muted-foreground">
					Completing Microsoft sign-in...
				</p>
			</div>
		</div>
	)
}