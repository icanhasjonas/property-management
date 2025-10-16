# 🏗️ Malee Beach Community Portal - Revised Architecture

## Overview

The system uses a hierarchical **Area → Unit** model designed for scalability and flexibility across diverse property management scenarios. This architecture supports everything from single buildings to multi-campus complexes with delegated management teams.

---

## 🎯 Core Data Model

```
┌─────────────────────────────────────────────────────────────────┐
│                         AREA (Top Level)                        │
│  Examples: Malee Beach Community, Building A, Office Campus    │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Legal Entity                                            │ │
│  │  - Company name, tax ID, address                        │ │
│  │  - Billing information                                  │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Management Teams (0 to many)                           │ │
│  │  ├─ Infrastructure Team                                 │ │
│  │  │   Permissions: [maintain_infrastructure, view_assets]│ │
│  │  │   Visibility: Hidden from residents                 │ │
│  │  ├─ Customer Service Team                              │ │
│  │  │   Permissions: [handle_inquiries, view_units]       │ │
│  │  │   Visibility: Public to residents                   │ │
│  │  └─ Accounting Team                                    │ │
│  │      Permissions: [create_invoices, view_financials]   │ │
│  │      Visibility: Hidden from residents                 │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Units (many)                                           │ │
│  │  ├─ Villa E9                                           │ │
│  │  │   Type: VILLA                                       │ │
│  │  │   Residents: [User Alice, User Bob]                │ │
│  │  ├─ Common Pool Area                                  │ │
│  │  │   Type: COMMON_AREA                                │ │
│  │  │   Access: All area residents                       │ │
│  │  └─ Office 101                                        │ │
│  │      Type: OFFICE                                     │ │
│  │      Tenant: [User Charlie]                           │ │
│  └──────────────────────────────────────────────────────────┘ │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐ │
│  │  Area Administrators                                    │ │
│  │  - Can manage management teams                         │ │
│  │  - Can invite new management teams                     │ │
│  │  - Can modify area settings                            │ │
│  │  - Full visibility into all area operations            │ │
│  └──────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
```

---

## 👥 User Role Hierarchy

```
┌──────────────────────────────────────────────────────────────┐
│                      USER ROLES                              │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  1️⃣  AREA ADMINISTRATOR                                     │
│     └─ Highest authority for an area                        │
│     └─ Can invite/manage management teams                   │
│     └─ Can modify area-level settings                       │
│     └─ Full visibility into all operations                  │
│     └─ Cannot access other areas (unless also admin there)  │
│                                                              │
│  2️⃣  MANAGEMENT TEAM MEMBER                                 │
│     └─ Works across multiple areas (if granted)             │
│     └─ Permissions are per-area, per-team                   │
│     └─ Example permissions:                                 │
│        • maintain_infrastructure                            │
│        • create_invoices                                    │
│        • handle_work_orders                                 │
│        • view_financials                                    │
│     └─ Visibility can be public/hidden per team             │
│                                                              │
│  3️⃣  UNIT RESIDENT/OWNER                                    │
│     └─ Access to specific units within area                 │
│     └─ Can submit work orders for their units               │
│     └─ Can view financials for their units                  │
│     └─ Access to common areas in their area                 │
│     └─ Cannot see management-only information               │
│                                                              │
│  4️⃣  UNIT TENANT (temporary)                                │
│     └─ Time-limited access to specific units                │
│     └─ Restricted permissions (no billing access)           │
│     └─ Typically rental guests or temporary occupants       │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## 🔐 Permission System

### Area-Level Permissions

```
┌─────────────────────────────────────────────────────────────┐
│               AREA PERMISSION MATRIX                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  Management Team → Area → Permissions                       │
│                                                             │
│  Example:                                                   │
│  "Infrastructure Team" → "Malee Beach" → [                  │
│    maintain_infrastructure,                                 │
│    view_assets,                                            │
│    schedule_maintenance,                                   │
│    access_restricted_areas                                 │
│  ]                                                          │
│                                                             │
│  "Customer Service" → "Malee Beach" → [                     │
│    view_units,                                             │
│    handle_inquiries,                                       │
│    view_work_orders,                                       │
│    respond_to_residents                                    │
│  ]                                                          │
│                                                             │
│  "Customer Service" → "Building A" → [                      │
│    view_units,                                             │
│    handle_inquiries                                        │
│  ] // Different permissions in different area              │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Permission Types

