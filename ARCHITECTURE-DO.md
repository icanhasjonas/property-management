# 🏗️ Durable Object Architecture - Area/Management/User Model

## Overview

Each major entity is its own **Durable Object** with isolated storage and cross-DO communication. This provides perfect isolation, auto-scaling, and real-time subscription capabilities.

---

## 🎯 Durable Object Structure

```
┌────────────────────────────────────────────────────────────────┐
│                   WORKER (Global Router)                       │
│  - JWT validation & tenant resolution                          │
│  - Routes requests to appropriate Durable Object               │
│  - Handles cross-DO coordination                               │
└────────────────────────────────────────────────────────────────┘
                              │
          ┌───────────────────┼──────────────────┐
          │                   │                  │
          ▼                   ▼                  ▼
  ┌───────────────┐  ┌──────────────────┐  ┌──────────────┐
  │   Area DO     │  │  Management DO   │  │   User DO    │
  │  (per area)   │  │   (per team)     │  │  (per user)  │
  ├───────────────┤  ├──────────────────┤  ├──────────────┤
  │ Storage:      │  │ Storage:         │  │ Storage:     │
  │ - Area meta   │  │ - Team meta      │  │ - Profile    │
  │ - Units[]     │  │ - Members[]      │  │ - Unit       │
  │ - WorkOrders[]│  │ - Permissions[]  │  │   Access[]   │
  │ - Services[]  │  │ - Area Access[]  │  │ - Team       │
  │ - Invoices[]  │  │                  │  │   Members[]  │
  │ - Assets[]    │  │                  │  │ - Prefs      │
  └───────────────┘  └──────────────────┘  └──────────────┘
          │                   │                  │
          │                   │                  │
          └───────── Cross-DO Communication ─────┘
                    (via stub.fetch())
```

---

## 📦 Durable Object Definitions

### 1. Area Durable Object

**Purpose**: Contains all data for a specific area (building/community/campus)

