import React, { useState } from 'react'
import { 
	Dialog, 
	DialogContent, 
	DialogDescription, 
	DialogFooter, 
	DialogHeader, 
	DialogTitle 
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { 
	Lock, 
	AlertTriangle, 
	Copy, 
	Mail, 
	CheckCircle,
	Info
} from 'lucide-react'
import { 
	PolicyEvaluationResult, 
	PermissionType, 
	formatPermissionName, 
	getPermissionDescription 
} from '@/lib/permissions/types'
import { cn } from '@/lib/utils'

interface PermissionDeniedDialogProps {
	open: boolean
	onOpenChange: (open: boolean) => void
	result: PolicyEvaluationResult
	action?: string
	resourceName?: string
	onRequestPermission?: (request: PermissionRequest) => void
}

interface PermissionRequest {
	missingPermissions: PermissionType[]
	action: string
	resourceName?: string
	reason: string
	message: string
}

export function PermissionDeniedDialog({
	open,
	onOpenChange,
	result,
	action = 'perform this action',
	resourceName,
	onRequestPermission
}: PermissionDeniedDialogProps) {
	const [copied, setCopied] = useState(false)
	const [customMessage, setCustomMessage] = useState('')
	const [showCustomMessage, setShowCustomMessage] = useState(false)

	// Generate permission request message
	const generateRequestMessage = (includeCustom = false) => {
		const permissionList = result.missingPermissions
			.map(p => `• ${formatPermissionName(p)}: ${getPermissionDescription(p)}`)
			.join('\n')

		const context = resourceName ? ` for ${resourceName}` : ''
		
		let message = `Permission Request

I need access to ${action}${context}.

Missing Permissions:
${permissionList}

Reason: ${result.reason || 'Access denied'}

${includeCustom && customMessage ? `Additional Context:\n${customMessage}\n\n` : ''}Please grant these permissions so I can complete this task.`

		return message
	}

	const handleCopyRequest = async () => {
		const message = generateRequestMessage(true)
		try {
			await navigator.clipboard.writeText(message)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch (error) {
			console.error('Failed to copy to clipboard:', error)
		}
	}

	const handleSendRequest = () => {
		if (!onRequestPermission) return

		const request: PermissionRequest = {
			missingPermissions: result.missingPermissions,
			action,
			resourceName,
			reason: result.reason || 'Access denied',
			message: generateRequestMessage(true)
		}

		onRequestPermission(request)
		onOpenChange(false)
	}

	const getFailureHierarchy = () => {
		// Group failures by path depth for better visualization
		const pathGroups: Record<number, typeof result.failedAssertions> = {}
		
		result.failedAssertions.forEach(failure => {
			const depth = failure.path.length
			if (!pathGroups[depth]) pathGroups[depth] = []
			pathGroups[depth].push(failure)
		})

		return pathGroups
	}

	const pathGroups = getFailureHierarchy()

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center space-x-2">
						<Lock className="w-5 h-5 text-red-500" />
						<span>Access Denied</span>
					</DialogTitle>
					<DialogDescription>
						You don't have the required permissions to {action}
						{resourceName && ` for ${resourceName}`}
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-6">
					{/* Main Error Card */}
					<Card className="border-red-200 bg-red-50/30">
						<CardContent className="p-4">
							<div className="flex items-start space-x-3">
								<AlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
								<div className="flex-1">
									<p className="font-medium text-red-900">
										{result.reason || 'Insufficient permissions'}
									</p>
									<p className="text-sm text-red-700 mt-1">
										Contact your administrator to request the necessary permissions.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>

					{/* Missing Permissions */}
					{result.missingPermissions.length > 0 && (
						<Card>
							<CardContent className="p-4">
								<h3 className="font-medium mb-3 flex items-center space-x-2">
									<Info className="w-4 h-4" />
									<span>Required Permissions</span>
								</h3>
								<div className="space-y-3">
									{result.missingPermissions.map(permission => (
										<div 
											key={permission} 
											className="flex items-start justify-between p-3 bg-gray-50 rounded-lg"
										>
											<div className="flex-1">
												<p className="font-medium text-sm">
													{formatPermissionName(permission)}
												</p>
												<p className="text-xs text-muted-foreground mt-1">
													{getPermissionDescription(permission)}
												</p>
											</div>
											<Badge variant="secondary" className="ml-2">
												Missing
											</Badge>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					)}

					{/* Policy Failure Details (for debugging) */}
					{result.failedAssertions.length > 0 && process.env.NODE_ENV === 'development' && (
						<Card>
							<CardContent className="p-4">
								<h3 className="font-medium mb-3 text-xs uppercase tracking-wide text-muted-foreground">
									Policy Evaluation Details
								</h3>
								<div className="space-y-2">
									{Object.entries(pathGroups).map(([depth, failures]) => (
										<div key={depth} className="space-y-1">
											{failures.map((failure, idx) => (
												<div 
													key={idx}
													className={cn(
														"text-xs p-2 rounded border-l-2",
														parseInt(depth) === 0 ? "border-red-300 bg-red-50" : "border-gray-300 bg-gray-50"
													)}
												>
													<p className="font-mono text-muted-foreground">
														{failure.path.join(' → ') || 'root'}
													</p>
													<p>{failure.reason}</p>
												</div>
											))}
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					)}

					{/* Request Actions */}
					<Card>
						<CardContent className="p-4">
							<h3 className="font-medium mb-3">Request Permissions</h3>
							
							{!showCustomMessage ? (
								<div className="space-y-3">
									<p className="text-sm text-muted-foreground">
										You can copy the permission request details or send them directly to an administrator.
									</p>
									<div className="flex space-x-2">
										<Button 
											variant="outline" 
											size="sm"
											onClick={handleCopyRequest}
											className="flex items-center space-x-1"
										>
											{copied ? (
												<>
													<CheckCircle className="w-3 h-3" />
													<span>Copied!</span>
												</>
											) : (
												<>
													<Copy className="w-3 h-3" />
													<span>Copy Request</span>
												</>
											)}
										</Button>
										
										{onRequestPermission && (
											<Button 
												variant="outline" 
												size="sm"
												onClick={handleSendRequest}
												className="flex items-center space-x-1"
											>
												<Mail className="w-3 h-3" />
												<span>Send Request</span>
											</Button>
										)}
										
										<Button 
											variant="ghost" 
											size="sm"
											onClick={() => setShowCustomMessage(true)}
										>
											Add Message
										</Button>
									</div>
								</div>
							) : (
								<div className="space-y-3">
									<div>
										<Label htmlFor="custom-message" className="text-sm">
											Additional Context (Optional)
										</Label>
										<Textarea
											id="custom-message"
											placeholder="Add any additional context about why you need these permissions..."
											value={customMessage}
											onChange={(e) => setCustomMessage(e.target.value)}
											rows={3}
											className="mt-1"
										/>
									</div>
									<div className="flex space-x-2">
										<Button 
											variant="outline" 
											size="sm"
											onClick={handleCopyRequest}
											className="flex items-center space-x-1"
										>
											{copied ? (
												<>
													<CheckCircle className="w-3 h-3" />
													<span>Copied!</span>
												</>
											) : (
												<>
													<Copy className="w-3 h-3" />
													<span>Copy Request</span>
												</>
											)}
										</Button>
										
										{onRequestPermission && (
											<Button 
												variant="outline" 
												size="sm"
												onClick={handleSendRequest}
												className="flex items-center space-x-1"
											>
												<Mail className="w-3 h-3" />
												<span>Send Request</span>
											</Button>
										)}
										
										<Button 
											variant="ghost" 
											size="sm"
											onClick={() => setShowCustomMessage(false)}
										>
											Cancel
										</Button>
									</div>
								</div>
							)}
						</CardContent>
					</Card>

					{/* Help Information */}
					<Card className="border-blue-200 bg-blue-50/30">
						<CardContent className="p-4">
							<div className="flex items-start space-x-3">
								<Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
								<div>
									<p className="font-medium text-blue-900">About Permissions</p>
									<p className="text-sm text-blue-700 mt-1">
										Permissions control what actions you can perform in the system. 
										They are assigned based on your role and the specific resources you need access to. 
										Contact an administrator if you believe you should have access to this functionality.
									</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				<DialogFooter>
					<Button 
						variant="outline" 
						onClick={() => onOpenChange(false)}
					>
						Close
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}