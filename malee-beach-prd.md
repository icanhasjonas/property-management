# Product Requirements Document (PRD)
# Malee Beach Community Portal

**Version**: 1.0  
**Date**: September 2025  
**Status**: Draft

---

## Executive Summary

The Malee Beach Community Portal is a web-based property management system designed for a vacation rental community in Ko Lanta, Thailand. The platform enables property owners and their designated agents to manage services, view invoices, submit work orders, and access community information through a modern, mobile-friendly interface.

### Key Objectives
- Centralize property management operations for owners and agents
- Streamline service subscription management and work order processes
- Provide transparent financial tracking and invoice management
- Enable secure, flexible authentication with multiple device support
- Create a scalable foundation for future integrations with UpKeep and PeakAccounting

### Success Criteria
- 80% owner adoption within 3 months of launch
- 50% reduction in administrative inquiries
- Sub-2 second page load times
- 99.9% platform uptime

---

## Product Overview

### Technical Stack
- **Frontend Framework**: Astro (primary recommendation) or Next.js
- **UI Components**: React + TypeScript with shadcn/ui
- **Backend**: Cloudflare Workers
- **Database**: Cloudflare D1 (SQLite)
- **File Storage**: Cloudflare R2
- **Authentication**: Multi-method with Passkeys, OAuth, Magic Links
- **Styling**: Tailwind CSS

### Core Principles
- **Mobile-First Design**: Optimized for property owners accessing from various devices
- **Flexible Authentication**: Support multiple concurrent authentication methods per user
- **Role-Based Access**: Granular permissions system per property
- **Scalability**: Built on Cloudflare's edge infrastructure
- **Integration-Ready**: Mocked interfaces for V2 UpKeep and PeakAccounting integrations

---

## User Personas

### 1. Property Owner
**Profile**: Individual or family owning one or more vacation properties in Malee Beach  
**Goals**:
- Monitor property expenses and services
- Delegate management to agents or family members
- Access property information from anywhere
- Make informed decisions about service subscriptions

**Pain Points**:
- Managing properties remotely from different countries
- Keeping track of multiple service contracts and deadlines
- Coordinating with agents and service providers

### 2. Property Agent
**Profile**: Professional managing multiple rental properties for different owners  
**Goals**:
- Efficiently manage multiple properties from one platform
- Quick access to emergency contacts and property details
- Submit and track maintenance requests
- View property-specific documentation

**Pain Points**:
- Switching between different owner requirements
- Accessing property information during emergencies
- Managing multiple communication channels

### 3. Community Administrator
**Profile**: Staff member managing overall community operations  
**Goals**:
- Oversee service subscriptions across all properties
- Manage user access and permissions
- Approve service changes and rental conversions
- Communicate important updates to all stakeholders

**Pain Points**:
- Manual tracking of service subscriptions
- Processing paper-based work orders
- Distributing community-wide announcements

### 4. Delegated Family Member
**Profile**: Relative with limited management responsibilities  
**Goals**:
- View invoices and property status
- Submit basic service requests
- Access property information when needed

**Pain Points**:
- Limited visibility into property operations
- Dependency on primary owner for information

---

## Feature Specifications

## Epic 1: Authentication & User Management

### Overview
Multi-method authentication system allowing users to maintain multiple concurrent sessions across devices with different authentication methods.

### User Stories

**US-1.1: Multi-Method Authentication Setup**
*As a user, I want to set up multiple authentication methods so I can access my account from different devices securely.*

**Acceptance Criteria:**
- User can add multiple authentication methods to their account:
  - Passkeys (WebAuthn)
  - Google OAuth
  - Microsoft OAuth
  - Password (optional)
- User can view all active authentication methods
- User can remove authentication methods (minimum one required)
- Each method is labeled with device/browser information

**US-1.2: Flexible Login**
*As a user, I want to choose my authentication method when logging in based on my current device and preference.*

**Acceptance Criteria:**
- Login page detects available authentication methods
- Passkey is offered as primary option when available
- OAuth options displayed as alternatives
- Magic link option for temporary access
- Session persists based on method (passkey: 30 days, OAuth: 7 days, magic link: 24 hours)

**US-1.3: Magic Link Temporary Access**
*As a user, I want to request a magic link for quick access without setting up permanent authentication.*

**Acceptance Criteria:**
- User enters email to receive magic link
- Link expires after 15 minutes if unused
- Session expires after 24 hours
- No permanent authentication record created
- Limited to 3 magic link requests per hour

**US-1.4: User Invitation Flow**
*As an admin, I want to invite new users with predefined roles and property associations.*