```typescript
export class AreaDO extends DurableObject {
  private storage: DurableObjectStorage

  constructor(state: DurableObjectState, env: Env) {
    super(state, env)
    this.storage = state.storage
  }

  /**
   * STORAGE SCHEMA
   * ──────────────────────────────────────────
   * area:metadata → { id, name, type, legalEntity, ... }
   *
   * units:{unitId} → { id, displayName, type, specs, ... }
   * unit:list → [unitId1, unitId2, ...]
   *
   * workorder:{woId} → { id, unitId, title, status, ... }
   * workorder:list → [woId1, woId2, ...]
   * workorder:byUnit:{unitId} → [woId1, woId2, ...]
   *
   * service:{serviceId} → { id, unitId, name, status, ... }
   * service:list → [serviceId1, serviceId2, ...]
   *
   * invoice:{invoiceId} → { id, unitId, amount, ... }
   * invoice:list → [invoiceId1, invoiceId2, ...]
   *
   * asset:{assetId} → { id, unitId, type, ... }
   * asset:list → [assetId1, assetId2, ...]
   *
   * unit:permissions:{unitId} → [
   *   { userId, accessType, startDate, endDate },
   *   ...
   * ]
   */

  // fetch() is rarely needed - GraphQL resolvers call methods directly!
  // Only used for WebSocket upgrades or external HTTP requests
  async fetch(request: Request): Promise<Response> {
    return new Response('Use direct method calls instead', { status: 400 })
  }

  // ═══════════════════════════════════════════
  //  UNIT ACCESS MANAGEMENT
  // ═══════════════════════════════════════════

  async grantUnitAccess(input: {
    unitId: string
    userId: string
    accessType: 'OWNER' | 'RESIDENT' | 'TENANT' | 'GUEST'
    startDate?: Date
    endDate?: Date
    grantedBy: string
  }): Promise<UnitAccess> {
    const { unitId, userId, accessType, startDate, endDate, grantedBy } = input

    // Get current permissions for unit
    const key = `unit:permissions:${unitId}`
    const permissions = (await this.storage.get<UnitAccess[]>(key)) || []

    // Check if access already exists
    const existing = permissions.find(p => p.userId === userId)
    if (existing) {
      throw new Error('User already has access to this unit')
    }

    // Add new permission
    const access: UnitAccess = {
      id: crypto.randomUUID(),
      userId,
      accessType,
      startDate,
      endDate,
      grantedBy,
      grantedAt: new Date(),
    }

    permissions.push(access)
    await this.storage.put(key, permissions)

    // Call UserDO to update their access list (cross-DO)
    await this.notifyUserAccessGranted(userId, unitId, access)

    return access
  }

  async revokeUnitAccess(input: {
    unitId: string
    userId: string
  }): Promise<boolean> {
    const { unitId, userId } = input

    const key = `unit:permissions:${unitId}`
    const permissions = (await this.storage.get<UnitAccess[]>(key)) || []

    const filtered = permissions.filter(p => p.userId !== userId)
    await this.storage.put(key, filtered)

    // Notify UserDO (cross-DO)
    await this.notifyUserAccessRevoked(userId, unitId)

    return true
  }

  // ═══════════════════════════════════════════
  //  CROSS-DO COMMUNICATION (Direct Method Calls)
  // ═══════════════════════════════════════════

  async notifyUserAccessGranted(
    userId: string,
    unitId: string,
    access: UnitAccess
  ) {
    const userDO = this.env.USER.get(this.env.USER.idFromName(userId))
    // Direct method call - no fetch() needed!
    await userDO.addUnitAccess(unitId, access)
  }

  async notifyUserAccessRevoked(userId: string, unitId: string) {
    const userDO = this.env.USER.get(this.env.USER.idFromName(userId))
    // Direct method call - no fetch() needed!
    await userDO.revokeUnitAccess(unitId)
  }

  // ═══════════════════════════════════════════
  //  UNIT QUERIES
  // ═══════════════════════════════════════════

  async getUnits(): Promise<Unit[]> {
    const unitIds = (await this.storage.get<string[]>('unit:list')) || []
    const units: Unit[] = []

    for (const unitId of unitIds) {
      const unit = await this.storage.get<Unit>(`units:${unitId}`)
      if (unit) units.push(unit)
    }

    return units
  }

  async getUnit(unitId: string): Promise<Unit | null> {
    return await this.storage.get<Unit>(`units:${unitId}`)
  }

  async getUnitPermissions(unitId: string): Promise<UnitAccess[]> {
    return (await this.storage.get<UnitAccess[]>(`unit:permissions:${unitId}`)) || []
  }

  // Check if user has access to unit
  async checkUnitAccess(
    unitId: string,
    userId: string
  ): Promise<UnitAccess | null> {
    const permissions = await this.getUnitPermissions(unitId)
    const access = permissions.find(p => p.userId === userId)

    // Check expiry
    if (access?.endDate && new Date(access.endDate) < new Date()) {
      return null // Expired
    }

    return access || null
  }

  // ═══════════════════════════════════════════
  //  WORK ORDERS
  // ═══════════════════════════════════════════

  async createWorkOrder(input: CreateWorkOrderInput): Promise<WorkOrder> {
    const workOrder: WorkOrder = {
      id: crypto.randomUUID(),
      unitId: input.unitId,
      referenceNumber: await this.generateWorkOrderNumber(),
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      status: 'SUBMITTED',
      submittedBy: input.submittedBy,
      createdAt: new Date(),
      updatedAt: new Date(),
    }

    await this.storage.put(`workorder:${workOrder.id}`, workOrder)

    // Update lists
    const allWorkOrders = (await this.storage.get<string[]>('workorder:list')) || []
    allWorkOrders.push(workOrder.id)
    await this.storage.put('workorder:list', allWorkOrders)

    const unitWorkOrders = (await this.storage.get<string[]>(`workorder:byUnit:${input.unitId}`)) || []
    unitWorkOrders.push(workOrder.id)
    await this.storage.put(`workorder:byUnit:${input.unitId}`, unitWorkOrders)

    // Notify submitter (cross-DO)
    await this.notifyUserWorkOrderCreated(input.submittedBy, workOrder)

    return workOrder
  }

  async notifyUserWorkOrderCreated(userId: string, workOrder: WorkOrder) {
    const userDO = this.env.USER.get(this.env.USER.idFromName(userId))
    // Direct method call - broadcasts to user's WebSocket connections
    await userDO.broadcastEvent({
      type: 'WORK_ORDER_CREATED',
      payload: { workOrder },
    })
  }
}
```

