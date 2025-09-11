import { 
  PolicyAssertion, 
  PolicyContext, 
  PermissionType, 
  UserPermission,
  PolicyEvaluationResult,
  PolicyAssertionFailure,
  formatPermissionName 
} from './types'

/**
 * Evaluate permission with detailed failure information
 */
export function evaluatePermission(
  userPermissions: UserPermission[],
  assertion: PolicyAssertion,
  context?: PolicyContext,
  path: string[] = []
): PolicyEvaluationResult {
  
  // Handle 'all' (AND logic)
  if (assertion.type === 'all') {
    const results = assertion.assertions.map((sub, i) =>
      evaluatePermission(userPermissions, sub, context, [...path, `all[${i}]`])
    )
    
    const failed = results.filter(r => !r.allowed)
    if (failed.length > 0) {
      return {
        allowed: false,
        reason: assertion.description || `All conditions must be met (${failed.length} of ${assertion.assertions.length} failed)`,
        missingPermissions: [...new Set(failed.flatMap(f => f.missingPermissions))],
        failedAssertions: [
          {
            assertion,
            reason: assertion.description || 'All conditions must be met',
            path
          },
          ...failed.flatMap(f => f.failedAssertions)
        ]
      }
    }
    return { allowed: true, missingPermissions: [], failedAssertions: [] }
  }
  
  // Handle 'some' (OR with minimum)
  if (assertion.type === 'some') {
    const results = assertion.assertions.map((sub, i) =>
      evaluatePermission(userPermissions, sub, context, [...path, `some[${i}]`])
    )
    
    const passed = results.filter(r => r.allowed).length
    const minimum = assertion.minimum || 1
    
    if (passed < minimum) {
      return {
        allowed: false,
        reason: assertion.description || 
          `At least ${minimum} of ${assertion.assertions.length} conditions must be met (only ${passed} satisfied)`,
        missingPermissions: [...new Set(results.flatMap(r => r.missingPermissions))],
        failedAssertions: [{
          assertion,
          reason: assertion.description || `Need at least ${minimum} permissions`,
          path
        }]
      }
    }
    return { allowed: true, missingPermissions: [], failedAssertions: [] }
  }
  
  // Handle 'none' (NOT logic)
  if (assertion.type === 'none') {
    const results = assertion.assertions.map((sub, i) =>
      evaluatePermission(userPermissions, sub, context, [...path, `none[${i}]`])
    )
    
    const anyAllowed = results.some(r => r.allowed)
    if (anyAllowed) {
      return {
        allowed: false,
        reason: assertion.description || 'None of the specified permissions should be present',
        missingPermissions: [],
        failedAssertions: [{
          assertion,
          reason: assertion.description || 'Conflicting permissions detected',
          path
        }]
      }
    }
    return { allowed: true, missingPermissions: [], failedAssertions: [] }
  }
  
  // Handle single permission
  if (assertion.type === 'permission') {
    const hasPermission = checkSinglePermission(userPermissions, assertion.permission, context)
    
    if (!hasPermission) {
      return {
        allowed: false,
        reason: assertion.description || `Missing permission: ${formatPermissionName(assertion.permission)}`,
        missingPermissions: [assertion.permission],
        failedAssertions: [{
          assertion,
          reason: assertion.description || `You need "${formatPermissionName(assertion.permission)}" permission`,
          path
        }]
      }
    }
    return { allowed: true, missingPermissions: [], failedAssertions: [] }
  }
  
  return { 
    allowed: false, 
    reason: 'Invalid assertion type',
    missingPermissions: [], 
    failedAssertions: [{
      assertion,
      reason: 'Invalid or unrecognized assertion type',
      path
    }] 
  }
}

/**
 * Check if user has a specific permission with the given selector
 */
export function checkSinglePermission(
  userPermissions: UserPermission[],
  permission: PermissionType,
  context?: PolicyContext
): boolean {
  const now = new Date()
  
  return userPermissions.some(userPerm => {
    // Check permission type matches
    if (userPerm.permission !== permission) return false
    
    // Check if permission is valid (not revoked, within time bounds)
    if (userPerm.revokedAt) return false
    if (userPerm.notBefore && now < userPerm.notBefore) return false
    if (userPerm.notAfter && now > userPerm.notAfter) return false
    
    // Check context compatibility
    return isContextsCompatible(userPerm.context, context)
  })
}

/**
 * Determine if permission context matches the requested context
 */