**Acceptance Criteria:**
- Admin creates invitation with:
  - Email address
  - Initial role (owner/agent/family)
  - Property associations
  - Optional personal message
- Invitation email sent with setup link
- Link valid for 7 days
- User completes profile and sets up authentication
- Invitation status tracked (sent/accepted/expired)

**US-1.5: Account Recovery**
*As a user, I want to recover my account if I lose access to all authentication methods.*

**Acceptance Criteria:**
- Recovery initiated via email verification
- Requires answering security questions or admin approval
- All existing authentication methods revoked
- User must set up new authentication method
- Recovery logged for security audit

---

## Epic 2: Property Management

### Overview
Comprehensive property information management with support for multiple property types and detailed specifications.

### User Stories

**US-2.1: Property Context Switching**
*As a user with multiple properties, I want to easily switch between properties while maintaining context.*

**Acceptance Criteria:**
- Property selector appears when user has >1 property
- Current property clearly displayed in header
- Selection persists across session
- Recent properties shown first
- Search/filter for >10 properties

**US-2.2: Property Information Display**
*As a user, I want to view comprehensive property details including specifications and media.*

**Acceptance Criteria:**
- Display property identification:
  - Property code (format: Alpha+Numeric, e.g., "E9")
  - Full name (e.g., "Villa E9")
  - GPS coordinates with map view
- Show specifications:
  - Type: HOUSE/APARTMENT/ROW_HOUSE
  - Bedrooms count
  - Maximum occupancy
  - Internal area (sqm)
  - Plot size (sqm)
  - Pool details (size, tile material) if applicable
- Owner information visible to authorized users:
  - Name
  - Contact phone
  - Email
  - Emergency contact
- Room descriptions and layout information
- Photo gallery:
  - Property hero images
  - Room-specific photos
  - Sortable/filterable by category
  - Full-screen viewing mode

**US-2.3: Rental Status Management**
*As an owner, I want to convert my property between rental and non-rental status.*

**Acceptance Criteria:**
- Initiate rental conversion workflow
- Required information collection:
  - Agent selection/details
  - Two emergency contacts
  - Rental platforms used
  - Expected occupancy rate
- Document upload:
  - Signed rental agency contract
  - Insurance documents
  - Required licenses
- Admin approval workflow
- Pro-rated fee calculation
- Status change effective date setting
- Email confirmation to all stakeholders

**US-2.4: Property Association Management**
*As an admin, I want to manage property-user associations.*

**Acceptance Criteria:**
- Assign/remove owners
- Assign/remove agents
- Set effective dates for associations
- Handle ownership transfers
- Archive historical associations
- Bulk assignment capabilities

---

## Epic 3: Service & Product Management

### Overview
Dynamic service subscription system with property-specific configurations and approval workflows.

### User Stories

**US-3.1: Service Catalog Browsing**
*As a user, I want to view available services based on my property type.*

**Acceptance Criteria:**
- Services filtered by property type
- Display for each service:
  - Name and description
  - Pricing structure
  - Billing frequency
  - Mandatory/optional status
  - Prerequisites
- Special calculations shown:
  - Pool service (based on size & material)
  - Garden service (based on plot size)
  - Utilities (based on occupancy)
- Service comparison tool
- Downloadable service guide PDF

**US-3.2: Service Subscription Management**
*As a property owner/agent, I want to modify service subscriptions.*

**Acceptance Criteria:**
- View current subscriptions with status
- Opt-in to new services:
  - Select service tier/options
  - View pro-rated costs
  - Submit for approval
  - Receive confirmation
- Opt-out of services:
  - Check opt-out deadline (e.g., 2 weeks before renewal)
  - Confirm understanding of termination date
  - Service remains active until period ends
- Change service tiers:
  - Compare tier features
  - Calculate cost difference
  - Immediate or scheduled change
- Bulk service management for multiple properties

**US-3.3: Service Scheduling & Alerts**
*As a user, I want to track service schedules and receive timely alerts.*

**Acceptance Criteria:**
- Calendar view of scheduled services
- Upcoming service notifications:
  - 48-hour advance notice
  - Day-of reminder
- Renewal alerts:
  - 30 days before expiration
  - 14 days before opt-out deadline
  - 7 days final reminder
- Service history log
- Export schedule to calendar apps

---

## Epic 4: Work Order Management

### Overview
Integrated work order system with priority levels and status tracking (V1: Mocked, V2: UpKeep Integration).

### User Stories

**US-4.1: Work Order Submission**
*As a property owner/agent, I want to submit categorized work orders.*