---

### 2. Management Team Durable Object

**Purpose**: Team data, members, and area permissions

```typescript
export class ManagementTeamDO extends DurableObject {
  private storage: DurableObjectStorage

  constructor(state: DurableObjectState, env: Env) {
    super(state, env)
    this.storage = state.storage
  }

  /**
   * STORAGE SCHEMA
   * ──────────────────────────────────────────
   * team:metadata → { id, name, description, contact, ... }
   *
   * team:members → [
   *   { userId, role, joinedAt },
   *   ...
   * ]
   *
   * team:area-permissions:{areaId} → {
   *   areaId,
   *   permissions: [MAINTAIN_INFRASTRUCTURE, ...],
   *   isVisible: true/false,
   *   grantedBy,
   *   grantedAt,
   *   expiresAt
   * }
   *
   * team:area-list → [areaId1, areaId2, ...]
   */

  // fetch() is rarely needed - GraphQL resolvers call methods directly!
  async fetch(request: Request): Promise<Response> {
    return new Response('Use direct method calls instead', { status: 400 })
  }

  // ═══════════════════════════════════════════
  //  MEMBER MANAGEMENT
  // ═══════════════════════════════════════════

  async addMember(input: {
    userId: string
    role: 'MEMBER' | 'LEAD' | 'ADMIN'
  }): Promise<TeamMember> {
    const members = (await this.storage.get<TeamMember[]>('team:members')) || []

    const existing = members.find(m => m.userId === input.userId)
    if (existing) {
      throw new Error('User is already a team member')
    }

    const member: TeamMember = {
      id: crypto.randomUUID(),
      userId: input.userId,
      role: input.role,
      joinedAt: new Date(),
    }

    members.push(member)
    await this.storage.put('team:members', members)

    // Notify UserDO (cross-DO)
    const teamMeta = await this.storage.get<TeamMetadata>('team:metadata')
    await this.notifyUserTeamJoined(input.userId, teamMeta!.id, member)

    return member
  }

  async removeMember(input: { userId: string }): Promise<boolean> {
    const members = (await this.storage.get<TeamMember[]>('team:members')) || []
    const filtered = members.filter(m => m.userId !== input.userId)
    await this.storage.put('team:members', filtered)

    // Notify UserDO (cross-DO)
    const teamMeta = await this.storage.get<TeamMetadata>('team:metadata')
    await this.notifyUserTeamLeft(input.userId, teamMeta!.id)

    return true
  }

  // ═══════════════════════════════════════════
  //  AREA PERMISSIONS
  // ═══════════════════════════════════════════

  async grantAreaAccess(input: {
    areaId: string
    permissions: AreaPermission[]
    isVisible: boolean
    grantedBy: string
  }): Promise<AreaAccess> {
    const access: AreaAccess = {
      id: crypto.randomUUID(),
      areaId: input.areaId,
      permissions: input.permissions,
      isVisible: input.isVisible,
      grantedBy: input.grantedBy,
      grantedAt: new Date(),
    }

    await this.storage.put(`team:area-permissions:${input.areaId}`, access)

    // Update area list
    const areaList = (await this.storage.get<string[]>('team:area-list')) || []
    if (!areaList.includes(input.areaId)) {
      areaList.push(input.areaId)
      await this.storage.put('team:area-list', areaList)
    }

    // Notify all team members (cross-DO to each UserDO)
    const members = await this.getMembers()
    await Promise.all(
      members.map(member =>
        this.notifyUserTeamPermissionsChanged(member.userId, input.areaId, access)
      )
    )

    return access
  }

  // ═══════════════════════════════════════════
  //  CROSS-DO COMMUNICATION
  // ═══════════════════════════════════════════

  async notifyUserTeamJoined(
    userId: string,
    teamId: string,
    member: TeamMember
  ) {
    const userDO = this.env.USER.get(this.env.USER.idFromName(userId))
    // Direct method call!
    await userDO.addTeamMembership(teamId, member)
    // Broadcast event to WebSocket connections
    await userDO.broadcastEvent({
      type: 'TEAM_JOINED',
      payload: { teamId, member },
    })
  }

  async notifyUserTeamLeft(userId: string, teamId: string) {
    const userDO = this.env.USER.get(this.env.USER.idFromName(userId))
    // Direct method call!
    await userDO.removeTeamMembership(teamId)
    // Broadcast event
    await userDO.broadcastEvent({
      type: 'TEAM_LEFT',
      payload: { teamId },
    })
  }

  async notifyUserTeamPermissionsChanged(
    userId: string,
    areaId: string,
    access: AreaAccess
  ) {
    const userDO = this.env.USER.get(this.env.USER.idFromName(userId))
    // Broadcast event to user's WebSocket connections
    await userDO.broadcastEvent({
      type: 'TEAM_PERMISSIONS_CHANGED',
      payload: { areaId, access },
    })
  }

  async getMembers(): Promise<TeamMember[]> {
    return (await this.storage.get<TeamMember[]>('team:members')) || []
  }
}
```

