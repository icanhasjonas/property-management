'use client'

import { useState } from 'react'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
	Shield,
	User,
	Building,
	ScrollText,
	Calendar,
	CheckCircle,
	XCircle,
	AlertTriangle,
	Eye,
	Plus,
	Settings
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { AdminGate } from '@/components/permissions/permission-gate'
import { PermissionType, UserPermission } from '@/types'

// Mock data - in real app this would come from API
const mockUsers = [
	{ id: 'user-1', name: 'John Doe', email: 'john@example.com', role: 'owner' },
	{ id: 'user-2', name: 'Jane Smith', email: 'jane@example.com', role: 'agent' },
	{ id: 'admin-1', name: 'Admin User', email: 'admin@malee.com', role: 'admin' }
]

const mockProperties = [
	{ id: 'E9', name: 'Villa E9' },
	{ id: 'A12', name: 'Apartment A12' },
	{ id: 'R5', name: 'Row House R5' }
]

const mockPermissions: UserPermission[] = [
	{
		id: 'perm-1',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'view_property',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: 'perm-2',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'view_invoices',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: 'perm-3',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'submit_work_orders',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: 'perm-4',
		propertyId: 'E9',
		userId: 'user-1',
		permission: 'modify_services',
		contractId: 'contract-1',
		notAfter: new Date('2024-12-31'),
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	},
	{
		id: 'perm-5',
		propertyId: 'A12',
		userId: 'user-2',
		permission: 'view_property',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01')
	}
]

const permissionLabels: Record<PermissionType, { label: string; description: string; category: string }> = {
	view_property: { 
		label: 'View Property', 
		description: 'Access property details and information',
		category: 'Basic'
	},
	view_invoices: { 
		label: 'View Invoices', 
		description: 'Access billing and invoice information',
		category: 'Financial'
	},
	view_contracts: { 
		label: 'View Contracts', 
		description: 'Access contract documents and agreements',
		category: 'Legal'
	},
	submit_work_orders: { 
		label: 'Submit Work Orders', 
		description: 'Create and submit maintenance requests',
		category: 'Maintenance'
	},
	modify_services: { 
		label: 'Modify Services', 
		description: 'Add, remove, or change property services',
		category: 'Management'
	},
	manage_permissions: { 
		label: 'Manage Permissions', 
		description: 'Grant and revoke user permissions',
		category: 'Admin'
	},
	approve_service_changes: { 
		label: 'Approve Service Changes', 
		description: 'Review and approve service modification requests',
		category: 'Admin'
	},
	manage_contracts: { 
		label: 'Manage Contracts', 
		description: 'Create, edit, and manage contract documents',
		category: 'Legal'
	},
	export_reports: { 
		label: 'Export Reports', 
		description: 'Generate and download system reports',
		category: 'Admin'
	}
}

function getPermissionBadgeColor(permission: PermissionType) {
	const category = permissionLabels[permission]?.category
	switch (category) {
		case 'Basic': return 'bg-blue-100 text-blue-700'
		case 'Financial': return 'bg-green-100 text-green-700'
		case 'Legal': return 'bg-purple-100 text-purple-700'
		case 'Maintenance': return 'bg-orange-100 text-orange-700'
		case 'Management': return 'bg-yellow-100 text-yellow-700'
		case 'Admin': return 'bg-red-100 text-red-700'
		default: return 'bg-gray-100 text-gray-700'
	}
}