**Acceptance Criteria:**
- Create work order with:
  - Title and detailed description
  - Priority: LOW/NORMAL/URGENT/DANGEROUS
  - Category selection
  - Photo attachments (up to 5)
  - Preferred schedule
- DANGEROUS priority requires:
  - Additional confirmation dialog
  - Mandatory phone contact
  - Immediate notification to admin
- Auto-populate property details
- Save draft functionality
- Submission confirmation with reference number

**US-4.2: Work Order Tracking**
*As a user, I want to monitor work order progress.*

**Acceptance Criteria:**
- Dashboard widget showing:
  - Open work orders count
  - Overdue items highlighted
  - Recent updates
- Work order list view:
  - Filter by status/priority/date
  - Sort options
  - Search functionality
- Individual work order details:
  - Status timeline
  - Assigned technician (when available)
  - Estimated completion
  - Cost estimate (if applicable)
  - Communication thread
- Email notifications for status changes
- Export work order history

**US-4.3: Work Order Analytics**
*As a user, I want to analyze work order patterns.*

**Acceptance Criteria:**
- Metrics displayed:
  - Work order frequency
  - Average resolution time
  - Cost by category
  - Seasonal patterns
- Comparative analysis:
  - Property vs. community average
  - Year-over-year trends
- Downloadable reports
- Predictive maintenance suggestions

---

## Epic 5: Financial Management

### Overview
Comprehensive invoice management with calculation transparency and payment guidance.

### User Stories

**US-5.1: Invoice Viewing**
*As a property owner/agent, I want to access and understand my invoices.*

**Acceptance Criteria:**
- Current invoice display:
  - Line items with descriptions
  - Calculation breakdown
  - Due date prominently shown
  - Total in THB and USD/EUR
- Invoice history:
  - Searchable by date/amount/service
  - Filterable by status
  - Year-to-date summaries
- Calculation transparency:
  - Show property metrics used
  - Display rate tables
  - Explain pro-rated amounts
- Download options:
  - PDF format
  - CSV export
  - Bulk download

**US-5.2: Payment Instructions**
*As a user, I want clear payment instructions and options.*

**Acceptance Criteria:**
- Bank transfer details:
  - Thai bank accounts
  - International transfer info
  - SWIFT/IBAN codes
  - Reference number format
- QR code for PromptPay (Thai payment)
- Payment confirmation process:
  - Upload transfer receipt
  - Enter transaction reference
  - Confirmation email
- Payment history tracking
- Outstanding balance alerts

**US-5.3: Financial Reporting**
*As a property owner, I want financial reports for tax purposes.*

**Acceptance Criteria:**
- Annual expense summary
- Category breakdowns
- Tax-deductible items highlighted
- Comparative cost analysis
- Export to accounting software format
- Multi-property consolidated reports

---

## Epic 6: Contract Management

### Overview
Document management system for community and property-specific contracts with expiration tracking.

### User Stories

**US-6.1: Contract Repository**
*As a user, I want to access relevant contracts and agreements.*

**Acceptance Criteria:**
- Contract categories:
  - Community agreements
  - Service contracts
  - Agent agreements
  - Insurance policies
- Search and filter capabilities
- Version history tracking
- Download/print options
- Mobile-friendly document viewer

**US-6.2: Contract Upload & Sharing**
*As a property owner, I want to manage my property-specific contracts.*

**Acceptance Criteria:**
- Upload contracts:
  - Support PDF, DOC, DOCX
  - Max 10MB per file
  - Required metadata entry
- Set sharing permissions:
  - Public to community
  - Specific users only
  - Time-limited access
- Contract details:
  - Start/end dates
  - Parties involved
  - Key terms summary
  - Renewal conditions

**US-6.3: Contract Expiration Management**
*As a user, I want proactive contract expiration alerts.*

**Acceptance Criteria:**
- Configurable alert timelines:
  - 90/60/30/14/7 days before expiration
- Dashboard widget for upcoming expirations
- Email notifications
- Renewal action items
- Contract renewal workflow
- Historical contract archive

---

## Epic 7: Dashboard & Community Information

### Overview
Personalized dashboard with quick access to key information and community resources.

### User Stories

**US-7.1: Personalized Dashboard**
*As a user, I want a customized dashboard showing relevant information.*

**Acceptance Criteria:**
- Dynamic layout based on user role
- Widgets include:
  - Property selector (if multiple)
  - Open work orders
  - Recent invoices
  - Upcoming service dates
  - Contract expirations
  - Community announcements
  - Quick action buttons