---

### 3. User Durable Object

**Purpose**: User profile, unit access, team memberships, **GraphQL subscriptions**

```typescript
export class UserDO extends DurableObject {
  private storage: DurableObjectStorage
  private connections: Map<string, WebSocket> = new Map()

  constructor(state: DurableObjectState, env: Env) {
    super(state, env)
    this.storage = state.storage

    // Load active subscriptions
    state.blockConcurrencyWhile(async () => {
      // Restore any persisted state
    })
  }

  /**
   * STORAGE SCHEMA
   * ──────────────────────────────────────────
   * user:profile → { id, email, name, phone, ... }
   *
   * user:unit-access → [
   *   { unitId, areaId, accessType, startDate, endDate },
   *   ...
   * ]
   *
   * user:team-memberships → [
   *   { teamId, teamName, role, joinedAt },
   *   ...
   * ]
   *
   * user:preferences → { language, notifications, ... }
   *
   * user:sessions → [
   *   { sessionId, token, expiresAt, createdAt },
   *   ...
   * ]
   */

  // Route map for fetch() - only WebSocket upgrades need HTTP routing
  private routes: Record<string, (request: Request) => Promise<Response>> = {
    '/subscriptions': (req) => this.handleWebSocket(req),
  }

  async fetch(request: Request): Promise<Response> {
    const url = new URL(request.url)
    const handler = this.routes[url.pathname]

    if (handler) {
      return handler(request)
    }

    return new Response('Use direct method calls instead', { status: 400 })
  }

  // ═══════════════════════════════════════════
  //  UNIT ACCESS MANAGEMENT (called directly by AreaDO)
  // ═══════════════════════════════════════════

  async addUnitAccess(unitId: string, access: UnitAccess): Promise<void> {
    const unitAccess = (await this.storage.get<UserUnitAccess[]>('user:unit-access')) || []

    unitAccess.push({
      unitId,
      areaId: access.areaId,
      accessType: access.accessType,
      startDate: access.startDate,
      endDate: access.endDate,
      grantedBy: access.grantedBy,
      grantedAt: access.grantedAt,
    })

    await this.storage.put('user:unit-access', unitAccess)

    // Broadcast to connected clients
    await this.broadcastEvent({
      type: 'UNIT_ACCESS_GRANTED',
      payload: { unitId, access },
    })
  }

  async revokeUnitAccess(unitId: string): Promise<void> {
    const unitAccess = (await this.storage.get<UserUnitAccess[]>('user:unit-access')) || []
    const filtered = unitAccess.filter(ua => ua.unitId !== unitId)
    await this.storage.put('user:unit-access', filtered)

    // Broadcast to connected clients
    await this.broadcastEvent({
      type: 'UNIT_ACCESS_REVOKED',
      payload: { unitId },
    })
  }

  // ═══════════════════════════════════════════
  //  TEAM MEMBERSHIP (called directly by ManagementTeamDO)
  // ═══════════════════════════════════════════

  async addTeamMembership(teamId: string, member: TeamMember): Promise<void> {
    const memberships = (await this.storage.get<TeamMembership[]>('user:team-memberships')) || []

    memberships.push({
      teamId,
      role: member.role,
      joinedAt: member.joinedAt,
    })

    await this.storage.put('user:team-memberships', memberships)
  }

  async removeTeamMembership(teamId: string): Promise<void> {
    const memberships = (await this.storage.get<TeamMembership[]>('user:team-memberships')) || []
    const filtered = memberships.filter(m => m.teamId !== teamId)
    await this.storage.put('user:team-memberships', filtered)
  }

  // ═══════════════════════════════════════════
  //  WEBSOCKET SUBSCRIPTIONS
  // ═══════════════════════════════════════════

  async handleWebSocket(request: Request): Promise<Response> {
    const pair = new WebSocketPair()
    const [client, server] = Object.values(pair)

    const connectionId = crypto.randomUUID()
    this.connections.set(connectionId, server)

    server.accept()

    server.addEventListener('message', event => {
      // Handle subscription requests
      const data = JSON.parse(event.data as string)
      // GraphQL subscription protocol handling
    })

    server.addEventListener('close', () => {
      this.connections.delete(connectionId)
    })

    return new Response(null, {
      status: 101,
      webSocket: client,
    })
  }

  async broadcastEvent(event: UserEvent) {
    const message = JSON.stringify(event)

    this.connections.forEach((ws, id) => {
      try {
        ws.send(message)
      } catch (err) {
        console.error(`Failed to send to ${id}:`, err)
        this.connections.delete(id)
      }
    })
  }

  // ═══════════════════════════════════════════
  //  USER QUERIES
  // ═══════════════════════════════════════════

  async getProfile(): Promise<UserProfile> {
    return (await this.storage.get<UserProfile>('user:profile'))!
  }

  async getUnitAccess(): Promise<UserUnitAccess[]> {
    return (await this.storage.get<UserUnitAccess[]>('user:unit-access')) || []
  }

  async getTeamMemberships(): Promise<TeamMembership[]> {
    return (await this.storage.get<TeamMembership[]>('user:team-memberships')) || []
  }

  // Check if user has access to specific unit
  async hasUnitAccess(unitId: string): Promise<boolean> {
    const access = await this.getUnitAccess()
    const unitAccess = access.find(ua => ua.unitId === unitId)

    if (!unitAccess) return false

    // Check expiry
    if (unitAccess.endDate && new Date(unitAccess.endDate) < new Date()) {
      return false
    }

    return true
  }
}
```