export function isContextsCompatible(
  permissionContext: PolicyContext,
  requestedContext?: PolicyContext
): boolean {
  // No context requested = looking for global permissions
  if (!requestedContext) {
    return permissionContext.type === 'global'
  }
  
  // Global permission satisfies any context (admin access)
  if (permissionContext.type === 'global') {
    return true
  }
  
  // Property context
  if (requestedContext.type === 'property') {
    if (permissionContext.type === 'property') {
      return permissionContext.propertyId === requestedContext.propertyId
    }
    // Resource permission can satisfy property requirement if property matches
    if (permissionContext.type === 'resource') {
      return permissionContext.propertyId === requestedContext.propertyId
    }
  }
  
  // Resource context (most specific)
  if (requestedContext.type === 'resource') {
    if (permissionContext.type === 'resource') {
      return (
        permissionContext.resourceType === requestedContext.resourceType &&
        permissionContext.resourceId === requestedContext.resourceId
      )
    }
    // Property permission can satisfy resource requirement if property matches
    if (permissionContext.type === 'property' && requestedContext.propertyId) {
      return permissionContext.propertyId === requestedContext.propertyId
    }
  }
  
  return false
}

/**
 * Get all user permissions that match a given context
 */
export function getMatchingPermissions(
  userPermissions: UserPermission[],
  context?: PolicyContext
): UserPermission[] {
  const now = new Date()
  
  return userPermissions.filter(perm => {
    // Check if permission is valid (not revoked, within time bounds)
    if (perm.revokedAt) return false
    if (perm.notBefore && now < perm.notBefore) return false
    if (perm.notAfter && now > perm.notAfter) return false
    
    // Check context compatibility
    return isContextsCompatible(perm.context, context)
  })
}

/**
 * Simplified permission check (backward compatibility)
 */
export function hasPermission(
  userPermissions: UserPermission[],
  assertion: PolicyAssertion,
  context?: PolicyContext
): boolean {
  const result = evaluatePermission(userPermissions, assertion, context)
  return result.allowed
}

/**
 * Get all permission types that a user has for a given context
 */
export function getUserPermissionTypes(
  userPermissions: UserPermission[],
  context?: PolicyContext
): PermissionType[] {
  const matchingPermissions = getMatchingPermissions(userPermissions, context)
  return [...new Set(matchingPermissions.map(p => p.permission))]
}

/**
 * Create detailed error message from evaluation result
 */
export function formatPermissionError(result: PolicyEvaluationResult): string {
  if (result.allowed) return ''
  
  let message = result.reason || 'Access denied'
  
  if (result.missingPermissions.length > 0) {
    const permissionNames = result.missingPermissions
      .map(p => formatPermissionName(p))
      .join(', ')
    message += `\n\nRequired permissions: ${permissionNames}`
  }
  
  return message
}

/**
 * Debug helper: trace permission evaluation path
 */
export function tracePermissionEvaluation(
  userPermissions: UserPermission[],
  assertion: PolicyAssertion,
  context?: PolicyContext
): { allowed: boolean; trace: string[] } {
  const trace: string[] = []
  
  function traceEvaluate(
    assertion: PolicyAssertion, 
    path: string[] = []
  ): boolean {
    const pathStr = path.length > 0 ? path.join(' > ') : 'root'
    
    if (assertion.type === 'permission') {
      const hasIt = checkSinglePermission(userPermissions, assertion.permission, context)
      trace.push(`${pathStr}: ${assertion.permission} = ${hasIt}`)
      return hasIt
    }
    
    if (assertion.type === 'all') {
      trace.push(`${pathStr}: ALL (${assertion.assertions.length} conditions)`)
      const results = assertion.assertions.map((sub, i) => 
        traceEvaluate(sub, [...path, `all[${i}]`])
      )
      const result = results.every(r => r)
      trace.push(`${pathStr}: ALL = ${result}`)
      return result
    }
    
    if (assertion.type === 'some') {
      const minimum = assertion.minimum || 1
      trace.push(`${pathStr}: SOME (need ${minimum} of ${assertion.assertions.length})`)
      const results = assertion.assertions.map((sub, i) => 
        traceEvaluate(sub, [...path, `some[${i}]`])
      )
      const passed = results.filter(r => r).length
      const result = passed >= minimum
      trace.push(`${pathStr}: SOME = ${result} (${passed} passed)`)
      return result
    }
    
    if (assertion.type === 'none') {
      trace.push(`${pathStr}: NONE (none should be true)`)
      const results = assertion.assertions.map((sub, i) => 
        traceEvaluate(sub, [...path, `none[${i}]`])
      )
      const result = !results.some(r => r)
      trace.push(`${pathStr}: NONE = ${result}`)
      return result
    }
    
    return false
  }
  
  const allowed = traceEvaluate(assertion)
  return { allowed, trace }
}