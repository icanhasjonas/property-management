import React, { useState, useEffect } from 'react'
import { useParams } from '@tanstack/react-router'
import { 
	PolicyAssertion, 
	PolicyContext, 
	UserPermission,
	PolicyEvaluationResult
} from '@/lib/permissions/types'
import { evaluatePermission } from '@/lib/permissions/evaluator'
import { PermissionDeniedDialog } from '@/components/permissions/permission-denied-dialog'

interface PermissionRouteGuardProps {
	/** Policy assertion that must be satisfied to access this route */
	requiredPolicy: PolicyAssertion
	
	/** Context for permission evaluation - if not provided, will try to extract from route params */
	context?: PolicyContext
	
	/** User permissions - in real implementation this would come from auth context */
	userPermissions?: UserPermission[]
	
	/** Children to render if permissions are satisfied */
	children: React.ReactNode
	
	/** Action description for the permission dialog */
	action?: string
	
	/** Resource name for the permission dialog */
	resourceName?: string
	
	/** Custom fallback component to show instead of dialog */
	fallback?: React.ReactNode
	
	/** Callback when permission request is sent */
	onRequestPermission?: (request: any) => void
}

/**
 * Route guard component that checks policy assertions before rendering children
 * Integrates with React Router and shows permission denied dialog on failure
 */
export function PermissionRouteGuard({
	requiredPolicy,
	context,
	userPermissions = [], // In real implementation this would come from auth context
	children,
	action = 'access this page',
	resourceName,
	fallback,
	onRequestPermission
}: PermissionRouteGuardProps) {
	const params = useParams()
	const [evaluationResult, setEvaluationResult] = useState<PolicyEvaluationResult | null>(null)
	const [showPermissionDialog, setShowPermissionDialog] = useState(false)

	// Determine the evaluation context
	const evaluationContext: PolicyContext | undefined = context || deriveContextFromRoute(params)

	useEffect(() => {
		// Evaluate the policy assertion
		const result = evaluatePermission(userPermissions, requiredPolicy, evaluationContext)
		setEvaluationResult(result)
		
		// Show dialog if access is denied
		if (!result.allowed) {
			setShowPermissionDialog(true)
		}
	}, [userPermissions, requiredPolicy, evaluationContext])

	// If still evaluating, show loading
	if (!evaluationResult) {
		return (
			<div className="flex items-center justify-center min-h-screen">
				<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
			</div>
		)
	}

	// If permission check passed, render children
	if (evaluationResult.allowed) {
		return <>{children}</>
	}

	// If custom fallback is provided, use it
	if (fallback) {
		return <>{fallback}</>
	}

	// Otherwise show permission denied dialog
	return (
		<>
			{/* Main content placeholder while dialog is shown */}
			<div className="flex items-center justify-center min-h-screen">
				<div className="text-center space-y-4 p-8">
					<h2 className="text-2xl font-semibold">Access Restricted</h2>
					<p className="text-muted-foreground">
						You don't have permission to access this page.
					</p>
				</div>
			</div>

			{/* Permission denied dialog */}
			<PermissionDeniedDialog
				open={showPermissionDialog}
				onOpenChange={setShowPermissionDialog}
				result={evaluationResult}
				action={action}
				resourceName={resourceName}
				onRequestPermission={onRequestPermission}
			/>
		</>
	)
}

/**
 * Derive policy context from React Router params
 * This tries to intelligently determine the context from the current route
 */
function deriveContextFromRoute(params: Record<string, string | undefined>): PolicyContext | undefined {
	// If we have a property ID in the route, use property context
	if (params.id) {
		return {
			type: 'property',
			propertyId: params.id
		}
	}

	// Check for other resource-specific params
	if (params.invoiceId) {
		return {
			type: 'resource',
			resourceType: 'invoice',
			resourceId: params.invoiceId,
			propertyId: params.id // Property context if available
		}
	}

	if (params.contractId) {
		return {
			type: 'resource',
			resourceType: 'contract',
			resourceId: params.contractId,
			propertyId: params.id
		}
	}

	if (params.workOrderId) {
		return {
			type: 'resource',
			resourceType: 'work-order',
			resourceId: params.workOrderId,
			propertyId: params.id
		}
	}

	// Default to global context
	return {
		type: 'global'
	}
}

/**
 * HOC version of the permission route guard
 * Useful for wrapping route components declaratively
 */
export function withPermissionGuard<P extends object>(
	Component: React.ComponentType<P>,
	requiredPolicy: PolicyAssertion,
	options?: {
		context?: PolicyContext
		action?: string
		resourceName?: string
		onRequestPermission?: (request: any) => void
	}
) {
	return function PermissionGuardedComponent(props: P) {
		return (
			<PermissionRouteGuard
				requiredPolicy={requiredPolicy}
				context={options?.context}
				action={options?.action}
				resourceName={options?.resourceName}
				onRequestPermission={options?.onRequestPermission}
			>
				<Component {...props} />
			</PermissionRouteGuard>
		)
	}
}

/**
 * Hook version for checking permissions within components
 * Useful for conditional rendering based on policy evaluation
 */
export function usePermissionCheck(
	requiredPolicy: PolicyAssertion,
	context?: PolicyContext,
	userPermissions?: UserPermission[]
): PolicyEvaluationResult {
	const params = useParams()
	const [result, setResult] = useState<PolicyEvaluationResult>({ 
		allowed: false, 
		missingPermissions: [], 
		failedAssertions: [] 
	})

	const evaluationContext: PolicyContext | undefined = context || deriveContextFromRoute(params)

	useEffect(() => {
		const evaluationResult = evaluatePermission(
			userPermissions || [], 
			requiredPolicy, 
			evaluationContext
		)
		setResult(evaluationResult)
	}, [userPermissions, requiredPolicy, evaluationContext])

	return result
}

/**
 * Simple component for protecting individual UI elements
 * Similar to PermissionGate but uses the new policy system
 */
export function PolicyGate({
	policy,
	context,
	userPermissions,
	children,
	fallback = null
}: {
	policy: PolicyAssertion
	context?: PolicyContext
	userPermissions?: UserPermission[]
	children: React.ReactNode
	fallback?: React.ReactNode
}) {
	const result = usePermissionCheck(policy, context, userPermissions)
	
	if (result.allowed) {
		return <>{children}</>
	}
	
	return <>{fallback}</>
}