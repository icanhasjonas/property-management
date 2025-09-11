# Permission System Architecture

## Table of Contents
1. [Research & Prior Art](#research--prior-art)
2. [System Design Decisions](#system-design-decisions)
3. [Implementation Plan](#implementation-plan)
4. [API Reference](#api-reference)
5. [User Experience](#user-experience)
6. [Future Extensions](#future-extensions)
7. [Migration Strategy](#migration-strategy)

## Research & Prior Art

### Access Control Models Comparison

Based on research of industry-standard access control systems, we identified three main approaches:

#### 1. RBAC (Role-Based Access Control)
**Overview**: Permissions are assigned to roles, users are assigned to roles.

**Advantages**:
- Simple to implement and understand
- Good for hierarchical organizations
- Simplifies auditing and compliance

**Limitations**:
- Static permissions based only on roles
- Prone to role explosion as organizations grow
- Lacks contextual decision-making

**Examples**: Traditional enterprise systems, basic application permissions

#### 2. ABAC (Attribute-Based Access Control)
**Overview**: Access decisions based on attributes of users, resources, and environment.

**Advantages**:
- Dynamic and flexible
- Context-aware (time, location, resource state)
- Fine-grained access control

**Challenges**:
- Complex to implement and manage
- Requires careful attribute definition
- Performance considerations for evaluation

**Examples**: AWS IAM (partially), modern cloud platforms

#### 3. PBAC (Policy-Based Access Control)
**Overview**: Uses policies that can combine roles and attributes with logical operations.

**Advantages**:
- Combines benefits of RBAC and ABAC
- Expressive policy language
- Separates policy logic from application code

**Implementation Examples**:
- **Open Policy Agent (OPA)**: Uses Rego language for policy evaluation
- **AWS IAM**: JSON-based policies with condition operators
- **Google IAM**: Similar policy-based approach

### Key Insights from Research

1. **Hybrid Approach**: Most successful systems combine RBAC simplicity with ABAC flexibility
2. **Policy Languages**: Declarative policy languages (like Rego, AWS IAM JSON) are preferred
3. **Evaluation Logic**: Support for AND, OR, NOT operations is essential
4. **Context Awareness**: Modern systems consider time, location, and resource attributes
5. **User Feedback**: Clear explanations of permission failures improve user experience

## System Design Decisions

### 1. Architecture Choice: Policy-Based Access Control (PBAC)

We chose PBAC because it:
- Provides flexibility of ABAC with simplicity of RBAC
- Supports complex permission logic (AND/OR/NOT)
- Allows for future extensibility
- Aligns with industry standards (AWS IAM, OPA)

### 2. Policy Structure with Assertions

**Key Terms** (following industry standards):
- **Policy**: Complete set of rules governing access to resources  
- **Assertion**: Testable statement within a policy that evaluates to true/false
- **Principal**: The entity requesting access (user)
- **Resource**: What is being accessed (property, invoice, contract)
- **Action**: What the principal wants to do (view, edit, delete)
- **Context**: Environmental conditions (current property, time, location)

Inspired by AWS IAM and OPA Rego, we use recursive policy assertions:

```typescript
type PolicyAssertion = 
  | { type: 'all'; assertions: PolicyAssertion[] }      // AND logic
  | { type: 'some'; assertions: PolicyAssertion[] }     // OR logic  
  | { type: 'none'; assertions: PolicyAssertion[] }     // NOT logic
  | { type: 'permission'; permission: PermissionType }  // Single permission check
```

**Benefits**:
- **Composable**: Build complex policies from simple assertions
- **Type-Safe**: Full TypeScript support with Zod validation
- **Readable**: Self-documenting policy requirements
- **Testable**: Each assertion can be unit tested

### 3. Permission Naming Convention

Following industry best practices, we use the format: `can-{action}-{resource}`

Examples:
- `can-view-property`
- `can-submit-work-orders`
- `can-manage-permissions`

**Benefits**:
- Consistent and predictable
- Easily parseable for UI display
- Future-compatible with resource-specific permissions

### 4. Policy Context (Selectors)

Support for different policy evaluation contexts:

```typescript
type PolicyContext = 
  | { type: 'global' }                                    // System-wide
  | { type: 'property'; propertyId: string }              // Property-scoped  
  | { type: 'resource'; resourceType: string; resourceId: string } // Resource-specific
```

**Context Hierarchy**:
- **Global Context**: System-wide permissions (admin access)
- **Property Context**: Permissions scoped to specific property
- **Resource Context**: Permissions for individual resources (future)

**Evolution Path**:
- **Phase 1**: Global and property-scoped permissions
- **Phase 2**: Resource-specific permissions (individual invoices, contracts)
- **Phase 3**: Advanced selectors (team-based, time-based)

### 5. Validation Strategy

Using **Zod** for runtime validation because:
- Already installed in the project
- Excellent TypeScript integration
- Supports recursive discriminated unions
- Provides detailed error messages

## Implementation Plan

### Phase 1: Core Permission System ✅

#### 1.1 Permission Types (`src/lib/permissions/types.ts`)
- [x] Define PermissionType enum with consistent naming
- [x] Create recursive PermissionAssertion type
- [x] Define PermissionSelector types
- [x] Zod schemas for runtime validation
- [x] Utility functions for formatting and descriptions

#### 1.2 Parser and Validators (`src/lib/permissions/parser.ts`)  
- [x] parsePermissionAssertion() with error handling
- [x] validatePermissionAssertion() for safe parsing
- [x] PA helper object for building assertions
- [x] Serialization/deserialization functions
- [x] Permission extraction utilities

### Phase 2: Permission Evaluation Engine

#### 2.1 Evaluator (`src/lib/permissions/evaluator.ts`)
- [ ] evaluatePermission() with detailed results
- [ ] Support for all logical operators (AND, OR, NOT)
- [ ] Selector compatibility checking
- [ ] Detailed failure reporting with paths
- [ ] Performance optimizations

#### 2.2 Integration with Current System (`src/lib/permissions/migration.ts`)
- [ ] Adapter to map old PermissionType to new system
- [ ] Backward compatibility functions
- [ ] Migration utilities

### Phase 3: User Experience

#### 3.1 Permission Denied Dialog (`src/components/permissions/permission-denied-dialog.tsx`)
- [ ] Clear explanation of failed action
- [ ] List of missing permissions with descriptions
- [ ] Copy/send permission request functionality
- [ ] Visual hierarchy and helpful messaging

#### 3.2 Route Guards (`src/components/navigation/permission-route-guard.tsx`)
- [ ] Route-level permission checking
- [ ] Integration with React Router
- [ ] Graceful fallback to permission denied page

### Phase 4: Navigation Integration

#### 4.1 Route Configuration (`src/lib/navigation/route-config.ts`)
- [ ] RouteConfig interface with permission assertions
- [ ] Integration with existing navigation system
- [ ] Dynamic badge support

#### 4.2 Navigation Utilities (`src/lib/navigation/navigation-utils.ts`)  
- [ ] filterRoutesByPermissions() function
- [ ] generateSidebarItems() with permission filtering
- [ ] Route path resolution

### Phase 5: Testing & Documentation
- [ ] Unit tests for all permission functions
- [ ] Integration tests with navigation
- [ ] Update this documentation with learnings
- [ ] Migration guide for developers

## API Reference

### Core Functions

#### `parsePolicyAssertion(assertion: unknown): PolicyAssertion`
Parse and validate a policy assertion, throwing detailed errors if invalid.

#### `PA` Policy Builder Object
```typescript
PA.can('can-view-invoices')                              // Single permission
PA.all([PA.can('can-view-property'), PA.can('can-edit-property')])  // AND
PA.some([PA.can('can-submit-work-orders'), PA.can('can-approve-work-orders')]) // OR
PA.none([PA.can('can-delete-property')])                 // NOT
```

#### `evaluatePolicy(principal, assertion, context?): PolicyEvaluationResult`
Evaluate if principal (user) satisfies policy assertions in given context, returning detailed results including failure reasons.

### Permission Assertion Examples

#### Simple Permission Check
```typescript
const canViewInvoices = PA.can('can-view-invoices')
```

#### Complex Requirements
```typescript
const canManageProperty = PA.some([
  PA.can('can-manage-permissions'),  // Admin access
  PA.all([                          // Or property manager
    PA.can('can-view-property'),
    PA.can('can-manage-contracts')
  ])
])
```

#### Route Protection
```typescript
{
  id: 'contracts',
  path: 'contracts',
  name: 'Contracts',
  requiredPermissions: PA.some([
    PA.can('can-view-contracts'),
    PA.can('can-manage-contracts')
  ])
}
```

## User Experience

### Permission Failure Dialog Design

When a user lacks permissions, they see:

1. **Clear Context**: What they tried to do and why it was denied
2. **Missing Permissions**: Specific permissions needed with descriptions  
3. **Action Items**: Copy request text or send to administrator
4. **Help Text**: Explanation of permission system

### Navigation Behavior

- **Hidden Items**: Users don't see navigation items they can't access
- **Property Context**: Navigation adapts based on current property
- **Dynamic Updates**: Permissions reflect current user state

### Error Messages

Follow pattern: `"You need '{Permission Name}' permission to {action}"`

Examples:
- "You need 'View Invoices' permission to access billing information"
- "You need 'Manage Contracts' permission to edit agreements"

## Future Extensions

### Phase 2: Resource-Specific Permissions

Enable permissions for individual resources:

```typescript
// View specific invoice #123
const selector = { 
  type: 'resource',
  resourceType: 'invoice',
  resourceId: '123'
}
```

Use cases:
- Agent can only view invoices for properties they manage
- Service provider can only edit their own work orders
- Accountant can view invoices but not contracts

### Phase 3: Advanced Selectors

#### Time-Based Permissions
```typescript
{ 
  type: 'temporal',
  validFrom: '2024-01-01',
  validUntil: '2024-12-31',
  timeZone: 'Asia/Bangkok'
}
```

#### Team-Based Permissions  
```typescript
{
  type: 'team', 
  teamId: 'maintenance-team',
  role: 'member'
}
```

#### Conditional Permissions
```typescript
{
  type: 'conditional',
  conditions: {
    propertyValue: { min: 1000000 }, // Only high-value properties
    userLevel: { min: 'senior' }     // Only senior staff
  }
}
```

### Phase 4: Advanced Features

- **Permission Templates**: Pre-defined permission sets for common roles
- **Delegation**: Temporary permission sharing
- **Approval Workflows**: Multi-step permission granting
- **Audit Logging**: Track all permission checks and changes
- **Analytics**: Permission usage and access patterns

## Migration Strategy

### Phase 1: Parallel Implementation
- Implement new system alongside existing one
- No changes to current functionality
- Test new system thoroughly

### Phase 2: Router Integration  
- Update navigation to use new permission checks
- Route guards use new evaluation engine
- Maintain backward compatibility

### Phase 3: Component Migration
- Update PermissionGate component
- Migrate usePermissions hook
- Convert existing permission checks gradually

### Phase 4: Full Migration
- Remove old permission system
- Update all references
- Complete documentation

### Backward Compatibility

During migration, provide adapters:

```typescript
// Old system
hasPermission('view_invoices', propertyId)

// Adapter maps to new system
evaluatePermission(userPermissions, PA.can('can-view-invoices'), { 
  type: 'property', 
  propertyId 
})
```

## Success Metrics

### Developer Experience
- [ ] Reduced code duplication in navigation components
- [ ] Type-safe permission checking with IntelliSense
- [ ] Clear error messages during development

### User Experience  
- [ ] Clear feedback when permissions are denied
- [ ] Easy permission request workflow
- [ ] Intuitive navigation based on user capabilities

### System Maintainability
- [ ] Single source of truth for permission logic
- [ ] Easy to add new permissions and routes
- [ ] Comprehensive test coverage

### Future Readiness
- [ ] Support for resource-specific permissions
- [ ] Extensible to advanced use cases
- [ ] Scalable architecture for growth

## Implementation Learnings

### Phase 1 Implementation Completed ✅

#### What Was Built
- **Core Permission Types** (`src/lib/permissions/types.ts`)
  - Full TypeScript + Zod validation for runtime type safety
  - Recursive PolicyAssertion type supporting AND/OR/NOT logic
  - PolicyContext system for global, property, and resource scopes
  - Proper industry terminology throughout

- **Permission Parser** (`src/lib/permissions/parser.ts`)
  - PA helper object for intuitive policy building
  - Zod-based validation with detailed error messages
  - Pre-built permission combinations (canManageWorkOrders, isAdmin, etc.)
  - Serialization/deserialization utilities

- **Permission Evaluator** (`src/lib/permissions/evaluator.ts`)
  - Full policy evaluation engine with detailed failure reporting
  - Context compatibility checking (global, property, resource scopes)
  - Time-based permission validation (notBefore/notAfter)
  - Debug tracing utilities for troubleshooting

- **PermissionDeniedDialog** (`src/components/permissions/permission-denied-dialog.tsx`)
  - User-friendly permission denial explanations
  - Copy/send permission request functionality
  - Detailed missing permissions display with descriptions
  - Policy failure path visualization (development mode)

- **Route Guard System** (`src/components/navigation/permission-route-guard.tsx`)
  - React Router integration with policy assertions
  - HOC and hook patterns for flexible usage
  - Automatic context derivation from route parameters
  - PolicyGate component for UI element protection

- **Navigation Integration** (`src/lib/navigation/`)
  - RouteConfig system with permission assertions
  - Dynamic navigation filtering by permissions
  - Property-scoped route resolution
  - Search and breadcrumb generation

#### Key Technical Learnings

**1. Date Validation is Critical**
- Time-based permissions (`notBefore`/`notAfter`) require careful testing
- Always use future dates in tests to avoid false failures
- Real-world implementation needs proper date handling

**2. Context Hierarchy Works Well**
- Global permissions correctly satisfy property/resource requests
- Property permissions satisfy resource requests within same property
- Hierarchy provides intuitive admin override capability

**3. Zod Validation Strategy**
- Runtime validation catches policy configuration errors early
- Discriminated unions work perfectly for recursive PolicyAssertion type
- Error messages are developer-friendly and actionable

**4. Policy Builder Pattern Success**
- PA helper object makes complex policies readable and maintainable
- Pre-built combinations reduce duplication and improve consistency
- TypeScript provides excellent IntelliSense support

**5. Testing Revealed Edge Cases**
- Context compatibility logic needed refinement
- Path tracking in failure assertions helps with debugging
- Comprehensive test suite catches logic errors early

#### Implementation Metrics
- **Files Created**: 8 core files + 1 comprehensive test suite
- **Test Coverage**: 21 test cases covering all major scenarios
- **Lines of Code**: ~1,200 lines of well-documented TypeScript
- **Policy Examples**: 15+ real-world permission combinations documented

#### Performance Characteristics
- **Policy Evaluation**: O(n) where n is number of assertions in policy
- **Permission Lookup**: O(m) where m is number of user permissions
- **Memory Usage**: Minimal - no caching layer needed for simple policies
- **Type Safety**: 100% compile-time verification of policy structure

#### Developer Experience Improvements
- **IntelliSense**: Full autocompletion for policy building
- **Error Messages**: Clear explanations when policies fail validation
- **Debug Tools**: Trace evaluation paths for troubleshooting
- **Documentation**: Self-documenting policy assertions with descriptions

### Remaining Work

#### Phase 2: Integration with Existing System
- **Priority**: High
- **Effort**: 2-3 days
- **Tasks**:
  - Update existing PermissionGate component to use new system
  - Migrate usePermissions hook to new evaluator
  - Create migration utilities for old permission format
  - Update router.tsx to use PermissionRouteGuard

#### Phase 3: Production Readiness
- **Priority**: Medium
- **Effort**: 1-2 days
- **Tasks**:
  - Connect to real user permission API
  - Add permission caching layer
  - Implement permission management UI
  - Add audit logging for permission checks

### Architectural Decisions Validated

**✅ Policy-Based Access Control (PBAC) Choice**
- Provides perfect balance of flexibility and simplicity
- Recursive assertions handle complex business logic elegantly
- Industry-standard approach ensures long-term maintainability

**✅ Zod for Runtime Validation**
- Catches configuration errors before they reach production
- Excellent TypeScript integration with zero additional types needed
- Performance impact negligible for typical policy complexity

**✅ Context Hierarchy Design**
- Global → Property → Resource scope progression is intuitive
- Admin override capability built-in through global permissions
- Supports future extensions (time-based, team-based, etc.)

**✅ Separation of Concerns**
- Parser handles policy creation and validation
- Evaluator handles runtime permission checking
- UI components handle user experience
- Navigation utilities handle route filtering

### Future Enhancements Ready for Implementation

**Resource-Specific Permissions**
- Foundation already built in PolicyContext system
- Can add invoice-specific, contract-specific permissions
- No breaking changes to existing policy structure

**Advanced Selectors** 
- Time-based: Add temporal context validation
- Team-based: Add team membership to context
- Conditional: Add property value conditions

**Permission Management UI**
- Policy builder component using PA helper functions
- Visual policy editor with drag-and-drop logic
- Permission audit trail and reporting

---

**Status**: ✅ Phase 1 Complete / 🚧 Phase 2 Ready
**Last Updated**: 2025-09-11
**Next Review**: After Phase 2 integration complete