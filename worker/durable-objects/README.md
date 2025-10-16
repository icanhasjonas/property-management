# Durable Objects Implementation

This directory contains the complete Durable Objects implementation for the Homesquad multi-tenant architecture.

## Architecture Overview

We use a **three-DO architecture** for multi-tenant property management:

1. **Area DO** (`area.ts`) - Per area/building/community
   - Manages units, work orders, permissions
   - Handles cross-DO communication with User DO

2. **User DO** (`user.ts`) - Per user
   - Stores user profile, preferences, sessions
   - Tracks unit access and team memberships
   - Manages WebSocket connections for real-time updates

3. **ManagementTeam DO** (`management-team.ts`) - Per management company
   - Team member management
   - Vendor relationships
   - Community-wide announcements

## Files

### Core Implementation
- **`base-migration.ts`** - Reusable migration engine for all DOs
- **`area.ts`** - Area Durable Object implementation
- **`area-migrations.ts`** - Area-specific migrations
- **`user.ts`** - User Durable Object implementation
- **`user-migrations.ts`** - User-specific migrations
- **`management-team.ts`** - ManagementTeam Durable Object implementation
- **`management-team-migrations.ts`** - ManagementTeam-specific migrations
- **`helpers.ts`** - Helper functions for accessing DOs from resolvers

### Documentation
- **`MIGRATIONS.md`** - Complete migration system documentation
- **`RESOLVER-USAGE.md`** - Guide for using DOs in GraphQL resolvers
- **`README.md`** - This file

### Legacy (to be removed)
- **`Organization.ts`** - Old single-DO-per-tenant pattern (deprecated)

## Migration System

Each Durable Object manages its own schema version and migrations:

```typescript
// In constructor:
this.migrationManager = new MigrationManager(state.storage, {
  migrations: areaMigrations,
  currentVersion: AREA_CURRENT_VERSION,
})

state.blockConcurrencyWhile(async () => {
  await this.migrationManager.runMigrations()
})
```

### Adding a New Migration

1. **Increment version constant** in `{entity}-migrations.ts`
```typescript
export const AREA_CURRENT_VERSION = 2 // Was 1
```

2. **Add migration** to migrations array
```typescript
export const areaMigrations: Migration[] = [
  // ... existing migrations ...

  createMigration(2, 'Add project tracking', async (storage) => {
    await storage.put('project:list', [])
  }),
]
```

3. **Deploy** - Migrations run automatically on next DO access

See `MIGRATIONS.md` for detailed migration patterns and best practices.

## Storage Patterns

We use key-value storage with JSON instead of SQL tables:

### Pattern 1: Simple Entity (JSON Blob)
```typescript
await storage.put('area:metadata', { id, name, type, ... })
```

### Pattern 2: Collection (JSON Array)
```typescript
await storage.put('unit:permissions:E9', [
  { userId: 'alice', accessType: 'OWNER' },
  // ...
])
```

### Pattern 3: Indexed Entities
```typescript
await storage.put('units:unit-1', { id: 'unit-1', ... })
await storage.put('unit:list', ['unit-1', 'unit-2'])
```

### Pattern 4: Secondary Indexes
```typescript
await storage.put('workorder:byUnit:E9', ['wo-1', 'wo-2'])
await storage.put('workorder:byStatus:PENDING', ['wo-1', 'wo-3'])
```

## Using DOs in GraphQL Resolvers

Import helper functions:

```typescript
import { getUserFromContext, getAreaDO } from '../durable-objects/helpers'

export const myQuery = async (_, { areaId, unitId }, context: GraphQLContext) => {
  // Get User DO for authenticated user
  const userDO = getUserFromContext(context)
  const profile = await userDO.getProfile()

  // Get Area DO by ID
  const areaDO = getAreaDO(context.env, areaId)
  const unit = await areaDO.getUnit(unitId)

  return { profile, unit }
}
```

See `RESOLVER-USAGE.md` for comprehensive examples and migration guides.

## Cross-DO Communication