- Customizable widget arrangement
- Responsive mobile layout
- Data refresh indicators

**US-7.2: Community Resources**
*As a user, I want to access community information and guides.*

**Acceptance Criteria:**
- Community sections:
  - Rules and regulations
  - Contact directory
  - Emergency procedures
  - Area guide (shops, restaurants, services)
  - Ko Lanta island guide
  - Transportation information
- Search functionality
- Downloadable guides
- Multi-language support (future)
- Regular content updates

**US-7.3: Announcement System**
*As an admin, I want to communicate with the community.*

**Acceptance Criteria:**
- Create announcements:
  - Title and rich text content
  - Priority levels
  - Target audience selection
  - Expiration date
  - Attachments
- Distribution methods:
  - Dashboard display
  - Email notifications
  - SMS for urgent (future)
- Read receipts tracking
- Announcement archive
- Translation support (future)

---

## Epic 8: Reporting & Analytics

### Overview
Comprehensive analytics for individual properties and community-wide insights.

### User Stories

**US-8.1: Property Analytics**
*As a property owner, I want insights into my property's performance.*

**Acceptance Criteria:**
- Key metrics:
  - Monthly/annual costs
  - Work order frequency
  - Service utilization
  - Cost per square meter
  - Occupancy correlation (for rentals)
- Trend analysis:
  - Year-over-year comparisons
  - Seasonal patterns
  - Predictive insights
- Benchmarking:
  - Anonymous community comparisons
  - Similar property analysis
- Visual dashboards:
  - Charts and graphs
  - Heat maps
  - Exportable visualizations

**US-8.2: Community Analytics (Admin)**
*As an admin, I want community-wide operational insights.*

**Acceptance Criteria:**
- Aggregate metrics:
  - Total properties by type
  - Service adoption rates
  - Work order volumes
  - Payment performance
  - User engagement
- Operational reports:
  - Service provider performance
  - Maintenance trends
  - Budget vs. actual
  - Occupancy rates
- Export capabilities:
  - PDF reports
  - Excel spreadsheets
  - API access (future)
- Scheduled report generation
- Custom report builder

---

## Epic 9: Permission & Access Management

### Overview
Granular role-based access control system with property-level permissions.

### User Stories

**US-9.1: Permission Assignment**
*As a property owner, I want to control who can access my property information.*

**Acceptance Criteria:**
- Permission types:
  - View property details
  - View invoices
  - Submit work orders
  - Modify services
  - View contracts
  - Manage permissions (owner only)
- Assignment methods:
  - Individual user basis
  - Role templates
  - Bulk assignments
- Time-based permissions:
  - Temporary access
  - Recurring schedules
  - Automatic expiration

**US-9.2: Delegation Management**
*As a property owner, I want to delegate responsibilities to family and agents.*

**Acceptance Criteria:**
- Delegation workflows:
  - Family member addition
  - Agent assignment
  - Permission customization
- Delegation tracking:
  - Active delegations list
  - Permission audit log
  - Change history
- Revocation process:
  - Immediate revocation
  - Scheduled termination
  - Notification to affected user

---

## Data Models

### Core Entity Relationships