export default function PermissionsManagementPage() {
	const [selectedUser, setSelectedUser] = useState<string | null>(null)
	const [selectedProperty, setSelectedProperty] = useState<string | null>(null)

	const filteredPermissions = mockPermissions.filter(perm => {
		if (selectedUser && perm.userId !== selectedUser) return false
		if (selectedProperty && perm.propertyId !== selectedProperty) return false
		return true
	})

	return (
		<AdminGate>
			<div className="space-y-6">
				{/* Header */}
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Permission Management</h1>
					<p className="text-muted-foreground">
						Manage user permissions and access controls
					</p>
				</div>

				{/* Summary Cards */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
					<Card>
						<CardContent className="p-6">
							<div className="flex items-center space-x-2">
								<User className="h-4 w-4 text-blue-500" />
								<div className="space-y-1">
									<p className="text-sm font-medium leading-none">Total Users</p>
									<p className="text-2xl font-bold">{mockUsers.length}</p>
								</div>
							</div>
						</CardContent>
					</Card>
					
					<Card>
						<CardContent className="p-6">
							<div className="flex items-center space-x-2">
								<Shield className="h-4 w-4 text-green-500" />
								<div className="space-y-1">
									<p className="text-sm font-medium leading-none">Active Permissions</p>
									<p className="text-2xl font-bold">{mockPermissions.filter(p => !p.revokedAt).length}</p>
								</div>
							</div>
						</CardContent>
					</Card>
					
					<Card>
						<CardContent className="p-6">
							<div className="flex items-center space-x-2">
								<ScrollText className="h-4 w-4 text-purple-500" />
								<div className="space-y-1">
									<p className="text-sm font-medium leading-none">Contract-Based</p>
									<p className="text-2xl font-bold">{mockPermissions.filter(p => p.contractId).length}</p>
								</div>
							</div>
						</CardContent>
					</Card>
					
					<Card>
						<CardContent className="p-6">
							<div className="flex items-center space-x-2">
								<AlertTriangle className="h-4 w-4 text-orange-500" />
								<div className="space-y-1">
									<p className="text-sm font-medium leading-none">Expiring Soon</p>
									<p className="text-2xl font-bold">
										{mockPermissions.filter(p => {
											if (!p.notAfter) return false
											const days = Math.ceil((p.notAfter.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
											return days <= 30 && days > 0
										}).length}
									</p>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>

				{/* Filters and Actions */}
				<Card>
					<CardHeader>
						<CardTitle>Filters & Actions</CardTitle>
					</CardHeader>
					<CardContent>
						<div className="flex flex-wrap items-center gap-4">
							{/* User Filter */}
							<div className="space-y-1">
								<label className="text-sm font-medium">User</label>
								<select 
									className="px-3 py-2 border rounded-md text-sm"
									value={selectedUser || ''}
									onChange={(e) => setSelectedUser(e.target.value || null)}
								>
									<option value="">All Users</option>
									{mockUsers.map(user => (
										<option key={user.id} value={user.id}>
											{user.name} ({user.role})
										</option>
									))}
								</select>
							</div>

							{/* Property Filter */}
							<div className="space-y-1">
								<label className="text-sm font-medium">Property</label>
								<select 
									className="px-3 py-2 border rounded-md text-sm"
									value={selectedProperty || ''}
									onChange={(e) => setSelectedProperty(e.target.value || null)}
								>
									<option value="">All Properties</option>
									{mockProperties.map(property => (
										<option key={property.id} value={property.id}>
											{property.name}
										</option>
									))}
								</select>
							</div>

							{/* Actions */}
							<div className="flex items-end space-x-2 ml-auto">
								<Button size="sm">
									<Plus className="w-4 h-4 mr-2" />
									Grant Permission
								</Button>
								<Button variant="outline" size="sm">
									<Settings className="w-4 h-4 mr-2" />
									Bulk Actions
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Permissions List */}
				<Card>
					<CardHeader>
						<CardTitle>Active Permissions</CardTitle>
						<CardDescription>
							{filteredPermissions.length} permissions found
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="space-y-4">
							{filteredPermissions.map((permission) => {
								const user = mockUsers.find(u => u.id === permission.userId)
								const property = mockProperties.find(p => p.id === permission.propertyId)
								const permInfo = permissionLabels[permission.permission]
								const isExpiring = permission.notAfter && 
									Math.ceil((permission.notAfter.getTime() - Date.now()) / (1000 * 60 * 60 * 24)) <= 30

								return (
									<div key={permission.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
										<div className="flex items-center space-x-4">
											<div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
												<User className="w-5 h-5 text-blue-600" />
											</div>
											
											<div className="space-y-1">
												<div className="flex items-center space-x-3">
													<p className="font-medium">{user?.name}</p>
													<Badge variant="outline" className="text-xs">
														{user?.role}
													</Badge>
													<span className="text-muted-foreground">•</span>
													<p className="text-sm text-muted-foreground">{property?.name}</p>
												</div>
												
												<div className="flex items-center space-x-2 text-xs text-muted-foreground">
													<Calendar className="w-3 h-3" />
													<span>Granted {permission.grantedAt.toLocaleDateString()}</span>
													{permission.notAfter && (
														<>
															<span>•</span>
															<span>Expires {permission.notAfter.toLocaleDateString()}</span>
														</>
													)}
												</div>
											</div>
										</div>

										<div className="flex items-center space-x-3">
											<Badge className={cn("text-xs", getPermissionBadgeColor(permission.permission))}>
												{permInfo?.label || permission.permission}
											</Badge>
											
											{permission.contractId && (
												<Badge variant="secondary" className="text-xs">
													<ScrollText className="w-3 h-3 mr-1" />
													Contract
												</Badge>
											)}
											
											{isExpiring && (
												<Badge variant="destructive" className="text-xs">
													<AlertTriangle className="w-3 h-3 mr-1" />
													Expiring Soon
												</Badge>
											)}
											
											<div className="flex items-center space-x-1">
												<Button variant="ghost" size="sm">
													<Eye className="w-4 h-4" />
												</Button>
												<Button variant="ghost" size="sm">
													<Settings className="w-4 h-4" />
												</Button>
											</div>
										</div>
									</div>
								)
							})}
						</div>
					</CardContent>
				</Card>

				{/* Permission Types Reference */}
				<Card>
					<CardHeader>
						<CardTitle>Permission Types</CardTitle>
						<CardDescription>
							Available permission types and their descriptions
						</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
							{Object.entries(permissionLabels).map(([key, info]) => (
								<div key={key} className="p-3 border rounded-lg">
									<div className="flex items-start justify-between mb-2">
										<Badge className={cn("text-xs", getPermissionBadgeColor(key as PermissionType))}>
											{info.label}
										</Badge>
										<Badge variant="outline" className="text-xs">
											{info.category}
										</Badge>
									</div>
									<p className="text-xs text-muted-foreground">{info.description}</p>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			</div>
		</AdminGate>
	)
}