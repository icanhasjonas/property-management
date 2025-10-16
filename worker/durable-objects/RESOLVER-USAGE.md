# Using Durable Objects in GraphQL Resolvers

This document explains how to interact with Durable Objects from GraphQL resolvers.

## Quick Start

```typescript
import { getUserFromContext, getAreaFromContext, getManagementTeamFromContext } from '../durable-objects/helpers'

// In a resolver function:
export const myQuery = async (_, { unitId }, context: GraphQLContext) => {
  // Get User DO for the authenticated user
  const userDO = getUserFromContext(context)
  const profile = await userDO.getProfile()

  // Get Area DO (requires context.areaId to be set)
  const areaDO = getAreaFromContext(context)
  const unit = await areaDO.getUnit(unitId)

  return { profile, unit }
}
```

## Helper Functions

The `worker/durable-objects/helpers.ts` module provides convenient functions:

### Getting DOs from Context

```typescript
import { getUserFromContext, getAreaFromContext, getManagementTeamFromContext } from '../durable-objects/helpers'

// Get User DO for authenticated user
const userDO = getUserFromContext(context)

// Get Area DO (requires context.areaId)
const areaDO = getAreaFromContext(context)

// Get ManagementTeam DO (requires context.managementTeamId)
const teamDO = getManagementTeamFromContext(context)
```

### Getting DOs by ID

```typescript
import { getUserDO, getAreaDO, getManagementTeamDO } from '../durable-objects/helpers'

// Get specific DOs by ID
const userDO = getUserDO(context.env, 'user-123')
const areaDO = getAreaDO(context.env, 'area-456')
const teamDO = getManagementTeamDO(context.env, 'team-789')
```

### Initializing New DOs

```typescript
import { initializeUser, initializeArea, initializeManagementTeam } from '../durable-objects/helpers'

// Initialize new User
await initializeUser(context.env, 'user-123', {
  id: 'user-123',
  email: 'user@example.com',
  name: 'John Doe',
  role: 'OWNER',
  status: 'ACTIVE',
})

// Initialize new Area
await initializeArea(context.env, 'area-456', {
  id: 'area-456',
  name: 'Villa Complex',
  type: 'COMMUNITY',
})

// Initialize new ManagementTeam
await initializeManagementTeam(context.env, 'team-789', {
  id: 'team-789',
  name: 'Property Management Ltd',
})
```

## Context Requirements

### For User DO Access
- Requires: `context.env` and `context.user`
- The authenticated user's ID is used automatically

### For Area DO Access
- Requires: `context.env` and `context.areaId`
- You must set `context.areaId` based on the query parameters
- Example: Extract from `propertyId` or `unitId` in query args

### For ManagementTeam DO Access
- Requires: `context.env` and `context.managementTeamId`
- You must set `context.managementTeamId` based on tenant or user data

## Example: User Profile Query

```typescript
export const authQueries = {
  me: async (_, __, context: GraphQLContext) => {
    if (!context.user) {
      throw new Error('Not authenticated')
    }

    // Get User DO
    const userDO = getUserFromContext(context)

    // Fetch profile from DO storage
    const profile = await userDO.getProfile()

    if (!profile) {
      throw new Error('User profile not found')
    }

    return profile
  },
}
```

## Example: Unit Access Query

```typescript
export const propertyQueries = {
  unit: async (_, { areaId, unitId }, context: GraphQLContext) => {
    if (!context.user) {
      throw new Error('Not authenticated')
    }

    // Get Area DO
    const areaDO = getAreaDO(context.env, areaId)

    // Check if user has access to this unit
    const permission = await areaDO.checkUnitAccess(unitId, context.user.id)

    if (!permission) {
      throw new Error('Access denied to this unit')
    }

    // Get unit details
    const unit = await areaDO.getUnit(unitId)

    return unit
  },
}
```

## Example: Creating Work Order

```typescript
export const workOrderMutations = {
  createWorkOrder: async (_, { input }, context: GraphQLContext) => {
    if (!context.user) {
      throw new Error('Not authenticated')
    }

    // Get Area DO
    const areaDO = getAreaDO(context.env, input.areaId)

    // Check user has access to the unit
    const permission = await areaDO.checkUnitAccess(input.unitId, context.user.id)
    if (!permission) {
      throw new Error('Access denied to this unit')
    }

    // Create work order via Area DO
    const workOrder = await areaDO.createWorkOrder({
      unitId: input.unitId,
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      status: 'DRAFT',
      submittedBy: context.user.id,
    })

    return workOrder
  },
}
```

## Example: Cross-DO Communication

Durable Objects can communicate directly with each other:

```typescript
// In Area DO, granting unit access automatically notifies User DO
async grantUnitAccess(input) {
  const permission = { /* ... */ }

  // Save permission in Area DO
  await this.ctx.storage.put(`unit:permissions:${unitId}`, permissions)

  // Notify User DO (cross-DO communication)
  const user = this.env.USER.get(this.env.USER.idFromName(userId))
  await user.addUnitAccess(unitId, permission)
  await user.broadcastEvent({
    type: 'UNIT_ACCESS_GRANTED',
    payload: { unitId, permission },
  })
}
```

## Migration from Mock Data

When migrating resolvers from mock data to DOs:

1. **Replace mock data imports** with DO helper imports
2. **Add context checks** for required context fields (env, areaId, etc.)
3. **Call DO methods** instead of filtering mock arrays
4. **Handle async operations** (all DO methods are async)
5. **Update error messages** to be more specific about missing context

### Before (Mock Data):
```typescript
export const propertyQueries = {
  units: (_, { areaId }, context: GraphQLContext) => {
    return mockUnits.filter(u => u.areaId === areaId)
  },
}
```

### After (Durable Objects):
```typescript
export const propertyQueries = {
  units: async (_, { areaId }, context: GraphQLContext) => {
    if (!context.env) {
      throw new Error('Environment not available')
    }

    const areaDO = getAreaDO(context.env, areaId)
    return await areaDO.getUnits()
  },
}
```

## Best Practices

1. **Always check context.env** before calling DO helpers
2. **Use helper functions** instead of manually getting DO stubs
3. **Handle initialization** - check if DO is initialized before calling methods
4. **Cache DO references** if calling multiple methods on the same DO
5. **Use cross-DO communication** for updates that affect multiple DOs
6. **Keep transactions within a single DO** for consistency
7. **Use context.areaId** for property-scoped operations
8. **Document required context fields** in resolver comments

## Error Handling

```typescript
export const myQuery = async (_, args, context: GraphQLContext) => {
  try {
    // Validate context
    if (!context.env) {
      throw new Error('Environment not available')
    }

    if (!context.user) {
      throw new Error('Not authenticated')
    }

    // Get DO
    const userDO = getUserFromContext(context)

    // Call DO method
    const result = await userDO.someMethod()

    if (!result) {
      throw new Error('Resource not found')
    }

    return result

  } catch (error) {
    console.error('Error in myQuery:', error)
    throw error // Re-throw for GraphQL error handling
  }
}
```

## Performance Considerations

- **DO calls are network operations** - minimize round trips
- **Batch operations when possible** - fetch multiple items in one call
- **Cache DO stubs** if calling multiple methods on same DO
- **Use Promise.all** for parallel DO operations that don't depend on each other

```typescript
// Good: Parallel operations
const [profile, unitAccess, preferences] = await Promise.all([
  userDO.getProfile(),
  userDO.getUnitAccess(),
  userDO.getPreferences(),
])

// Bad: Sequential operations (slower)
const profile = await userDO.getProfile()
const unitAccess = await userDO.getUnitAccess()
const preferences = await userDO.getPreferences()
```
