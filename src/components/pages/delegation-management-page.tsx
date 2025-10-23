import { AlertTriangle, CheckCircle, Clock, Eye, Plus, Shield, Users, XCircle } from 'lucide-react'
import { useCallback, useEffect, useId, useState } from 'react'
import { toast } from 'sonner'
import {
	type Delegation,
	type DelegationStatus,
	type DelegationTemplate,
	type DelegationType,
	delegationsAPI,
} from '../../lib/api/delegations'
import { useProperties } from '../../lib/stores/app-store'
import { PageWrapper } from '../layout/page-wrapper'
import { Badge } from '../ui/badge'
import { Button } from '../ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { Switch } from '../ui/switch'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Textarea } from '../ui/textarea'

interface CreateDelegationData {
	delegatedToEmail: string
	delegatedToName: string
	templateId: string
	hasEndDate: boolean
	endDate?: Date
	notes?: string
}

// Helper functions - moved to module level for performance
function getDelegationTypeIcon(type: DelegationType) {
	switch (type) {
		case 'family':
			return <Users className="h-4 w-4" />
		case 'agent':
			return <Shield className="h-4 w-4" />
		case 'temporary':
			return <Clock className="h-4 w-4" />
	}
}

function getDelegationTypeColor(type: DelegationType) {
	switch (type) {
		case 'family':
			return 'bg-blue-100 text-blue-800'
		case 'agent':
			return 'bg-green-100 text-green-800'
		case 'temporary':
			return 'bg-orange-100 text-orange-800'
	}
}

function getStatusIcon(status: DelegationStatus) {
	switch (status) {
		case 'active':
			return <CheckCircle className="h-4 w-4 text-green-600" />
		case 'pending':
			return <Clock className="h-4 w-4 text-yellow-600" />
		case 'expired':
		case 'revoked':
			return <XCircle className="h-4 w-4 text-red-600" />
	}
}

function getStatusColor(status: DelegationStatus) {
	switch (status) {
		case 'active':
			return 'bg-green-100 text-green-800'
		case 'pending':
			return 'bg-yellow-100 text-yellow-800'
		case 'expired':
			return 'bg-gray-100 text-gray-800'
		case 'revoked':
			return 'bg-red-100 text-red-800'
	}
}

