# GraphQL Migration Tasks

## Overview

This document tracks the implementation progress of the GraphQL migration from mock data to a fully functional backend. Each task corresponds to operations defined in `GRAPHQL.md`.

**Status Legend:**
- ⬜ **Not Started** - No work has begun
- 🔄 **In Progress** - Currently being implemented
- ✅ **Completed** - Fully implemented and tested
- 🚫 **Blocked** - Cannot proceed due to dependencies

**Priority Levels:**
- 🔴 **P0** - Critical, blocks other work
- 🟠 **P1** - High priority, needed soon
- 🟡 **P2** - Medium priority
- 🟢 **P3** - Low priority, nice to have

---

## Phase 1: Foundation & Core (Week 1-2)

### Backend Setup
| ID | Task | Status | Priority | Notes |
|----|------|--------|----------|-------|
| `setup-graphql-server` | Set up GraphQL Yoga + Hono in Cloudflare Workers | ⬜ | 🔴 P0 | Foundation for all API work |
| `setup-multi-tenant` | Implement domain-based tenant routing | ⬜ | 🔴 P0 | Required for data isolation |
| `setup-d1-connection` | Configure D1 database bindings | ⬜ | 🔴 P0 | Database access layer |
| `setup-r2-storage` | Configure R2 for file uploads | ⬜ | 🟠 P1 | Needed for images/PDFs |
| `setup-auth-middleware` | Implement authentication middleware | ⬜ | 🔴 P0 | Security foundation |

### Frontend Setup
| ID | Task | Status | Priority | Notes |
|----|------|--------|----------|-------|
| `setup-urql-client` | Install and configure URQL | ⬜ | 🔴 P0 | GraphQL client |
| `setup-codegen` | Configure graphql-codegen for TypeScript | ⬜ | 🟠 P1 | Type safety |
| `setup-dev-tools` | Install GraphQL dev tools/playground | ⬜ | 🟡 P2 | DX improvement |

---

## Phase 2: Authentication & Users (Week 2)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `auth-query-current-user` | Implement CurrentUser query | ⬜ | 🔴 P0 | | Returns `me` user data |
| `auth-query-user-by-id` | Implement UserById query (admin) | ⬜ | 🟡 P2 | | Admin user lookup |
| `auth-query-user-auth-methods` | Implement UserAuthMethods query | ⬜ | 🟠 P1 | | List user's auth methods |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `auth-mutation-passkey-register` | Implement RegisterPasskey mutation | ⬜ | 🟠 P1 | | WebAuthn passkey registration |
| `auth-mutation-oauth-authenticate` | Implement OAuthAuthenticate mutation | ⬜ | 🟠 P1 | | Google/Microsoft OAuth |
| `auth-mutation-magic-link-request` | Implement RequestMagicLink mutation | ⬜ | 🟡 P2 | | Email magic links |
| `auth-mutation-logout` | Implement Logout mutation | ⬜ | 🔴 P0 | | Session invalidation |

### Testing
- [ ] Unit tests for all auth resolvers
- [ ] Integration tests for auth flows
- [ ] Security audit of auth implementation

---

## Phase 3: Properties & Ownership (Week 3)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `property-query-list` | Implement Properties query | ⬜ | 🔴 P0 | | List user's properties |
| `property-query-by-id` | Implement Property query | ⬜ | 🔴 P0 | | Property details |
| `property-query-ownership` | Implement PropertyOwnership query | ⬜ | 🟡 P2 | | Ownership details |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `property-mutation-update` | Implement UpdateProperty mutation | ⬜ | 🟠 P1 | | Update property info |
| `property-mutation-upload-image` | Implement UploadPropertyImage mutation | ⬜ | 🟠 P1 | | R2 image upload |

### Testing
- [ ] Property CRUD operations
- [ ] Image upload to R2
- [ ] Multi-tenant isolation verification

---

## Phase 4: Services & Subscriptions (Week 4)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `service-query-catalog` | Implement ServiceCatalog query | ⬜ | 🔴 P0 | | Available services |
| `service-query-property-subscriptions` | Implement PropertyServices query | ⬜ | 🔴 P0 | | Active subscriptions |
| `service-query-schedules` | Implement ServiceSchedules query | ⬜ | 🟠 P1 | | Service schedules |
| `service-query-events` | Implement ServiceEvents query | ⬜ | 🟠 P1 | | Past & future events |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `service-mutation-subscribe` | Implement SubscribeToService mutation | ⬜ | 🔴 P0 | | New subscription |
| `service-mutation-unsubscribe` | Implement UnsubscribeFromService mutation | ⬜ | 🟠 P1 | | Cancel subscription |
| `service-mutation-rate-event` | Implement RateServiceEvent mutation | ⬜ | 🟡 P2 | | Rate completed service |

### Testing
- [ ] Service subscription flow
- [ ] Billing calculations
- [ ] Schedule management

---

