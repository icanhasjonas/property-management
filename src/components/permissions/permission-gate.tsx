'use client'

import { ReactNode } from 'react'
import { PermissionType } from '@/types'
import { usePermissions } from '@/lib/hooks/use-permissions'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Shield, Lock, AlertTriangle } from 'lucide-react'

interface PermissionGateProps {
	permission: PermissionType
	propertyId?: string
	children: ReactNode
	fallback?: ReactNode
	showFallback?: boolean
}

export function PermissionGate({ 
	permission, 
	propertyId, 
	children, 
	fallback,
	showFallback = true
}: PermissionGateProps) {
	const { hasPermission: checkPermission, getPermissionDetails } = usePermissions()
	const hasAccess = checkPermission(permission, propertyId)

	if (hasAccess) {
		return <>{children}</>
	}

	if (fallback) {
		return <>{fallback}</>
	}

	if (!showFallback) {
		return null
	}

	// Default fallback UI
	return (
		<Card className="border-dashed border-gray-300">
			<CardContent className="flex items-center justify-center py-8">
				<div className="text-center">
					<Shield className="w-8 h-8 text-gray-400 mx-auto mb-3" />
					<p className="text-sm font-medium text-gray-900 mb-1">
						Permission Required
					</p>
					<p className="text-xs text-gray-500 mb-3">
						You need "{permission.replace('_', ' ')}" permission to view this content
					</p>
					<Badge variant="outline" className="text-xs">
						Contact administrator
					</Badge>
				</div>
			</CardContent>
		</Card>
	)
}

interface AdminGateProps {
	children: ReactNode
	fallback?: ReactNode
}

export function AdminGate({ children, fallback }: AdminGateProps) {
	const { isAdmin } = usePermissions()

	if (isAdmin()) {
		return <>{children}</>
	}

	if (fallback) {
		return <>{fallback}</>
	}

	return (
		<Card className="border-yellow-200 bg-yellow-50">
			<CardContent className="flex items-center justify-center py-8">
				<div className="text-center">
					<Lock className="w-8 h-8 text-yellow-600 mx-auto mb-3" />
					<p className="text-sm font-medium text-yellow-800 mb-1">
						Administrator Access Required
					</p>
					<p className="text-xs text-yellow-700">
						This section is only available to administrators
					</p>
				</div>
			</CardContent>
		</Card>
	)
}

interface PermissionBadgeProps {
	permission: PermissionType
	propertyId?: string
}

export function PermissionBadge({ permission, propertyId }: PermissionBadgeProps) {
	const { getPermissionDetails } = usePermissions()
	const details = getPermissionDetails(permission, propertyId)

	if (!details.hasPermission) {
		return (
			<Badge variant="destructive" className="text-xs">
				<Lock className="w-3 h-3 mr-1" />
				No Access
			</Badge>
		)
	}

	if (details.source === 'contract') {
		return (
			<Badge variant="secondary" className="text-xs">
				<Shield className="w-3 h-3 mr-1" />
				Contract-based
				{details.expiresAt && (
					<span className="ml-1">
						(expires {details.expiresAt.toLocaleDateString()})
					</span>
				)}
			</Badge>
		)
	}

	return (
		<Badge variant="default" className="text-xs">
			<Shield className="w-3 h-3 mr-1" />
			Direct Access
		</Badge>
	)
}

interface ConditionalRenderProps {
	permission: PermissionType
	propertyId?: string
	children: ReactNode
}

export function ConditionalRender({ permission, propertyId, children }: ConditionalRenderProps) {
	const { hasPermission } = usePermissions()
	
	if (!hasPermission(permission, propertyId)) {
		return null
	}

	return <>{children}</>
}