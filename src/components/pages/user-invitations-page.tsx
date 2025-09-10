import React, { useState, useEffect, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
	DialogTrigger,
} from '@/components/ui/dialog'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from '@/components/ui/table'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import {
	Plus,
	Mail,
	MoreHorizontal,
	Send,
	CheckCircle,
	XCircle,
	Clock,
	Users,
	Copy,
	Trash2,
} from 'lucide-react'
import { UserInvitation, InvitationRole, InvitationStatus } from '@/types'
import { InvitationsAPI } from '@/lib/api/invitations'
import { useProperties } from '@/lib/stores/app-store'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

const statusConfig = {
	sent: {
		icon: Send,
		color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
		label: 'Sent',
	},
	accepted: {
		icon: CheckCircle,
		color: 'bg-green-500/10 text-green-700 dark:text-green-300 border-green-500/20',
		label: 'Accepted',
	},
	expired: {
		icon: Clock,
		color: 'bg-muted text-muted-foreground border-muted',
		label: 'Expired',
	},
	cancelled: {
		icon: XCircle,
		color: 'bg-red-500/10 text-red-700 dark:text-red-300 border-red-500/20',
		label: 'Cancelled',
	},
}

const roleConfig = {
	owner: { label: 'Property Owner', color: 'bg-purple-500/10 text-purple-700 dark:text-purple-300' },
	agent: { label: 'Agent', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300' },
	family: { label: 'Family Member', color: 'bg-green-500/10 text-green-700 dark:text-green-300' },
	guest: { label: 'Guest', color: 'bg-muted text-muted-foreground' },
}

function InvitationStatusBadge({ status }: { status: InvitationStatus }) {
	const config = statusConfig[status]
	const Icon = config.icon
	
	return (
		<Badge variant="outline" className={config.color}>
			<Icon className="w-3 h-3 mr-1" />
			{config.label}
		</Badge>
	)
}

function InvitationRoleBadge({ role }: { role: InvitationRole }) {
	const config = roleConfig[role]
	return (
		<Badge variant="outline" className={config.color}>
			{config.label}
		</Badge>
	)
}

function CreateInvitationDialog({ onInvitationCreated }: { onInvitationCreated: () => void }) {
	const [open, setOpen] = useState(false)
	const [loading, setLoading] = useState(false)
	const [formData, setFormData] = useState({
		email: '',
		role: 'owner' as InvitationRole,
		propertyIds: [] as string[],
		message: '',
	})

	const { properties } = useProperties()

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault()
		
		if (!formData.email.trim()) {
			toast.error('Email address is required')
			return
		}

		if (formData.propertyIds.length === 0) {
			toast.error('At least one property must be selected')
			return
		}

		setLoading(true)
		try {
			await InvitationsAPI.createInvitation({
				email: formData.email.trim(),
				role: formData.role,
				propertyIds: formData.propertyIds,
				message: formData.message.trim() || undefined,
			})

			toast.success('Invitation sent successfully!')
			setOpen(false)
			setFormData({
				email: '',
				role: 'owner',
				propertyIds: [],
				message: '',
			})
			onInvitationCreated()
		} catch (error) {
			toast.error(error instanceof Error ? error.message : 'Failed to send invitation')
		} finally {
			setLoading(false)
		}
	}

	const handlePropertyToggle = (propertyId: string) => {
		setFormData(prev => ({
			...prev,
			propertyIds: prev.propertyIds.includes(propertyId)
				? prev.propertyIds.filter(id => id !== propertyId)
				: [...prev.propertyIds, propertyId]
		}))
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				<Button className="gap-2">
					<Plus className="w-4 h-4" />
					Send Invitation
				</Button>
			</DialogTrigger>
			<DialogContent className="max-w-2xl">
				<DialogHeader>
					<DialogTitle>Send User Invitation</DialogTitle>
					<DialogDescription>
						Invite a new user to join the Malee Beach Community portal with specific roles and property access.
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit} className="space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="email">Email Address *</Label>
							<Input
								id="email"
								type="email"
								placeholder="user@example.com"
								value={formData.email}
								onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
								required
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="role">Role *</Label>
							<Select 
								value={formData.role} 
								onValueChange={(value) => setFormData(prev => ({ ...prev, role: value as InvitationRole }))}
							>
								<SelectTrigger>
									<SelectValue placeholder="Select role" />
								</SelectTrigger>
								<SelectContent>
									<SelectItem value="owner">Property Owner</SelectItem>
									<SelectItem value="agent">Agent</SelectItem>
									<SelectItem value="family">Family Member</SelectItem>
									<SelectItem value="guest">Guest</SelectItem>
								</SelectContent>
							</Select>
						</div>
					</div>

					<div className="space-y-2">
						<Label>Property Access *</Label>
						<div className="grid grid-cols-2 md:grid-cols-3 gap-2 p-4 border rounded-lg max-h-40 overflow-y-auto">
							{properties.map((property) => (
								<label 
									key={property.id} 
									className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
								>
									<input
										type="checkbox"
										checked={formData.propertyIds.includes(property.id)}
										onChange={() => handlePropertyToggle(property.id)}
										className="rounded"
									/>
									<span className="text-sm">{property.displayName}</span>
								</label>
							))}
						</div>
						{formData.propertyIds.length === 0 && (
							<p className="text-sm text-muted-foreground">Select at least one property</p>
						)}
					</div>

					<div className="space-y-2">
						<Label htmlFor="message">Personal Message (Optional)</Label>
						<Textarea
							id="message"
							placeholder="Add a personal welcome message..."
							value={formData.message}
							onChange={(e) => setFormData(prev => ({ ...prev, message: e.target.value }))}
							rows={3}
						/>
					</div>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={() => setOpen(false)}>
							Cancel
						</Button>
						<Button type="submit" disabled={loading}>
							{loading ? 'Sending...' : 'Send Invitation'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}

function InvitationActions({ 
	invitation, 
	onResend, 
	onCancel 
}: { 
	invitation: UserInvitation
	onResend: (id: string) => void
	onCancel: (id: string) => void
}) {
	const copyInvitationLink = () => {
		const link = `${window.location.origin}/invitation/accept/${invitation.token}`
		navigator.clipboard.writeText(link)
		toast.success('Invitation link copied to clipboard')
	}

	return (
		<DropdownMenu>
			<DropdownMenuTrigger asChild>
				<Button variant="ghost" size="sm">
					<MoreHorizontal className="w-4 h-4" />
				</Button>
			</DropdownMenuTrigger>
			<DropdownMenuContent align="end">
				{invitation.status === 'sent' && (
					<>
						<DropdownMenuItem onClick={copyInvitationLink}>
							<Copy className="w-4 h-4 mr-2" />
							Copy Link
						</DropdownMenuItem>
						<DropdownMenuItem onClick={() => onResend(invitation.id)}>
							<Send className="w-4 h-4 mr-2" />
							Resend
						</DropdownMenuItem>
						<DropdownMenuItem 
							onClick={() => onCancel(invitation.id)}
							className="text-red-600"
						>
							<Trash2 className="w-4 h-4 mr-2" />
							Cancel
						</DropdownMenuItem>
					</>
				)}
				{invitation.status === 'expired' && (
					<DropdownMenuItem onClick={() => onResend(invitation.id)}>
						<Send className="w-4 h-4 mr-2" />
						Resend
					</DropdownMenuItem>
				)}
			</DropdownMenuContent>
		</DropdownMenu>
	)
}

export function UserInvitationsPage() {
	const [invitations, setInvitations] = useState<UserInvitation[]>([])
	const [loading, setLoading] = useState(true)
	const { properties } = useProperties()

	const loadInvitations = useCallback(async () => {
		try {
			const data = await InvitationsAPI.getAllInvitations()
			setInvitations(data)
		} catch (error) {
			toast.error('Failed to load invitations')
			console.error('Error loading invitations:', error)
		} finally {
			setLoading(false)
		}
	}, [])

	useEffect(() => {
		loadInvitations()
	}, [loadInvitations])

	const handleResend = async (invitationId: string) => {
		try {
			const updatedInvitation = await InvitationsAPI.resendInvitation(invitationId)
			if (updatedInvitation) {
				toast.success('Invitation resent successfully')
				loadInvitations()
			} else {
				toast.error('Failed to resend invitation')
			}
		} catch {
			toast.error('Failed to resend invitation')
		}
	}

	const handleCancel = async (invitationId: string) => {
		try {
			const success = await InvitationsAPI.cancelInvitation(invitationId)
			if (success) {
				toast.success('Invitation cancelled')
				loadInvitations()
			} else {
				toast.error('Failed to cancel invitation')
			}
		} catch {
			toast.error('Failed to cancel invitation')
		}
	}

	const getPropertyNames = (propertyIds: string[]) => {
		return propertyIds
			.map(id => properties.find(p => p.id === id)?.displayName || id)
			.join(', ')
	}

	const getInvitationStats = () => {
		const stats = {
			total: invitations.length,
			sent: invitations.filter(inv => inv.status === 'sent').length,
			accepted: invitations.filter(inv => inv.status === 'accepted').length,
			expired: invitations.filter(inv => inv.status === 'expired').length,
		}
		return stats
	}

	const stats = getInvitationStats()

	if (loading) {
		return (
			<div className="space-y-6">
				<div className="flex justify-between items-center">
					<div>
						<h1 className="text-2xl font-bold">User Invitations</h1>
						<p className="text-muted-foreground">Manage user invitations and access</p>
					</div>
				</div>
				<div className="flex justify-center items-center h-64">
					<div className="text-center">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
						<p className="text-muted-foreground">Loading invitations...</p>
					</div>
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-6">
			<div className="flex justify-between items-center">
				<div>
					<h1 className="text-2xl font-bold">User Invitations</h1>
					<p className="text-muted-foreground">Manage user invitations and access to the portal</p>
				</div>
				<CreateInvitationDialog onInvitationCreated={loadInvitations} />
			</div>

			{/* Stats Cards */}
			<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center space-x-2">
							<Users className="w-5 h-5 text-blue-600" />
							<div>
								<p className="text-sm text-muted-foreground">Total</p>
								<p className="text-2xl font-bold">{stats.total}</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center space-x-2">
							<Send className="w-5 h-5 text-blue-600" />
							<div>
								<p className="text-sm text-muted-foreground">Pending</p>
								<p className="text-2xl font-bold">{stats.sent}</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center space-x-2">
							<CheckCircle className="w-5 h-5 text-green-600" />
							<div>
								<p className="text-sm text-muted-foreground">Accepted</p>
								<p className="text-2xl font-bold">{stats.accepted}</p>
							</div>
						</div>
					</CardContent>
				</Card>
				<Card>
					<CardContent className="p-4">
						<div className="flex items-center space-x-2">
							<Clock className="w-5 h-5 text-gray-600" />
							<div>
								<p className="text-sm text-muted-foreground">Expired</p>
								<p className="text-2xl font-bold">{stats.expired}</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Invitations Table */}
			<Card>
				<CardHeader>
					<CardTitle>Invitations</CardTitle>
					<CardDescription>
						All user invitations and their current status
					</CardDescription>
				</CardHeader>
				<CardContent>
					{invitations.length === 0 ? (
						<div className="text-center py-12">
							<Mail className="w-12 h-12 text-gray-400 mx-auto mb-4" />
							<h3 className="text-lg font-medium text-gray-900 mb-2">No invitations yet</h3>
							<p className="text-gray-500 mb-4">Start by sending your first user invitation.</p>
							<CreateInvitationDialog onInvitationCreated={loadInvitations} />
						</div>
					) : (
						<div className="overflow-x-auto">
							<Table>
								<TableHeader>
									<TableRow>
										<TableHead>Email</TableHead>
										<TableHead>Role</TableHead>
										<TableHead>Properties</TableHead>
										<TableHead>Status</TableHead>
										<TableHead>Sent</TableHead>
										<TableHead>Expires</TableHead>
										<TableHead className="w-[50px]"></TableHead>
									</TableRow>
								</TableHeader>
								<TableBody>
									{invitations.map((invitation) => (
										<TableRow key={invitation.id}>
											<TableCell>
												<div>
													<div className="font-medium">{invitation.email}</div>
													{invitation.message && (
														<div className="text-xs text-muted-foreground mt-1 max-w-xs truncate">
															{invitation.message}
														</div>
													)}
												</div>
											</TableCell>
											<TableCell>
												<InvitationRoleBadge role={invitation.role} />
											</TableCell>
											<TableCell>
												<div className="text-sm">
													{getPropertyNames(invitation.propertyIds)}
												</div>
											</TableCell>
											<TableCell>
												<InvitationStatusBadge status={invitation.status} />
											</TableCell>
											<TableCell>
												<div className="text-sm text-muted-foreground">
													{invitation.sentAt.toLocaleDateString()}
												</div>
											</TableCell>
											<TableCell>
												<div className={cn(
													"text-sm",
													invitation.expiresAt < new Date() && invitation.status === 'sent'
														? "text-red-600 font-medium"
														: "text-muted-foreground"
												)}>
													{invitation.expiresAt.toLocaleDateString()}
												</div>
											</TableCell>
											<TableCell>
												<InvitationActions
													invitation={invitation}
													onResend={handleResend}
													onCancel={handleCancel}
												/>
											</TableCell>
										</TableRow>
									))}
								</TableBody>
							</Table>
						</div>
					)}
				</CardContent>
			</Card>
		</div>
	)
}

export default UserInvitationsPage