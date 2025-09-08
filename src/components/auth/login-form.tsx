

import { useState, useTransition } from 'react'
import { useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Icons } from '@/components/ui/icons'
import { loginAction, requestMagicLinkAction, verifyMagicLinkAction } from '@/lib/actions/client-auth-actions'
import { useAuth } from '@/lib/stores/app-store'
import { authenticateWithDemoPasskey, isPasskeySupported } from '@/lib/auth/demo-passkey'

// Icons component (we'll create this)
const AuthIcons = {
	google: () => (
		<svg className="w-4 h-4" viewBox="0 0 24 24">
			<path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
			<path fill="currentColor" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
			<path fill="currentColor" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
			<path fill="currentColor" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
		</svg>
	),
	microsoft: () => (
		<svg className="w-4 h-4" viewBox="0 0 24 24">
			<path fill="#f25022" d="M1 1h10v10H1z"/>
			<path fill="#00a4ef" d="M13 1h10v10H13z"/>
			<path fill="#7fba00" d="M1 13h10v10H1z"/>
			<path fill="#ffb900" d="M13 13h10v10H13z"/>
		</svg>
	),
	passkey: () => (
		<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
			<path d="M7 11V7a5 5 0 0 1 10 0v4"/>
		</svg>
	),
	magic: () => (
		<svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
			<path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
		</svg>
	),
}

interface LoginFormProps {
	redirectTo?: string
}

