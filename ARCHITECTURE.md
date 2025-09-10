# 🏗️ Malee Beach Community Portal - System Architecture

## Overview

The Malee Beach Community Portal uses a modern, scalable multi-tenant architecture built on Cloudflare's edge infrastructure. The system is designed to handle multiple property management organizations with perfect isolation, auto-scaling, and real-time capabilities.

## 🎯 **Core Architecture Principles**

1. **Edge-First**: All services run on Cloudflare's global edge network
2. **Multi-Tenant**: Perfect tenant isolation with independent scaling
3. **Real-Time**: Native support for live updates and subscriptions
4. **Serverless**: Auto-scaling with zero cold starts
5. **Global**: Low-latency access from anywhere in the world

---

## 📐 **Multi-Tenant Architecture**

### **Three-Layer Design**

```
┌─────────────────────────────────────────────────────────────┐
│                    CLOUDFLARE EDGE                          │
├─────────────────────────────────────────────────────────────┤
│  Worker (Global Router & Auth)                             │
│  ├─ GraphQL Gateway                                        │
│  ├─ Authentication & JWT Validation                        │
│  ├─ Tenant Resolution (Domain → Organization)              │
│  └─ Request Routing to Durable Objects                     │
├─────────────────────────────────────────────────────────────┤
│  D1 Database (Global Tenant Registry)                      │
│  ├─ Tenant Directory (domain → organizationId)             │
│  ├─ User Authentication (JWT secrets, sessions)            │
│  ├─ Global Settings & Configuration                        │
│  └─ Cross-Tenant Analytics & Billing                       │
├─────────────────────────────────────────────────────────────┤
│  Durable Objects (Per-Tenant Business Logic)               │
│  ├─ class Organization extends DurableObject               │
│  ├─ Tenant-Specific Data & State                           │
│  ├─ GraphQL Resolvers & Business Logic                     │
│  ├─ Real-Time Subscriptions (WebSockets)                   │
│  └─ Per-Tenant Caching & Performance                       │
└─────────────────────────────────────────────────────────────┘
```

---

## 🔀 **Request Flow Architecture**

### **1. Tenant Resolution Flow**
```
User Request → Worker → D1 Lookup → Durable Object → Response

maleebeach.com/graphql
    ↓
Worker extracts "maleebeach" from domain
    ↓
D1 query: SELECT organizationId FROM tenants WHERE domain = 'maleebeach'
    ↓
Get Durable Object: env.ORGANIZATION.get(organizationId)
    ↓
Route GraphQL request to Organization instance
    ↓
Organization handles business logic & returns response
```

### **2. Authentication Flow**
```
JWT Token → Worker Validation → Tenant Verification → Durable Object Context

Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
    ↓
Worker validates JWT signature & expiration
    ↓
Extract tenantId from JWT payload
    ↓
Verify user belongs to requested tenant
    ↓
Pass authenticated user context to Organization DO
    ↓
Organization enforces role-based permissions
```

---

## 🧱 **Component Architecture**

### **Worker Layer (Global Router)**

**Responsibilities:**
- **Domain-based tenant resolution**: `maleebeach.com` → `organizationId`
- **JWT authentication & validation**: Verify tokens, extract user context
- **Request routing**: Direct authenticated requests to appropriate Durable Object
- **Rate limiting**: Global rate limiting across all tenants
- **CORS handling**: Manage cross-origin requests for web clients
- **Static asset serving**: Serve React app with proper routing precedence

**Key Files:**
- `worker/worker.ts` - Main Worker entry point
- `worker/auth.ts` - JWT validation & tenant resolution
- `worker/types.ts` - Global type definitions

### **D1 Database (Global State)**

**Schema Design:**
```sql
-- Tenant registry & routing
CREATE TABLE tenants (
  id TEXT PRIMARY KEY,
  domain TEXT UNIQUE NOT NULL,           -- maleebeach.com
  organization_id TEXT UNIQUE NOT NULL,  -- Maps to Durable Object ID
  status TEXT DEFAULT 'active',          -- active, suspended, deleted
  plan TEXT DEFAULT 'starter',           -- pricing/feature tier
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Global user authentication
CREATE TABLE users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT,
  tenant_id TEXT NOT NULL,
  role TEXT DEFAULT 'owner',              -- owner, agent, admin
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- JWT session management
CREATE TABLE sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  token_hash TEXT NOT NULL,
  expires_at DATETIME NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);
```

