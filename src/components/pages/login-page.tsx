import debug from 'debug'
import {
	AlertCircle,
	Building,
	CheckCircle,
	Eye,
	EyeOff,
	Fingerprint,
	Key,
	Loader2,
	Mail,
	Sparkles,
	Waves,
} from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { BackgroundCarousel } from '@/components/auth/background-carousel'
import { ParticleEffects } from '@/components/auth/particle-effects'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { authenticateWithDemoPasskey, isPasskeySupported } from '@/lib/auth/demo-passkey'
import { checkMagicLinkRateLimit, getMagicLinkToken, isValidEmail, mockMagicLink } from '@/lib/auth/magic-link'
import { getProviderInfo, mockOAuth, type OAuthProvider } from '@/lib/auth/oauth'
import { useNavigation } from '@/lib/navigation'
import { useAuth } from '@/lib/stores/app-store'
import { cn } from '@/lib/utils'

const logger = debug('app:page:login-enhanced')

interface AuthState {
	isLoading: boolean
	error: string | null
	success: string | null
	method: 'passkey' | 'oauth' | 'magic-link' | 'password' | null
}

export default function LoginPageEnhanced() {
	const { login, isAuthenticated, user } = useAuth()
	const { navigate } = useNavigation()
	const [authState, setAuthState] = useState<AuthState>({
		isLoading: false,
		error: null,
		success: null,
		method: null,
	})

	logger('LoginPageEnhanced initialized, isAuthenticated:', isAuthenticated, 'user:', user)

	// Form states
	const [email, setEmail] = useState('')
	const [password, setPassword] = useState('')
	const [showPassword, setShowPassword] = useState(false)
	const [magicLinkSent, setMagicLinkSent] = useState(false)
	const [countdown, setCountdown] = useState(0)
	const [currentTab, setCurrentTab] = useState('password')
	const [isCardVisible, setIsCardVisible] = useState(false)
	const [isZoomingOut, setIsZoomingOut] = useState(false)
	const [showSuccessMessage, setShowSuccessMessage] = useState(false)
	const [isFadingToWhite, setIsFadingToWhite] = useState(false)

	// Card entrance animation
	useEffect(() => {
		const timer = setTimeout(() => setIsCardVisible(true), 500)
		return () => clearTimeout(timer)
	}, [])

	const triggerCinematicTransition = (_successMessage: string, callback: () => void) => {
		// 🎬 CINEMATIC SEQUENCE START
		// Stage 1: Fast zoom-out → BLACK (0.8s)
		// 🎵 Perfect for: Sharp "whoosh" sound effect
		setIsZoomingOut(true)

		// Stage 2: Show success message on black background (1.5s)
		// 🎵 Perfect for: Success chime + applause
		setTimeout(() => {
			setShowSuccessMessage(true)
		}, 800) // Wait for faster zoom-out to complete

		// Stage 3: Start fade from black to white background (0.5s)
		// 🎵 Perfect for: Gentle transition chord
		setTimeout(() => {
			setIsFadingToWhite(true)
		}, 2100) // Show success for 1.3s, then start fade

		// Stage 4: Navigate to dashboard with white background
		// 🎵 Perfect for: Subtle arrival sound
		setTimeout(() => {
			callback()
		}, 2800) // Total: 0.8s zoom + 1.3s success + 0.5s fade + 0.2s buffer
	}

	const handleMagicLinkVerification = useCallback(
		async (token: string) => {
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
					status: 'active' as const,
				}
				const authMethods = [
					{
						id: `auth_${Date.now()}`,
						userId: result.user.id,
						method: 'password' as const, // Magic link uses password auth method
						lastUsedAt: new Date(),
						createdAt: new Date(),
					},
				]
				login(userData, authMethods)

				// Also store in localStorage for AuthGuard
				const sessionToken = `magic-token-${Date.now()}-${result.user.id}`
				localStorage.setItem('auth-token', sessionToken)
				localStorage.setItem(
					'user-info',
					JSON.stringify({
						id: result.user.id,
						email: result.user.email,
						name: result.user.name,
					}),
				)
				logger('Magic link user stored in localStorage for AuthGuard')

				setAuthState({
					isLoading: false,
					error: null,
					success: 'Magic link verified successfully!',
					method: 'magic-link',
				})

				// Clear token from URL
				window.history.replaceState({}, '', '/login')

				// Trigger cinematic transition
				triggerCinematicTransition('Login Successful!', () => navigate('/dashboard'))
			} catch (error) {
				setAuthState({
					isLoading: false,
					error: error instanceof Error ? error.message : 'Magic link verification failed',
					success: null,
					method: null,
				})
			}
		},
		[
			login,
			navigate, // Trigger cinematic transition
			triggerCinematicTransition,
		],
	)

	// Check for magic link token on mount
	useEffect(() => {
		const token = getMagicLinkToken()
		if (token) {
			handleMagicLinkVerification(token)
		}
	}, [handleMagicLinkVerification])

	// Countdown for magic link rate limiting
	useEffect(() => {
		let interval: number | null = null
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
					status: 'active' as const,
				}
				const authMethods = [
					{
						id: `auth_${Date.now()}`,
						userId: result.userId,
						method: 'passkey' as const,
						credentialId: result.credentialId,
						deviceName: 'Device Authenticator',
						lastUsedAt: new Date(),
						createdAt: new Date(),
					},
				]
				login(user, authMethods)

				// Also store in localStorage for AuthGuard
				const token = `passkey-token-${Date.now()}-${result.userId}`
				localStorage.setItem('auth-token', token)
				localStorage.setItem(
					'user-info',
					JSON.stringify({
						id: result.userId,
						email: email || 'demo@maleebeach.com',
						name: 'Demo User',
					}),
				)
				logger('Passkey user stored in localStorage for AuthGuard')

				setAuthState({
					isLoading: false,
					error: null,
					success: 'Authentication successful!',
					method: 'passkey',
				})

				// Trigger cinematic transition
				triggerCinematicTransition('Login Successful!', () => navigate('/dashboard'))
			} else {
				// If no passkeys found, guide user to create one
				throw new Error(
					result.error?.includes('No passkeys registered') || result.error?.includes('No passkeys available')
						? 'No passkeys found. Please login with another method and create a passkey in Account Settings.'
						: result.error || 'Passkey authentication failed',
				)
			}
		} catch (error) {
			logger('Passkey authentication failed:', error)
			setAuthState({
				isLoading: false,
				error: error instanceof Error ? error.message : 'Passkey authentication failed',
				success: null,
				method: null,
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
				status: 'active' as const,
			}
			const authMethods = [
				{
					id: `auth_${Date.now()}`,
					userId: user.id,
					method: provider as 'google' | 'microsoft',
					lastUsedAt: new Date(),
					createdAt: new Date(),
				},
			]
			login(userData, authMethods)

			// Also store in localStorage for AuthGuard
			const token = `oauth-token-${Date.now()}-${user.id}`
			localStorage.setItem('auth-token', token)
			localStorage.setItem(
				'user-info',
				JSON.stringify({
					id: user.id,
					email: user.email,
					name: user.name,
				}),
			)
			logger('OAuth user stored in localStorage for AuthGuard')

			setAuthState({
				isLoading: false,
				error: null,
				success: `Signed in with ${getProviderInfo(provider).name}!`,
				method: 'oauth',
			})

			// Trigger cinematic transition
			triggerCinematicTransition('Login Successful!', () => navigate('/dashboard'))
		} catch (error) {
			setAuthState({
				isLoading: false,
				error: error instanceof Error ? error.message : 'OAuth authentication failed',
				success: null,
				method: null,
			})
		}
	}

	const handleMagicLinkRequest = async () => {
		if (!email || !isValidEmail(email)) {
			setAuthState({
				isLoading: false,
				error: 'Please enter a valid email address',
				success: null,
				method: null,
			})
			return
		}

		const remainingTime = checkMagicLinkRateLimit(email)
		if (remainingTime > 0) {
			setAuthState({
				isLoading: false,
				error: `Please wait ${Math.ceil(remainingTime)} seconds before requesting another link`,
				success: null,
				method: null,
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
				method: 'magic-link',
			})
		} catch (error) {
			setAuthState({
				isLoading: false,
				error: error instanceof Error ? error.message : 'Failed to send magic link',
				success: null,
				method: null,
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
				method: null,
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
				name: email.split('@')[0],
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
				status: 'active' as const,
			}
			const authMethods = [
				{
					id: `auth_${Date.now()}`,
					userId: userInfo.id,
					method: 'password' as const,
					lastUsedAt: new Date(),
					createdAt: new Date(),
				},
			]

			logger('Calling login with userData:', userData, 'authMethods:', authMethods)
			login(userData, authMethods)
			logger('Login called successfully')

			// Also store in localStorage for AuthGuard
			const token = `demo-token-${Date.now()}-${userInfo.id}`
			localStorage.setItem('auth-token', token)
			localStorage.setItem(
				'user-info',
				JSON.stringify({
					id: userInfo.id,
					email: userData.email,
					name: userInfo.name,
				}),
			)
			logger('User stored in localStorage for AuthGuard')

			setAuthState({
				isLoading: false,
				error: null,
				success: 'Signed in successfully!',
				method: 'password',
			})

			logger('Triggering cinematic transition to dashboard...')
			// Trigger cinematic transition
			triggerCinematicTransition('Login Successful!', () => {
				logger('Navigating to /dashboard via cinematic transition')
				navigate('/dashboard')
			})
		} catch (error) {
			logger('Password authentication error:', error)
			setAuthState({
				isLoading: false,
				error: error instanceof Error ? error.message : 'Password authentication failed',
				success: null,
				method: null,
			})
		}
	}

	return (
		<div className={cn('min-h-screen relative overflow-hidden', isZoomingOut && 'zoom-out-cinematic')}>
			{/* Background Carousel */}
			<BackgroundCarousel />

			{/* Particle Effects */}
			<ParticleEffects style="ocean" particleCount={40} color="rgba(255, 255, 255, 0.4)" />

			{/* Cinematic Transition Overlay */}
			{(isZoomingOut || showSuccessMessage || isFadingToWhite) && (
				<div
					className={cn(
						'fixed inset-0 z-50 flex items-center justify-center',
						'transition-all duration-1500 ease-out',
						isZoomingOut ? 'scale-150 opacity-100' : 'scale-1 opacity-100',
					)}
				>
					{/* Black overlay that transitions to white */}
					<div
						className={cn(
							'absolute inset-0 transition-all ease-out',
							isFadingToWhite
								? 'bg-white opacity-100 duration-500'
								: isZoomingOut
									? 'bg-black opacity-100 duration-200' // Faster black fill
									: 'bg-black opacity-100 duration-0',
						)}
					/>

					{/* Success message */}
					{showSuccessMessage && !isFadingToWhite && (
						<div className={cn('relative z-10 text-center space-y-4', 'animate-fade-in-success')}>
							<div className="w-20 h-20 mx-auto mb-6 bg-green-500 rounded-full flex items-center justify-center shadow-2xl animate-pulse ring-4 ring-green-400/50">
								<CheckCircle className="w-12 h-12 text-white animate-bounce" />
							</div>
							<h2 className="text-4xl font-light text-green-400 dark:text-green-300 tracking-wider">
								LOGIN SUCCESSFUL
							</h2>
							<div className="w-32 h-0.5 bg-green-400 dark:bg-green-300 mx-auto opacity-60" />
							<p className="text-white/70 dark:text-slate-200/70 text-lg">Welcome to Malee Beach Portal</p>
						</div>
					)}

					{/* Fade-out message during white transition */}
					{isFadingToWhite && (
						<div className={cn('relative z-10 text-center space-y-4', 'animate-fade-out-success')}>
							<div className="w-20 h-20 mx-auto mb-6 bg-green-500 rounded-full flex items-center justify-center shadow-2xl">
								<CheckCircle className="w-12 h-12 text-white" />
							</div>
							<h2 className="text-4xl font-light text-green-400 dark:text-green-300 tracking-wider">
								LOGIN SUCCESSFUL
							</h2>
							<div className="w-32 h-0.5 bg-green-400 dark:bg-green-300 mx-auto opacity-60" />
							<p className="text-white/70 dark:text-slate-200/70 text-lg">Welcome to Malee Beach Portal</p>
						</div>
					)}
				</div>
			)}

			{/* Login Content */}
			<div
				className={cn(
					'relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8',
					isZoomingOut && 'zoom-out-cinematic',
				)}
			>
				<Card
					className={cn(
						'w-full max-w-md sm:max-w-lg md:max-w-md transition-all duration-1000 ease-out',
						// Glassmorphism effect
						'bg-white/10 backdrop-blur-xl border border-white/20',
						'shadow-2xl shadow-black/50',
						// Entrance animation
						isCardVisible ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-8 scale-95',
						// Subtle floating animation (disabled during zoom-out)
						!isZoomingOut && 'animate-pulse-slow',
						// Mobile optimizations
						'mx-4 sm:mx-0',
					)}
				>
					<CardHeader className="text-center space-y-6">
						{/* Logo */}
						<div className="w-16 h-16 bg-gradient-to-br from-blue-400 to-purple-600 rounded-xl flex items-center justify-center mx-auto shadow-lg shadow-blue-500/30">
							<Building className="w-8 h-8 text-white" />
						</div>

						{/* Title with gradient text */}
						<div className="space-y-2">
							<CardTitle className="text-2xl sm:text-3xl font-light bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
								Welcome Back
							</CardTitle>
							<CardDescription className="text-white/70 text-base sm:text-lg">
								Sign in to your Malee Beach Portal
							</CardDescription>
						</div>
					</CardHeader>

					<CardContent className="space-y-6">
						{/* Status Messages */}
						{authState.error && (
							<div className="flex items-center space-x-3 p-4 bg-red-500/20 border border-red-400/30 rounded-xl backdrop-blur-sm">
								<AlertCircle className="w-5 h-5 text-red-300 flex-shrink-0" />
								<p className="text-sm text-red-200">{authState.error}</p>
							</div>
						)}

						{authState.success && (
							<div className="flex items-center space-x-3 p-4 bg-green-500/20 border border-green-400/30 rounded-xl backdrop-blur-sm">
								<CheckCircle className="w-5 h-5 text-green-300 flex-shrink-0" />
								<p className="text-sm text-green-200">{authState.success}</p>
							</div>
						)}

						<Tabs
							value={currentTab}
							onValueChange={value => {
								setCurrentTab(value)
								resetAuthState()
							}}
							className="space-y-6"
						>
							<TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 bg-black/20 backdrop-blur-sm border border-white/10 p-1 gap-1">
								<TabsTrigger
									value="password"
									className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/60 transition-all duration-300 hover:text-white/80 text-xs sm:text-sm"
								>
									<Key className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
									<span className="hidden xs:inline">Password</span>
								</TabsTrigger>
								<TabsTrigger
									value="passkey"
									className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/60 transition-all duration-300 hover:text-white/80 text-xs sm:text-sm"
								>
									<Fingerprint className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
									<span className="hidden xs:inline">Passkey</span>
								</TabsTrigger>
								<TabsTrigger
									value="oauth"
									className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/60 transition-all duration-300 hover:text-white/80 text-xs sm:text-sm"
								>
									<Sparkles className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
									<span className="hidden xs:inline">OAuth</span>
								</TabsTrigger>
								<TabsTrigger
									value="magic-link"
									className="data-[state=active]:bg-white/20 data-[state=active]:text-white text-white/60 transition-all duration-300 hover:text-white/80 text-xs sm:text-sm"
								>
									<Mail className="w-3 h-3 sm:w-4 sm:h-4 mr-1" />
									<span className="hidden xs:inline">Magic</span>
								</TabsTrigger>
							</TabsList>

							{/* Password Authentication */}
							<TabsContent value="password" className="space-y-4 animate-fade-in">
								<div className="space-y-2">
									<Label htmlFor="password-email" className="text-white/90">
										Email Address
									</Label>
									<Input
										id="password-email"
										type="email"
										placeholder="your@email.com"
										value={email}
										onChange={e => setEmail(e.target.value)}
										className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/40 focus:ring-white/20"
										required
									/>
								</div>

								<div className="space-y-2">
									<Label htmlFor="password" className="text-white/90">
										Password
									</Label>
									<div className="relative">
										<Input
											id="password"
											type={showPassword ? 'text' : 'password'}
											placeholder="Enter any password"
											value={password}
											onChange={e => setPassword(e.target.value)}
											className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/40 focus:ring-white/20 pr-12"
											required
										/>
										<Button
											type="button"
											variant="ghost"
											size="sm"
											className="absolute right-2 top-1/2 -translate-y-1/2 h-8 w-8 text-white/60 hover:text-white hover:bg-white/10"
											onClick={() => setShowPassword(!showPassword)}
										>
											{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
										</Button>
									</div>
								</div>

								<Button
									onClick={handlePasswordAuth}
									disabled={authState.isLoading}
									className="login-button w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white border-0 shadow-lg"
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
							<TabsContent value="passkey" className="space-y-4 animate-fade-in">
								<div className="space-y-2">
									<Label htmlFor="passkey-email" className="text-white/90">
										Email (optional)
									</Label>
									<Input
										id="passkey-email"
										type="email"
										placeholder="your@email.com"
										value={email}
										onChange={e => setEmail(e.target.value)}
										className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/40 focus:ring-white/20"
									/>
									<p className="text-xs text-white/60">Leave blank to use any registered passkey for this device</p>
								</div>

								<Button
									onClick={handlePasskeyAuth}
									disabled={authState.isLoading}
									className="login-button w-full bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white border-0 shadow-lg"
								>
									{authState.isLoading && authState.method === 'passkey' ? (
										<Loader2 className="w-4 h-4 mr-2 animate-spin" />
									) : (
										<Fingerprint className="w-4 h-4 mr-2" />
									)}
									Sign in with Passkey
								</Button>

								<div className="text-center">
									<Badge variant="outline" className="text-xs bg-white/10 text-white/70 border-white/20">
										Secure • No passwords required
									</Badge>
								</div>
							</TabsContent>

							{/* OAuth Authentication */}
							<TabsContent value="oauth" className="space-y-4 animate-fade-in">
								<div className="space-y-3">
									<Button
										variant="outline"
										onClick={() => handleOAuthAuth('google')}
										disabled={authState.isLoading}
										className="login-button w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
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
										className="login-button w-full bg-white/10 border-white/20 text-white hover:bg-white/20"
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
							<TabsContent value="magic-link" className="space-y-4 animate-fade-in">
								<div className="space-y-2">
									<Label htmlFor="magic-email" className="text-white/90">
										Email Address
									</Label>
									<Input
										id="magic-email"
										type="email"
										placeholder="your@email.com"
										value={email}
										onChange={e => setEmail(e.target.value)}
										className="bg-white/10 border-white/20 text-white placeholder:text-white/50 focus:border-white/40 focus:ring-white/20"
										required
									/>
								</div>

								<Button
									onClick={handleMagicLinkRequest}
									disabled={authState.isLoading || countdown > 0 || magicLinkSent}
									className="login-button w-full bg-gradient-to-r from-violet-500 to-purple-600 hover:from-violet-600 hover:to-purple-700 text-white border-0 shadow-lg"
								>
									{authState.isLoading && authState.method === 'magic-link' ? (
										<Loader2 className="w-4 h-4 mr-2 animate-spin" />
									) : (
										<Waves className="w-4 h-4 mr-2" />
									)}
									{magicLinkSent ? `Link sent! ${countdown > 0 ? `(${countdown}s)` : ''}` : 'Send Magic Link'}
								</Button>

								{magicLinkSent && (
									<div className="text-center">
										<p className="text-sm text-white/70">Check your email and click the link to sign in</p>
									</div>
								)}
							</TabsContent>
						</Tabs>

						{/* Demo credentials */}
						<div className="p-4 bg-black/20 backdrop-blur-sm border border-white/10 rounded-xl space-y-3">
							<p className="text-xs text-white/60 text-center font-medium">
								<Sparkles className="w-3 h-3 inline mr-1" />
								<strong>Demo Mode:</strong> All authentication methods work in demo mode
							</p>
							<div className="text-xs text-white/70 space-y-2">
								<p className="font-medium">Try these demo users:</p>
								<div className="grid gap-1">
									{['john.smith@example.com', 'sarah.johnson@example.com', 'admin@maleebeach.com'].map(demoEmail => (
										<button
											key={demoEmail}
											type="button"
											onClick={() => setEmail(demoEmail)}
											className="text-left text-white/60 hover:text-white transition-colors duration-200 hover:bg-white/5 rounded px-2 py-1"
										>
											• {demoEmail}
										</button>
									))}
								</div>
								<p className="mt-2 italic text-white/50">Use any password for demo accounts</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>
		</div>
	)
}
