import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
	CheckCircle,
	Clock,
	XCircle,
	User,
	Mail,
	Building,
	Shield,
	Loader2,
} from 'lucide-react'
import { UserInvitation, InvitationAcceptance } from '@/types'
import { InvitationsAPI } from '@/lib/api/invitations'
import { registerDemoPasskey } from '@/lib/auth/demo-passkey'
import { toast } from 'sonner'

const roleConfig = {
	owner: { label: 'Property Owner', color: 'bg-purple-100 text-purple-700', description: 'Full access to manage properties' },
	agent: { label: 'Agent', color: 'bg-blue-100 text-blue-700', description: 'Manage properties on behalf of owners' },
	family: { label: 'Family Member', color: 'bg-green-100 text-green-700', description: 'Access to family properties' },
	guest: { label: 'Guest', color: 'bg-gray-100 text-gray-700', description: 'Limited access to specific properties' },
}

function LoadingSpinner() {
	return (
		<div className="flex justify-center items-center h-64">
			<div className="text-center">
				<Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
				<p className="text-muted-foreground">Loading invitation...</p>
			</div>
		</div>
	)
}

function InvalidInvitation({ message }: { message: string }) {
	const navigate = useNavigate()

	return (
		<div className="max-w-md mx-auto mt-12">
			<Card>
				<CardContent className="p-8 text-center">
					<XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
					<h2 className="text-xl font-semibold mb-2">Invalid Invitation</h2>
					<p className="text-muted-foreground mb-6">{message}</p>
					<Button onClick={() => navigate('/login')} variant="outline">
						Go to Login
					</Button>
				</CardContent>
			</Card>
		</div>
	)
}

function ExpiredInvitation() {
	const navigate = useNavigate()

	return (
		<div className="max-w-md mx-auto mt-12">
			<Card>
				<CardContent className="p-8 text-center">
					<Clock className="w-16 h-16 text-amber-500 mx-auto mb-4" />
					<h2 className="text-xl font-semibold mb-2">Invitation Expired</h2>
					<p className="text-muted-foreground mb-6">
						This invitation has expired. Please contact the administrator for a new invitation.
					</p>
					<Button onClick={() => navigate('/login')} variant="outline">
						Go to Login
					</Button>
				</CardContent>
			</Card>
		</div>
	)
}

function AcceptanceSuccess() {
	const navigate = useNavigate()

	useEffect(() => {
		// Redirect to dashboard after 3 seconds
		const timer = setTimeout(() => {
			navigate('/dashboard')
		}, 3000)

		return () => clearTimeout(timer)
	}, [navigate])

	return (
		<div className="max-w-md mx-auto mt-12">
			<Card>
				<CardContent className="p-8 text-center">
					<CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
					<h2 className="text-xl font-semibold mb-2">Welcome!</h2>
					<p className="text-muted-foreground mb-6">
						Your account has been created successfully. You&apos;ll be redirected to the dashboard shortly.
					</p>
					<Button onClick={() => navigate('/dashboard')}>
						Go to Dashboard
					</Button>
				</CardContent>
			</Card>
		</div>
	)
}

