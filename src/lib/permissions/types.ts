import { z } from 'zod'

// Permission types following can-{action}-{resource} convention
export const PermissionTypeSchema = z.enum([
  // Property permissions
  'can-view-property',
  'can-edit-property',
  
  // Financial permissions
  'can-view-invoices',
  'can-create-invoices',
  'can-edit-invoices',
  'can-view-contracts',
  'can-manage-contracts',
  
  // Operations permissions
  'can-submit-work-orders',
  'can-approve-work-orders',
  'can-modify-services',
  'can-approve-service-changes',
  
  // Admin permissions
  'can-manage-permissions',
  'can-manage-users',
  'can-view-all-properties',
  'can-export-reports',
  
  // Future: Resource-specific permissions
  'can-view-invoice',     // Specific invoice
  'can-edit-invoice',     // Specific invoice
  'can-view-contract',    // Specific contract
  'can-modify-work-order', // Specific work order
])

export type PermissionType = z.infer<typeof PermissionTypeSchema>

// Recursive policy assertion schema using Zod
export const PolicyAssertionSchema: z.ZodType<PolicyAssertion> = z.lazy(() =>
  z.discriminatedUnion('type', [
    z.object({
      type: z.literal('all'),
      assertions: z.array(PolicyAssertionSchema),
      description: z.string().optional(), // For error messages
    }),
    z.object({
      type: z.literal('some'),
      assertions: z.array(PolicyAssertionSchema),
      minimum: z.number().min(1).optional(), // At least N must be true
      description: z.string().optional(),
    }),
    z.object({
      type: z.literal('none'),
      assertions: z.array(PolicyAssertionSchema),
      description: z.string().optional(),
    }),
    z.object({
      type: z.literal('permission'),
      permission: PermissionTypeSchema,
      description: z.string().optional(),
    }),
  ])
)

export type PolicyAssertion = 
  | { type: 'all'; assertions: PolicyAssertion[]; description?: string }
  | { type: 'some'; assertions: PolicyAssertion[]; minimum?: number; description?: string }
  | { type: 'none'; assertions: PolicyAssertion[]; description?: string }
  | { type: 'permission'; permission: PermissionType; description?: string }

// Backward compatibility
export type PermissionAssertion = PolicyAssertion
export const PermissionAssertionSchema = PolicyAssertionSchema

// Policy context schemas for different scopes
export const PropertyContextSchema = z.object({
  type: z.literal('property'),
  propertyId: z.string(),
})

export const ResourceContextSchema = z.object({
  type: z.literal('resource'),
  resourceType: z.enum(['invoice', 'contract', 'work-order', 'service']),
  resourceId: z.string(),
  propertyId: z.string().optional(),
})

export const GlobalContextSchema = z.object({
  type: z.literal('global'),
})

export const PolicyContextSchema = z.discriminatedUnion('type', [
  PropertyContextSchema,
  ResourceContextSchema,
  GlobalContextSchema,
])

export type PropertyPolicyContext = z.infer<typeof PropertyContextSchema>
export type ResourcePolicyContext = z.infer<typeof ResourceContextSchema>  
export type GlobalPolicyContext = z.infer<typeof GlobalContextSchema>
export type PolicyContext = z.infer<typeof PolicyContextSchema>

// Backward compatibility aliases
export type PropertyPermissionSelector = PropertyPolicyContext
export type ResourcePermissionSelector = ResourcePolicyContext  
export type GlobalPermissionSelector = GlobalPolicyContext
export type PermissionSelector = PolicyContext
export const PermissionSelectorSchema = PolicyContextSchema

// User permission record (what the principal actually has)
export const UserPermissionSchema = z.object({
  id: z.string(),
  userId: z.string(), // The principal
  permission: PermissionTypeSchema,
  context: PolicyContextSchema, // Policy evaluation context
  
  // Time-based validity
  notBefore: z.date().optional(),
  notAfter: z.date().optional(),
  
  // Source tracking
  grantedBy: z.string(),
  grantedAt: z.date(),
  source: z.enum(['direct', 'contract', 'role']).optional(),
  sourceId: z.string().optional(), // Contract ID, Role ID, etc.
  
  // Audit
  revokedAt: z.date().optional(),
  revokedBy: z.string().optional(),
})

export type UserPermission = z.infer<typeof UserPermissionSchema>

// Policy evaluation result
export interface PolicyEvaluationResult {
  allowed: boolean
  reason?: string
  missingPermissions: PermissionType[]
  failedAssertions: PolicyAssertionFailure[]
}

export interface PolicyAssertionFailure {
  assertion: PolicyAssertion
  reason: string
  path: string[] // Path to the failed assertion in the tree
}

// Backward compatibility aliases
export type PermissionEvaluationResult = PolicyEvaluationResult
export type PermissionAssertionFailure = PolicyAssertionFailure

// Utility to format permission names for display
export function formatPermissionName(permission: PermissionType): string {
  return permission
    .replace('can-', '')
    .replace(/-/g, ' ')
    .replace(/\b\w/g, l => l.toUpperCase())
}

// Common permission descriptions
export const PERMISSION_DESCRIPTIONS: Record<PermissionType, string> = {
  'can-view-property': 'View property details and basic information',
  'can-edit-property': 'Edit property details and settings',
  'can-view-invoices': 'View invoices and billing information',
  'can-create-invoices': 'Create new invoices',
  'can-edit-invoices': 'Edit existing invoices',
  'can-view-contracts': 'View contracts and agreements',
  'can-manage-contracts': 'Create, edit, and manage contracts',
  'can-submit-work-orders': 'Submit maintenance and service requests',
  'can-approve-work-orders': 'Review and approve work order requests',
  'can-modify-services': 'Change service subscriptions and settings',
  'can-approve-service-changes': 'Approve changes to service configurations',
  'can-manage-permissions': 'Grant and revoke user permissions',
  'can-manage-users': 'Add, remove, and manage user accounts',
  'can-view-all-properties': 'View all properties in the system',
  'can-export-reports': 'Export data and generate reports',
  'can-view-invoice': 'View a specific invoice',
  'can-edit-invoice': 'Edit a specific invoice', 
  'can-view-contract': 'View a specific contract',
  'can-modify-work-order': 'Modify a specific work order',
}

export function getPermissionDescription(permission: PermissionType): string {
  return PERMISSION_DESCRIPTIONS[permission] || 'Permission description not available'
}