---

## 🎯 GraphQL Resolvers → Durable Objects

**Key Pattern**: GraphQL resolvers call DO methods **directly** - no HTTP routing needed!

```typescript
// worker/resolvers/areas.ts

export const areaQueries = {
  // Query: Get units for an area
  async units(_, { areaId }, context: GraphQLContext) {
    // 1. Get the AreaDO stub
    const areaDO = context.env.AREA.get(
      context.env.AREA.idFromName(areaId)
    )

    // 2. Call method directly!
    const units = await areaDO.getUnits()

    return units
  },

  // Query: Get unit permissions
  async unitPermissions(_, { unitId, areaId }, context: GraphQLContext) {
    const areaDO = context.env.AREA.get(
      context.env.AREA.idFromName(areaId)
    )

    // Direct method call!
    const permissions = await areaDO.getUnitPermissions(unitId)

    return permissions
  },
}

export const areaMutations = {
  // Mutation: Grant unit access
  async grantUnitAccess(_, { input }, context: GraphQLContext) {
    const areaDO = context.env.AREA.get(
      context.env.AREA.idFromName(input.areaId)
    )

    // Direct method call! The DO handles cross-DO communication
    const access = await areaDO.grantUnitAccess({
      unitId: input.unitId,
      userId: input.userId,
      accessType: input.accessType,
      startDate: input.startDate,
      endDate: input.endDate,
      grantedBy: context.user.id,
    })

    return access
  },

  // Mutation: Create work order
  async createWorkOrder(_, { input }, context: GraphQLContext) {
    const areaDO = context.env.AREA.get(
      context.env.AREA.idFromName(input.areaId)
    )

    // Direct method call!
    const workOrder = await areaDO.createWorkOrder({
      unitId: input.unitId,
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      submittedBy: context.user.id,
    })

    return workOrder
  },
}
```

