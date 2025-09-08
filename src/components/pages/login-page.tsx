

import { useState, useEffect } from 'react'
import debug from 'debug'

const logger = debug('app:page:login')
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
	Building, 
	Mail, 
	Key, 
	Fingerprint,
	Loader2,
	CheckCircle,
	AlertCircle,
	Eye,
	EyeOff
} from 'lucide-react'
import { useAuth } from '@/lib/stores/app-store'
import { useNavigation } from '@/lib/navigation'
import { authenticateWithDemoPasskey, isPasskeySupported } from '@/lib/auth/demo-passkey'
import { mockOAuth, type OAuthProvider, getProviderInfo } from '@/lib/auth/oauth'
import { mockMagicLink, isValidEmail, checkMagicLinkRateLimit, getMagicLinkToken } from '@/lib/auth/magic-link'
import { cn } from '@/lib/utils'

interface AuthState {
	isLoading: boolean
	error: string | null
	success: string | null
	method: 'passkey' | 'oauth' | 'magic-link' | 'password' | null
}

export default function LoginPage() {
	const { login, isAuthenticated, user } = useAuth()
	const { navigate } = useNavigation()
	const [authState, setAuthState] = useState<AuthState>({
		isLoading: false,
		error: null,
		success: null,
		method: null
	})
	
	logger('LoginPage initialized, isAuthenticated:', isAuthenticated, 'user:', user)
	
	// Form states
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [showPassword, setShowPassword] = useState(false)
	const [magicLinkSent, setMagicLinkSent] = useState(false)
	const [countdown, setCountdown] = useState(0)

	// Check for magic link token on mount
	useEffect(() => {
		const token = getMagicLinkToken()
		if (token) {
			handleMagicLinkVerification(token)
		}
	}, [])

	// Countdown for magic link rate limiting
	useEffect(() => {
		let interval: NodeJS.Timeout | null = null
		if (countdown > 0) {
			interval = setInterval(() => {
				setCountdown(prev => prev - 1)
			}, 1000)
		}
		return () => {
			if (interval) clearInterval(interval)
		}
	}, [countdown])

	const resetAuthState = () => {
		setAuthState({ isLoading: false, error: null, success: null, method: null })
	}

	const handlePasskeyAuth = async () => {
		setAuthState({ isLoading: true, error: null, success: null, method: 'passkey' })
		
		try {
			if (!isPasskeySupported()) {
				throw new Error('Passkeys are not supported in this browser')
			}

			const result = await authenticateWithDemoPasskey(email || undefined)
			
			if (result.success && result.userId) {
				const user = {
					id: result.userId,
					name: 'Demo User',
					email: email || 'demo@maleebeach.com',
					preferredLanguage: 'en' as const,
					createdAt: new Date(),
					updatedAt: new Date(),
					lastLoginAt: new Date(),
					status: 'active' as const
				}
				const authMethods = [{
					id: `auth_${Date.now()}`,
					userId: result.userId,
					method: 'passkey' as const,
					credentialId: result.credentialId,
					deviceName: 'Device Authenticator',
					lastUsedAt: new Date(),
					createdAt: new Date()
				}]
				login(user, authMethods)
				
				// Also store in localStorage for AuthGuard
				const token = `passkey-token-${Date.now()}-${result.userId}`
				localStorage.setItem('auth-token', token)
				localStorage.setItem('user-info', JSON.stringify({
					id: result.userId,
					email: email || 'demo@maleebeach.com',
					name: 'Demo User',
				}))
				logger('Passkey user stored in localStorage for AuthGuard')
			
				setAuthState({ 
					isLoading: false, 
					error: null, 
					success: 'Authentication successful!', 
					method: 'passkey' 
				})
				
				setTimeout(() => navigate('/dashboard'), 1000)
			} else {
				// If no passkeys found, guide user to create one
				throw new Error(
					result.error?.includes('No passkeys registered') || result.error?.includes('No passkeys available')
						? 'No passkeys found. Please login with another method and create a passkey in Account Settings.'
						: result.error || 'Passkey authentication failed'
				)
			}
		} catch (error) {
			logger('Passkey authentication failed:', error)
			setAuthState({ 
				isLoading: false, 
				error: error instanceof Error ? error.message : 'Passkey authentication failed', 
				success: null, 
				method: null 
			})
		}
	}

	const handleOAuthAuth = async (provider: OAuthProvider) => {
		setAuthState({ isLoading: true, error: null, success: null, method: 'oauth' })
		
		try {
			const user = await mockOAuth.authenticate(provider)
			
			const userData = {
				id: user.id,
				name: user.name,
				email: user.email,
				preferredLanguage: 'en' as const,
				createdAt: new Date(),
				updatedAt: new Date(),
				lastLoginAt: new Date(),
				status: 'active' as const
			}
			const authMethods = [{
				id: `auth_${Date.now()}`,
				userId: user.id,
				method: provider as 'google' | 'microsoft',
				lastUsedAt: new Date(),
				createdAt: new Date()
			}]
			login(userData, authMethods)
			
			// Also store in localStorage for AuthGuard
			const token = `oauth-token-${Date.now()}-${user.id}`
			localStorage.setItem('auth-token', token)
			localStorage.setItem('user-info', JSON.stringify({
				id: user.id,
				email: user.email,
				name: user.name,
			}))
			logger('OAuth user stored in localStorage for AuthGuard')
			
			setAuthState({ 
				isLoading: false, 
				error: null, 
				success: `Signed in with ${getProviderInfo(provider).name}!`, 
				method: 'oauth' 
			})
			
			setTimeout(() => navigate('/dashboard'), 1000)
		} catch (error) {
			setAuthState({ 
				isLoading: false, 
				error: error instanceof Error ? error.message : 'OAuth authentication failed', 
				success: null, 
				method: null 
			})
		}
	}

	const handleMagicLinkRequest = async () => {
		if (!email || !isValidEmail(email)) {
			setAuthState({ 
				isLoading: false, 
				error: 'Please enter a valid email address', 
				success: null, 
				method: null 
			})
			return
		}

		const remainingTime = checkMagicLinkRateLimit(email)
		if (remainingTime > 0) {
			setAuthState({ 
				isLoading: false, 
				error: `Please wait ${Math.ceil(remainingTime)} seconds before requesting another link`, 
				success: null, 
				method: null 
			})
			return
		}

		setAuthState({ isLoading: true, error: null, success: null, method: 'magic-link' })
		
		try {
			await mockMagicLink.request(email)
			
			setMagicLinkSent(true)
			setCountdown(60) // 1 minute countdown
			setAuthState({ 
				isLoading: false, 
				error: null, 
				success: `Magic link sent to ${email}!`, 
				method: 'magic-link' 
			})
		} catch (error) {
			setAuthState({ 
				isLoading: false, 
				error: error instanceof Error ? error.message : 'Failed to send magic link', 
				success: null, 
				method: null 
			})
		}
	}

	const handleMagicLinkVerification = async (token: string) => {
		setAuthState({ isLoading: true, error: null, success: null, method: 'magic-link' })
		
		try {
			const result = await mockMagicLink.verify(token)
			
			const userData = {
				id: result.user.id,
				name: result.user.name,
				email: result.user.email,
				preferredLanguage: 'en' as const,
				createdAt: new Date(),
				updatedAt: new Date(),
				lastLoginAt: new Date(),
				status: 'active' as const
			}
			const authMethods = [{
				id: `auth_${Date.now()}`,
				userId: result.user.id,
				method: 'password' as const, // Magic link uses password auth method
				lastUsedAt: new Date(),
				createdAt: new Date()
			}]
			login(userData, authMethods)
			
			// Also store in localStorage for AuthGuard
			const sessionToken = `magic-token-${Date.now()}-${result.user.id}`
			localStorage.setItem('auth-token', sessionToken)
			localStorage.setItem('user-info', JSON.stringify({
				id: result.user.id,
				email: result.user.email,
				name: result.user.name,
			}))
			logger('Magic link user stored in localStorage for AuthGuard')
			
			setAuthState({ 
				isLoading: false, 
				error: null, 
				success: 'Magic link verified successfully!', 
				method: 'magic-link' 
			})
			
			// Clear token from URL
			window.history.replaceState({}, '', '/login')
			
			setTimeout(() => navigate('/dashboard'), 1000)
		} catch (error) {
			setAuthState({ 
				isLoading: false, 
				error: error instanceof Error ? error.message : 'Magic link verification failed', 
				success: null, 
				method: null 
			})
		}
	}

	const handlePasswordAuth = async () => {
		logger('handlePasswordAuth called with email:', email, 'password:', password ? '[SET]' : '[EMPTY]')
		
		if (!email || !password) {
			logger('Missing email or password')
			setAuthState({ 
				isLoading: false, 
				error: 'Please enter both email and password', 
				success: null, 
				method: null 
			})
			return
		}

		logger('Starting password authentication...')
		setAuthState({ isLoading: true, error: null, success: null, method: 'password' })
		
		try {
			// Simulate password authentication
			await new Promise(resolve => setTimeout(resolve, 1500))
			
			// Find user from mock data based on email
			const mockUserData = {
				'john.smith@example.com': { id: 'user-1', name: 'John Smith' },
				'sarah.johnson@example.com': { id: 'user-2', name: 'Sarah Johnson' },
				'admin@maleebeach.com': { id: 'admin-1', name: 'Admin User' },
			}
			
			const userInfo = mockUserData[email as keyof typeof mockUserData] || { 
				id: 'user_default', 
				name: email.split('@')[0] 
			}
			
			logger('User info determined:', userInfo)
			
			const userData = {
				id: userInfo.id,
				name: userInfo.name,
				email,
				preferredLanguage: 'en' as const,
				createdAt: new Date(),
				updatedAt: new Date(),
				lastLoginAt: new Date(),
				status: 'active' as const
			}
			const authMethods = [{
				id: `auth_${Date.now()}`,
				userId: userInfo.id,
				method: 'password' as const,
				lastUsedAt: new Date(),
				createdAt: new Date()
			}]
			
			logger('Calling login with userData:', userData, 'authMethods:', authMethods)
			login(userData, authMethods)
			logger('Login called successfully')
			
			// Also store in localStorage for AuthGuard
			const token = `demo-token-${Date.now()}-${userInfo.id}`
			localStorage.setItem('auth-token', token)
			localStorage.setItem('user-info', JSON.stringify({
				id: userInfo.id,
				email: userData.email,
				name: userInfo.name,
			}))
			logger('User stored in localStorage for AuthGuard')
			
			setAuthState({ 
				isLoading: false, 
				error: null, 
				success: 'Signed in successfully!', 
				method: 'password' 
			})
			
			logger('Scheduling navigation to /dashboard in 1 second...')
			setTimeout(() => {
				logger('Attempting to navigate to /dashboard')
				navigate('/dashboard')
				logger('Navigate called')
			}, 1000)
		} catch (error) {
			logger('Password authentication error:', error)
			setAuthState({ 
				isLoading: false, 
				error: error instanceof Error ? error.message : 'Password authentication failed', 
				success: null, 
				method: null 
			})
		}
	}

	return (
		<div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4">
			<Card className="w-full max-w-md">
				<CardHeader className="text-center">
					<div className="w-12 h-12 bg-blue-600 rounded-lg flex items-center justify-center mx-auto mb-4">
						<Building className="w-6 h-6 text-white" />
					</div>
					<CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
					<CardDescription>
						Sign in to your Malee Beach Portal
					</CardDescription>
				</CardHeader>

				<CardContent>
					{/* Status Messages */}
					{authState.error && (
						<div className="flex items-center space-x-2 p-3 bg-red-50 border border-red-200 rounded-md mb-4">
							<AlertCircle className="w-4 h-4 text-red-600" />
							<p className="text-sm text-red-600">{authState.error}</p>
						</div>
					)}

					{authState.success && (
						<div className="flex items-center space-x-2 p-3 bg-green-50 border border-green-200 rounded-md mb-4">
							<CheckCircle className="w-4 h-4 text-green-600" />
							<p className="text-sm text-green-600">{authState.success}</p>
						</div>
					)}

					<Tabs defaultValue="password" className="space-y-4">
						<TabsList className="grid w-full grid-cols-4">
							<TabsTrigger value="password" onClick={resetAuthState}>
								<Key className="w-4 h-4 mr-2" />
								Password
							</TabsTrigger>
							<TabsTrigger value="passkey" onClick={resetAuthState}>
								<Fingerprint className="w-4 h-4 mr-2" />
								Passkey
							</TabsTrigger>
							<TabsTrigger value="oauth" onClick={resetAuthState}>
								<Key className="w-4 h-4 mr-2" />
								OAuth
							</TabsTrigger>
							<TabsTrigger value="magic-link" onClick={resetAuthState}>
								<Mail className="w-4 h-4 mr-2" />
								Magic Link
							</TabsTrigger>
						</TabsList>

						{/* Password Authentication */}
						<TabsContent value="password" className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="password-email">Email Address</Label>
								<Input
									id="password-email"
									type="email"
									placeholder="your@email.com"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="password">Password</Label>
								<div className="relative">
									<Input
										id="password"
										type={showPassword ? 'text' : 'password'}
										placeholder="Enter any password"
										value={password}
										onChange={(e) => setPassword(e.target.value)}
										required
									/>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
										onClick={() => setShowPassword(!showPassword)}
									>
										{showPassword ? (
											<EyeOff className="h-4 w-4" />
										) : (
											<Eye className="h-4 w-4" />
										)}
									</Button>
								</div>
							</div>

							<Button 
								onClick={handlePasswordAuth}
								disabled={authState.isLoading}
								className="w-full"
							>
								{authState.isLoading && authState.method === 'password' ? (
									<Loader2 className="w-4 h-4 mr-2 animate-spin" />
								) : (
									<Key className="w-4 h-4 mr-2" />
								)}
								Sign In
							</Button>
						</TabsContent>

						{/* Passkey Authentication */}
						<TabsContent value="passkey" className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="passkey-email">Email (optional)</Label>
								<Input
									id="passkey-email"
									type="email"
									placeholder="your@email.com"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
								<p className="text-xs text-muted-foreground">
									Leave blank to use any registered passkey for this device
								</p>
							</div>

							<Button 
								onClick={handlePasskeyAuth}
								disabled={authState.isLoading}
								className="w-full"
							>
								{authState.isLoading && authState.method === 'passkey' ? (
									<Loader2 className="w-4 h-4 mr-2 animate-spin" />
								) : (
									<Fingerprint className="w-4 h-4 mr-2" />
								)}
								Sign in with Passkey
							</Button>

							<div className="text-center">
								<Badge variant="outline" className="text-xs">
									Secure • No passwords required
								</Badge>
							</div>
						</TabsContent>

						{/* OAuth Authentication */}
						<TabsContent value="oauth" className="space-y-4">
							<div className="space-y-3">
								<Button
									variant="outline"
									onClick={() => handleOAuthAuth('google')}
									disabled={authState.isLoading}
									className="w-full"
								>
									{authState.isLoading && authState.method === 'oauth' ? (
										<Loader2 className="w-4 h-4 mr-2 animate-spin" />
									) : (
										<span className="mr-2">🔵</span>
									)}
									Continue with Google
								</Button>

								<Button
									variant="outline"
									onClick={() => handleOAuthAuth('microsoft')}
									disabled={authState.isLoading}
									className="w-full"
								>
									{authState.isLoading && authState.method === 'oauth' ? (
										<Loader2 className="w-4 h-4 mr-2 animate-spin" />
									) : (
										<span className="mr-2">🔷</span>
									)}
									Continue with Microsoft
								</Button>
							</div>
						</TabsContent>

						{/* Magic Link Authentication */}
						<TabsContent value="magic-link" className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="magic-email">Email Address</Label>
								<Input
									id="magic-email"
									type="email"
									placeholder="your@email.com"
									value={email}
									onChange={(e) => setEmail(e.target.value)}
									required
								/>
							</div>

							<Button 
								onClick={handleMagicLinkRequest}
								disabled={authState.isLoading || countdown > 0 || magicLinkSent}
								className="w-full"
							>
								{authState.isLoading && authState.method === 'magic-link' ? (
									<Loader2 className="w-4 h-4 mr-2 animate-spin" />
								) : (
									<Mail className="w-4 h-4 mr-2" />
								)}
								{magicLinkSent 
									? `Link sent! ${countdown > 0 ? `(${countdown}s)` : ''}`
									: 'Send Magic Link'
								}
							</Button>

							{magicLinkSent && (
								<div className="text-center">
									<p className="text-sm text-muted-foreground">
										Check your email and click the link to sign in
									</p>
								</div>
							)}
						</TabsContent>
					</Tabs>

					{/* Demo credentials */}
					<div className="mt-6 p-3 bg-gray-50 rounded-md space-y-2">
						<p className="text-xs text-muted-foreground text-center">
							<strong>Demo Mode:</strong> All authentication methods work in demo mode
						</p>
						<div className="text-xs text-muted-foreground">
							<p className="font-medium mb-1">Try these demo users:</p>
							<ul className="space-y-1">
								<li>
									<button 
										type="button"
										onClick={() => setEmail('john.smith@example.com')}
										className="text-left hover:text-blue-600 hover:underline cursor-pointer"
									>
										• john.smith@example.com
									</button>
								</li>
								<li>
									<button 
										type="button"
										onClick={() => setEmail('sarah.johnson@example.com')}
										className="text-left hover:text-blue-600 hover:underline cursor-pointer"
									>
										• sarah.johnson@example.com
									</button>
								</li>
								<li>
									<button 
										type="button"
										onClick={() => setEmail('admin@maleebeach.com')}
										className="text-left hover:text-blue-600 hover:underline cursor-pointer"
									>
										• admin@maleebeach.com
									</button>
								</li>
							</ul>
							<p className="mt-2 italic">Use any password for demo accounts</p>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}