```typescript
// Common Interfaces
interface GeoLocation {
  lat: number  // Latitude (-90 to 90)
  lng: number  // Longitude (-180 to 180)
}

// User and Authentication
interface User {
  id: string
  email: string
  name: string
  phone?: string
  alternatePhone?: string
  preferredLanguage: 'en' | 'th'
  createdAt: Date
  updatedAt: Date
  lastLoginAt?: Date
  status: 'active' | 'suspended' | 'deleted'
}

interface UserAuthentication {
  id: string
  userId: string
  method: 'passkey' | 'google' | 'microsoft' | 'password'
  credentialId?: string // For passkey
  deviceName?: string
  lastUsedAt: Date
  createdAt: Date
}

interface UserSession {
  id: string
  userId: string
  authenticationId: string
  token: string
  expiresAt: Date
  ipAddress: string
  userAgent: string
  createdAt: Date
}

// Property Management
interface Property {
  id: string // Format: "A123"
  displayName: string // e.g., "Villa E9"
  type: 'HOUSE' | 'APARTMENT' | 'ROW_HOUSE'
  status: 'active' | 'inactive' | 'maintenance'
  
  // Specifications
  specifications: {
    bedrooms: number
    bathrooms: number
    maxOccupancy: number
    internalSqm: number
    plotSizeSqm: number
    yearBuilt?: number
    lastRenovation?: Date
  }
  
  // Location
  location: {
    geo: GeoLocation
    address?: string
    zone?: string
  }
  
  // Pool (optional)
  pool?: {
    size: number // in sqm
    depth: number // in meters
    tileMaterial: 'ceramic' | 'mosaic' | 'natural_stone' | 'glass'
    type: 'private' | 'shared'
  }
  
  // Rental
  rental: {
    enabled: boolean
    agentId?: string
    platforms?: string[] // Airbnb, Booking.com, etc.
    averageOccupancy?: number
    conversionDate?: Date
  }
  
  description: string
  roomDescriptions: Record<string, string>
  amenities: string[]
  
  createdAt: Date
  updatedAt: Date
}

interface PropertyOwnership {
  id: string
  propertyId: string
  userId: string
  ownershipType: 'primary' | 'joint'
  ownershipPercentage: number
  startDate: Date
  endDate?: Date
  status: 'active' | 'transferred' | 'archived'
}

interface PropertyImage {
  id: string
  propertyId: string
  category: 'hero' | 'exterior' | 'interior' | 'room' | 'amenity'
  roomName?: string
  url: string // R2 URL
  caption?: string
  displayOrder: number
  uploadedBy: string
  uploadedAt: Date
}

// Service Management
interface Service {
  id: string
  name: string
  category: 'utilities' | 'maintenance' | 'security' | 'landscaping' | 'pool' | 'other'
  description: string
  billingFrequency: 'monthly' | 'quarterly' | 'annually' | 'on_demand'
  isMandatory: boolean
  availableForTypes: PropertyType[]
  basePricing: {
    type: 'fixed' | 'variable' | 'tiered'
    baseAmount?: number
    calculationMethod?: string // e.g., "per_sqm", "per_bedroom"
  }
  tiers?: ServiceTier[]
  prerequisites?: string[] // Service IDs
}

interface ServiceTier {
  id: string
  name: string
  description: string
  price: number
  features: string[]
}

interface PropertyService {
  id: string
  propertyId: string
  serviceId: string
  tierId?: string
  status: 'active' | 'pending_approval' | 'pending_cancellation' | 'cancelled'
  customConfiguration?: Record<string, any> // For pool size, materials, etc.
  
  // Dates
  startDate: Date
  endDate?: Date
  nextBillingDate?: Date
  cancellationRequestDate?: Date
  cancellationEffectiveDate?: Date
  
  // Billing
  currentRate: number
  billingFrequency: string
  lastBilledAmount?: number
  lastBilledDate?: Date
  
  notes?: string
  approvedBy?: string
  approvedAt?: Date
}

// Work Orders
interface WorkOrder {
  id: string
  referenceNumber: string // Human-readable
  propertyId: string
  
  // Request details
  title: string
  description: string
  category: 'plumbing' | 'electrical' | 'structural' | 'appliance' | 'pool' | 'garden' | 'other'
  priority: 'LOW' | 'NORMAL' | 'URGENT' | 'DANGEROUS'
  
  // Status tracking
  status: 'draft' | 'submitted' | 'acknowledged' | 'in_progress' | 'completed' | 'cancelled'
  statusHistory: StatusChange[]
  
  // People
  submittedBy: string
  assignedTo?: string
  
  // Scheduling
  preferredDate?: Date
  scheduledDate?: Date
  completedDate?: Date
  
  // Cost
  estimatedCost?: number
  actualCost?: number
  
  // External
  externalId?: string // UpKeep ID
  externalStatus?: string
  
  // Metadata
  images?: string[] // R2 URLs
  dangerConfirmedAt?: Date
  createdAt: Date
  updatedAt: Date
}

interface StatusChange {
  status: string
  changedBy: string
  changedAt: Date
  notes?: string
}

// Financial
interface Invoice {
  id: string
  invoiceNumber: string
  propertyId: string
  
  // Billing period
  periodStart: Date
  periodEnd: Date
  
  // Amounts
  lineItems: InvoiceLineItem[]
  subtotal: number
  taxAmount: number
  totalAmount: number
  currency: 'THB' | 'USD' | 'EUR'
  exchangeRate?: number
  
  // Status
  status: 'draft' | 'issued' | 'sent' | 'paid' | 'overdue' | 'cancelled'
  
  // Dates
  issuedDate: Date
  dueDate: Date
  paidDate?: Date
  
  // Payment
  paymentInstructions: string
  paymentReference?: string
  paymentMethod?: string
  
  // Files
  pdfUrl?: string // R2 URL
  
  // External
  externalId?: string // PeakAccounting ID
  
  createdAt: Date
  updatedAt: Date
}

interface InvoiceLineItem {
  id: string
  serviceId?: string
  description: string
  quantity: number
  unitPrice: number
  amount: number
  calculationDetails?: string // Explanation of how amount was calculated
  propertyMetricsUsed?: Record<string, any>
}

// Contracts
interface Contract {
  id: string
  propertyId?: string // null for community contracts
  
  // Contract details
  type: 'community' | 'service' | 'agent' | 'insurance' | 'other'
  title: string
  description?: string
  contractNumber?: string
  
  // Parties
  parties: ContractParty[]
  
  // Dates
  startDate: Date
  endDate?: Date
  signedDate?: Date
  
  // Renewal
  autoRenew: boolean
  renewalNoticeDays?: number
  renewalTerms?: string
  
  // Alerts
  alertBeforeExpiry?: number[] // Days before expiry to alert
  lastAlertSent?: Date
  
  // Files
  documentUrl: string // R2 URL
  documentVersion: number
  
  // Sharing
  visibility: 'private' | 'owners' | 'community'
  sharedWith: string[] // User IDs
  
  // Metadata
  tags?: string[]
  uploadedBy: string
  createdAt: Date
  updatedAt: Date
}

interface ContractParty {
  name: string
  role: 'owner' | 'agent' | 'service_provider' | 'community' | 'other'
  contactInfo?: string
}

// Permissions
type PermissionType = 
  | 'view_property'
  | 'view_invoices'
  | 'view_contracts'
  | 'submit_work_orders'
  | 'modify_services'
  | 'manage_permissions'
  | 'approve_service_changes'
  | 'manage_contracts'
  | 'export_reports';

interface UserPermission {
  id: string
  propertyId: string
  userId: string
  
  // Single permission
  permission: PermissionType
  
  // Time-based validity
  notBefore: Date  // Permission becomes active
  notAfter?: Date  // Permission expires (null = permanent)
  
  // Audit trail
  grantedBy: string
  grantedAt: Date
  revokedBy?: string
  revokedAt?: Date
  
  // Metadata
  notes?: string
  createdAt: Date
  updatedAt: Date
}

// Community
interface Announcement {
  id: string
  title: string
  content: string // Rich text/HTML
  priority: 'low' | 'normal' | 'high' | 'urgent'
  
  // Targeting
  targetAudience: 'all' | 'owners' | 'agents' | 'specific'
  targetProperties?: string[] // If specific
  
  // Dates
  publishDate: Date
  expiryDate?: Date
  
  // Tracking
  readBy: ReadReceipt[]
  
  // Files
  attachments?: string[] // R2 URLs
  
  createdBy: string
  createdAt: Date
  updatedAt: Date
}

interface ReadReceipt {
  userId: string
  readAt: Date
}

// Audit & Logging
interface AuditLog {
  id: string
  userId: string
  action: string
  entityType: string
  entityId: string
  changes?: Record<string, any>
  ipAddress: string
  userAgent: string
  timestamp: Date
}
```

