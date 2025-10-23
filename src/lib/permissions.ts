import type { Contract, PermissionType, UserPermission } from '@/types'

// Mock current user ID - in real app this would come from auth context
const CURRENT_USER_ID = 'user-1'

// Mock permissions data - in real app this would come from API
const mockUserPermissions: UserPermission[] = [
	{
		id: 'perm-1',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'view_property',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
	{
		id: 'perm-2',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'view_invoices',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
	{
		id: 'perm-3',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'submit_work_orders',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
	{
		id: 'perm-4',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'modify_services',
		contractId: 'contract-1',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
]

// Mock contracts for contract-based permissions
const mockContracts: Contract[] = [
	{
		id: 'contract-1',
		propertyId: 'E9',
		type: 'agent',
		title: 'Property Management Agreement',
		contractNumber: 'PM-2024-E9-001',
		parties: [
			{ name: 'Property Owner', role: 'owner' },
			{ name: 'Malee Management', role: 'agent' },
		],
		startDate: new Date('2024-01-01'),
		endDate: new Date('2024-12-31'),
		signedDate: new Date('2023-12-15'),
		autoRenew: true,
		renewalNoticeDays: 30,
		alertBeforeExpiry: [30, 7],
		documentUrl: '/documents/contract-1.pdf',
		documentVersion: 1,
		visibility: 'owners',
		sharedWith: ['user-1'],
		uploadedBy: 'admin-1',
		createdAt: new Date('2023-12-15'),
		updatedAt: new Date('2023-12-15'),
	},
]

/**
 * Check if user has a specific permission for a property
 */
export function hasPermission(
	permission: PermissionType,
	propertyId?: string,
	userId: string = CURRENT_USER_ID,
): boolean {
	// Find all permissions for this user and property
	const userPermissions = mockUserPermissions.filter(
		p => p.userId === userId && (!propertyId || p.propertyId === propertyId),
	)

	const now = new Date()

	for (const userPerm of userPermissions) {
		// Check if this is the permission we're looking for
		if (userPerm.permission !== permission) continue

		// Check if permission is revoked
		if (userPerm.revokedAt) continue

		// Check time-based validity
		if (userPerm.notBefore && now < userPerm.notBefore) continue
		if (userPerm.notAfter && now > userPerm.notAfter) continue

		// Check contract-based permissions
		if (userPerm.contractId) {
			const contract = mockContracts.find(c => c.id === userPerm.contractId)
			if (!contract) continue

			// If permission has specific dates, they override contract dates
			const effectiveStart = userPerm.notBefore || contract.startDate
			const effectiveEnd = userPerm.notAfter || contract.endDate

			if (now < effectiveStart || (effectiveEnd && now > effectiveEnd)) {
				continue
			}
		}

		// Permission is valid
		return true
	}

	return false
}

/**
 * Get all permissions for a user on a specific property
 */
export function getUserPermissions(propertyId?: string, userId: string = CURRENT_USER_ID): PermissionType[] {
	const permissions: PermissionType[] = []

	const allPermissionTypes: PermissionType[] = [
		'view_property',
		'view_invoices',
		'view_contracts',
		'submit_work_orders',
		'modify_services',
		'manage_permissions',
		'approve_service_changes',
		'manage_contracts',
		'export_reports',
	]

	for (const permType of allPermissionTypes) {
		if (hasPermission(permType, propertyId, userId)) {
			permissions.push(permType)
		}
	}

	return permissions
}

/**
 * Check if user can view owner information (sensitive data)
 */
export function canViewOwnerInfo(propertyId: string, userId: string = CURRENT_USER_ID): boolean {
	// Admin users can always view
	if (hasPermission('manage_permissions', propertyId, userId)) {
		return true
	}

	// Property owners can view their own property info
	if (hasPermission('view_property', propertyId, userId)) {
		return true
	}

	return false
}

/**
 * Check if user can perform administrative actions
 */
export function isAdmin(userId: string = CURRENT_USER_ID): boolean {
	return hasPermission('manage_permissions', undefined, userId)
}

/**
 * Get permission details including contract information
 */
export function getPermissionDetails(
	permission: PermissionType,
	propertyId?: string,
	userId: string = CURRENT_USER_ID,
): {
	hasPermission: boolean
	source: 'direct' | 'contract' | 'none'
	contract?: Contract
	expiresAt?: Date
	notes?: string
} {
	const userPermissions = mockUserPermissions.filter(
		p => p.userId === userId && p.permission === permission && (!propertyId || p.propertyId === propertyId),
	)

	for (const userPerm of userPermissions) {
		if (userPerm.revokedAt) continue

		const now = new Date()

		// Check contract-based permissions
		if (userPerm.contractId) {
			const contract = mockContracts.find(c => c.id === userPerm.contractId)
			if (!contract) continue

			const effectiveStart = userPerm.notBefore || contract.startDate
			const effectiveEnd = userPerm.notAfter || contract.endDate

			if (now >= effectiveStart && (!effectiveEnd || now <= effectiveEnd)) {
				return {
					hasPermission: true,
					source: 'contract',
					contract,
					expiresAt: effectiveEnd || undefined,
					notes: userPerm.notes,
				}
			}
		} else {
			// Direct permission
			if ((!userPerm.notBefore || now >= userPerm.notBefore) && (!userPerm.notAfter || now <= userPerm.notAfter)) {
				return {
					hasPermission: true,
					source: 'direct',
					expiresAt: userPerm.notAfter || undefined,
					notes: userPerm.notes,
				}
			}
		}
	}

	return {
		hasPermission: false,
		source: 'none',
	}
}

/**
 * Permission check for higher-order components (use in .tsx files)
 */
export function checkPermissionForComponent(requiredPermission: PermissionType, propertyId?: string): boolean {
	return hasPermission(requiredPermission, propertyId)
}
