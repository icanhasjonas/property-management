# GraphQL Implementation Plan - Malee Beach Community Portal

## Architecture Overview

**Stack Decision: URQL + GraphQL Yoga + Cloudflare Workers**

### Technology Choices
- **Server**: GraphQL Yoga with Hono on Cloudflare Workers
- **Client**: URQL (12KB bundle, excellent caching, multi-framework support)
- **Database**: Cloudflare D1 with multi-tenant architecture
- **Subscriptions**: Server-Sent Events (SSE) for real-time updates
- **Multi-tenancy**: Domain-based tenant identification (`tenant.malee.com`)

### Why This Stack?

#### GraphQL Yoga Server
- ✅ 400k+ ops/sec performance (fastest for Cloudflare Workers)
- ✅ Built-in SSE subscriptions support
- ✅ Native Hono integration
- ✅ Lightweight bundle (~14kB)
- ✅ Edge-optimized for global property owners

#### URQL Client
- ✅ 12KB bundle size (vs Apollo's 30KB)
- ✅ Excellent document + normalized caching
- ✅ Modular "exchanges" architecture
- ✅ Battle-tested production usage
- ✅ Perfect balance of features vs complexity

## Implementation Phases

### Phase 1: Core GraphQL Backend (Week 1)
**Goals**: Basic GraphQL API with tenant routing

**Tasks**:
- [ ] Set up GraphQL Yoga with Hono in `worker/worker.ts`
- [ ] Implement multi-tenant domain routing middleware
- [ ] Create basic schema: User, Property, Tenant types
- [ ] Write initial resolvers for property queries
- [ ] Test with GraphiQL playground

**Expected Deliverables**:
```typescript
// Working queries:
query GetProperty($id: String!) {
  property(id: $id) {
    id
    displayName
    type
    specifications { bedrooms, bathrooms }
  }
}

query GetCurrentUser {
  me {
    id
    name
    email
    properties { id, displayName }
  }
}
```

### Phase 2: Multi-Tenant D1 Integration (Week 2)  
**Goals**: Connect to D1 databases with per-tenant isolation

**Tasks**:
- [ ] Implement per-tenant D1 database strategy
- [ ] Create database binding middleware
- [ ] Set up schema migration system
- [ ] Implement User and Property resolvers with D1
- [ ] Add authentication context to resolvers

**Expected Deliverables**:
- Working multi-tenant database queries
- Proper tenant isolation
- Authentication middleware integrated

### Phase 3: Property Management Schema (Week 3)
**Goals**: Complete property management GraphQL schema

**Tasks**:
- [ ] Extend schema: WorkOrder, Service, Invoice, Contract types
- [ ] Implement property relationship resolvers
- [ ] Add mutations for work order submission
- [ ] Create service subscription mutations
- [ ] Add input validation and error handling

**Expected Deliverables**:
```typescript
// Property management mutations:
mutation SubmitWorkOrder($input: WorkOrderInput!) {
  submitWorkOrder(input: $input) {
    id
    referenceNumber
    status
    priority
  }
}

mutation UpdateServiceSubscription($input: ServiceSubscriptionInput!) {
  updateServiceSubscription(input: $input) {
    id
    status
    nextBillingDate
  }
}
```

### Phase 4: URQL Client Integration (Week 4)
**Goals**: Connect frontend to GraphQL backend

**Tasks**:
- [ ] Install and configure URQL in React app
- [ ] Create GraphQL client with tenant-aware endpoint
- [ ] Replace existing API calls with GraphQL queries
- [ ] Implement optimistic updates for work orders
- [ ] Add error handling and loading states

**Expected Deliverables**:
- Property pages using GraphQL queries
- Work order submission via GraphQL
- Dashboard widgets powered by GraphQL

### Phase 5: Real-time Subscriptions (Week 5)
**Goals**: Add real-time updates via SSE subscriptions

**Tasks**:
- [ ] Enable SSE subscriptions in GraphQL Yoga
- [ ] Create property update subscriptions
- [ ] Implement work order status subscriptions
- [ ] Add real-time invoice notifications
- [ ] Configure URQL subscription client

**Expected Deliverables**:
```typescript
// Real-time subscriptions:
subscription PropertyUpdates($propertyId: String!) {
  propertyUpdated(propertyId: $propertyId) {
    workOrdersCount
    newNotifications
    serviceAlerts
  }
}
```

## Multi-Tenant Architecture

### Domain-Based Tenant Resolution
```typescript
// tenant-a.malee.com → tenant_id: "tenant-a"
// tenant-b.malee.com → tenant_id: "tenant-b" 
// malee.com → main app (tenant selection)

const extractTenant = (host: string): string => {
  const subdomain = host.split('.')[0]
  return subdomain === 'malee' ? 'main' : subdomain
}
```

### D1 Database Strategy
```typescript
// Per-tenant databases:
// d1_tenant_a.db
// d1_tenant_b.db
// d1_main.db (shared data)

const getTenantDatabase = (c: Context, tenant: string) => {
  return c.env[`D1_${tenant.toUpperCase()}`]
}
```

### Schema Design Principles
1. **Tenant Isolation**: All resolvers respect tenant context
2. **Property-Centric**: Schema organized around Property as root entity
3. **Real-time Ready**: All mutations support subscription notifications
4. **Mobile Optimized**: Efficient queries for property management on mobile

## GraphQL Schema Structure

### Core Types
```graphql
type Tenant {
  id: ID!
  domain: String!
  name: String!
  settings: TenantSettings!
}

type User {
  id: ID!
  email: String!
  name: String!
  role: UserRole!
  properties: [Property!]!
  permissions: [Permission!]!
}

type Property {
  id: ID!
  displayName: String!
  type: PropertyType!
  status: PropertyStatus!
  specifications: PropertySpecifications!
  owner: User!
  agents: [User!]!
  workOrders: [WorkOrder!]!
  services: [PropertyService!]!
  invoices: [Invoice!]!
}
```

### Queries by Use Case
```graphql
# Dashboard - Single query loads everything
type Query {
  propertyDashboard(propertyId: ID!): PropertyDashboard!
  me: User!
  properties: [Property!]!
}

type PropertyDashboard {
  property: Property!
  recentWorkOrders: [WorkOrder!]!
  upcomingServices: [ServiceSchedule!]!
  outstandingInvoices: [Invoice!]!
  notifications: [Notification!]!
}
```

### Mutations by Feature
```graphql
type Mutation {
  # Work Orders
  submitWorkOrder(input: WorkOrderInput!): WorkOrder!
  updateWorkOrder(id: ID!, input: WorkOrderUpdateInput!): WorkOrder!
  
  # Services  
  subscribeToService(input: ServiceSubscriptionInput!): ServiceSubscription!
  cancelService(id: ID!, reason: String): ServiceSubscription!
  
  # Property
  updateProperty(id: ID!, input: PropertyUpdateInput!): Property!
}
```

### Subscriptions for Real-time
```graphql
type Subscription {
  propertyUpdated(propertyId: ID!): PropertyUpdateNotification!
  workOrderStatusChanged(propertyId: ID!): WorkOrder!
  newInvoice(propertyId: ID!): Invoice!
  serviceAlert(propertyId: ID!): ServiceAlert!
}
```

## Development Workflow

### Local Development
```bash
# Start GraphQL server
npm run dev:worker

# Start React app with URQL
npm run dev

# GraphQL playground available at:
http://localhost:8787/graphql
```

### Testing Strategy
1. **Schema Testing**: GraphQL schema validation
2. **Resolver Testing**: Unit tests for business logic
3. **Integration Testing**: End-to-end GraphQL queries
4. **Subscription Testing**: SSE real-time functionality

### Production Deployment
1. **Schema Migrations**: Version control for GraphQL schema changes
2. **Tenant Database Management**: Automated D1 database provisioning
3. **Monitoring**: GraphQL query performance and error tracking
4. **Caching**: Edge caching for property data

## Security Considerations

### Authentication & Authorization
```typescript
// Every resolver checks tenant + user permissions
const resolveProperty = async (parent, args, context) => {
  const { tenant, user, db } = context
  
  // Ensure user has access to property in this tenant
  await checkPropertyAccess(db, user.id, args.id)
  
  return getProperty(db, args.id)
}
```

### Multi-Tenant Security
- Tenant isolation at database level
- Domain validation for tenant resolution
- Property-level permission checks
- Audit logging for all mutations

## Performance Optimization

### Caching Strategy
- **URQL Document Cache**: Cache GraphQL query results
- **D1 Query Optimization**: Efficient database queries
- **Edge Caching**: Cloudflare cache for static property data
- **Batch Loading**: DataLoader pattern for N+1 query prevention

### Mobile Optimization
- Minimal query payloads for property management
- Optimistic updates for work order submission
- Offline-first caching with URQL
- Progressive loading for large property lists

## Success Metrics

### Phase 1 Success Criteria
- [ ] GraphQL playground working with basic queries
- [ ] Multi-tenant routing operational
- [ ] Property queries returning data from D1

### Phase 4 Success Criteria  
- [ ] Property management pages using GraphQL
- [ ] Work order submission via mutations
- [ ] Dashboard loading in <2 seconds

### Phase 5 Success Criteria
- [ ] Real-time work order status updates
- [ ] Property notifications via subscriptions
- [ ] Mobile property management app working offline

---

## Next Steps

1. **Immediate**: Implement GraphQL Yoga backend with basic schema
2. **Week 1**: Complete multi-tenant D1 integration  
3. **Week 2**: Build property management mutations
4. **Week 3**: Integrate URQL frontend client
5. **Week 4**: Add real-time subscriptions

**This architecture provides the foundation for a blazing-fast, real-time property management system that scales globally with Cloudflare's edge network.**