function isExpiring(delegation: Delegation): boolean {
	if (!delegation.endDate) return false
	const daysUntilExpiry = Math.ceil((delegation.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
	return daysUntilExpiry <= 7 && daysUntilExpiry > 0
}

// DelegationCard component - moved to module level to prevent recreation on every render
function DelegationCard({
	delegation,
	onRevoke,
}: {
	delegation: Delegation
	onRevoke: (delegationId: string, delegatedToName: string) => void
}) {
	const isExpiringWarning = isExpiring(delegation)

	return (
		<Card className={isExpiringWarning ? 'border-orange-200 bg-orange-50/30' : ''}>
			<CardHeader className="pb-3">
				<div className="flex items-start justify-between">
					<div className="space-y-2">
						<div className="flex items-center gap-2">
							<CardTitle className="text-lg">{delegation.delegatedToName}</CardTitle>
							{getStatusIcon(delegation.status)}
						</div>
						<div className="flex items-center gap-2">
							<Badge className={getDelegationTypeColor(delegation.delegationType)}>
								{getDelegationTypeIcon(delegation.delegationType)}
								<span className="ml-1 capitalize">{delegation.delegationType}</span>
							</Badge>
							<Badge variant="outline" className={getStatusColor(delegation.status)}>
								{delegation.status}
							</Badge>
							{isExpiringWarning && (
								<Badge variant="outline" className="bg-orange-100 text-orange-800">
									<AlertTriangle className="h-3 w-3 mr-1" />
									Expiring Soon
								</Badge>
							)}
						</div>
					</div>
					<div className="text-right text-xs text-muted-foreground">
						<div>Property: {delegation.propertyId}</div>
						<div>Since: {delegation.startDate.toLocaleDateString()}</div>
						{delegation.endDate && <div>Until: {delegation.endDate.toLocaleDateString()}</div>}
					</div>
				</div>
			</CardHeader>
			<CardContent className="space-y-3">
				<div>
					<p className="text-sm font-medium mb-1">Contact</p>
					<p className="text-sm text-muted-foreground">{delegation.delegatedToEmail}</p>
				</div>

				<div>
					<p className="text-sm font-medium mb-1">Permissions</p>
					<div className="flex flex-wrap gap-1">
						{delegation.permissions.map(permission => (
							<Badge key={permission} variant="outline" className="text-xs">
								{permission.replace('_', ' ')}
							</Badge>
						))}
					</div>
				</div>

				{delegation.notes && (
					<div>
						<p className="text-sm font-medium mb-1">Notes</p>
						<p className="text-sm text-muted-foreground">{delegation.notes}</p>
					</div>
				)}

				{delegation.lastAccessedAt && (
					<div className="text-xs text-muted-foreground">
						Last accessed: {delegation.lastAccessedAt.toLocaleDateString()}
					</div>
				)}
			</CardContent>
			{delegation.status === 'active' && (
				<CardFooter className="pt-0">
					<div className="flex gap-2 w-full">
						<Button
							variant="outline"
							size="sm"
							onClick={() => {
								// TODO: Implement edit delegation
								console.log('Edit delegation:', delegation.id)
							}}
						>
							<Eye className="h-4 w-4 mr-1" />
							View Details
						</Button>
						<Button variant="destructive" size="sm" onClick={() => onRevoke(delegation.id, delegation.delegatedToName)}>
							<XCircle className="h-4 w-4 mr-1" />
							Revoke Access
						</Button>
					</div>
				</CardFooter>
			)}
		</Card>
	)
}

export default function DelegationManagementPage() {
	const [delegations, setDelegations] = useState<Delegation[]>([])
	const [templates, setTemplates] = useState<DelegationTemplate[]>([])
	const [expiringDelegations, setExpiringDelegations] = useState<Delegation[]>([])
	const [loading, setLoading] = useState(true)
	const [showCreateDialog, setShowCreateDialog] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [selectedTab, setSelectedTab] = useState('active')

	const { currentProperty } = useProperties()

	// Form state for creating delegations
	const [formData, setFormData] = useState<CreateDelegationData>({
		delegatedToEmail: '',
		delegatedToName: '',
		templateId: '',
		hasEndDate: false,
	})

	// Generate unique IDs for form fields
	const emailId = useId()
	const nameId = useId()
	const hasEndDateId = useId()
	const endDateId = useId()
	const notesId = useId()

	const loadData = useCallback(
		async function loadData() {
			try {
				setLoading(true)
				const [delegationsData, templatesData, expiringData] = await Promise.all([
					delegationsAPI.getDelegations(currentProperty?.id),
					delegationsAPI.getDelegationTemplates(),
					delegationsAPI.getExpiringDelegations(7),
				])

				setDelegations(delegationsData)
				setTemplates(templatesData)
				setExpiringDelegations(expiringData)
			} catch {
				toast.error('Error loading delegations. Please try again later.')
			} finally {
				setLoading(false)
			}
		},
		[currentProperty],
	)

	useEffect(() => {
		loadData()
	}, [loadData])

	async function handleCreateDelegation() {
		if (!currentProperty) return

		if (!formData.delegatedToEmail.trim() || !formData.delegatedToName.trim() || !formData.templateId) {
			toast.error('Please provide email, name, and delegation type.')
			return
		}

		try {
			setIsSubmitting(true)

			await delegationsAPI.createDelegation(
				currentProperty.id,
				formData.delegatedToEmail,
				formData.delegatedToName,
				formData.templateId,
				undefined, // Use template permissions
				new Date(), // Start now
				formData.hasEndDate ? formData.endDate : undefined,
				formData.notes,
			)

			toast.success(`Access granted to ${formData.delegatedToName}. They will receive an email notification.`)

			setShowCreateDialog(false)
			setFormData({
				delegatedToEmail: '',
				delegatedToName: '',
				templateId: '',
				hasEndDate: false,
			})

			// Reload data
			loadData()
		} catch {
			toast.error('Error creating delegation. Please try again later.')
		} finally {
			setIsSubmitting(false)
		}
	}

	async function handleRevokeDelegation(delegationId: string, delegatedToName: string) {
		try {
			await delegationsAPI.revokeDelegation(delegationId, 'Revoked by property owner')

			toast.success(`${delegatedToName}'s access has been revoked.`)

			// Reload data
			loadData()
		} catch {
			toast.error('Error revoking access. Please try again later.')
		}
	}

	const activeDelegations = delegations.filter(d => d.status === 'active')
	const inactiveDelegations = delegations.filter(d => d.status !== 'active')

	return (
		<PageWrapper title="Delegation Management">
			<div className="space-y-6">
				{/* Header with create button */}
				<div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div className="space-y-1">
						<p className="text-sm text-muted-foreground">
							Manage who can access your property information and perform actions on your behalf.
						</p>
					</div>

					<Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
						<DialogTrigger asChild>
							<Button>
								<Plus className="h-4 w-4 mr-2" />
								Grant Access
							</Button>
						</DialogTrigger>
						<DialogContent className="sm:max-w-[500px]">
							<DialogHeader>
								<DialogTitle>Grant Property Access</DialogTitle>
								<DialogDescription>
									Give someone access to manage your property with specific permissions.
								</DialogDescription>
							</DialogHeader>
							<div className="space-y-4">
								<div className="space-y-2">
									<Label htmlFor={emailId}>Email Address</Label>
									<Input
										id={emailId}
										type="email"
										value={formData.delegatedToEmail}
										onChange={e => setFormData(prev => ({ ...prev, delegatedToEmail: e.target.value }))}
										placeholder="person@example.com"
									/>
								</div>

								<div className="space-y-2">
									<Label htmlFor={nameId}>Full Name</Label>
									<Input
										id={nameId}
										value={formData.delegatedToName}
										onChange={e => setFormData(prev => ({ ...prev, delegatedToName: e.target.value }))}
										placeholder="Enter their full name"
									/>
								</div>

								<div className="space-y-2">
									<Label htmlFor="template">Access Level</Label>
									<Select
										value={formData.templateId}
										onValueChange={value => setFormData(prev => ({ ...prev, templateId: value }))}
									>
										<SelectTrigger>
											<SelectValue placeholder="Select access level">
												{formData.templateId &&
													(() => {
														const selectedTemplate = templates.find(t => t.id === formData.templateId)
														return (
															selectedTemplate && (
																<div className="flex items-center gap-2">
																	{getDelegationTypeIcon(selectedTemplate.delegationType)}
																	<span className="font-medium">{selectedTemplate.name}</span>
																</div>
															)
														)
													})()}
											</SelectValue>
										</SelectTrigger>
										<SelectContent>
											{templates.map(template => (
												<SelectItem key={template.id} value={template.id}>
													<div className="flex items-center gap-2">
														{getDelegationTypeIcon(template.delegationType)}
														<div>
															<div className="font-medium">{template.name}</div>
															<div className="text-xs text-muted-foreground">{template.description}</div>
														</div>
													</div>
												</SelectItem>
											))}
										</SelectContent>
									</Select>
								</div>

								<div className="space-y-3">
									<div className="flex items-center space-x-2">
										<Switch
											id={hasEndDateId}
											checked={formData.hasEndDate}
											onCheckedChange={checked =>
												setFormData(prev => ({
													...prev,
													hasEndDate: checked,
													endDate: checked ? new Date() : undefined,
												}))
											}
										/>
										<Label htmlFor={hasEndDateId}>Set expiration date</Label>
									</div>

									{formData.hasEndDate && (
										<div className="space-y-2">
											<Label htmlFor={endDateId}>Expires On</Label>
											<Input
												id={endDateId}
												type="date"
												value={formData.endDate?.toISOString().split('T')[0] || ''}
												onChange={e =>
													setFormData(prev => ({
														...prev,
														endDate: new Date(e.target.value),
													}))
												}
												min={new Date().toISOString().split('T')[0]}
											/>
										</div>
									)}
								</div>

								<div className="space-y-2">
									<Label htmlFor={notesId}>Notes (Optional)</Label>
									<Textarea
										id={notesId}
										value={formData.notes || ''}
										onChange={e => setFormData(prev => ({ ...prev, notes: e.target.value }))}
										placeholder="Add any additional notes or instructions..."
										rows={2}
									/>
								</div>

								<div className="flex justify-end gap-3">
									<Button variant="outline" onClick={() => setShowCreateDialog(false)} disabled={isSubmitting}>
										Cancel
									</Button>
									<Button onClick={handleCreateDelegation} disabled={isSubmitting}>
										{isSubmitting ? 'Granting Access...' : 'Grant Access'}
									</Button>
								</div>
							</div>
						</DialogContent>
					</Dialog>
				</div>

				{/* Expiring delegations warning */}
				{expiringDelegations.length > 0 && (
					<Card className="border-orange-200 bg-orange-50/30">
						<CardHeader>
							<CardTitle className="flex items-center gap-2 text-orange-800">
								<AlertTriangle className="h-5 w-5" />
								Expiring Access
							</CardTitle>
							<CardDescription>
								{expiringDelegations.length} delegation{expiringDelegations.length !== 1 ? 's' : ''} will expire within
								7 days
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-2">
								{expiringDelegations.map(delegation => (
									<div key={delegation.id} className="flex items-center justify-between p-2 bg-white rounded border">
										<div>
											<p className="font-medium">{delegation.delegatedToName}</p>
											<p className="text-sm text-muted-foreground">
												Expires {delegation.endDate?.toLocaleDateString()}
											</p>
										</div>
										<Button variant="outline" size="sm">
											Extend Access
										</Button>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				)}

				{loading ? (
					<div className="text-center py-8">Loading delegations...</div>
				) : (
					<Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
						<TabsList className="grid w-full grid-cols-2">
							<TabsTrigger value="active">Active ({activeDelegations.length})</TabsTrigger>
							<TabsTrigger value="inactive">Inactive ({inactiveDelegations.length})</TabsTrigger>
						</TabsList>

						<TabsContent value="active" className="space-y-4">
							{activeDelegations.length === 0 ? (
								<Card>
									<CardContent className="text-center py-8">
										<Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
										<h3 className="text-lg font-semibold mb-2">No active delegations</h3>
										<p className="text-muted-foreground mb-4">
											Grant access to family members or agents to help manage your property.
										</p>
										<Button onClick={() => setShowCreateDialog(true)}>
											<Plus className="h-4 w-4 mr-2" />
											Grant Access
										</Button>
									</CardContent>
								</Card>
							) : (
								<div className="grid gap-4 md:grid-cols-2">
									{activeDelegations.map(delegation => (
										<DelegationCard key={delegation.id} delegation={delegation} onRevoke={handleRevokeDelegation} />
									))}
								</div>
							)}
						</TabsContent>

						<TabsContent value="inactive" className="space-y-4">
							{inactiveDelegations.length === 0 ? (
								<Card>
									<CardContent className="text-center py-8">
										<h3 className="text-lg font-semibold mb-2">No inactive delegations</h3>
										<p className="text-muted-foreground">Expired or revoked access will appear here.</p>
									</CardContent>
								</Card>
							) : (
								<div className="grid gap-4 md:grid-cols-2">
									{inactiveDelegations.map(delegation => (
										<DelegationCard key={delegation.id} delegation={delegation} onRevoke={handleRevokeDelegation} />
									))}
								</div>
							)}
						</TabsContent>
					</Tabs>
				)}
			</div>
		</PageWrapper>
	)
}
