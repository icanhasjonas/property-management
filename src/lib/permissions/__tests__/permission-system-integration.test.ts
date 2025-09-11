import { describe, it, expect } from 'vitest'
import { PA, parsePermissionAssertion } from '../parser'
import { evaluatePermission } from '../evaluator'
import { UserPermission, PolicyContext, PermissionType } from '../types'
import { filterRoutesByPermissions, generateSidebarItems } from '../../navigation/navigation-utils'
import { ROUTE_CONFIG } from '../../navigation/route-config'

describe('Permission System Integration', () => {
	// Mock user permissions for testing
	const mockUserPermissions: UserPermission[] = [
		{
			id: 'perm-1',
			userId: 'user-1',
			permission: 'can-view-property',
			context: { type: 'property', propertyId: 'E9' },
			grantedBy: 'admin-1',
			grantedAt: new Date('2024-01-01'),
			notBefore: new Date('2024-01-01'),
			notAfter: new Date('2026-01-01')
		},
		{
			id: 'perm-2',
			userId: 'user-1',
			permission: 'can-view-invoices',
			context: { type: 'property', propertyId: 'E9' },
			grantedBy: 'admin-1',
			grantedAt: new Date('2024-01-01')
		},
		{
			id: 'perm-3',
			userId: 'user-1',
			permission: 'can-submit-work-orders',
			context: { type: 'global' },
			grantedBy: 'admin-1',
			grantedAt: new Date('2024-01-01')
		}
	]

	const mockAdminPermissions: UserPermission[] = [
		{
			id: 'admin-perm-1',
			userId: 'admin-1',
			permission: 'can-manage-permissions',
			context: { type: 'global' },
			grantedBy: 'system',
			grantedAt: new Date('2024-01-01')
		},
		{
			id: 'admin-perm-2',
			userId: 'admin-1',
			permission: 'can-view-all-properties',
			context: { type: 'global' },
			grantedBy: 'system',
			grantedAt: new Date('2024-01-01')
		}
	]

	describe('Policy Assertion Parsing', () => {
		it('should parse simple permission assertions', () => {
			const assertion = PA.can('can-view-property')
			expect(assertion.type).toBe('permission')
			expect(assertion.permission).toBe('can-view-property')
		})

		it('should parse complex AND/OR assertions', () => {
			const assertion = PA.all([
				PA.can('can-view-property'),
				PA.some([
					PA.can('can-view-invoices'),
					PA.can('can-view-contracts')
				])
			])

			expect(assertion.type).toBe('all')
			expect(assertion.assertions).toHaveLength(2)
			expect(assertion.assertions[1].type).toBe('some')
		})

		it('should validate assertion structure with Zod', () => {
			expect(() => parsePermissionAssertion({
				type: 'permission',
				permission: 'can-view-property'
			})).not.toThrow()

			expect(() => parsePermissionAssertion({
				type: 'invalid'
			})).toThrow()
		})

		it('should use pre-built permission combinations', () => {
			const workOrderAccess = PA.canManageWorkOrders()
			expect(workOrderAccess.type).toBe('some')
			expect(workOrderAccess.assertions).toHaveLength(2)
		})
	})

	describe('Permission Evaluation', () => {
		it('should allow access with sufficient permissions', () => {
			const assertion = PA.can('can-view-property')
			const context: PolicyContext = { type: 'property', propertyId: 'E9' }
			
			const result = evaluatePermission(mockUserPermissions, assertion, context)
			
			expect(result.allowed).toBe(true)
			expect(result.missingPermissions).toHaveLength(0)
		})

		it('should deny access with insufficient permissions', () => {
			const assertion = PA.can('can-manage-permissions')
			const context: PolicyContext = { type: 'global' }
			
			const result = evaluatePermission(mockUserPermissions, assertion, context)
			
			expect(result.allowed).toBe(false)
			expect(result.missingPermissions).toContain('can-manage-permissions')
		})

		it('should handle AND logic correctly', () => {
			const assertion = PA.all([
				PA.can('can-view-property'),
				PA.can('can-view-invoices')
			])
			const context: PolicyContext = { type: 'property', propertyId: 'E9' }
			
			const result = evaluatePermission(mockUserPermissions, assertion, context)
			
			expect(result.allowed).toBe(true)
		})

		it('should handle OR logic correctly', () => {
			const assertion = PA.some([
				PA.can('can-manage-permissions'), // User doesn't have this
				PA.can('can-view-invoices') // But has this
			])
			const context: PolicyContext = { type: 'property', propertyId: 'E9' }
			
			const result = evaluatePermission(mockUserPermissions, assertion, context)
			
			expect(result.allowed).toBe(true)
		})

		it('should handle global permissions correctly', () => {
			const assertion = PA.can('can-submit-work-orders')
			const propertyContext: PolicyContext = { type: 'property', propertyId: 'E9' }
			
			// Global permission should satisfy property-scoped request
			const result = evaluatePermission(mockUserPermissions, assertion, propertyContext)
			
			expect(result.allowed).toBe(true)
		})

		it('should provide detailed failure information', () => {
			const assertion = PA.all([
				PA.can('can-view-property'),
				PA.can('can-manage-permissions') // Missing this
			])
			const context: PolicyContext = { type: 'property', propertyId: 'E9' }
			
			const result = evaluatePermission(mockUserPermissions, assertion, context)
			
			expect(result.allowed).toBe(false)
			expect(result.failedAssertions).toHaveLength(2) // Root AND + individual permission
			expect(result.reason).toContain('All conditions must be met')
		})
	})

	describe('Route Filtering Integration', () => {
		it('should filter routes based on user permissions', () => {
			const context: PolicyContext = { type: 'property', propertyId: 'E9' }
			
			const accessibleRoutes = filterRoutesByPermissions(
				ROUTE_CONFIG.slice(0, 5), // Test with first 5 routes
				mockUserPermissions,
				context
			)
			
			// Should include routes without permissions and those user has access to
			expect(accessibleRoutes.length).toBeGreaterThan(0)
			
			// Should include dashboard (no permissions required)
			expect(accessibleRoutes.some(r => r.id === 'dashboard')).toBe(true)
			
			// Should include property-info (user has can-view-property)
			expect(accessibleRoutes.some(r => r.id === 'property-info')).toBe(true)
		})

		it('should exclude admin routes for non-admin users', () => {
			const adminRoutes = ROUTE_CONFIG.filter(r => r.section === 'management')
			const accessibleRoutes = filterRoutesByPermissions(
				adminRoutes,
				mockUserPermissions,
				{ type: 'global' }
			)
			
			// Regular user shouldn't have access to any management routes
			expect(accessibleRoutes).toHaveLength(0)
		})

		it('should include admin routes for admin users', () => {
			const adminRoutes = ROUTE_CONFIG.filter(r => r.section === 'management')
			const accessibleRoutes = filterRoutesByPermissions(
				adminRoutes,
				mockAdminPermissions,
				{ type: 'global' }
			)
			
			// Admin user should have access to management routes
			expect(accessibleRoutes.length).toBeGreaterThan(0)
			expect(accessibleRoutes.some(r => r.id === 'management-properties')).toBe(true)
		})
	})

	describe('Navigation Generation', () => {
		it('should generate navigation items with correct access flags', () => {
			const navItems = generateSidebarItems('main', {
				currentPath: '/dashboard',
				currentPropertyId: 'E9',
				userPermissions: mockUserPermissions,
				context: { type: 'property', propertyId: 'E9' }
			})
			
			// Should have at least some items
			expect(navItems.length).toBeGreaterThan(0)
			
			// Dashboard should be included and accessible
			const dashboard = navItems.find(item => item.id === 'dashboard')
			expect(dashboard).toBeDefined()
			expect(dashboard?.hasAccess).toBe(true)
			
			// Property info should be accessible
			const propertyInfo = navItems.find(item => item.id === 'property-info')
			expect(propertyInfo?.hasAccess).toBe(true)
		})

		it('should resolve dynamic paths correctly', () => {
			const navItems = generateSidebarItems('main', {
				currentPropertyId: 'E9',
				userPermissions: mockUserPermissions,
				context: { type: 'property', propertyId: 'E9' }
			})
			
			// Property info should have resolved path
			const propertyInfo = navItems.find(item => item.id === 'property-info')
			expect(propertyInfo?.href).toBe('/properties/E9')
			
			// Services should have resolved path
			const services = navItems.find(item => item.id === 'services')
			expect(services?.href).toBe('/properties/E9/services')
		})

		it('should mark active routes correctly', () => {
			const navItems = generateSidebarItems('main', {
				currentPath: '/properties/E9/services',
				currentPropertyId: 'E9',
				userPermissions: mockUserPermissions,
				context: { type: 'property', propertyId: 'E9' }
			})
			
			// Services route should be marked as active
			const services = navItems.find(item => item.id === 'services')
			expect(services?.active).toBe(true)
			
			// Dashboard should not be active
			const dashboard = navItems.find(item => item.id === 'dashboard')
			expect(dashboard?.active).toBe(false)
		})
	})

	describe('Context Compatibility', () => {
		it('should handle property-scoped permissions correctly', () => {
			// User has permission for property E9 only
			const e9Context: PolicyContext = { type: 'property', propertyId: 'E9' }
			const e10Context: PolicyContext = { type: 'property', propertyId: 'E10' }
			
			const assertion = PA.can('can-view-property')
			
			// Should allow access to E9
			const e9Result = evaluatePermission(mockUserPermissions, assertion, e9Context)
			expect(e9Result.allowed).toBe(true)
			
			// Should deny access to E10
			const e10Result = evaluatePermission(mockUserPermissions, assertion, e10Context)
			expect(e10Result.allowed).toBe(false)
		})

		it('should handle resource-specific permissions', () => {
			const resourceContext: PolicyContext = {
				type: 'resource',
				resourceType: 'invoice',
				resourceId: 'inv-123',
				propertyId: 'E9'
			}
			
			// Property-scoped permission should satisfy resource request within same property
			const assertion = PA.can('can-view-invoices')
			const result = evaluatePermission(mockUserPermissions, assertion, resourceContext)
			
			expect(result.allowed).toBe(true)
		})
	})

	describe('Error Cases', () => {
		it('should handle empty permission sets gracefully', () => {
			const assertion = PA.can('can-view-property')
			const result = evaluatePermission([], assertion)
			
			expect(result.allowed).toBe(false)
			expect(result.missingPermissions).toContain('can-view-property')
		})

		it('should handle revoked permissions', () => {
			const revokedPermissions: UserPermission[] = [{
				...mockUserPermissions[0],
				revokedAt: new Date()
			}]
			
			const assertion = PA.can('can-view-property')
			const result = evaluatePermission(revokedPermissions, assertion)
			
			expect(result.allowed).toBe(false)
		})

		it('should handle expired permissions', () => {
			const expiredPermissions: UserPermission[] = [{
				...mockUserPermissions[0],
				notAfter: new Date('2023-01-01') // Expired
			}]
			
			const assertion = PA.can('can-view-property')
			const result = evaluatePermission(expiredPermissions, assertion)
			
			expect(result.allowed).toBe(false)
		})
	})
})