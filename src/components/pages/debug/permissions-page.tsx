import { AlertTriangle, CheckCircle, Code, Eye, Shield, XCircle } from 'lucide-react'
import { useState } from 'react'
import { PermissionDeniedDialog } from '@/components/permissions/permission-denied-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { evaluatePermission, tracePermissionEvaluation } from '@/lib/permissions/evaluator'
import { PA } from '@/lib/permissions/parser'
import type { PermissionType, PolicyAssertion, PolicyContext, UserPermission } from '@/lib/permissions/types'

// biome-ignore lint/suspicious/noExplicitAny: Debug page - type flexibility needed for debugging tools
// biome-ignore lint/suspicious/noArrayIndexKey: Debug page - static demo data doesn't need stable keys
export const displayName = 'Debug Permissions Page'
export const description = 'A page to test and debug the Policy-Based Access Control (PBAC) system'
export const icon = Shield

const mockUserPermissions: UserPermission[] = [
	{
		id: 'perm-1',
		userId: 'user-1',
		permission: 'can-view-property',
		context: { type: 'property', propertyId: 'E9' },
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		notBefore: new Date('2024-01-01'),
		notAfter: new Date('2026-01-01'),
	},
	{
		id: 'perm-2',
		userId: 'user-1',
		permission: 'can-view-invoices',
		context: { type: 'property', propertyId: 'E9' },
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
	},
	{
		id: 'perm-3',
		userId: 'user-1',
		permission: 'can-submit-work-orders',
		context: { type: 'global' },
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
	},
]

const mockAdminPermissions: UserPermission[] = [
	{
		id: 'admin-perm-1',
		userId: 'admin-1',
		permission: 'can-manage-permissions',
		context: { type: 'global' },
		grantedBy: 'system',
		grantedAt: new Date('2024-01-01'),
	},
	{
		id: 'admin-perm-2',
		userId: 'admin-1',
		permission: 'can-view-all-properties',
		context: { type: 'global' },
		grantedBy: 'system',
		grantedAt: new Date('2024-01-01'),
	},
]

const prebuiltPolicies = {
	'Simple Permission': PA.can('can-view-property'),
	'Admin Access': PA.can('can-manage-permissions'),
	'Work Order Management': PA.canManageWorkOrders(),
	'Property Management': PA.canManageProperty(),
	'Financial Access': PA.canAccessFinancials(),
	'Complex AND Logic': PA.all([PA.can('can-view-property'), PA.can('can-view-invoices')]),
	'Complex OR Logic': PA.some([
		PA.can('can-manage-permissions'),
		PA.all([PA.can('can-view-property'), PA.can('can-view-invoices')]),
	]),
}