## Phase 5: Work Orders (Week 5)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `workorder-query-list` | Implement WorkOrders query | ⬜ | 🔴 P0 | | List work orders |
| `workorder-query-by-id` | Implement WorkOrder query | ⬜ | 🔴 P0 | | Work order details |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `workorder-mutation-create` | Implement CreateWorkOrder mutation | ⬜ | 🔴 P0 | | Submit new work order |
| `workorder-mutation-update-status` | Implement UpdateWorkOrderStatus mutation | ⬜ | 🟠 P1 | | Update status |
| `workorder-mutation-upload-image` | Implement UploadWorkOrderImage mutation | ⬜ | 🟠 P1 | | Upload issue photos |

### Testing
- [ ] Work order submission
- [ ] Status transitions
- [ ] Image uploads
- [ ] External system integration (UpKeep)

---

## Phase 6: Invoices (Week 6)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `invoice-query-list` | Implement Invoices query | ⬜ | 🔴 P0 | | List invoices |
| `invoice-query-by-id` | Implement Invoice query | ⬜ | 🔴 P0 | | Invoice details |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `invoice-mutation-mark-paid` | Implement MarkInvoicePaid mutation | ⬜ | 🟠 P1 | | Payment recording |
| `invoice-mutation-download-pdf` | Implement GenerateInvoicePDF mutation | ⬜ | 🟠 P1 | | PDF generation |

### Testing
- [ ] Invoice generation
- [ ] Payment tracking
- [ ] PDF generation
- [ ] External accounting integration

---

## Phase 7: Contracts & Warranties (Week 7)

### Contracts
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `contract-query-list` | Implement Contracts query | ⬜ | 🟠 P1 | | List contracts |
| `contract-query-by-id` | Implement Contract query | ⬜ | 🟠 P1 | | Contract details |
| `contract-mutation-create` | Implement CreateContract mutation | ⬜ | 🟠 P1 | | New contract |
| `contract-mutation-update` | Implement UpdateContract mutation | ⬜ | 🟡 P2 | | Update contract |

### Warranties
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `warranty-query-list` | Implement Warranties query | ⬜ | 🟠 P1 | | List warranties |
| `warranty-query-by-id` | Implement Warranty query | ⬜ | 🟠 P1 | | Warranty details |
| `warranty-mutation-create` | Implement CreateWarranty mutation | ⬜ | 🟠 P1 | | New warranty record |
| `warranty-mutation-file-claim` | Implement FileWarrantyClaim mutation | ⬜ | 🟡 P2 | | File claim |

### Testing
- [ ] Contract expiry notifications
- [ ] Warranty tracking
- [ ] Claim processing

---

## Phase 8: Assets & Maintenance (Week 8)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `asset-query-list` | Implement Assets query | ⬜ | 🟠 P1 | | List property assets |
| `asset-query-by-id` | Implement Asset query | ⬜ | 🟠 P1 | | Asset details + history |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `asset-mutation-create` | Implement CreateAsset mutation | ⬜ | 🟠 P1 | | New asset record |
| `asset-mutation-add-service-record` | Implement AddAssetServiceRecord mutation | ⬜ | 🟠 P1 | | Service history |
| `asset-mutation-add-common-issue` | Implement AddAssetCommonIssue mutation | ⬜ | 🟡 P2 | | Knowledge base |

### Testing
- [ ] Asset tracking
- [ ] Service history
- [ ] Cost calculations
- [ ] Maintenance scheduling

---

## Phase 9: Vendors & RFQs (Week 9)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `vendor-query-list` | Implement Vendors query | ⬜ | 🟠 P1 | | Vendor directory |
| `vendor-query-by-id` | Implement Vendor query | ⬜ | 🟠 P1 | | Vendor details |
| `rfq-query-list` | Implement RFQs query | ⬜ | 🟡 P2 | | List RFQs |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `vendor-mutation-create` | Implement CreateVendor mutation | ⬜ | 🟡 P2 | | Add unregistered vendor |
| `rfq-mutation-create` | Implement CreateRFQ mutation | ⬜ | 🟡 P2 | | Request for quote |
| `vendor-mutation-submit-review` | Implement SubmitVendorReview mutation | ⬜ | 🟡 P2 | | Rate vendor |

### Testing
- [ ] Vendor directory search
- [ ] RFQ workflow
- [ ] Review system

---

## Phase 10: Projects & Quotations (Week 10)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `project-query-list` | Implement Projects query | ⬜ | 🟠 P1 | | List projects |
| `project-query-by-id` | Implement Project query | ⬜ | 🟠 P1 | | Project + tasks + quotes |
| `quotation-query-by-id` | Implement Quotation query | ⬜ | 🟡 P2 | | Quotation details |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `project-mutation-create` | Implement CreateProject mutation | ⬜ | 🟠 P1 | | New project |
| `project-mutation-add-task` | Implement AddProjectTask mutation | ⬜ | 🟠 P1 | | Add task |
| `project-mutation-update-task` | Implement UpdateProjectTask mutation | ⬜ | 🟠 P1 | | Update task/status |
| `quotation-mutation-create` | Implement CreateQuotation mutation | ⬜ | 🟡 P2 | | New quote |
| `quotation-mutation-update-status` | Implement UpdateQuotationStatus mutation | ⬜ | 🟡 P2 | | Accept/reject quote |