```typescript
enum AreaPermission {
	// Infrastructure
	MAINTAIN_INFRASTRUCTURE = 'maintain_infrastructure',
	ACCESS_RESTRICTED_AREAS = 'access_restricted_areas',
	MANAGE_ASSETS = 'manage_assets',

	// Financial
	CREATE_INVOICES = 'create_invoices',
	VIEW_FINANCIALS = 'view_financials',
	APPROVE_EXPENSES = 'approve_expenses',

	// Customer Service
	HANDLE_INQUIRIES = 'handle_inquiries',
	VIEW_WORK_ORDERS = 'view_work_orders',
	RESPOND_TO_RESIDENTS = 'respond_to_residents',

	// Management
	INVITE_CUSTOMERS = 'invite_customers',
	INVITE_MANAGEMENT = 'invite_management',
	MODIFY_AREA_SETTINGS = 'modify_area_settings',

	// Unit Access
	VIEW_UNITS = 'view_units',
	VIEW_COMMON_AREAS = 'view_common_areas',
	SCHEDULE_SERVICES = 'schedule_services',
}
```

---

## 🗄️ Database Schema

### Core Tables

```sql
-- Areas (top-level containers)
CREATE TABLE areas (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  type TEXT NOT NULL, -- COMMUNITY, BUILDING, CAMPUS, COMPLEX
  tenant_id TEXT NOT NULL,
  legal_entity_name TEXT,
  legal_entity_tax_id TEXT,
  legal_entity_address JSON,
  description TEXT,
  location JSON, -- {lat, lng, address, zone}
  settings JSON,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Units (replaces Properties)
CREATE TABLE units (
  id TEXT PRIMARY KEY,
  area_id TEXT NOT NULL,
  display_name TEXT NOT NULL,
  type TEXT NOT NULL, -- VILLA, ROOM, OFFICE, COMMON_AREA, PARKING
  status TEXT DEFAULT 'active',
  floor TEXT,
  specifications JSON,
  amenities JSON,
  description TEXT,
  images JSON,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (area_id) REFERENCES areas(id)
);

-- Management Teams
CREATE TABLE management_teams (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT,
  contact_email TEXT,
  contact_phone TEXT,
  is_system_team BOOLEAN DEFAULT FALSE, -- System teams can't be deleted
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

-- Management Team Members
CREATE TABLE team_members (
  id TEXT PRIMARY KEY,
  team_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  role TEXT DEFAULT 'member', -- member, lead, admin
  joined_at INTEGER NOT NULL,
  FOREIGN KEY (team_id) REFERENCES management_teams(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Area Team Permissions (team access to specific areas)
CREATE TABLE area_team_permissions (
  id TEXT PRIMARY KEY,
  area_id TEXT NOT NULL,
  team_id TEXT NOT NULL,
  permissions JSON NOT NULL, -- Array of permission strings
  is_visible_to_residents BOOLEAN DEFAULT FALSE,
  granted_by TEXT NOT NULL, -- user_id who granted
  granted_at INTEGER NOT NULL,
  expires_at INTEGER, -- Optional expiry
  FOREIGN KEY (area_id) REFERENCES areas(id),
  FOREIGN KEY (team_id) REFERENCES management_teams(id),
  FOREIGN KEY (granted_by) REFERENCES users(id)
);

-- Unit Access (user access to specific units)
CREATE TABLE unit_permissions (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  access_type TEXT NOT NULL, -- OWNER, RESIDENT, TENANT, GUEST
  start_date INTEGER,
  end_date INTEGER, -- For temporary access
  granted_by TEXT NOT NULL,
  granted_at INTEGER NOT NULL,
  FOREIGN KEY (unit_id) REFERENCES units(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Area Administrators
CREATE TABLE area_administrators (
  id TEXT PRIMARY KEY,
  area_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  appointed_by TEXT NOT NULL,
  appointed_at INTEGER NOT NULL,
  FOREIGN KEY (area_id) REFERENCES areas(id),
  FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Updated Work Orders (now references units)
CREATE TABLE work_orders (
  id TEXT PRIMARY KEY,
  unit_id TEXT NOT NULL,
  area_id TEXT NOT NULL, -- Denormalized for easier queries
  reference_number TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category TEXT NOT NULL,
  priority TEXT NOT NULL,
  status TEXT NOT NULL,
  submitted_by TEXT NOT NULL,
  assigned_to TEXT,
  preferred_date INTEGER,
  scheduled_date INTEGER,
  completed_date INTEGER,
  estimated_cost REAL,
  actual_cost REAL,
  images JSON,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL,
  FOREIGN KEY (unit_id) REFERENCES units(id),
  FOREIGN KEY (area_id) REFERENCES areas(id),
  FOREIGN KEY (submitted_by) REFERENCES users(id)
);
```