export default function PermissionsDebugPage() {
	const [selectedUserType, setSelectedUserType] = useState<'user' | 'admin'>('user')
	const [selectedContext, setSelectedContext] = useState<'global' | 'property' | 'resource'>('property')
	const [selectedPolicy, setSelectedPolicy] = useState<keyof typeof prebuiltPolicies>('Simple Permission')
	const [customPolicy, setCustomPolicy] = useState('')
	const [showDialog, setShowDialog] = useState(false)
	// biome-ignore lint/suspicious/noExplicitAny: Debug page - dynamic evaluation results need flexible typing
	const [evaluationResult, setEvaluationResult] = useState<any>(null)
	// biome-ignore lint/suspicious/noExplicitAny: Debug page - dynamic trace results need flexible typing
	const [traceResult, setTraceResult] = useState<any>(null)

	const currentUserPermissions = selectedUserType === 'admin' ? mockAdminPermissions : mockUserPermissions

	const getCurrentContext = (): PolicyContext => {
		switch (selectedContext) {
			case 'global':
				return { type: 'global' }
			case 'property':
				return { type: 'property', propertyId: 'E9' }
			case 'resource':
				return {
					type: 'resource',
					resourceType: 'invoice',
					resourceId: 'inv-123',
					propertyId: 'E9',
				}
			default:
				return { type: 'global' }
		}
	}

	const getCurrentPolicy = (): PolicyAssertion => {
		if (customPolicy.trim()) {
			try {
				return JSON.parse(customPolicy)
			} catch (_e) {
				return PA.can('can-view-property')
			}
		}
		return prebuiltPolicies[selectedPolicy]
	}

	const handleEvaluate = () => {
		const policy = getCurrentPolicy()
		const context = getCurrentContext()

		const result = evaluatePermission(currentUserPermissions, policy, context)
		setEvaluationResult(result)

		const trace = tracePermissionEvaluation(currentUserPermissions, policy, context)
		setTraceResult(trace)
	}

	const handleShowDialog = () => {
		if (!evaluationResult) {
			handleEvaluate()
		}
		setShowDialog(true)
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div>
				<h1 className="text-3xl font-bold">Permission System Debug</h1>
				<p className="text-muted-foreground mt-2">Test and debug the Policy-Based Access Control (PBAC) system</p>
			</div>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
				{/* Configuration Panel */}
				<div className="space-y-4">
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<Shield className="w-5 h-5" />
								<span>Test Configuration</span>
							</CardTitle>
							<CardDescription>Configure the test scenario for permission evaluation</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							<div>
								<Label>User Type</Label>
								<Select
									value={selectedUserType}
									onValueChange={(value: 'user' | 'admin') => setSelectedUserType(value)}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="user">Regular User</SelectItem>
										<SelectItem value="admin">Admin User</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<div>
								<Label>Context</Label>
								<Select
									value={selectedContext}
									onValueChange={(value: 'global' | 'property' | 'resource') => setSelectedContext(value)}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="global">Global</SelectItem>
										<SelectItem value="property">Property (E9)</SelectItem>
										<SelectItem value="resource">Resource (Invoice)</SelectItem>
									</SelectContent>
								</Select>
							</div>

							<div>
								<Label>Policy to Test</Label>
								<Select
									value={selectedPolicy}
									onValueChange={(value: keyof typeof prebuiltPolicies) => setSelectedPolicy(value)}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{Object.keys(prebuiltPolicies).map(key => (
											<SelectItem key={key} value={key}>
												{key}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div>
								<Label>Custom Policy (JSON)</Label>
								<Textarea
									placeholder="Enter custom policy JSON or leave empty to use selected policy above"
									value={customPolicy}
									onChange={e => setCustomPolicy(e.target.value)}
									rows={4}
								/>
							</div>

							<div className="flex space-x-2">
								<Button onClick={handleEvaluate} className="flex-1">
									<Eye className="w-4 h-4 mr-2" />
									Evaluate Policy
								</Button>
								<Button
									variant="outline"
									onClick={handleShowDialog}
									disabled={!evaluationResult || evaluationResult.allowed}
								>
									<AlertTriangle className="w-4 h-4 mr-2" />
									Show Dialog
								</Button>
							</div>
						</CardContent>
					</Card>

					{/* Current User Permissions */}
					<Card>
						<CardHeader>
							<CardTitle>Current User Permissions</CardTitle>
							<CardDescription>{selectedUserType === 'admin' ? 'Admin' : 'Regular'} user permissions</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-2">
								{currentUserPermissions.map(perm => (
									<div key={perm.id} className="flex items-center justify-between p-2 bg-muted rounded">
										<div>
											<p className="font-medium text-sm">{perm.permission}</p>
											<p className="text-xs text-muted-foreground">
												{perm.context.type} {perm.context.type === 'property' ? `(${perm.context.propertyId})` : ''}
											</p>
										</div>
										<Badge variant="secondary">Active</Badge>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Results Panel */}
				<div className="space-y-4">
					{/* Evaluation Result */}
					{evaluationResult && (
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center space-x-2">
									{evaluationResult.allowed ? (
										<CheckCircle className="w-5 h-5 text-green-600" />
									) : (
										<XCircle className="w-5 h-5 text-red-600" />
									)}
									<span>Evaluation Result</span>
								</CardTitle>
							</CardHeader>
							<CardContent className="space-y-4">
								<div className="flex items-center space-x-2">
									<Badge variant={evaluationResult.allowed ? 'default' : 'destructive'}>
										{evaluationResult.allowed ? 'ALLOWED' : 'DENIED'}
									</Badge>
								</div>

								{evaluationResult.reason && (
									<div>
										<Label className="text-sm font-medium">Reason</Label>
										<p className="text-sm text-muted-foreground">{evaluationResult.reason}</p>
									</div>
								)}

								{evaluationResult.missingPermissions.length > 0 && (
									<div>
										<Label className="text-sm font-medium">Missing Permissions</Label>
										<div className="space-y-1">
											{evaluationResult.missingPermissions.map((perm: PermissionType) => (
												<Badge key={perm} variant="outline" className="text-xs">
													{perm}
												</Badge>
											))}
										</div>
									</div>
								)}

								{evaluationResult.failedAssertions.length > 0 && (
									<div>
										<Label className="text-sm font-medium">Failed Assertions</Label>
										<div className="space-y-1">
											{/* biome-ignore lint/suspicious/noExplicitAny: Debug page - dynamic assertion failure structure */}
											{/* biome-ignore lint/suspicious/noArrayIndexKey: Debug page - static debug output doesn't need stable keys */}
											{evaluationResult.failedAssertions.map((failure: any, idx: number) => (
												<div key={idx} className="text-xs p-2 bg-muted rounded">
													<p className="font-mono text-muted-foreground">{failure.path.join(' → ') || 'root'}</p>
													<p>{failure.reason}</p>
												</div>
											))}
										</div>
									</div>
								)}
							</CardContent>
						</Card>
					)}

					{/* Trace Result */}
					{traceResult && (
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center space-x-2">
									<Code className="w-5 h-5" />
									<span>Evaluation Trace</span>
								</CardTitle>
								<CardDescription>Step-by-step evaluation process</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-1">
									{/* biome-ignore lint/suspicious/noArrayIndexKey: Debug page - static trace output doesn't need stable keys */}
								{traceResult.trace.map((step: string, idx: number) => (
										<div key={idx} className="text-xs font-mono p-1 bg-muted rounded">
											{step}
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					)}

					{/* Policy JSON */}
					<Card>
						<CardHeader>
							<CardTitle className="flex items-center space-x-2">
								<Code className="w-5 h-5" />
								<span>Current Policy JSON</span>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<pre className="text-xs bg-muted p-4 rounded overflow-auto">
								{JSON.stringify(getCurrentPolicy(), null, 2)}
							</pre>
						</CardContent>
					</Card>
				</div>
			</div>

			{/* Permission Denied Dialog */}
			{evaluationResult && (
				<PermissionDeniedDialog
					open={showDialog}
					onOpenChange={setShowDialog}
					result={evaluationResult}
					action="access this debug feature"
					resourceName="Permission Debug Page"
					onRequestPermission={request => {
						console.log('Permission request:', request)
						alert('Permission request logged to console')
					}}
				/>
			)}
		</div>
	)
}
