# Durable Object Migration System

Each Durable Object manages its own schema version and migrations using the `MigrationManager`.

## Key Concepts

### 1. Self-Managed Migrations
- Each DO checks its version on startup (in `constructor`)
- Migrations run automatically via `state.blockConcurrencyWhile()`
- Version stored in DO's own storage as `system:version`

### 2. Storage Pattern: Key-Value with JSON
We use Durable Object storage (key-value) instead of SQL tables:

```typescript
// Simple data (single record) → JSON blob
await storage.put('user:profile', { id, name, email, ... })
await storage.put('user:preferences', { language: 'en', ... })

// Collections → JSON arrays
await storage.put('user:unit-access', [{ unitId, accessType, ... }])
await storage.put('unit:list', ['unit-1', 'unit-2'])

// Indexed data → Multiple keys
await storage.put('units:unit-1', { id, name, ... })
await storage.put('units:unit-2', { id, name, ... })
```

**Benefits:**
- ✅ No table schema complexity
- ✅ Flexible JSON structure
- ✅ Fast key-value lookups
- ✅ No N+1 query problems
- ✅ Natural fit for DO storage API

### 3. Migration Files Are Code
Migrations are TypeScript functions, not SQL files:

```typescript
// area-migrations.ts
export const areaMigrations: Migration[] = [
  createMigration(1, 'Initial setup', async (storage) => {
    await storage.put('unit:list', [])
    await storage.put('workorder:list', [])
  }),

  createMigration(2, 'Add contracts', async (storage) => {
    await storage.put('contract:list', [])
  }),
]
```

**Benefits:**
- ✅ Type-safe
- ✅ Can use any logic (not just storage operations)
- ✅ Easy to test
- ✅ No file loading complexity

## Creating a New Migration

### Step 1: Add migration to `{entity}-migrations.ts`

```typescript
// area-migrations.ts
export const AREA_CURRENT_VERSION = 2 // Increment this!

export const areaMigrations: Migration[] = [
  // ... existing migrations ...

  createMigration(2, 'Add project tracking', async (storage) => {
    // Initialize new data structures
    await storage.put('project:list', [])

    // Migrate existing data if needed
    const units = await storage.get('unit:list') || []
    for (const unitId of units) {
      await storage.put(`project:byUnit:${unitId}`, [])
    }
  }),
]
```

### Step 2: Update the DO class (if needed)

```typescript
// area.ts

// Add methods for new functionality
async createProject(input: CreateProjectInput): Promise<Project> {
  const project: Project = {
    id: crypto.randomUUID(),
    ...input,
  }

  await this.ctx.storage.put(`project:${project.id}`, project)

  const projects = await this.ctx.storage.get<string[]>('project:list') || []
  projects.push(project.id)
  await this.ctx.storage.put('project:list', projects)

  return project
}
```

### Step 3: Deploy

Migrations run automatically when DOs are accessed after deployment.

## Adding Rollback Support (Optional)

```typescript
createMigration(
  2,
  'Add contracts',

  // Up migration
  async (storage) => {
    await storage.put('contract:list', [])
  },

  // Down migration (optional)
  async (storage) => {
    await storage.delete('contract:list')
  }
)
```

Call rollback manually via GraphQL mutation or admin tool:

```typescript
const area = env.AREA.get(env.AREA.idFromName(areaId))
await area.rollbackTo(1) // Rollback to version 1
```

## Storage Patterns

### Pattern 1: Simple Entity (Single Record)

Use for metadata, preferences, settings:

```typescript
// Write
await storage.put('area:metadata', {
  id: 'area-1',
  name: 'Villa Complex',
  type: 'COMMUNITY',
})

// Read
const metadata = await storage.get<AreaMetadata>('area:metadata')
```

### Pattern 2: Collection (Array)

Use for lists, permissions, memberships:

```typescript
// Write
const permissions = await storage.get('unit:permissions:E9') || []
permissions.push({ userId: 'alice', accessType: 'OWNER' })
await storage.put('unit:permissions:E9', permissions)

// Read
const permissions = await storage.get<Permission[]>('unit:permissions:E9') || []
```

### Pattern 3: Indexed Entities

Use for entities you need to list and access individually:

```typescript
// Create
await storage.put(`units:${unitId}`, unit)
const list = await storage.get<string[]>('unit:list') || []
list.push(unitId)
await storage.put('unit:list', list)

// Read all
const unitIds = await storage.get<string[]>('unit:list') || []
const units = await Promise.all(
  unitIds.map(id => storage.get<Unit>(`units:${id}`))
)

// Read one
const unit = await storage.get<Unit>(`units:${unitId}`)

// Delete
await storage.delete(`units:${unitId}`)
const list = await storage.get<string[]>('unit:list') || []
await storage.put('unit:list', list.filter(id => id !== unitId))
```

### Pattern 4: Secondary Indexes

Use for lookups by different keys:

```typescript
// Create work order with multiple indexes
await storage.put(`workorder:${woId}`, workOrder)

// Primary list
const all = await storage.get('workorder:list') || []
all.push(woId)
await storage.put('workorder:list', all)

// Index by unit
const byUnit = await storage.get(`workorder:byUnit:${unitId}`) || []
byUnit.push(woId)
await storage.put(`workorder:byUnit:${unitId}`, byUnit)

// Index by status
const byStatus = await storage.get(`workorder:byStatus:PENDING`) || []
byStatus.push(woId)
await storage.put(`workorder:byStatus:PENDING`, byStatus)
```

## Debugging Migrations

### Check migration status

```typescript
const area = env.AREA.get(env.AREA.idFromName(areaId))
const status = await area.getMigrationStatus()
// {
//   currentVersion: 1,
//   targetVersion: 2,
//   pendingMigrations: 1,
//   isUpToDate: false
// }
```

### View migration logs

Migrations log to console:
```
Running 1 migrations from v1 to v2
  Applying v2: Add project tracking
Migrations complete. Now at v2
```

### Force migration re-run

Delete the version key to force migrations to run again:

```typescript
// WARNING: Only for development/testing!
await storage.delete('system:version')
```

## Best Practices

1. **Never skip versions**: Migrations must be sequential (1 → 2 → 3)
2. **Make migrations idempotent**: Safe to run multiple times
3. **Test migrations**: Create test DOs and verify migrations work
4. **Keep migrations small**: One logical change per migration
5. **Document complex migrations**: Add comments explaining why
6. **Version incrementally**: Don't jump versions (use 1, 2, 3, not 1, 10, 20)
7. **Use JSON blobs for simple data**: No need for complex structures
8. **Plan for rollback**: Add `down()` functions for important migrations

## Migration Lifecycle

```
1. Developer adds migration to {entity}-migrations.ts
2. Developer increments CURRENT_VERSION constant
3. Developer deploys code
4. User request hits Worker
5. Worker routes to specific DO instance
6. DO constructor runs
7. MigrationManager checks version
8. If behind, runs pending migrations in order
9. Updates system:version after each migration
10. DO initialization completes
11. Request processing continues
```

## Performance Considerations

- Migrations block DO initialization via `blockConcurrencyWhile()`
- Keep migrations fast (<1 second)
- For large data migrations, consider:
  - Batching operations
  - Running migrations in background
  - Using migration version ranges

## Example: Complete DO with Migrations

See `worker/durable-objects/area.ts` for a complete implementation showing:
- Migration setup
- Storage patterns
- Type-safe operations
- Cross-DO communication