---

## Technical Architecture

### System Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  Astro + React Islands + TypeScript + shadcn/ui + Tailwind  │
└────────────────────┬────────────────────────────────────────┘
                     │ HTTPS
┌────────────────────▼────────────────────────────────────────┐
│                    Cloudflare Edge                           │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              Cloudflare Workers (API)                 │  │
│  │  - Authentication & Authorization                     │  │
│  │  - Business Logic                                     │  │
│  │  - Data Validation                                    │  │
│  │  - Integration Orchestration                          │  │
│  └──────────────┬──────────┬──────────┬────────────────┘  │
│                 │          │          │                     │
│  ┌──────────────▼───┐ ┌───▼───┐ ┌───▼──────────────────┐  │
│  │   Cloudflare D1  │ │  R2   │ │  KV (Sessions/Cache)  │  │
│  │    (Database)    │ │Storage│ │                       │  │
│  └──────────────────┘ └───────┘ └───────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                     │                    │
        ┌────────────▼─────────┐ ┌───────▼────────┐
        │  External Services   │ │  Email Service │
        │  - UpKeep (V2)       │ │  - SendGrid    │
        │  - PeakAccounting(V2)│ └────────────────┘
        └──────────────────────┘
```

### Frontend Architecture

**Framework**: Astro with React Islands
- Static generation for public pages
- React islands for interactive components
- Optimized asset loading

**State Management**:
- Zustand for global state (user, current property)
- React Query for server state and caching
- Local storage for user preferences

**Component Library**:
- shadcn/ui components
- Custom property-specific components
- Responsive design system

**Authentication Flow**:
```typescript
// Multi-method authentication handler
class AuthenticationManager {
  async detectAvailableMethods(): Promise<AuthMethod[]>
  async authenticateWithPasskey(): Promise<Session>
  async authenticateWithOAuth(provider: 'google' | 'microsoft'): Promise<Session>
  async requestMagicLink(email: string): Promise<void>
  async addAuthenticationMethod(method: AuthMethod): Promise<void>
  async removeAuthenticationMethod(methodId: string): Promise<void>
}
```

### Backend Architecture

**API Framework**: Hono
- Optimized for Cloudflare Workers
- Type-safe routing with TypeScript
- Built-in middleware support
- Excellent performance on edge runtime

**API Design**: RESTful with GraphQL considerations for complex queries
```typescript
// API Route Structure
/api/v1/
  /auth/
    /login
    /logout
    /methods
    /magic-link
  /properties/
    /:id
    /:id/services
    /:id/work-orders
    /:id/invoices
  /services/
    /catalog
    /:id/subscribe
    /:id/unsubscribe
  /work-orders/
    /submit
    /:id
    /:id/status
  /contracts/
    /upload
    /:id
    /expiring
  /users/
    /profile
    /permissions
    /invite
