import { createContext, type ReactNode, useContext } from 'react'
import { canViewOwnerInfo, getPermissionDetails, getUserPermissions, hasPermission, isAdmin } from '@/lib/permissions'
import type { Contract, PermissionType } from '@/types'

interface PermissionsContextType {
	hasPermission: (permission: PermissionType, propertyId?: string) => boolean
	getUserPermissions: (propertyId?: string) => PermissionType[]
	canViewOwnerInfo: (propertyId: string) => boolean
	isAdmin: () => boolean
	getPermissionDetails: (
		permission: PermissionType,
		propertyId?: string,
	) => {
		hasPermission: boolean
		source: 'direct' | 'contract' | 'none'
		contract?: Contract
		expiresAt?: Date
		notes?: string
	}
}

const PermissionsContext = createContext<PermissionsContextType | undefined>(undefined)

interface PermissionsProviderProps {
	children: ReactNode
}

export function PermissionsProvider({ children }: PermissionsProviderProps) {
	const contextValue: PermissionsContextType = {
		hasPermission,
		getUserPermissions,
		canViewOwnerInfo,
		isAdmin,
		getPermissionDetails,
	}

	return <PermissionsContext.Provider value={contextValue}>{children}</PermissionsContext.Provider>
}

export function usePermissions() {
	const context = useContext(PermissionsContext)
	if (context === undefined) {
		throw new Error('usePermissions must be used within a PermissionsProvider')
	}
	return context
}

// Convenience hooks for common permission checks
export function useHasPermission(permission: PermissionType, propertyId?: string): boolean {
	const { hasPermission: checkPermission } = usePermissions()
	return checkPermission(permission, propertyId)
}

export function useCanViewOwnerInfo(propertyId: string): boolean {
	const { canViewOwnerInfo } = usePermissions()
	return canViewOwnerInfo(propertyId)
}

export function useIsAdmin(): boolean {
	const { isAdmin } = usePermissions()
	return isAdmin()
}