---

## 📊 GraphQL Schema Updates

### New Types

```graphql
# Area (top-level container)
type Area {
  id: ID!
  name: String!
  type: AreaType!
  legalEntity: LegalEntity
  description: String
  location: Location

  # Relationships
  units: [Unit!]!
  managementTeams: [ManagementTeamAccess!]!
  administrators: [User!]!

  # Stats
  totalUnits: Int!
  occupiedUnits: Int!
  activeWorkOrders: Int!

  createdAt: DateTime!
  updatedAt: DateTime!
}

enum AreaType {
  COMMUNITY
  BUILDING
  CAMPUS
  COMPLEX
  MIXED_USE
}

type LegalEntity {
  name: String!
  taxId: String
  address: Address
  billingContact: Contact
}

# Unit (replaces Property)
type Unit {
  id: ID!
  area: Area!
  displayName: String!
  type: UnitType!
  status: UnitStatus!
  floor: String

  specifications: UnitSpecifications
  amenities: [String!]
  description: String
  images: [Image!]

  # Access
  residents: [UnitAccess!]!

  # Related data
  workOrders: [WorkOrder!]!
  services: [PropertyService!]!
  invoices: [Invoice!]!

  createdAt: DateTime!
  updatedAt: DateTime!
}

enum UnitType {
  VILLA
  HOUSE
  APARTMENT
  CONDO
  ROOM
  OFFICE
  RETAIL
  COMMON_AREA
  PARKING
  STORAGE
}

# Management Team
type ManagementTeam {
  id: ID!
  name: String!
  description: String
  contactEmail: String
  contactPhone: String
  members: [TeamMember!]!
  areaAccess: [ManagementTeamAccess!]!
  isSystemTeam: Boolean!
  createdAt: DateTime!
  updatedAt: DateTime!
}

type TeamMember {
  id: ID!
  user: User!
  role: TeamMemberRole!
  joinedAt: DateTime!
}

enum TeamMemberRole {
  MEMBER
  LEAD
  ADMIN
}

# Management Team Access to Area
type ManagementTeamAccess {
  id: ID!
  area: Area!
  team: ManagementTeam!
  permissions: [AreaPermission!]!
  isVisibleToResidents: Boolean!
  grantedBy: User!
  grantedAt: DateTime!
  expiresAt: DateTime
}

# Unit Access (who can access which units)
type UnitAccess {
  id: ID!
  unit: Unit!
  user: User!
  accessType: UnitAccessType!
  startDate: DateTime
  endDate: DateTime
  grantedBy: User!
  grantedAt: DateTime!
}

enum UnitAccessType {
  OWNER       # Full ownership rights
  RESIDENT    # Permanent resident
  TENANT      # Renter with time limit
  GUEST       # Temporary guest access
}

# Updated User type
type User {
  id: ID!
  email: String!
  name: String!

  # Area roles
  areasAsAdmin: [Area!]!           # Areas where user is admin
  teamMemberships: [TeamMember!]!  # Management teams user belongs to
  unitAccess: [UnitAccess!]!       # Units user can access

  # ... rest of existing fields
}
```

### New Queries

```graphql
type Query {
  # Areas
  areas(filter: AreaFilterInput): [Area!]!
  area(id: ID!): Area
  myAreas: [Area!]! # Areas user has any access to

  # Units (replaces properties)
  units(areaId: ID!, filter: UnitFilterInput): [Unit!]!
  unit(id: ID!): Unit
  myUnits: [Unit!]! # Units user has access to

  # Management
  managementTeams(areaId: ID): [ManagementTeam!]!
  managementTeam(id: ID!): ManagementTeam
  myTeams: [ManagementTeam!]! # Teams user is member of

  # Permissions
  checkAreaPermission(
    areaId: ID!
    permission: AreaPermission!
  ): PermissionCheckResult!

  myAreaPermissions(areaId: ID!): [AreaPermission!]!
}
```

### New Mutations

