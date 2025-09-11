import { z } from 'zod'
import { PermissionAssertionSchema, PermissionAssertion, PermissionType } from './types'

/**
 * Parse and validate a permission assertion
 * @throws {PermissionParseError} if invalid
 */
export function parsePermissionAssertion(
  assertion: unknown
): PermissionAssertion {
  try {
    return PermissionAssertionSchema.parse(assertion)
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw new PermissionParseError(
        'Invalid permission assertion',
        error.errors
      )
    }
    throw error
  }
}

/**
 * Validate without throwing
 */
export function validatePermissionAssertion(
  assertion: unknown
): { valid: true; data: PermissionAssertion } | { valid: false; errors: z.ZodError } {
  const result = PermissionAssertionSchema.safeParse(assertion)
  if (result.success) {
    return { valid: true, data: result.data }
  }
  return { valid: false, errors: result.error }
}

export class PermissionParseError extends Error {
  constructor(
    message: string,
    public readonly zodErrors: z.ZodIssue[]
  ) {
    super(message)
    this.name = 'PermissionParseError'
  }
}

/**
 * Helper to create permission assertions with validation
 */
export const PA = {
  // Single permission
  can: (permission: PermissionType, description?: string): PermissionAssertion => 
    parsePermissionAssertion({ type: 'permission', permission, description }),
  
  // All required (AND)
  all: (assertions: PermissionAssertion[], description?: string): PermissionAssertion =>
    parsePermissionAssertion({ type: 'all', assertions, description }),
  
  // Any sufficient (OR)
  some: (assertions: PermissionAssertion[], description?: string): PermissionAssertion =>
    parsePermissionAssertion({ type: 'some', assertions, description }),
  
  // At least N required
  atLeast: (n: number, assertions: PermissionAssertion[], description?: string): PermissionAssertion =>
    parsePermissionAssertion({ type: 'some', assertions, minimum: n, description }),
  
  // None allowed (NOT)
  none: (assertions: PermissionAssertion[], description?: string): PermissionAssertion =>
    parsePermissionAssertion({ type: 'none', assertions, description }),

  // Common patterns - pre-built permission combinations
  
  // Property management access (view + manage contracts)
  canManageProperty: (description?: string): PermissionAssertion =>
    PA.some([
      PA.can('can-manage-permissions'),
      PA.all([
        PA.can('can-view-property'),
        PA.can('can-manage-contracts')
      ])
    ], description || 'Property management access'),
  
  // Financial access (any financial permission)
  canAccessFinancials: (description?: string): PermissionAssertion =>
    PA.some([
      PA.can('can-view-invoices'),
      PA.can('can-view-contracts'),
      PA.can('can-export-reports')
    ], description || 'Financial information access'),
  
  // Service management (modify or approve)
  canManageServices: (description?: string): PermissionAssertion =>
    PA.some([
      PA.can('can-modify-services'),
      PA.can('can-approve-service-changes')
    ], description || 'Service management access'),
  
  // Work order management (submit or approve)
  canManageWorkOrders: (description?: string): PermissionAssertion =>
    PA.some([
      PA.can('can-submit-work-orders'),
      PA.can('can-approve-work-orders')
    ], description || 'Work order access'),
  
  // Admin access (user management or permissions)
  isAdmin: (description?: string): PermissionAssertion =>
    PA.some([
      PA.can('can-manage-permissions'),
      PA.can('can-manage-users'),
      PA.can('can-view-all-properties')
    ], description || 'Administrative access'),
}

/**
 * Serialize permission assertion to JSON (for API/storage)
 */
export function serializePermissionAssertion(assertion: PermissionAssertion): string {
  return JSON.stringify(assertion, null, 2)
}

/**
 * Deserialize permission assertion from JSON with validation
 */
export function deserializePermissionAssertion(json: string): PermissionAssertion {
  try {
    const parsed = JSON.parse(json)
    return parsePermissionAssertion(parsed)
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new PermissionParseError('Invalid JSON format', [])
    }
    throw error
  }
}

/**
 * Get all individual permissions referenced in an assertion (flattened)
 */
export function extractPermissionsFromAssertion(assertion: PermissionAssertion): PermissionType[] {
  const permissions: Set<PermissionType> = new Set()
  
  function traverse(node: PermissionAssertion) {
    if (node.type === 'permission') {
      permissions.add(node.permission)
    } else if ('assertions' in node) {
      node.assertions.forEach(traverse)
    }
  }
  
  traverse(assertion)
  return Array.from(permissions)
}

/**
 * Simplify assertion by removing redundant nesting
 */
export function simplifyAssertion(assertion: PermissionAssertion): PermissionAssertion {
  // If it's a single permission, return as-is
  if (assertion.type === 'permission') {
    return assertion
  }
  
  // Simplify nested assertions
  if ('assertions' in assertion) {
    const simplified = assertion.assertions.map(simplifyAssertion)
    
    // If only one assertion, unwrap it
    if (simplified.length === 1 && assertion.type !== 'none') {
      return simplified[0]
    }
    
    return {
      ...assertion,
      assertions: simplified
    }
  }
  
  return assertion
}