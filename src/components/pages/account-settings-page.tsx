import React, { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
	User,
	Shield,
	Smartphone,
	Globe,
	Key,
	Trash2,
	Plus,
	AlertTriangle,
	CheckCircle
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { useAuth, useAppStore } from '@/lib/stores/app-store'
import { UserAuthentication } from '@/types'
import { useToast } from '@/hooks/use-toast'
import { 
	registerDemoPasskey, 
	removeDemoPasskey, 
	getDemoPasskeysForUser,
	isPasskeySupported,
	isPlatformAuthenticatorAvailable
} from '@/lib/auth/demo-passkey'

// Mock authentication methods for demo
const generateMockAuthMethods = (userId: string): UserAuthentication[] => [
	{
		id: 'auth-1',
		userId,
		method: 'passkey',
		deviceName: 'MacBook Pro (Touch ID)',
		lastUsedAt: new Date('2025-01-08T10:30:00'),
		createdAt: new Date('2025-01-01T09:00:00'),
	},
	{
		id: 'auth-2', 
		userId,
		method: 'google',
		deviceName: 'Chrome on iPhone',
		lastUsedAt: new Date('2025-01-07T15:45:00'),
		createdAt: new Date('2025-01-02T14:20:00'),
	},
	{
		id: 'auth-3',
		userId,
		method: 'microsoft',
		deviceName: 'Edge on Windows',
		lastUsedAt: new Date('2024-12-20T11:15:00'),
		createdAt: new Date('2024-12-01T16:30:00'),
	}
]

const authMethodConfig = {
	passkey: {
		label: 'Passkey',
		icon: Shield,
		description: 'Secure biometric authentication',
		color: 'bg-green-500/10 text-green-700 dark:text-green-300',
	},
	google: {
		label: 'Google',
		icon: Globe,
		description: 'Sign in with Google account',
		color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
	},
	microsoft: {
		label: 'Microsoft',
		icon: Globe,
		description: 'Sign in with Microsoft account',
		color: 'bg-orange-500/10 text-orange-700 dark:text-orange-300',
	},
	password: {
		label: 'Password',
		icon: Key,
		description: 'Username and password',
		color: 'bg-gray-500/10 text-gray-700 dark:text-gray-300',
	},
}

export default function AccountSettingsPage() {
	const { user } = useAuth()
	const { authMethods, setAuthMethods } = useAppStore()
	const toast = useToast()
	
	const [isLoading, setIsLoading] = useState(false)
	const [showAddDialog, setShowAddDialog] = useState(false)
	const [showRemoveDialog, setShowRemoveDialog] = useState(false)
	const [selectedMethod, setSelectedMethod] = useState<UserAuthentication | null>(null)
	const [newMethodType, setNewMethodType] = useState<'passkey' | 'google' | 'microsoft' | 'password' | null>(null)

	// Initialize auth methods on mount
	useEffect(() => {
		if (user && authMethods.length === 0) {
			// Load existing passkeys from localStorage
			const existingPasskeys = getDemoPasskeysForUser(user.id)
			const mockOAuthMethods = generateMockAuthMethods(user.id).filter(m => m.method !== 'passkey')
			
			// Combine real passkeys with mock OAuth methods
			const allMethods = [...existingPasskeys, ...mockOAuthMethods]
			setAuthMethods(allMethods)
		}
	}, [user, authMethods.length, setAuthMethods])

	// Check if user has any passkeys
	const hasPasskeys = authMethods.some(method => method.method === 'passkey')
	const passkeySupported = isPasskeySupported()

	const handleAddAuthMethod = async (method: 'passkey' | 'google' | 'microsoft' | 'password') => {
		if (!user) return
		
		setIsLoading(true)
		try {
			let newMethod: UserAuthentication
			
			if (method === 'passkey') {
				// Use real WebAuthn/Passkey functionality
				const result = await registerDemoPasskey(user.id, user.email, user.name)
				
				if (!result.success) {
					throw new Error(result.error || 'Failed to register passkey')
				}
				
				newMethod = {
					id: `auth-${Date.now()}`,
					userId: user.id,
					method: 'passkey',
					credentialId: result.credentialId,
					deviceName: getDeviceName(method),
					lastUsedAt: new Date(),
					createdAt: new Date(),
				}
			} else {
				// Simulate API call for other methods
				await new Promise(resolve => setTimeout(resolve, 2000))
				
				newMethod = {
					id: `auth-${Date.now()}`,
					userId: user.id,
					method,
					deviceName: getDeviceName(method),
					lastUsedAt: new Date(),
					createdAt: new Date(),
				}
			}
			
			setAuthMethods([...authMethods, newMethod])
			setShowAddDialog(false)
			setNewMethodType(null)
			
			toast.success(
				method === 'passkey' 
					? 'Passkey has been successfully registered and stored securely on your device.'
					: `${authMethodConfig[method].label} has been successfully added to your account.`,
				"Authentication method added"
			)
		} catch (error) {
			console.error('Auth method addition failed:', error)
			toast.error(
				error instanceof Error ? error.message : "Failed to add authentication method. Please try again.",
				"Error"
			)
		} finally {
			setIsLoading(false)
		}
	}

	const handleRemoveAuthMethod = async () => {
		if (!selectedMethod) return
		
		// Prevent removing the last authentication method
		if (authMethods.length <= 1) {
			toast.warning(
				"You must have at least one authentication method.",
				"Cannot remove method"
			)
			return
		}
		
		setIsLoading(true)
		try {
			if (selectedMethod.method === 'passkey' && selectedMethod.credentialId) {
				// Remove passkey from local storage
				const removed = removeDemoPasskey(selectedMethod.credentialId)
				if (!removed) {
					console.warn('Passkey not found in local storage, continuing with removal')
				}
			} else {
				// Simulate API call for other methods
				await new Promise(resolve => setTimeout(resolve, 1000))
			}
			
			const updatedMethods = authMethods.filter(m => m.id !== selectedMethod.id)
			setAuthMethods(updatedMethods)
			setShowRemoveDialog(false)
			setSelectedMethod(null)
			
			toast({
				title: "Authentication method removed",
				description: selectedMethod.method === 'passkey'
					? 'Passkey has been removed from your device and account.'
					: `${authMethodConfig[selectedMethod.method].label} has been removed from your account.`,
			})
		} catch (error) {
			console.error('Auth method removal failed:', error)
			toast({
				title: "Error",
				description: "Failed to remove authentication method. Please try again.",
				variant: "destructive",
			})
		} finally {
			setIsLoading(false)
		}
	}

	const getDeviceName = (method: 'passkey' | 'google' | 'microsoft' | 'password') => {
		const deviceNames = {
			passkey: 'Current Device (Biometric)',
			google: 'Chrome Browser',
			microsoft: 'Microsoft Edge',
			password: 'Password Login',
		}
		return deviceNames[method]
	}

	const getTimeAgo = (date: Date | string) => {
		const now = new Date()
		const dateObj = date instanceof Date ? date : new Date(date)
		const diffInHours = Math.floor((now.getTime() - dateObj.getTime()) / (1000 * 60 * 60))
		
		if (diffInHours < 1) return 'Just now'
		if (diffInHours < 24) return `${diffInHours} hours ago`
		
		const diffInDays = Math.floor(diffInHours / 24)
		if (diffInDays < 7) return `${diffInDays} days ago`
		
		const diffInWeeks = Math.floor(diffInDays / 7)
		if (diffInWeeks < 4) return `${diffInWeeks} weeks ago`
		
		return date.toLocaleDateString()
	}

	if (!user) {
		return <div>Loading...</div>
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Account Settings</h1>
				<p className="text-muted-foreground">
					Manage your account information and security settings
				</p>
			</div>

			<Tabs defaultValue="profile" className="space-y-6">
				<TabsList>
					<TabsTrigger value="profile">Profile</TabsTrigger>
					<TabsTrigger value="security">Security</TabsTrigger>
				</TabsList>

				<TabsContent value="profile" className="space-y-6">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<User className="w-5 h-5" />
								<span>Profile Information</span>
							</CardTitle>
							<CardDescription>
								Update your personal information and preferences
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label htmlFor="name">Full Name</Label>
									<Input
										id="name"
										value={user.name}
										readOnly
										className="bg-muted"
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="email">Email Address</Label>
									<Input
										id="email"
										type="email"
										value={user.email}
										readOnly
										className="bg-muted"
									/>
								</div>
							</div>
							<div className="grid grid-cols-2 gap-4">
								<div className="space-y-2">
									<Label htmlFor="phone">Phone Number</Label>
									<Input
										id="phone"
										value={user.phone || ''}
										placeholder="Not provided"
										readOnly
										className="bg-muted"
									/>
								</div>
								<div className="space-y-2">
									<Label htmlFor="language">Preferred Language</Label>
									<Input
										id="language"
										value={user.preferredLanguage === 'en' ? 'English' : 'Thai'}
										readOnly
										className="bg-muted"
									/>
								</div>
							</div>
							<Alert>
								<AlertTriangle className="h-4 w-4" />
								<AlertDescription>
									Profile information is managed by your administrator. Contact support to make changes.
								</AlertDescription>
							</Alert>
						</CardContent>
					</Card>
				</TabsContent>

				<TabsContent value="security" className="space-y-6">
					<Card>
						<CardHeader>
							<div className="flex items-start justify-between">
								<div className="space-y-1">
									<CardTitle className="flex items-center space-x-2">
										<Shield className="w-5 h-5" />
										<span>Authentication Methods</span>
									</CardTitle>
									<CardDescription>
										Manage how you sign in to your account. You must have at least one method.
									</CardDescription>
								</div>
								<Button
									onClick={() => setShowAddDialog(true)}
									size="sm"
								>
									<Plus className="w-4 h-4 mr-2" />
									Add Method
								</Button>
							</div>
						</CardHeader>
						<CardContent className="space-y-4">
							{/* Passkey Recommendation Banner */}
							{passkeySupported && !hasPasskeys && (
								<Alert className="border-blue-500/20 bg-blue-500/10">
									<Shield className="h-4 w-4 text-blue-600 dark:text-blue-400" />
									<AlertDescription className="text-blue-800 dark:text-blue-200">
										<div className="flex items-center justify-between">
											<div>
												<p className="font-medium">Set up Passkeys for enhanced security</p>
												<p className="text-sm">Passkeys provide the most secure and convenient way to sign in using your device's built-in authentication.</p>
											</div>
											<Button
												size="sm"
												className="ml-4 bg-blue-600 hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500"
												onClick={() => {
													setNewMethodType('passkey')
													setShowAddDialog(true)
												}}
											>
												Create Passkey
											</Button>
										</div>
									</AlertDescription>
								</Alert>
							)}

							{authMethods.length === 0 ? (
								<Alert>
									<AlertTriangle className="h-4 w-4" />
									<AlertDescription>
										Loading authentication methods...
									</AlertDescription>
								</Alert>
							) : (
								<div className="space-y-3">
									{authMethods.map((method) => {
										const config = authMethodConfig[method.method]
										const Icon = config.icon
										
										return (
											<div
												key={method.id}
												className="flex items-center justify-between p-4 border rounded-lg"
											>
												<div className="flex items-center space-x-4">
													<div className={cn(
														'p-2 rounded-full',
														config.color
													)}>
														<Icon className="w-4 h-4" />
													</div>
													<div className="space-y-1">
														<div className="flex items-center space-x-2">
															<h4 className="font-medium">{config.label}</h4>
															<Badge variant="secondary" className="text-xs">
																{method.method === 'passkey' ? 'Recommended' : 'OAuth'}
															</Badge>
														</div>
														<div className="text-sm text-muted-foreground">
															<p>{method.deviceName}</p>
															<p>Last used: {getTimeAgo(method.lastUsedAt)}</p>
														</div>
													</div>
												</div>
												<div className="flex items-center space-x-2">
													<Button
														variant="ghost"
														size="sm"
														onClick={() => {
															setSelectedMethod(method)
															setShowRemoveDialog(true)
														}}
														disabled={authMethods.length <= 1}
													>
														<Trash2 className="w-4 h-4" />
													</Button>
												</div>
											</div>
										)
									})}
								</div>
							)}
							
							{authMethods.length <= 1 && (
								<Alert>
									<AlertTriangle className="h-4 w-4" />
									<AlertDescription>
										You must have at least one authentication method. Add another method before removing this one.
									</AlertDescription>
								</Alert>
							)}
						</CardContent>
					</Card>
				</TabsContent>
			</Tabs>

			{/* Add Authentication Method Dialog */}
			<Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Add Authentication Method</DialogTitle>
						<DialogDescription>
							Choose a new way to sign in to your account.
						</DialogDescription>
					</DialogHeader>
					
					{!newMethodType ? (
						<div className="space-y-3">
							{Object.entries(authMethodConfig).map(([key, config]) => {
								const method = key as keyof typeof authMethodConfig
								const Icon = config.icon
								// For passkeys, allow multiple registrations. For other methods, check if already added
								const isAlreadyAdded = method !== 'passkey' && authMethods.some(m => m.method === method)
								
								return (
									<Button
										key={method}
										variant="outline"
										className="w-full justify-start h-auto p-4"
										onClick={() => setNewMethodType(method)}
										disabled={isAlreadyAdded}
									>
										<div className="flex items-center space-x-3">
											<div className={cn('p-2 rounded-full', config.color)}>
												<Icon className="w-4 h-4" />
											</div>
											<div className="text-left">
												<div className="flex items-center space-x-2">
													<h4 className="font-medium">{config.label}</h4>
													{isAlreadyAdded && (
														<Badge variant="secondary" className="text-xs">
															Already added
														</Badge>
													)}
													{method === 'passkey' && authMethods.some(m => m.method === 'passkey') && (
														<Badge variant="outline" className="text-xs">
															Add another device
														</Badge>
													)}
												</div>
												<p className="text-sm text-muted-foreground">
													{config.description}
												</p>
											</div>
										</div>
									</Button>
								)
							})}
						</div>
					) : (
						<div className="space-y-4">
							<div className="flex items-center space-x-3 p-4 border rounded-lg">
								<div className={cn(
									'p-2 rounded-full',
									authMethodConfig[newMethodType].color
								)}>
									{React.createElement(authMethodConfig[newMethodType].icon, { className: "w-4 h-4" })}
								</div>
								<div>
									<h4 className="font-medium">{authMethodConfig[newMethodType].label}</h4>
									<p className="text-sm text-muted-foreground">
										{authMethodConfig[newMethodType].description}
									</p>
								</div>
							</div>
							
							<Alert>
								<CheckCircle className="h-4 w-4" />
								<AlertDescription>
									In a real application, you would be redirected to complete the authentication setup for {authMethodConfig[newMethodType].label}.
								</AlertDescription>
							</Alert>
						</div>
					)}
					
					<DialogFooter>
						<Button 
							variant="outline" 
							onClick={() => {
								setShowAddDialog(false)
								setNewMethodType(null)
							}}
						>
							Cancel
						</Button>
						{newMethodType && (
							<Button
								onClick={() => handleAddAuthMethod(newMethodType)}
								disabled={isLoading}
							>
								{isLoading ? 'Adding...' : 'Add Method'}
							</Button>
						)}
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Remove Authentication Method Dialog */}
			<Dialog open={showRemoveDialog} onOpenChange={setShowRemoveDialog}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle>Remove Authentication Method</DialogTitle>
						<DialogDescription>
							Are you sure you want to remove this authentication method?
						</DialogDescription>
					</DialogHeader>
					
					{selectedMethod && (
						<div className="flex items-center space-x-3 p-4 border rounded-lg">
							<div className={cn(
								'p-2 rounded-full',
								authMethodConfig[selectedMethod.method].color
							)}>
								{React.createElement(authMethodConfig[selectedMethod.method].icon, { className: "w-4 h-4" })}
							</div>
							<div>
								<h4 className="font-medium">{authMethodConfig[selectedMethod.method].label}</h4>
								<p className="text-sm text-muted-foreground">
									{selectedMethod.deviceName}
								</p>
							</div>
						</div>
					)}
					
					<Alert variant="destructive">
						<AlertTriangle className="h-4 w-4" />
						<AlertDescription>
							You will no longer be able to sign in using this method. Make sure you have another way to access your account.
						</AlertDescription>
					</Alert>
					
					<DialogFooter>
						<Button 
							variant="outline" 
							onClick={() => {
								setShowRemoveDialog(false)
								setSelectedMethod(null)
							}}
						>
							Cancel
						</Button>
						<Button
							variant="destructive"
							onClick={handleRemoveAuthMethod}
							disabled={isLoading || authMethods.length <= 1}
						>
							{isLoading ? 'Removing...' : 'Remove Method'}
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</div>
	)
}