```graphql
type Mutation {
  # Area Management
  createArea(input: CreateAreaInput!): Area!
  updateArea(id: ID!, input: UpdateAreaInput!): Area!

  # Unit Management
  createUnit(input: CreateUnitInput!): Unit!
  updateUnit(id: ID!, input: UpdateUnitInput!): Unit!

  # Management Teams
  createManagementTeam(input: CreateTeamInput!): ManagementTeam!
  addTeamMember(teamId: ID!, userId: ID!, role: TeamMemberRole!): TeamMember!
  removeTeamMember(teamMemberId: ID!): Boolean!

  # Team Permissions
  grantTeamAreaAccess(input: GrantTeamAccessInput!): ManagementTeamAccess!
  revokeTeamAreaAccess(id: ID!): Boolean!
  updateTeamPermissions(
    id: ID!
    permissions: [AreaPermission!]!
  ): ManagementTeamAccess!

  # Unit Access
  grantUnitAccess(input: GrantUnitAccessInput!): UnitAccess!
  revokeUnitAccess(id: ID!): Boolean!

  # Area Administration
  appointAreaAdministrator(areaId: ID!, userId: ID!): Boolean!
  removeAreaAdministrator(areaId: ID!, userId: ID!): Boolean!
}
```

---

## 🔄 Migration Strategy

### Phase 1: Dual Support (Week 1-2)
- Add Area/Unit schema alongside existing Property schema
- Both models operational simultaneously
- New data goes to Area/Unit model
- Existing Property queries still work

### Phase 2: Data Migration (Week 3)
```typescript
// Migration script
async function migratePropertyToAreaUnit() {
  for (const property of properties) {
    // Create Area (one per property initially)
    const area = await createArea({
      name: `${property.displayName} Community`,
      type: 'COMMUNITY',
      legalEntity: property.owner,
    })

    // Create Unit from Property
    const unit = await createUnit({
      areaId: area.id,
      displayName: property.displayName,
      type: mapPropertyTypeToUnitType(property.type),
      specifications: property.specifications,
      amenities: property.amenities,
    })

    // Migrate access
    await grantUnitAccess({
      unitId: unit.id,
      userId: property.ownerId,
      accessType: 'OWNER',
    })

    // Update all relationships (WorkOrders, Services, etc)
    await migrateWorkOrders(property.id, unit.id, area.id)
    await migrateServices(property.id, unit.id)
    await migrateInvoices(property.id, unit.id)
  }
}
```

### Phase 3: Update Resolvers (Week 4)
- Update all resolvers to query Area/Unit tables
- Maintain backward compatibility layer
- Add deprecation warnings to Property queries

### Phase 4: Frontend Migration (Week 5-6)
- Update navigation to Area-first
- Update all property references to unit references
- Add management team UI
- Add area administration UI

### Phase 5: Cleanup (Week 7)
- Remove Property model
- Remove backward compatibility code
- Archive old data

---

## ✅ Benefits of New Architecture

1. **Scalability**: Support multi-building complexes, campuses
2. **Flexibility**: Management teams work across multiple areas
3. **Clear Hierarchy**: Logical Area → Unit → User structure
4. **Better Multi-Tenant**: Multiple management companies per area
5. **Granular Permissions**: Team-based, area-specific permissions
6. **Legal Entity Support**: Areas map to business entities
7. **Common Areas**: Properly model shared spaces
8. **Temporary Access**: Native support for guests/tenants

---

## 📈 Example Use Cases

### Use Case 1: Large Apartment Complex
```
Area: "Sunset Towers Complex"
  ├─ Unit: Apartment 101 (APARTMENT)
  ├─ Unit: Apartment 102 (APARTMENT)
  ├─ Unit: Pool Area (COMMON_AREA)
  ├─ Unit: Gym (COMMON_AREA)
  └─ Unit: Parking Lot A (PARKING)

Management Teams:
  - Maintenance Team (infrastructure)
  - Concierge Team (customer service, visible)
  - Accounting Team (financials, hidden)
```

### Use Case 2: Mixed-Use Campus
```
Area: "Tech Park Campus"
  ├─ Unit: Office 101-A (OFFICE)
  ├─ Unit: Office 101-B (OFFICE)
  ├─ Unit: Retail Shop 1 (RETAIL)
  ├─ Unit: Conference Room (COMMON_AREA)
  └─ Unit: Parking Structure (PARKING)

Management Teams:
  - Facilities Team (maintenance, all areas)
  - Leasing Team (offices only)
  - Security Team (all areas, 24/7)
```

### Use Case 3: Vacation Rental Community
```
Area: "Malee Beach Community"
  ├─ Unit: Villa E9 (VILLA)
  ├─ Unit: Villa E10 (VILLA)
  ├─ Unit: Community Pool (COMMON_AREA)
  └─ Unit: Beach Access (COMMON_AREA)

Management Teams:
  - Property Management (full access)
  - Housekeeping Team (access during turnover)
  - Guest Services (visible, concierge)
```

---

**Last Updated:** October 16, 2025
**Status:** Architecture Design
**Next Steps:** Review and approve, then begin Phase 15 implementation
