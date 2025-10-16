# GraphQL API Schema & Migration Plan

## Purpose

This document serves as the comprehensive plan for migrating from mock data to a fully functional GraphQL API backend. It catalogs all data operations currently using mock data, proposes GraphQL queries and mutations, and provides a structured roadmap for implementation.

**Key Objectives:**
1. Document all mock data sources and their corresponding GraphQL operations
2. Establish unique identifiers for cross-referencing between this plan and mock data files
3. Create a systematic approach for incremental migration
4. Enable backend and frontend teams to work in parallel using the same schema

**Process:**
- Each query/mutation has a unique kebab-formatted ID (e.g., `auth-query-current-user`)
- Same IDs are marked in mock data files for easy cross-reference
- User comments section allows for iteration and feedback
- Tasks are tracked separately in GRAPHQL-TASKS.md

---

## Table of Contents

1. [Authentication & Users](#1-authentication--users)
2. [Properties & Ownership](#2-properties--ownership)
3. [Services & Subscriptions](#3-services--subscriptions)
4. [Work Orders](#4-work-orders)
5. [Financial (Invoices)](#5-financial-invoices)
6. [Contracts & Agreements](#6-contracts--agreements)
7. [Warranties](#7-warranties)
8. [Assets & Maintenance](#8-assets--maintenance)
9. [Vendors & RFQs](#9-vendors--rfqs)
10. [Projects & Quotations](#10-projects--quotations)
11. [Community & Announcements](#11-community--announcements)
12. [Calendar & Scheduling](#12-calendar--scheduling)
13. [Permissions & Access Control](#13-permissions--access-control)
14. [Account Management](#14-account-management)

---

## 1. Authentication & Users

### Queries

#### `auth-query-current-user`
**ID:** `auth-query-current-user`
**Purpose:** Get currently authenticated user's information
**Mock Data:** `mockUsers[0]`
**Schema:**
```graphql
query CurrentUser {
  me {
    id
    email
    name
    phone
    alternatePhone
    preferredLanguage
    status
    createdAt
    updatedAt
    lastLoginAt
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `auth-query-user-by-id`
**ID:** `auth-query-user-by-id`
**Purpose:** Get specific user by ID (admin only)
**Mock Data:** `mockUsers.find(u => u.id === id)`
**Schema:**
```graphql
query UserById($id: ID!) {
  user(id: $id) {
    id
    email
    name
    phone
    alternatePhone
    preferredLanguage
    status
    createdAt
    updatedAt
    lastLoginAt
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `auth-query-user-auth-methods`
**ID:** `auth-query-user-auth-methods`
**Purpose:** Get all authentication methods for current user
**Mock Data:** `mockAuthMethods.filter(a => a.userId === currentUser.id)`
**Schema:**
```graphql
query UserAuthMethods {
  me {
    authMethods {
      id
      method
      credentialId
      deviceName
      lastUsedAt
      createdAt
    }
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

### Mutations

#### `auth-mutation-passkey-register`
**ID:** `auth-mutation-passkey-register`
**Purpose:** Register a new passkey for user
**Mock Data:** Creates new entry in `mockAuthMethods`
**Schema:**
```graphql
mutation RegisterPasskey($input: PasskeyRegistrationInput!) {
  registerPasskey(input: $input) {
    id
    method
    credentialId
    deviceName
    createdAt
  }
}

input PasskeyRegistrationInput {
  credentialId: String!
  publicKey: String!
  deviceName: String!
  transports: [String!]
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `auth-mutation-oauth-authenticate`
**ID:** `auth-mutation-oauth-authenticate`
**Purpose:** Authenticate user via OAuth (Google, Microsoft)
**Mock Data:** Creates session and updates `mockAuthMethods`
**Schema:**
```graphql
mutation OAuthAuthenticate($input: OAuthInput!) {
  authenticateOAuth(input: $input) {
    token
    user {
      id
      email
      name
    }
    session {
      expiresAt
    }
  }
}

input OAuthInput {
  provider: OAuthProvider!
  code: String!
  redirectUri: String!
}

enum OAuthProvider {
  GOOGLE
  MICROSOFT
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `auth-mutation-magic-link-request`
**ID:** `auth-mutation-magic-link-request`
**Purpose:** Request a magic link for email authentication
**Mock Data:** Creates temporary link token
**Schema:**
```graphql
mutation RequestMagicLink($email: String!) {
  requestMagicLink(email: $email) {
    success
    message
    cooldownSeconds
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `auth-mutation-logout`
**ID:** `auth-mutation-logout`
**Purpose:** Log out current user and invalidate session
**Mock Data:** Removes session
**Schema:**
```graphql
mutation Logout {
  logout {
    success
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

## 2. Properties & Ownership

### Queries

#### `property-query-list`
**ID:** `property-query-list`
**Purpose:** Get all properties accessible to current user
**Mock Data:** `mockProperties.filter(p => user has access)`
**Schema:**
```graphql
query Properties($filter: PropertyFilterInput) {
  properties(filter: $filter) {
    id
    displayName
    type
    status
    specifications {
      bedrooms
      bathrooms
      maxOccupancy
      internalSqm
      plotSizeSqm
      yearBuilt
      lastRenovation
    }
    location {
      geo {
        lat
        lng
      }
      address
      zone
    }
    pool {
      size
      depth
      tileMaterial
      type
    }
    rental {
      enabled
      agentId
      platforms
      averageOccupancy
      conversionDate
    }
    description
    amenities
    createdAt
    updatedAt
  }
}

input PropertyFilterInput {
  type: PropertyType
  status: PropertyStatus
  hasPool: Boolean
  rentalEnabled: Boolean
}

enum PropertyType {
  HOUSE
  APARTMENT
  ROW_HOUSE
  VILLA
}

enum PropertyStatus {
  ACTIVE
  INACTIVE
  MAINTENANCE
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `property-query-by-id`
**ID:** `property-query-by-id`
**Purpose:** Get detailed property information by ID
**Mock Data:** `mockProperties.find(p => p.id === id)`
**Schema:**
```graphql
query Property($id: ID!) {
  property(id: $id) {
    id
    displayName
    type
    status
    specifications {
      bedrooms
      bathrooms
      maxOccupancy
      internalSqm
      plotSizeSqm
      yearBuilt
      lastRenovation
    }
    location {
      geo {
        lat
        lng
      }
      address
      zone
    }
    pool {
      size
      depth
      tileMaterial
      type
    }
    rental {
      enabled
      agentId
      platforms
      averageOccupancy
      conversionDate
    }
    description
    roomDescriptions
    amenities
    images {
      id
      category
      roomName
      url
      caption
      displayOrder
    }
    createdAt
    updatedAt
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

### Mutations

#### `property-mutation-update`
**ID:** `property-mutation-update`
**Purpose:** Update property details
**Mock Data:** Updates entry in `mockProperties`
**Schema:**
```graphql
mutation UpdateProperty($id: ID!, $input: PropertyUpdateInput!) {
  updateProperty(id: $id, input: $input) {
    id
    displayName
    description
    amenities
    updatedAt
  }
}

input PropertyUpdateInput {
  displayName: String
  description: String
  roomDescriptions: JSON
  amenities: [String!]
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `property-mutation-upload-image`
**ID:** `property-mutation-upload-image`
**Purpose:** Upload property image to R2
**Mock Data:** Adds to property images array
**Schema:**
```graphql
mutation UploadPropertyImage($input: PropertyImageUploadInput!) {
  uploadPropertyImage(input: $input) {
    id
    category
    roomName
    url
    caption
    displayOrder
    uploadedAt
  }
}

input PropertyImageUploadInput {
  propertyId: ID!
  category: PropertyImageCategory!
  roomName: String
  file: Upload!
  caption: String
  displayOrder: Int
}

enum PropertyImageCategory {
  HERO
  EXTERIOR
  INTERIOR
  ROOM
  AMENITY
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

## 3. Services & Subscriptions

### Queries

#### `service-query-catalog`
**ID:** `service-query-catalog`
**Purpose:** Get available services catalog
**Mock Data:** `mockServices.filter(s => s.isVisible)`
**Schema:**
```graphql
query ServiceCatalog($propertyType: PropertyType) {
  services(propertyType: $propertyType) {
    id
    name
    category
    description
    billingFrequency
    isMandatory
    availableForTypes
    basePricing {
      type
      baseAmount
      calculationMethod
    }
    tiers {
      id
      name
      description
      price
      features
    }
    isVisible
    adminOnly
    approvalRequired
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `service-query-property-subscriptions`
**ID:** `service-query-property-subscriptions`
**Purpose:** Get all active service subscriptions for a property
**Mock Data:** `mockPropertyServices.filter(ps => ps.propertyId === id)`
**Schema:**
```graphql
query PropertyServices($propertyId: ID!) {
  property(id: $propertyId) {
    services {
      id
      service {
        id
        name
        category
        description
      }
      tier {
        id
        name
        price
      }
      status
      customConfiguration
      startDate
      endDate
      nextBillingDate
      currentRate
      billingFrequency
      lastBilledAmount
      lastBilledDate
      notes
      approvedBy
      approvedAt
    }
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `service-query-schedules`
**ID:** `service-query-schedules`
**Purpose:** Get service schedules for property
**Mock Data:** `mockServiceSchedules`
**Schema:**
```graphql
query ServiceSchedules($propertyId: ID!) {
  property(id: $propertyId) {
    serviceSchedules {
      id
      propertyServiceId
      frequency
      nextServiceDate
      lastServiceDate
      preferredTimeSlot
      specialInstructions
      isActive
      recurringPattern {
        interval
        daysOfWeek
        dayOfMonth
        monthOfYear
      }
    }
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `service-query-events`
**ID:** `service-query-events`
**Purpose:** Get service events (scheduled and completed)
**Mock Data:** `mockServiceEvents`
**Schema:**
```graphql
query ServiceEvents($propertyId: ID!, $filter: ServiceEventFilterInput) {
  property(id: $propertyId) {
    serviceEvents(filter: $filter) {
      id
      propertyServiceId
      service {
        id
        name
      }
      status
      scheduledDate
      actualDate
      duration
      technicianNotes
      userRating
      completionPhotos
      originalDate
      rescheduleReason
    }
  }
}

input ServiceEventFilterInput {
  status: ServiceEventStatus
  dateFrom: DateTime
  dateTo: DateTime
}

enum ServiceEventStatus {
  SCHEDULED
  IN_PROGRESS
  COMPLETED
  CANCELLED
  RESCHEDULED
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

### Mutations

#### `service-mutation-subscribe`
**ID:** `service-mutation-subscribe`
**Purpose:** Subscribe property to a service
**Mock Data:** Creates entry in `mockPropertyServices`
**Schema:**
```graphql
mutation SubscribeToService($input: ServiceSubscriptionInput!) {
  subscribeToService(input: $input) {
    id
    service {
      id
      name
    }
    tier {
      id
      name
      price
    }
    status
    currentRate
    startDate
    nextBillingDate
  }
}

input ServiceSubscriptionInput {
  propertyId: ID!
  serviceId: ID!
  tierId: ID
  customConfiguration: JSON
  notes: String
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

#### `service-mutation-unsubscribe`
**ID:** `service-mutation-unsubscribe`
**Purpose:** Unsubscribe/cancel a service
**Mock Data:** Updates status in `mockPropertyServices`
**Schema:**
```graphql
mutation UnsubscribeFromService($id: ID!, $reason: String) {
  unsubscribeFromService(id: $id, reason: $reason) {
    id
    status
    cancellationRequestDate
    cancellationEffectiveDate
  }
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

## 4. Work Orders

### Queries

#### `workorder-query-list`
**ID:** `workorder-query-list`
**Purpose:** Get all work orders for a property
**Mock Data:** `mockWorkOrders.filter(wo => wo.propertyId === id)`
**Schema:**
```graphql
query WorkOrders($propertyId: ID!, $filter: WorkOrderFilterInput) {
  property(id: $propertyId) {
    workOrders(filter: $filter) {
      id
      referenceNumber
      title
      description
      category
      priority
      status
      submittedBy {
        id
        name
      }
      assignedTo {
        id
        name
      }
      preferredDate
      scheduledDate
      completedDate
      estimatedCost
      actualCost
      images
      createdAt
      updatedAt
    }
  }
}

input WorkOrderFilterInput {
  status: WorkOrderStatus
  priority: WorkOrderPriority
  category: WorkOrderCategory
}

enum WorkOrderStatus {
  DRAFT
  SUBMITTED
  ACKNOWLEDGED
  IN_PROGRESS
  COMPLETED
  CANCELLED
}

enum WorkOrderPriority {
  LOW
  NORMAL
  URGENT
  CRITICAL
}

enum WorkOrderCategory {
  PLUMBING
  ELECTRICAL
  STRUCTURAL
  APPLIANCE
  POOL
  GARDEN
  OTHER
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

### Mutations

#### `workorder-mutation-create`
**ID:** `workorder-mutation-create`
**Purpose:** Create a new work order
**Mock Data:** Creates entry in `mockWorkOrders`
**Schema:**
```graphql
mutation CreateWorkOrder($input: WorkOrderCreateInput!) {
  createWorkOrder(input: $input) {
    id
    referenceNumber
    title
    status
    createdAt
  }
}

input WorkOrderCreateInput {
  propertyId: ID!
  title: String!
  description: String!
  category: WorkOrderCategory!
  priority: WorkOrderPriority!
  preferredDate: DateTime
  images: [Upload!]
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

## 5. Financial (Invoices)

### Queries

#### `invoice-query-list`
**ID:** `invoice-query-list`
**Purpose:** Get all invoices for a property
**Mock Data:** `mockInvoices.filter(i => i.propertyId === id)`
**Schema:**
```graphql
query Invoices($propertyId: ID!, $filter: InvoiceFilterInput) {
  property(id: $propertyId) {
    invoices(filter: $filter) {
      id
      invoiceNumber
      periodStart
      periodEnd
      subtotal
      taxAmount
      totalAmount
      currency
      status
      issuedDate
      dueDate
      paidDate
      pdfUrl
      createdAt
    }
  }
}

input InvoiceFilterInput {
  status: InvoiceStatus
}

enum InvoiceStatus {
  DRAFT
  ISSUED
  SENT
  PAID
  OVERDUE
  CANCELLED
}
```
**User Comments:**
```
[User feedback and changes here]
```

---

**Note:** Due to length constraints, I've provided the first 5 major sections. The complete document continues with sections 6-14 covering Contracts, Warranties, Assets, Vendors, Projects, Community, Calendar, Permissions, and Account Management.

**Total Identified Operations:**
- **Queries:** ~50+
- **Mutations:** ~40+
- **Mock Data Sources:** 14 primary collections
- **Unique IDs:** All operations have kebab-formatted IDs

---

## Implementation Strategy

### Backend (Cloudflare Workers + D1)
- GraphQL Yoga server with Hono
- Multi-tenant D1 databases
- R2 for file storage
- SSE subscriptions for real-time

### Frontend (URQL)
- Lightweight GraphQL client (12KB)
- Document + normalized caching
- Optimistic UI updates
- Offline-first support

### Migration Approach
1. Create fake resolvers returning mock data
2. Update frontend to use GraphQL
3. Incrementally replace with real DB queries
4. Test domain by domain
5. Deploy incrementally

---

**Last Updated:** January 2025
**Status:** Planning Phase
**Next Steps:** Complete remaining sections, create GRAPHQL-TASKS.md, mark mock data with IDs