**Responsibilities:**
- **Tenant directory**: Map domains to Organization Durable Objects
- **User authentication**: Store user credentials & session tokens
- **Global configuration**: System-wide settings & feature flags
- **Analytics & billing**: Cross-tenant metrics & usage tracking

### **Organization Durable Objects (Per-Tenant Logic)**

**Core Concept:**
Each tenant gets their own `Organization` Durable Object instance that handles all business logic, data storage, and real-time features for that specific tenant.

```typescript
export class Organization extends DurableObject {
  private storage: DurableObjectStorage
  private env: Env
  
  constructor(ctx: DurableObjectContext, env: Env) {
    super(ctx, env)
    this.storage = ctx.storage
    this.env = env
  }

  // GraphQL API endpoint
  async handleGraphQL(request: Request): Promise<Response> {
    // Tenant-specific GraphQL schema & resolvers
    // All business logic happens here
  }
  
  // WebSocket subscriptions for real-time updates
  async handleWebSocket(request: Request): Promise<Response> {
    // Real-time subscriptions per tenant
  }
  
  // Tenant-specific data operations
  async getProperties(): Promise<Property[]> {
    // Load from Durable Object storage
  }
  
  async createWorkOrder(input: WorkOrderInput): Promise<WorkOrder> {
    // Create work order + broadcast to subscribers
  }
}
```

**Responsibilities:**
- **Tenant data storage**: Properties, work orders, invoices, services
- **Business logic**: All GraphQL resolvers & mutations
- **Real-time subscriptions**: WebSocket connections for live updates
- **Per-tenant caching**: In-memory caches for performance
- **State management**: Transactional consistency within tenant
- **Event broadcasting**: Real-time notifications to connected clients

---

## 🔄 **Data Flow Patterns**

### **Query Flow (Read Operations)**
```
Frontend → Worker → D1 (tenant lookup) → Organization DO → Storage → Response

1. React app sends GraphQL query to /graphql
2. Worker validates JWT and extracts tenant info
3. Worker looks up organizationId from D1 tenant registry
4. Worker routes request to Organization Durable Object
5. Organization DO loads data from its storage
6. Organization DO returns formatted GraphQL response
```

### **Mutation Flow (Write Operations)**
```
Frontend → Worker → Organization DO → Storage + Broadcast → Response

1. React app sends GraphQL mutation (create work order)
2. Worker authentication & routing (same as query)
3. Organization DO processes mutation
4. Organization DO saves to Durable Object storage
5. Organization DO broadcasts update to WebSocket subscribers
6. Organization DO returns mutation response
```

### **Real-Time Flow (Subscriptions)**
```
Frontend WebSocket → Worker → Organization DO → Event Stream

1. Frontend establishes WebSocket connection to /subscriptions
2. Worker upgrades connection and routes to Organization DO
3. Organization DO maintains WebSocket connection
4. On data changes, Organization DO broadcasts to all subscribers
5. Frontend receives real-time updates (new work orders, status changes)
```

---

## 🚀 **Scaling & Performance**

### **Auto-Scaling Characteristics**

**Worker Layer:**
- **Global distribution**: Runs in 275+ Cloudflare data centers
- **Instant scaling**: Zero cold starts, handles traffic spikes instantly
- **CPU limits**: 10ms CPU time per request (perfect for routing/auth)

**Durable Objects:**
- **Per-tenant scaling**: Each Organization scales independently
- **Automatic hibernation**: Inactive tenants consume zero resources
- **Memory limits**: 128MB per Organization (ample for business logic)
- **Geographic distribution**: Can run close to tenant's primary users

**D1 Database:**
- **Global replication**: Read replicas in multiple regions
- **ACID transactions**: Consistent global tenant directory
- **Query limits**: 50,000 reads/day, 100,000 writes/day (starter plan)

### **Performance Optimizations**

1. **Edge Caching**: Static assets cached at edge locations
2. **Tenant Affinity**: Frequently accessed tenants stay "warm"
3. **Database Indexing**: Efficient tenant lookups with indexed domains
4. **Memory Caching**: Per-tenant caches in Organization DOs
5. **Connection Pooling**: Shared D1 connections across requests

---

## 🔐 **Security Architecture**

### **Multi-Layer Security**