### Benefits of Direct Method Calls

✅ **Type-safe** - TypeScript checks method signatures
✅ **Simple** - No HTTP routing, parsing, or serialization
✅ **Fast** - Direct function calls, no network overhead
✅ **Debuggable** - Stack traces show the full call chain
✅ **RPC-like** - Clean, intuitive API

---

## 🔄 Cross-DO Communication Flow

### Example: Granting Unit Access

```
User: "Give Alice access to Villa E9"
  ↓
1. GraphQL Resolver receives mutation
  ↓
2. Resolver calls: areaDO.grantUnitAccess({ unitId: 'E9', userId: 'alice', ... })
  ↓
3. AreaDO.grantUnitAccess():
   - Adds Alice to unit:permissions:E9 storage
   - Gets UserDO stub: userDO = env.USER.get(idFromName('alice'))
   - Calls: userDO.addUnitAccess('E9', access) ← DIRECT METHOD CALL
   - Calls: userDO.broadcastEvent({ type: 'UNIT_ACCESS_GRANTED', ... })
  ↓
4. UserDO.addUnitAccess():
   - Adds E9 to user:unit-access storage
   ↓
5. UserDO.broadcastEvent():
   - Sends event to all Alice's WebSocket connections
  ↓
6. Alice's browser receives WebSocket event
  ↓
7. UI updates instantly (new unit appears in navigation)
```

### Example: Work Order Status Change

```
Admin: "Mark work order as COMPLETED"
  ↓
1. GraphQL Resolver calls: areaDO.updateWorkOrder(woId, { status: 'COMPLETED' })
  ↓
2. AreaDO.updateWorkOrder():
   - Updates workorder:123 status in storage
   - Gets submitter userId from work order
   - Gets UserDO stub: userDO = env.USER.get(idFromName(submitterId))
   - Calls: userDO.broadcastEvent({ type: 'WORK_ORDER_COMPLETED', ... })
  ↓
3. UserDO.broadcastEvent():
   - Sends to all submitter's WebSocket connections
  ↓
4. User's browser updates work order status instantly
```

---

## 📊 GraphQL Subscription Events

```typescript
// Events broadcast to UserDO connections
type UserEvent =
  | { type: 'UNIT_ACCESS_GRANTED', payload: { unitId, access } }
  | { type: 'UNIT_ACCESS_REVOKED', payload: { unitId } }
  | { type: 'TEAM_JOINED', payload: { teamId, member } }
  | { type: 'TEAM_LEFT', payload: { teamId } }
  | { type: 'TEAM_PERMISSIONS_CHANGED', payload: { areaId, access } }
  | { type: 'WORK_ORDER_CREATED', payload: { workOrder } }
  | { type: 'WORK_ORDER_UPDATED', payload: { workOrder } }
  | { type: 'WORK_ORDER_COMPLETED', payload: { workOrder } }
  | { type: 'INVOICE_ISSUED', payload: { invoice } }
  | { type: 'SERVICE_SCHEDULED', payload: { service } }
  | { type: 'ANNOUNCEMENT_POSTED', payload: { announcement } }
```