export function LoginForm({ redirectTo = '/dashboard' }: LoginFormProps) {
	const [email, setEmail] = useState('john.smith@example.com') // Pre-filled for demo
	const [error, setError] = useState<string | null>(null)
	const [success, setSuccess] = useState<string | null>(null)
	const [isPending, startTransition] = useTransition()
	const [magicLinkSent, setMagicLinkSent] = useState(false)
	
	const navigate = useNavigate()
	const { login } = useAuth()

	function handleMethodLogin(method: 'passkey' | 'google' | 'microsoft') {
		if (!email && method !== 'passkey') {
			setError('Please enter your email address')
			return
		}

		setError(null)
		setSuccess(null)

		startTransition(async () => {
			if (method === 'passkey') {
				// Use real passkey authentication for existing registered passkeys
				try {
					if (!isPasskeySupported()) {
						throw new Error('Passkeys are not supported in this browser')
					}

					const result = await authenticateWithDemoPasskey(email || undefined)
					
					if (result.success && result.userId) {
						setSuccess('Passkey authentication successful! Redirecting...')
						
						// Mock user data based on passkey result
						const user = {
							id: result.userId,
							email: email || 'demo@maleebeach.com',
							name: 'Demo User',
							phone: '+66 123 456 789',
							preferredLanguage: 'en' as const,
							createdAt: new Date(),
							updatedAt: new Date(),
							lastLoginAt: new Date(),
							status: 'active' as const,
						}
						
						// Update app store
						login(user, []) // Auth methods will be loaded separately
						
						// Redirect after a short delay
						setTimeout(() => {
							navigate(redirectTo)
						}, 1000)
					} else {
						// If no passkeys found, guide user to create one
						throw new Error(
							result.error?.includes('No passkeys registered') || result.error?.includes('No passkeys available')
								? 'No passkeys found. Please login with another method and create a passkey in Account Settings.'
								: result.error || 'Passkey authentication failed'
						)
					}
				} catch (error) {
					console.error('Passkey auth failed:', error)
					setError(error instanceof Error ? error.message : 'Passkey authentication failed')
				}
			} else {
				// Use existing mock OAuth flow
				const formData = new FormData()
				formData.append('email', email)
				formData.append('method', method)

				const result = await loginAction(formData)
				
				if (result.success && result.user) {
					setSuccess('Login successful! Redirecting...')
					
					// Update app store
					login(result.user, []) // Auth methods will be loaded separately
					
					// Redirect after a short delay
					setTimeout(() => {
						navigate(redirectTo)
					}, 1000)
				} else {
					setError(result.message || 'Login failed')
				}
			}
		})
	}

	function handleMagicLink() {
		if (!email) {
			setError('Please enter your email address')
			return
		}

		setError(null)
		setSuccess(null)

		startTransition(async () => {
			const formData = new FormData()
			formData.append('email', email)

			const result = await requestMagicLinkAction(formData)
			
			if (result.success) {
				setSuccess(result.message || 'Magic link sent!')
				setMagicLinkSent(true)
			} else {
				setError(result.message || 'Failed to send magic link')
			}
		})
	}

	return (
		<div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
			<Card className="w-full max-w-md">
				<CardHeader className="text-center">
					<CardTitle className="text-2xl">Welcome Back</CardTitle>
					<CardDescription>
						Sign in to Malee Beach Community Portal
					</CardDescription>
				</CardHeader>
				
				<CardContent className="space-y-4">
					{error && (
						<Alert variant="destructive">
							<AlertDescription>{error}</AlertDescription>
						</Alert>
					)}
					
					{success && (
						<Alert>
							<AlertDescription>{success}</AlertDescription>
						</Alert>
					)}

					<div className="space-y-2">
						<Label htmlFor="email">Email Address</Label>
						<Input
							id="email"
							type="email"
							placeholder="Enter your email"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							disabled={isPending}
						/>
					</div>

					<Tabs defaultValue="methods" className="w-full">
						<TabsList className="grid w-full grid-cols-2">
							<TabsTrigger value="methods">Authentication</TabsTrigger>
							<TabsTrigger value="magic">Magic Link</TabsTrigger>
						</TabsList>
						
						<TabsContent value="methods" className="space-y-3 mt-4">
							<div className="flex items-center space-x-2 mb-3">
								<Badge variant="secondary" className="text-xs">
									Demo Mode
								</Badge>
								<span className="text-xs text-muted-foreground">
									Choose any method to sign in
								</span>
							</div>
							
							{/* Passkey */}
							<Button
								variant="outline"
								className="w-full justify-start"
								onClick={() => handleMethodLogin('passkey')}
								disabled={isPending || !email}
							>
								<AuthIcons.passkey />
								<span className="ml-2">Continue with Passkey</span>
								<Badge variant="outline" className="ml-auto text-xs">
									Recommended
								</Badge>
							</Button>
							
							{/* Google */}
							<Button
								variant="outline" 
								className="w-full justify-start"
								onClick={() => handleMethodLogin('google')}
								disabled={isPending || !email}
							>
								<AuthIcons.google />
								<span className="ml-2">Continue with Google</span>
							</Button>
							
							{/* Microsoft */}
							<Button
								variant="outline"
								className="w-full justify-start"
								onClick={() => handleMethodLogin('microsoft')}
								disabled={isPending || !email}
							>
								<AuthIcons.microsoft />
								<span className="ml-2">Continue with Microsoft</span>
							</Button>
						</TabsContent>
						
						<TabsContent value="magic" className="space-y-3 mt-4">
							{!magicLinkSent ? (
								<>
									<p className="text-sm text-muted-foreground">
										Get a magic link sent to your email for quick access
									</p>
									<Button
										variant="outline"
										className="w-full justify-start"
										onClick={handleMagicLink}
										disabled={isPending || !email}
									>
										<AuthIcons.magic />
										<span className="ml-2">Send Magic Link</span>
									</Button>
								</>
							) : (
								<div className="text-center py-4">
									<AuthIcons.magic />
									<p className="mt-2 text-sm">Magic link sent!</p>
									<p className="mt-1 text-xs text-muted-foreground">
										Check your email and click the link to sign in
									</p>
									<Button
										variant="link"
										size="sm"
										className="mt-2"
										onClick={() => setMagicLinkSent(false)}
									>
										Send another link
									</Button>
								</div>
							)}
						</TabsContent>
					</Tabs>
				</CardContent>

				<CardFooter>
					<div className="text-xs text-center text-muted-foreground w-full">
						<p>Demo users: john.smith@example.com, sarah.johnson@example.com</p>
						<p className="mt-1">Admin: admin@maleebeach.com</p>
					</div>
				</CardFooter>
			</Card>
		</div>
	)
}