**1. Transport Security:**
- TLS 1.3 encryption for all connections
- HSTS headers for secure browser connections
- Certificate pinning for API clients

**2. Authentication & Authorization:**
- JWT-based authentication with rotating secrets
- Role-based access control (Owner, Agent, Admin)
- Multi-factor authentication support
- Session management with secure token rotation

**3. Tenant Isolation:**
- Perfect data isolation via separate Durable Objects
- No cross-tenant data access possible
- Encrypted storage within Durable Objects
- Domain-based tenant validation

**4. Input Validation:**
- GraphQL schema validation
- SQL injection prevention (parameterized queries)
- XSS protection with content sanitization
- Rate limiting per tenant and per user

**5. Monitoring & Auditing:**
- Request logging and analysis
- Security event monitoring
- Failed authentication tracking
- Anomaly detection for unusual access patterns

---

## 🌐 **Multi-Tenant Deployment**

### **Tenant Onboarding Flow**
```
1. New Organization Registration
   ├─ Create tenant record in D1
   ├─ Generate unique organizationId for Durable Object
   ├─ Configure custom domain (optional)
   └─ Initialize Organization DO with default data

2. User Invitation & Setup
   ├─ Send invitation email with secure token
   ├─ User creates account (stored in D1 users table)
   ├─ Generate tenant-specific JWT secret
   └─ Grant initial admin permissions

3. Data Migration (if applicable)
   ├─ Import existing property data
   ├─ Set up work order categories
   ├─ Configure service providers
   └─ Initialize dashboard preferences
```

### **Domain Configuration**
```
Subdomain Pattern (Default):
- maleebeach.malee.com
- beachfront.malee.com
- oceanview.malee.com

Custom Domain (Premium):
- properties.maleebeach.com
- manage.beachfrontrentals.com
- portal.oceanviewvillas.co.th
```

---

## 🔮 **Future Architecture Enhancements**

### **Phase 2: Advanced Features**
1. **Multi-Region Deployment**: Deploy Organization DOs closer to users
2. **Advanced Analytics**: Cross-tenant insights and benchmarking
3. **AI/ML Integration**: Predictive maintenance and pricing optimization
4. **Mobile API**: Dedicated mobile app endpoints with push notifications
5. **Third-Party Integrations**: Accounting, CRM, and booking platform APIs

### **Phase 3: Enterprise Features**
1. **White-Label Solution**: Custom branding per tenant
2. **Advanced Permissions**: Fine-grained role-based access control
3. **Audit Logging**: Comprehensive activity tracking and compliance
4. **Backup & Recovery**: Automated data backup and point-in-time recovery
5. **Enterprise SSO**: SAML and Active Directory integration

---

## 📊 **Monitoring & Observability**

### **Key Metrics**
- **Response Times**: P50, P95, P99 for GraphQL operations
- **Error Rates**: 4xx/5xx error tracking per tenant
- **Tenant Activity**: Active users, requests per tenant
- **Resource Usage**: Durable Object memory and CPU utilization
- **Business Metrics**: Properties managed, work orders processed

### **Alerting**
- High error rates or response times
- Durable Object memory or CPU limits reached
- Failed authentication attempts
- Tenant-specific SLA violations
- D1 database quota approaching limits

---

## 🧪 **Testing Strategy**

### **Unit Testing**
- GraphQL schema validation
- Individual resolver testing
- Authentication & authorization logic
- Tenant isolation verification

### **Integration Testing**
- Full Worker → D1 → Durable Object flow
- Multi-tenant data isolation
- Real-time subscription functionality
- Cross-tenant security boundaries

### **Load Testing**
- Multi-tenant concurrent access patterns
- Durable Object scaling under load
- WebSocket subscription performance
- D1 database performance limits

---

## 🎯 **Success Metrics**

### **Technical KPIs**
- **Sub-100ms response times** for 95% of GraphQL queries
- **99.9% uptime** across all tenants
- **Zero cross-tenant data leaks** (perfect isolation)
- **Auto-scaling efficiency** (no manual intervention needed)

### **Business KPIs**
- **Tenant onboarding time** < 5 minutes
- **User satisfaction** > 4.5/5 for platform performance
- **Support ticket reduction** through self-service features
- **Revenue per tenant growth** through feature adoption

This architecture provides a solid foundation for scaling the Malee Beach Community Portal from dozens to thousands of tenants while maintaining excellent performance, security, and user experience.