### Frontend Subscription

```typescript
import { useSubscription } from 'urql'

const UserEventsSubscription = gql`
  subscription OnUserEvents {
    userEvents {
      type
      payload
    }
  }
`

function MyComponent() {
  const [result] = useSubscription({ query: UserEventsSubscription })

  useEffect(() => {
    if (result.data?.userEvents) {
      const event = result.data.userEvents

      switch (event.type) {
        case 'UNIT_ACCESS_GRANTED':
          // Refetch unit list or add to cache
          break
        case 'WORK_ORDER_UPDATED':
          // Update work order in UI
          break
        // ... handle all events
      }
    }
  }, [result.data])
}
```

---

## 🎯 Benefits of This Architecture

1. **Perfect Isolation**: Each area/team/user completely independent
2. **Auto-Scaling**: Each DO scales independently
3. **Real-Time**: Native WebSocket support in UserDO
4. **Event-Driven**: All changes broadcast to affected users
5. **Distributed**: DOs can run in different regions
6. **Resilient**: If one DO fails, others unaffected
7. **Performant**: Data co-located with logic

---

## 🔐 Permission Checking

### How it Works

```typescript
// User wants to update work order in Villa E9
async function checkPermission(
  userId: string,
  unitId: string,
  action: string
): Promise<boolean> {
  // 1. Get UserDO
  const userDO = env.USER.get(env.USER.idFromName(userId))
  const unitAccess = await userDO.getUnitAccess()

  // 2. Check if user has unit access
  const hasAccess = unitAccess.some(ua => ua.unitId === unitId)
  if (!hasAccess) {
    // Check if user is in management team with permissions
    const teamMemberships = await userDO.getTeamMemberships()

    for (const membership of teamMemberships) {
      const teamDO = env.MANAGEMENT_TEAM.get(
        env.MANAGEMENT_TEAM.idFromName(membership.teamId)
      )
      const areaPermissions = await teamDO.getAreaPermissions(areaId)

      if (areaPermissions.permissions.includes(action)) {
        return true // Management team has permission
      }
    }

    return false // No access
  }

  // 3. Check if access is expired
  const access = unitAccess.find(ua => ua.unitId === unitId)
  if (access.endDate && new Date(access.endDate) < new Date()) {
    return false // Expired
  }

  return true // Has access
}
```

---

## 🗄️ Wrangler Configuration

```toml
name = "homesquad-app"
main = "worker/worker.ts"
compatibility_date = "2025-01-16"

[durable_objects]
bindings = [
  { name = "AREA", class_name = "AreaDO" },
  { name = "MANAGEMENT_TEAM", class_name = "ManagementTeamDO" },
  { name = "USER", class_name = "UserDO" }
]

[[migrations]]
tag = "v1"
new_classes = ["AreaDO", "ManagementTeamDO", "UserDO"]
```

---

## 📈 Scalability

**Per-DO Limits:**
- 128 MB memory per DO
- Unlimited storage per DO
- Automatic hibernation when inactive
- Wake up in ~0ms when accessed

**Cost Model:**
- $0.15 per million requests
- $0.20/GB storage per month
- Free: 1M requests/month + 1 GB storage

**Example Scaling:**
- 1000 areas = 1000 Area DOs
- 50 management teams = 50 Management DOs
- 10,000 users = 10,000 User DOs
- Total: 11,050 DOs all auto-scaling independently

---

**Last Updated:** October 16, 2025
**Status:** Recommended Architecture
**Next Steps:** Implement AreaDO, ManagementTeamDO, UserDO classes