```

**Database Schema** (D1/SQLite):
- Optimized for edge computing
- Denormalized where appropriate for performance
- JSON columns for flexible data

**File Storage** (R2):
- Property images: `/properties/{propertyId}/images/`
- Contracts: `/contracts/{contractId}/`
- Invoices: `/invoices/{invoiceId}/`
- Work order attachments: `/work-orders/{workOrderId}/`

**Caching Strategy**:
- KV for session management
- Cache API for frequently accessed data
- Stale-while-revalidate for non-critical data

### Security Architecture

**Authentication**:
- WebAuthn/Passkeys as primary
- OAuth 2.0 for social logins
- JWT tokens with refresh mechanism
- Magic links with time-based expiration

**Authorization**:
- Role-based access control (RBAC)
- Property-level permissions
- Resource-based authorization
- Audit logging for all actions

**Data Protection**:
- Encryption at rest (D1)
- TLS 1.3 for all communications
- PII data masking in logs
- GDPR compliance measures

### Integration Architecture

**V1 (Mocked Services)**:
```typescript
interface MockedUpKeepService {
  createWorkOrder(order: WorkOrderRequest): Promise<WorkOrderResponse>
  getWorkOrderStatus(id: string): Promise<WorkOrderStatus>
  listWorkOrders(filters: WorkOrderFilters): Promise<WorkOrder[]>
}