### Testing
- [ ] Project management
- [ ] Kanban task board
- [ ] Task alerts
- [ ] Quotation workflow

---

## Phase 11: Community & Calendar (Week 11)

### Announcements
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `announcement-query-list` | Implement Announcements query | ⬜ | 🟡 P2 | | List announcements |
| `announcement-query-by-id` | Implement Announcement query | ⬜ | 🟡 P2 | | Announcement details |
| `announcement-mutation-create` | Implement CreateAnnouncement mutation | ⬜ | 🟡 P2 | | New announcement |
| `announcement-mutation-mark-read` | Implement MarkAnnouncementRead mutation | ⬜ | 🟡 P2 | | Read tracking |

### Calendar
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `calendar-query-events` | Implement CalendarEvents query | ⬜ | 🟡 P2 | | Aggregate calendar |

### Testing
- [ ] Announcement delivery
- [ ] Calendar aggregation
- [ ] Event filtering

---

## Phase 12: Permissions & Account Management (Week 12)

### Permissions
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `permission-query-user-permissions` | Implement MyPermissions query | ⬜ | 🟠 P1 | | User permissions |
| `permission-query-check` | Implement CheckPermission query | ⬜ | 🟠 P1 | | Permission check |
| `permission-mutation-grant` | Implement GrantPermission mutation | ⬜ | 🟡 P2 | | Grant access |
| `permission-mutation-revoke` | Implement RevokePermission mutation | ⬜ | 🟡 P2 | | Revoke access |

### Account Management
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `account-query-invitations` | Implement MyInvitations query | ⬜ | 🟡 P2 | | Sent invitations |
| `account-query-recovery-requests` | Implement RecoveryRequests query | ⬜ | 🟡 P2 | | Account recovery |
| `account-mutation-send-invitation` | Implement SendInvitation mutation | ⬜ | 🟡 P2 | | Invite user |
| `account-mutation-request-recovery` | Implement RequestAccountRecovery mutation | ⬜ | 🟡 P2 | | Account recovery |

### Testing
- [ ] Permission enforcement
- [ ] Invitation workflow
- [ ] Account recovery flow

---

## Phase 13: Real-time & Subscriptions (Week 13)

### Subscriptions
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `sub-property-updated` | Implement propertyUpdated subscription | ⬜ | 🟡 P2 | | Property changes |
| `sub-workorder-status` | Implement workOrderStatusChanged subscription | ⬜ | 🟡 P2 | | Work order updates |
| `sub-new-invoice` | Implement newInvoice subscription | ⬜ | 🟡 P2 | | Invoice notifications |
| `sub-service-alert` | Implement serviceAlert subscription | ⬜ | 🟡 P2 | | Service alerts |

### Testing
- [ ] SSE subscription delivery
- [ ] Connection management
- [ ] Error handling

---

## Phase 14: Performance & Optimization (Week 14)

### Optimization Tasks
| ID | Task | Status | Priority | Notes |
|----|------|--------|----------|-------|
| `opt-dataloader` | Implement DataLoader for N+1 prevention | ⬜ | 🟠 P1 | Batch DB queries |
| `opt-query-complexity` | Add query complexity analysis | ⬜ | 🟡 P2 | Prevent expensive queries |
| `opt-caching` | Implement edge caching strategy | ⬜ | 🟡 P2 | CloudFlare cache |
| `opt-pagination` | Add cursor-based pagination | ⬜ | 🟠 P1 | Large result sets |

### Testing
- [ ] Load testing
- [ ] Query performance benchmarks
- [ ] Cache hit rates
- [ ] Bundle size optimization

---

## Progress Summary

### Overall Statistics
- **Total Tasks:** 90+
- **Completed:** 0
- **In Progress:** 0
- **Blocked:** 0
- **Not Started:** 90+

### Completion by Phase
- [ ] Phase 1: Foundation (0/8)
- [ ] Phase 2: Authentication (0/7)
- [ ] Phase 3: Properties (0/5)
- [ ] Phase 4: Services (0/7)
- [ ] Phase 5: Work Orders (0/5)
- [ ] Phase 6: Invoices (0/4)
- [ ] Phase 7: Contracts & Warranties (0/8)
- [ ] Phase 8: Assets (0/5)
- [ ] Phase 9: Vendors (0/6)
- [ ] Phase 10: Projects (0/8)
- [ ] Phase 11: Community (0/5)
- [ ] Phase 12: Permissions (0/8)
- [ ] Phase 13: Real-time (0/4)
- [ ] Phase 14: Optimization (0/4)

---

## Notes & Decisions

### Architecture Decisions
- Using GraphQL Yoga (fastest for CF Workers)
- URQL for frontend (lightweight, 12KB)
- SSE for subscriptions (simpler than WebSockets on edge)
- Domain-based multi-tenancy
- Per-tenant D1 databases

### Open Questions
- [ ] Subscription authentication strategy?
- [ ] File upload size limits for R2?
- [ ] Rate limiting strategy?
- [ ] Schema versioning approach?

### Blockers
*None currently*

---

**Last Updated:** January 2025
**Next Review:** Weekly during implementation