export function InvitationAcceptPage() {
	const params = useParams({ strict: false })
	const token = params.token as string

	const [invitation, setInvitation] = useState<UserInvitation | null>(null)
	const [loading, setLoading] = useState(true)
	const [submitting, setSubmitting] = useState(false)
	const [success, setSuccess] = useState(false)
	const [error, setError] = useState<string | null>(null)

	const [formData, setFormData] = useState({
		name: '',
		phone: '',
		preferredLanguage: 'en' as 'en' | 'th',
		authMethod: 'passkey' as 'passkey' | 'google' | 'microsoft' | 'password',
		password: '',
		confirmPassword: '',
	})

	const loadInvitation = useCallback(async () => {
		try {
			const data = await InvitationsAPI.getInvitationByToken(token!)
			
			if (!data) {
				setError('This invitation link is invalid or has been used already.')
				return
			}

			setInvitation(data)
			setError(null)
		} catch {
			setError('Failed to load invitation')
		} finally {
			setLoading(false)
		}
	}, [token])

	useEffect(() => {
		if (!token) {
			setError('Invalid invitation token')
			setLoading(false)
			return
		}

		loadInvitation()
	}, [token, loadInvitation])


	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()

		if (!invitation || !token) return

		if (!formData.name.trim()) {
			toast.error('Full name is required')
			return
		}

		if (formData.authMethod === 'password') {
			if (!formData.password) {
				toast.error('Password is required')
				return
			}
			if (formData.password !== formData.confirmPassword) {
				toast.error('Passwords do not match')
				return
			}
			if (formData.password.length < 8) {
				toast.error('Password must be at least 8 characters long')
				return
			}
		}

		setSubmitting(true)

		try {
			let credential = undefined

			// Handle authentication method setup
			if (formData.authMethod === 'passkey') {
				const passkeyResult = await registerDemoPasskey(
					invitation.email, // Use as user ID
					invitation.email,
					formData.name
				)

				if (!passkeyResult.success) {
					toast.error(passkeyResult.error || 'Failed to create passkey')
					setSubmitting(false)
					return
				}

				credential = { 
					type: 'passkey' as const,
					id: passkeyResult.credentialId || '',
					publicKey: '', // Would be set from passkeyResult
					transports: []
				}
			} else if (formData.authMethod === 'password') {
				credential = { 
					type: 'password' as const,
					hashedPassword: formData.password, // Would be hashed in real implementation
					salt: ''
				}
			}
			// OAuth methods would redirect to provider here

			const acceptance: InvitationAcceptance = {
				token,
				userData: {
					name: formData.name.trim(),
					phone: formData.phone.trim() || undefined,
					preferredLanguage: formData.preferredLanguage,
				},
				authMethod: {
					type: formData.authMethod,
					credential,
				},
			}

			const result = await InvitationsAPI.acceptInvitation(acceptance)

			if (result.success) {
				toast.success('Account created successfully!')
				setSuccess(true)
			} else {
				toast.error(result.error || 'Failed to accept invitation')
			}
		} catch (error) {
			toast.error(error instanceof Error ? error.message : 'Failed to create account')
		} finally {
			setSubmitting(false)
		}
	}

	if (loading) {
		return <LoadingSpinner />
	}

	if (error) {
		return <InvalidInvitation message={error} />
	}

	if (!invitation) {
		return <InvalidInvitation message="Invitation not found" />
	}

	if (invitation.status === 'expired') {
		return <ExpiredInvitation />
	}

	if (invitation.status === 'accepted') {
		return <InvalidInvitation message="This invitation has already been used" />
	}

	if (invitation.status === 'cancelled') {
		return <InvalidInvitation message="This invitation has been cancelled" />
	}

	if (success) {
		return <AcceptanceSuccess />
	}

	const roleInfo = roleConfig[invitation.role]

	return (
		<div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
			<div className="max-w-md w-full space-y-8">
				{/* Header */}
				<div className="text-center">
					<Shield className="w-12 h-12 text-primary mx-auto mb-4" />
					<h2 className="text-2xl font-bold text-gray-900">
						Welcome to Malee Beach Community
					</h2>
					<p className="text-sm text-muted-foreground mt-2">
						Complete your profile to get started
					</p>
				</div>

				{/* Invitation Details */}
				<Card>
					<CardHeader>
						<CardTitle className="text-lg">Your Invitation</CardTitle>
						<CardDescription>You&apos;ve been invited to join as:</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="flex items-center space-x-3">
							<Mail className="w-5 h-5 text-gray-400" />
							<span className="font-medium">{invitation.email}</span>
						</div>
						<div className="flex items-center space-x-3">
							<User className="w-5 h-5 text-gray-400" />
							<Badge className={roleInfo.color}>{roleInfo.label}</Badge>
							<span className="text-sm text-muted-foreground">
								{roleInfo.description}
							</span>
						</div>
						<div className="flex items-start space-x-3">
							<Building className="w-5 h-5 text-gray-400 mt-0.5" />
							<div>
								<div className="font-medium text-sm">Property Access:</div>
								<div className="text-sm text-muted-foreground">
									{invitation.propertyIds.join(', ')}
								</div>
							</div>
						</div>
						{invitation.message && (
							<div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
								<p className="text-sm text-blue-800">{invitation.message}</p>
							</div>
						)}
						<div className="text-xs text-muted-foreground">
							This invitation expires on {invitation.expiresAt.toLocaleDateString()}
						</div>
					</CardContent>
				</Card>

				{/* Profile Setup Form */}
				<Card>
					<CardHeader>
						<CardTitle>Create Your Profile</CardTitle>
					</CardHeader>
					<CardContent>
						<form onSubmit={handleSubmit} className="space-y-4">
							<div className="space-y-2">
								<Label htmlFor="name">Full Name *</Label>
								<Input
									id="name"
									type="text"
									placeholder="Enter your full name"
									value={formData.name}
									onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
									required
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="phone">Phone Number (Optional)</Label>
								<Input
									id="phone"
									type="tel"
									placeholder="+66 xxx xxx xxxx"
									value={formData.phone}
									onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="language">Preferred Language</Label>
								<Select 
									value={formData.preferredLanguage} 
									onValueChange={(value) => setFormData(prev => ({ ...prev, preferredLanguage: value as 'en' | 'th' }))}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="en">English</SelectItem>
										<SelectItem value="th">ไทย (Thai)</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<Label htmlFor="authMethod">Authentication Method</Label>
								<Select 
									value={formData.authMethod} 
									onValueChange={(value) => setFormData(prev => ({ ...prev, authMethod: value as 'passkey' | 'google' | 'microsoft' | 'password' }))}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="passkey">Passkey (Recommended)</SelectItem>
										<SelectItem value="password">Password</SelectItem>
										<SelectItem value="google">Google OAuth</SelectItem>
										<SelectItem value="microsoft">Microsoft OAuth</SelectItem>
									</SelectContent>
								</Select>
								{formData.authMethod === 'passkey' && (
									<p className="text-xs text-muted-foreground">
										Use your device&apos;s biometric authentication (Face ID, Touch ID, or Windows Hello)
									</p>
								)}
							</div>

							{formData.authMethod === 'password' && (
								<>
									<div className="space-y-2">
										<Label htmlFor="password">Password *</Label>
										<Input
											id="password"
											type="password"
											placeholder="Enter a secure password"
											value={formData.password}
											onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
											required
										/>
									</div>
									<div className="space-y-2">
										<Label htmlFor="confirmPassword">Confirm Password *</Label>
										<Input
											id="confirmPassword"
											type="password"
											placeholder="Confirm your password"
											value={formData.confirmPassword}
											onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
											required
										/>
									</div>
								</>
							)}

							<Button type="submit" className="w-full" disabled={submitting}>
								{submitting ? (
									<>
										<Loader2 className="w-4 h-4 mr-2 animate-spin" />
										Creating Account...
									</>
								) : (
									'Complete Setup'
								)}
							</Button>
						</form>
					</CardContent>
				</Card>

				<div className="text-center">
					<p className="text-xs text-muted-foreground">
						By creating an account, you agree to our Terms of Service and Privacy Policy.
					</p>
				</div>
			</div>
		</div>
	)
}

export default InvitationAcceptPage