interface MockedPeakAccountingService {
  getInvoices(propertyId: string): Promise<Invoice[]>
  getInvoiceDetails(invoiceId: string): Promise<InvoiceDetail>
}
```

**V2 (Real Integrations)**:
- UpKeep: REST API with webhook support
- PeakAccounting: API integration with sync mechanism
- Rate limiting and retry logic
- Error handling and fallback mechanisms

---

## Implementation Roadmap

### Phase 1: Foundation (Weeks 1-4)
**Goal**: Core infrastructure and authentication

**Deliverables**:
- Project setup with Astro + Cloudflare Workers
- Database schema implementation in D1
- Multi-method authentication system
- User invitation and onboarding flow
- Basic property data model and display

**Success Metrics**:
- Authentication methods working (Passkey, OAuth)
- Successful user invitation flow
- Property data structure validated

### Phase 2: Property & Services (Weeks 5-8)
**Goal**: Complete property management and service subscription

**Deliverables**:
- Property detail pages with images
- Property switching for multi-property users
- Service catalog with property-type filtering
- Service subscription management
- Opt-in/opt-out workflows with approvals

**Success Metrics**:
- All property data displayed correctly
- Service subscription flow complete
- Admin approval process functional

### Phase 3: Operations (Weeks 9-12)
**Goal**: Work orders and financial management

**Deliverables**:
- Work order submission with priority levels
- Mocked UpKeep integration
- Invoice display with calculations
- Payment instructions
- Contract upload and management
- Expiration alerts system

**Success Metrics**:
- Work order submission working with all priority levels
- Invoice display with proper calculations
- Contract expiration alerts functional

### Phase 4: Dashboard & Analytics (Weeks 13-16)
**Goal**: User experience and insights

**Deliverables**:
- Personalized dashboards by role
- Community information pages
- Property and community analytics
- Announcement system
- Mobile optimization
- Performance optimization

**Success Metrics**:
- Dashboard load time < 2 seconds
- Mobile responsiveness score > 95
- Analytics providing actionable insights

### Phase 5: Polish & Launch (Weeks 17-18)
**Goal**: Production readiness

**Deliverables**:
- Security audit and fixes
- Performance optimization
- User acceptance testing
- Documentation
- Training materials
- Deployment to production

**Success Metrics**:
- All security tests passed
- 99.9% uptime achieved
- User training completed

### Phase 6: V2 Integrations (Post-Launch)
**Goal**: External system integration

**Deliverables**:
- UpKeep API integration
- PeakAccounting API integration
- Data synchronization mechanisms
- Error handling and monitoring

**Success Metrics**:
- Successful bi-directional sync with UpKeep
- Invoice data accurately imported from PeakAccounting
- < 1% sync failure rate

---

## Success Metrics & KPIs

### User Adoption
- **Target**: 80% of property owners registered within 3 months
- **Measurement**: Active users / Total property owners
- **Tracking**: Monthly cohort analysis

### Operational Efficiency
- **Target**: 50% reduction in administrative inquiries
- **Measurement**: Support tickets before/after launch
- **Tracking**: Weekly support ticket analysis

### System Performance
- **Target**: < 2 second page load time
- **Measurement**: Core Web Vitals (LCP, FID, CLS)
- **Tracking**: Real User Monitoring (RUM)

### User Engagement
- **Target**: 70% weekly active users
- **Measurement**: WAU/MAU ratio
- **Tracking**: Analytics dashboard

### Financial Visibility
- **Target**: 90% of invoices viewed within 7 days
- **Measurement**: Invoice view rate
- **Tracking**: Invoice analytics

### Work Order Efficiency
- **Target**: 75% of work orders submitted through platform
- **Measurement**: Platform submissions / Total work orders
- **Tracking**: Monthly comparison with manual submissions

### User Satisfaction
- **Target**: NPS score > 40
- **Measurement**: Quarterly NPS surveys
- **Tracking**: User feedback system

---

## Risk Management

### Technical Risks

**Risk**: Cloudflare service limitations
- **Mitigation**: Design for service limits, implement queuing
- **Contingency**: Hybrid architecture with external services

**Risk**: Integration complexity with external systems
- **Mitigation**: Comprehensive mocking in V1, phased V2 rollout
- **Contingency**: Manual data import/export capabilities

**Risk**: Performance degradation with scale
- **Mitigation**: Load testing, caching strategy, CDN usage
- **Contingency**: Database optimization, service worker implementation

### Business Risks

**Risk**: Low user adoption
- **Mitigation**: User training, intuitive UI, gradual rollout
- **Contingency**: Feature simplification, additional support

**Risk**: Data migration challenges
- **Mitigation**: Data validation tools, phased migration
- **Contingency**: Parallel run with existing systems

### Security Risks

**Risk**: Unauthorized data access
- **Mitigation**: Multi-factor authentication, audit logging
- **Contingency**: Incident response plan, data recovery

**Risk**: Data loss
- **Mitigation**: Regular backups, disaster recovery plan
- **Contingency**: Point-in-time recovery, data reconstruction

---

## Appendices

### A. Glossary

- **Agent**: Professional property manager acting on behalf of owners
- **D1**: Cloudflare's SQL database
- **Magic Link**: Temporary authentication via email
- **Passkey**: WebAuthn-based passwordless authentication
- **R2**: Cloudflare's object storage service
- **Work Order**: Maintenance or service request

### B. Compliance Requirements

- PDPA (Thailand's Personal Data Protection Act) compliance
- GDPR compliance for European property owners
- Data residency requirements
- Financial data handling standards

### C. Future Enhancements

1. **Mobile Applications**: Native iOS/Android apps
2. **IoT Integration**: Smart home device monitoring
3. **AI Features**: Predictive maintenance, cost optimization
4. **Blockchain**: Smart contracts for automated payments
5. **Multi-language Support**: Thai, Chinese, Russian interfaces
6. **Guest Portal**: Limited access for renters
7. **Vendor Portal**: Service provider interface
8. **API Marketplace**: Third-party integrations

### D. Support & Maintenance

- 24/7 system monitoring
- Monthly security updates
- Quarterly feature releases
- Annual disaster recovery testing
- User support via email/chat
- Documentation maintenance

---

## Document Control

**Version History**:
- v1.0 - Initial PRD (September 2025)

**Approval**:
- Product Owner: _____________
- Technical Lead: _____________
- Community Manager: _____________

**Review Cycle**: Quarterly

**Distribution**: All stakeholders, development team, community board

---

*End of Document*