DOs can call methods directly on other DOs:

```typescript
// In Area DO - granting unit access
async grantUnitAccess(userId: string, unitId: string) {
  // Save permission locally
  const permission = { /* ... */ }
  await this.ctx.storage.put(`unit:permissions:${unitId}`, permissions)

  // Notify User DO directly
  const user = this.env.USER.get(this.env.USER.idFromName(userId))
  await user.addUnitAccess(unitId, permission)
  await user.broadcastEvent({
    type: 'UNIT_ACCESS_GRANTED',
    payload: { unitId, permission },
  })
}
```

## Initialization

Each DO must be initialized before use:

```typescript
import { initializeArea, initializeUser } from './helpers'

// Initialize new Area
await initializeArea(env, 'area-123', {
  id: 'area-123',
  name: 'Villa Complex',
  type: 'COMMUNITY',
})

// Initialize new User
await initializeUser(env, 'user-456', {
  id: 'user-456',
  email: 'user@example.com',
  name: 'John Doe',
  role: 'OWNER',
  status: 'ACTIVE',
})
```

## Performance Considerations

- **DO method calls are network operations** - minimize round trips
- **Use Promise.all** for parallel operations
- **Cache DO stubs** when calling multiple methods
- **Batch operations** when possible

```typescript
// Good: Parallel
const [profile, unitAccess, preferences] = await Promise.all([
  userDO.getProfile(),
  userDO.getUnitAccess(),
  userDO.getPreferences(),
])

// Bad: Sequential (slower)
const profile = await userDO.getProfile()
const unitAccess = await userDO.getUnitAccess()
const preferences = await userDO.getPreferences()
```

## Deployment

DOs are configured in `wrangler.toml`:

```toml
[[durable_objects.bindings]]
name = "AREA"
class_name = "Area"
script_name = "malee-dashboard"

[[durable_objects.bindings]]
name = "USER"
class_name = "User"
script_name = "malee-dashboard"

[[durable_objects.bindings]]
name = "MANAGEMENT_TEAM"
class_name = "ManagementTeam"
script_name = "malee-dashboard"
```

And exported from `worker/worker.ts`:

```typescript
export { Area, ManagementTeam }
export { UserDO as User }
```

## Testing

Check migration status:

```typescript
const area = env.AREA.get(env.AREA.idFromName('area-123'))
const status = await area.getMigrationStatus()
// { currentVersion: 1, targetVersion: 1, isUpToDate: true }
```

Force migration re-run (dev only):

```typescript
await storage.delete('system:version')
```

## Current Implementation Status

✅ **Complete**:
- Base migration system
- Area DO with migrations
- User DO with migrations
- ManagementTeam DO with migrations
- Helper functions for resolver access
- Comprehensive documentation
- DO bindings configured in wrangler.toml
- GraphQL context integration

🔄 **In Progress**:
- Incremental resolver migration from mock data to DOs

📋 **Planned**:
- WebSocket subscription implementation
- Real-time event broadcasting
- Migration of all resolvers to use DOs

## Architecture Benefits

1. **Strong Isolation** - Each tenant's data completely isolated
2. **No Connection Pools** - Each DO has its own storage
3. **Automatic Scaling** - DOs scale independently
4. **Type Safety** - Full TypeScript coverage
5. **Cross-DO Communication** - Direct method calls, no HTTP
6. **Self-Managed Migrations** - Each DO tracks its own version
7. **WebSocket Support** - Real-time updates per user

## Next Steps

1. **Migrate resolvers incrementally** to use DOs instead of mock data
2. **Add initialization logic** for new tenants/areas/users
3. **Implement WebSocket subscriptions** for real-time updates
4. **Add monitoring** for DO performance and errors
5. **Create admin tools** for managing DOs and migrations

For detailed implementation guidance, see:
- `MIGRATIONS.md` - Migration patterns
- `RESOLVER-USAGE.md` - GraphQL resolver integration
- `../ARCHITECTURE-DO.md` - Overall architecture design
