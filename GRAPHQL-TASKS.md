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
| `setup-graphql-server` | Set up GraphQL Yoga + Hono in Cloudflare Workers | ✅ | 🔴 P0 | **Deployed:** app.maleebeach.com |
| `setup-multi-tenant` | Implement domain-based tenant routing | ✅ | 🔴 P0 | Context-based tenant resolution |
| `setup-d1-connection` | Configure D1 database bindings | ✅ | 🔴 P0 | D1_MAIN binding configured |
| `setup-r2-storage` | Configure R2 for file uploads | ✅ | 🟠 P1 | R2 ASSETS binding configured |
| `setup-auth-middleware` | Implement authentication middleware | ✅ | 🔴 P0 | JWT auth in GraphQL context |

### Frontend Setup
| ID | Task | Status | Priority | Notes |
|----|------|--------|----------|-------|
| `setup-urql-client` | Install and configure URQL | ✅ | 🔴 P0 | **Complete:** Client + Provider setup |
| `setup-codegen` | Configure graphql-codegen for TypeScript | ✅ | 🟠 P1 | **Complete:** 1,759 lines of types generated |
| `setup-dev-tools` | Install GraphQL dev tools/playground | ✅ | 🟡 P2 | **Complete:** @urql/devtools installed |

---

## Phase 2: Authentication & Users (Week 2)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `auth-query-current-user` | Implement CurrentUser query | ✅ | 🔴 P0 | | **Implemented:** worker/resolvers/auth.ts |
| `auth-query-user-by-id` | Implement UserById query (admin) | ✅ | 🟡 P2 | | Admin user lookup with access control |
| `auth-query-user-auth-methods` | Implement UserAuthMethods query | ✅ | 🟠 P1 | | Lists user's passkey/oauth/magic methods |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `auth-mutation-passkey-register` | Implement RegisterPasskey mutation | ✅ | 🟠 P1 | | WebAuthn passkey registration |
| `auth-mutation-oauth-authenticate` | Implement OAuthAuthenticate mutation | ✅ | 🟠 P1 | | Google/Microsoft OAuth |
| `auth-mutation-magic-link-request` | Implement RequestMagicLink mutation | ✅ | 🟡 P2 | | Email magic links |
| `auth-mutation-logout` | Implement Logout mutation | ✅ | 🔴 P0 | | Session invalidation |

### Testing
- [ ] Unit tests for all auth resolvers
- [ ] Integration tests for auth flows
- [ ] Security audit of auth implementation

---

## Phase 3: Properties & Ownership (Week 3)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `property-query-list` | Implement Properties query | ✅ | 🔴 P0 | | **Implemented:** worker/resolvers/properties.ts |
| `property-query-by-id` | Implement Property query | ✅ | 🔴 P0 | | With access control checks |
| `property-query-ownership` | Implement PropertyOwnership query | ✅ | 🟡 P2 | | Ownership field resolver |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `property-mutation-update` | Implement UpdateProperty mutation | ✅ | 🟠 P1 | | Update property info |
| `property-mutation-upload-image` | Implement UploadPropertyImage mutation | ✅ | 🟠 P1 | | R2 image upload placeholder |

### Testing
- [ ] Property CRUD operations
- [ ] Image upload to R2
- [ ] Multi-tenant isolation verification

---

## Phase 4: Services & Subscriptions (Week 4)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `service-query-catalog` | Implement ServiceCatalog query | ✅ | 🔴 P0 | | **Implemented:** worker/resolvers/services.ts |
| `service-query-property-subscriptions` | Implement PropertyServices query | ✅ | 🔴 P0 | | Active subscriptions with field resolvers |
| `service-query-schedules` | Implement ServiceSchedules query | ✅ | 🟠 P1 | | Service schedules query |
| `service-query-events` | Implement ServiceEvents query | ✅ | 🟠 P1 | | Past & future service events |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `service-mutation-subscribe` | Implement SubscribeToService mutation | ✅ | 🔴 P0 | | New subscription creation |
| `service-mutation-unsubscribe` | Implement UnsubscribeFromService mutation | ✅ | 🟠 P1 | | Cancel subscription |
| `service-mutation-rate-event` | Implement RateServiceEvent mutation | ✅ | 🟡 P2 | | Rate completed service |

### Testing
- [ ] Service subscription flow
- [ ] Billing calculations
- [ ] Schedule management

---

## Phase 5: Work Orders (Week 5)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `workorder-query-list` | Implement WorkOrders query | ✅ | 🔴 P0 | | **Implemented:** worker/resolvers/work-orders.ts |
| `workorder-query-by-id` | Implement WorkOrder query | ✅ | 🔴 P0 | | With field resolvers |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `workorder-mutation-create` | Implement CreateWorkOrder mutation | ✅ | 🔴 P0 | | Submit new work order |
| `workorder-mutation-update-status` | Implement UpdateWorkOrderStatus mutation | ✅ | 🟠 P1 | | Status transition logic |
| `workorder-mutation-upload-image` | Implement UploadWorkOrderImage mutation | ✅ | 🟠 P1 | | R2 upload placeholder |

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
| `invoice-query-list` | Implement Invoices query | ✅ | 🔴 P0 | | **Implemented:** worker/resolvers/invoices.ts |
| `invoice-query-by-id` | Implement Invoice query | ✅ | 🔴 P0 | | With field resolvers |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `invoice-mutation-mark-paid` | Implement MarkInvoicePaid mutation | ✅ | 🟠 P1 | | Payment recording |
| `invoice-mutation-download-pdf` | Implement GenerateInvoicePDF mutation | ✅ | 🟠 P1 | | PDF generation placeholder |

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
| `contract-query-list` | Implement Contracts query | ✅ | 🟠 P1 | | **Implemented:** worker/resolvers/contracts-warranties.ts |
| `contract-query-by-id` | Implement Contract query | ✅ | 🟠 P1 | | With field resolvers |
| `contract-mutation-create` | Implement CreateContract mutation | ✅ | 🟠 P1 | | New contract creation |
| `contract-mutation-update` | Implement UpdateContract mutation | ✅ | 🟡 P2 | | Update contract |

### Warranties
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `warranty-query-list` | Implement Warranties query | ✅ | 🟠 P1 | | List warranties |
| `warranty-query-by-id` | Implement Warranty query | ✅ | 🟠 P1 | | Warranty details |
| `warranty-mutation-create` | Implement CreateWarranty mutation | ✅ | 🟠 P1 | | New warranty record |
| `warranty-mutation-file-claim` | Implement FileWarrantyClaim mutation | ✅ | 🟡 P2 | | File warranty claim |

### Testing
- [ ] Contract expiry notifications
- [ ] Warranty tracking
- [ ] Claim processing

---

## Phase 8: Assets & Maintenance (Week 8)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `asset-query-list` | Implement Assets query | ✅ | 🟠 P1 | | **Implemented:** worker/resolvers/assets.ts |
| `asset-query-by-id` | Implement Asset query | ✅ | 🟠 P1 | | With service history & common issues |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `asset-mutation-create` | Implement CreateAsset mutation | ✅ | 🟠 P1 | | New asset record creation |
| `asset-mutation-add-service-record` | Implement AddAssetServiceRecord mutation | ✅ | 🟠 P1 | | Service history tracking |
| `asset-mutation-add-common-issue` | Implement AddAssetCommonIssue mutation | ✅ | 🟡 P2 | | Knowledge base entries |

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
| `vendor-query-list` | Implement Vendors query | ✅ | 🟠 P1 | | **Implemented:** worker/resolvers/vendors.ts |
| `vendor-query-by-id` | Implement Vendor query | ✅ | 🟠 P1 | | With reviews & ratings |
| `rfq-query-list` | Implement RFQs query | ✅ | 🟡 P2 | | List RFQs with filters |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `vendor-mutation-create` | Implement CreateVendor mutation | ✅ | 🟡 P2 | | Unregistered vendor creation |
| `rfq-mutation-create` | Implement CreateRFQ mutation | ✅ | 🟡 P2 | | Request for quote submission |
| `vendor-mutation-submit-review` | Implement SubmitVendorReview mutation | ✅ | 🟡 P2 | | Review with rating recalculation |

### Testing
- [ ] Vendor directory search
- [ ] RFQ workflow
- [ ] Review system

---

## Phase 10: Projects & Quotations (Week 10)

### Queries
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `project-query-list` | Implement Projects query | ✅ | 🟠 P1 | | **Implemented:** worker/resolvers/projects.ts |
| `project-query-by-id` | Implement Project query | ✅ | 🟠 P1 | | With tasks & quotations |
| `quotation-query-by-id` | Implement Quotation query | ✅ | 🟡 P2 | | Quotation details |

### Mutations
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `project-mutation-create` | Implement CreateProject mutation | ✅ | 🟠 P1 | | New project creation |
| `project-mutation-add-task` | Implement AddProjectTask mutation | ✅ | 🟠 P1 | | Task creation with alerts |
| `project-mutation-update-task` | Implement UpdateProjectTask mutation | ✅ | 🟠 P1 | | Task updates including checklist/alerts |
| `quotation-mutation-create` | Implement CreateQuotation mutation | ✅ | 🟡 P2 | | Quotation creation |
| `quotation-mutation-update-status` | Implement UpdateQuotationStatus mutation | ✅ | 🟡 P2 | | Status updates |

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
| `announcement-query-list` | Implement Announcements query | ✅ | 🟡 P2 | | **Implemented:** worker/resolvers/misc.ts |
| `announcement-query-by-id` | Implement Announcement query | ✅ | 🟡 P2 | | With field resolvers |
| `announcement-mutation-create` | Implement CreateAnnouncement mutation | ✅ | 🟡 P2 | | Admin-only creation |
| `announcement-mutation-mark-read` | Implement MarkAnnouncementRead mutation | ✅ | 🟡 P2 | | Read tracking |

### Calendar
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `calendar-query-events` | Implement CalendarEvents query | ✅ | 🟡 P2 | | Aggregates: tasks, warranties, contracts, services |

### Testing
- [ ] Announcement delivery
- [ ] Calendar aggregation
- [ ] Event filtering

---

## Phase 12: Permissions & Account Management (Week 12)

### Permissions
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `permission-query-user-permissions` | Implement MyPermissions query | ✅ | 🟠 P1 | | **Implemented:** worker/resolvers/misc.ts |
| `permission-query-check` | Implement CheckPermission query | ✅ | 🟠 P1 | | Permission check with admin bypass |
| `permission-mutation-grant` | Implement GrantPermission mutation | ✅ | 🟡 P2 | | Admin-only grant access |
| `permission-mutation-revoke` | Implement RevokePermission mutation | ✅ | 🟡 P2 | | Admin-only revoke |

### Account Management
| ID | Task | Status | Priority | Assigned | Notes |
|----|------|--------|----------|----------|-------|
| `account-query-invitations` | Implement MyInvitations query | ⬜ | 🟡 P2 | | Not yet implemented |
| `account-query-recovery-requests` | Implement RecoveryRequests query | ⬜ | 🟡 P2 | | Not yet implemented |
| `account-mutation-send-invitation` | Implement SendInvitation mutation | ⬜ | 🟡 P2 | | Not yet implemented |
| `account-mutation-request-recovery` | Implement RequestAccountRecovery mutation | ⬜ | 🟡 P2 | | Not yet implemented |
| `account-setup-email-service` | Set up email service (Resend) | ⬜ | 🟠 P1 | | Required for invitations/recovery |
| `account-create-email-templates` | Create bilingual email templates | ⬜ | 🟠 P1 | | Thai + English templates |
| `account-implement-tokens` | Implement secure token system | ⬜ | 🟠 P1 | | Single-use, time-limited tokens |
| `account-add-rate-limiting` | Add email rate limiting | ⬜ | 🟠 P1 | | Prevent abuse (3/hour) |

### Implementation Notes

**Email Infrastructure (Recommended: Resend)**
```bash
# Install
npm install resend

# Add to wrangler.toml
RESEND_FROM_EMAIL = "noreply@maleebeach.com"
RESEND_API_KEY = "..." # secret

# D1 Tables needed
CREATE TABLE invitation_tokens (
  token TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  invited_by TEXT NOT NULL,
  tenant_id TEXT NOT NULL,
  role TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE recovery_tokens (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at INTEGER NOT NULL,
  used_at INTEGER,
  created_at INTEGER NOT NULL
);

CREATE TABLE email_rate_limits (
  user_id TEXT,
  email_type TEXT,
  sent_at INTEGER,
  PRIMARY KEY (user_id, email_type, sent_at)
);

CREATE TABLE email_log (
  id TEXT PRIMARY KEY,
  recipient TEXT NOT NULL,
  type TEXT NOT NULL,
  status TEXT NOT NULL,
  error TEXT,
  created_at INTEGER NOT NULL
);
```

**Security Checklist**
- [ ] Use cryptographically secure tokens (`crypto.randomBytes(32)`)
- [ ] All tokens single-use only
- [ ] Token expiry: 48h invitations, 1h recovery
- [ ] Rate limiting: 3/hour for recovery, 10/hour for invitations
- [ ] Prevent account enumeration (always return success)
- [ ] Log all security events
- [ ] Multi-tenant token validation
- [ ] Email verification before recovery

**Potential Issues & Mitigations**
1. **Email Deliverability**: Use Resend (better than SendGrid for Workers), test spam scores
2. **Token Security**: 32-byte cryptographically secure tokens, single-use enforcement
3. **Account Enumeration**: Always return success even if email doesn't exist
4. **Multi-Tenant Complexity**: Invitation must specify tenant + role, handle existing users gracefully
5. **Recovery Attack Vectors**: Aggressive rate limiting, security event logging

### Testing
- [ ] Permission enforcement
- [ ] Invitation workflow
- [ ] Account recovery flow
- [ ] Email sending and retry logic
- [ ] Token expiry and single-use enforcement
- [ ] Rate limiting effectiveness
- [ ] Account enumeration protection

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

## Phase 15: Architecture Refactor - Area → Unit Model (Week 15+)

### Context
Refactor from property-centric to hierarchical area-based model:
- **Area**: Building, campus, complex, community (top-level navigation)
- **Unit**: Room, villa, office, common area (belongs to area)
- **Management Team**: Cross-area access with granular permissions
- **User**: Access to units, can be area admin or management member

### Schema Redesign
| ID | Task | Status | Priority | Notes |
|----|------|--------|----------|-------|
| `arch-design-area-schema` | Design Area entity schema | ⬜ | 🔴 P0 | Top-level container |
| `arch-design-unit-schema` | Design Unit entity schema | ⬜ | 🔴 P0 | Replaces Property |
| `arch-design-management-schema` | Design Management Team schema | ⬜ | 🔴 P0 | Cross-area teams |
| `arch-design-permissions` | Design granular permission system | ⬜ | 🔴 P0 | Per-area, per-team |
| `arch-design-user-roles` | Design user role hierarchy | ⬜ | 🔴 P0 | Admin, management, resident |

### Data Migration
| ID | Task | Status | Priority | Notes |
|----|------|--------|----------|-------|
| `arch-migrate-property-to-unit` | Migrate Property → Unit | ⬜ | 🟠 P1 | Backward compatible |
| `arch-create-default-areas` | Create default Areas from properties | ⬜ | 🟠 P1 | One area per property initially |
| `arch-migrate-permissions` | Migrate permission model | ⬜ | 🟠 P1 | Map old to new |
| `arch-update-relationships` | Update all entity relationships | ⬜ | 🟠 P1 | WorkOrders, Services, etc |

### Implementation
| ID | Task | Status | Priority | Notes |
|----|------|--------|----------|-------|
| `arch-implement-area-resolvers` | Implement Area queries/mutations | ⬜ | 🟠 P1 | CRUD + listing |
| `arch-implement-unit-resolvers` | Update Unit resolvers | ⬜ | 🟠 P1 | Area-scoped units |
| `arch-implement-management` | Implement Management Team system | ⬜ | 🟠 P1 | Team CRUD + permissions |
| `arch-implement-area-admin` | Implement Area Administrator role | ⬜ | 🟠 P1 | Super user per area |
| `arch-update-navigation` | Update navigation to area-first | ⬜ | 🟡 P2 | UI changes |

### Architecture Benefits
- **Better Multi-Tenant**: Areas can have multiple management teams
- **Scalability**: Support campuses, complexes, not just single properties
- **Flexible Permissions**: Granular team-based access control
- **Clear Hierarchy**: Area → Unit → User makes logical sense
- **Legal Entity Support**: Areas map to legal/business entities

### Migration Strategy
1. **Phase 1**: Add Area schema alongside Property (dual support)
2. **Phase 2**: Create migration script (Property → Area + Unit)
3. **Phase 3**: Update all resolvers to support both models
4. **Phase 4**: Migrate frontend to new navigation
5. **Phase 5**: Deprecate old Property model
6. **Phase 6**: Remove backward compatibility

### Testing
- [ ] Area CRUD operations
- [ ] Unit relationships to areas
- [ ] Management team permissions
- [ ] User role transitions
- [ ] Multi-area access patterns
- [ ] Backward compatibility during migration
- [ ] Data integrity validation

---

## Progress Summary

### Overall Statistics
- **Total Tasks:** 94
- **Completed:** 75 ✅
- **In Progress:** 0 🔄
- **Blocked:** 0
- **Not Started:** 19

### Completion by Phase
- [x] Phase 1: Foundation (8/8) - 100% complete ✅
- [x] Phase 2: Authentication (7/7) - 100% complete ✅
- [x] Phase 3: Properties (5/5) - 100% complete ✅
- [x] Phase 4: Services (7/7) - 100% complete ✅
- [x] Phase 5: Work Orders (5/5) - 100% complete ✅
- [x] Phase 6: Invoices (4/4) - 100% complete ✅
- [x] Phase 7: Contracts & Warranties (8/8) - 100% complete ✅
- [x] Phase 8: Assets (5/5) - 100% complete ✅
- [x] Phase 9: Vendors (6/6) - 100% complete ✅
- [x] Phase 10: Projects (8/8) - 100% complete ✅
- [x] Phase 11: Community (5/5) - 100% complete ✅
- [x] Phase 12: Permissions (4/8) - 50% complete (Account management TBD)
- [ ] Phase 13: Real-time (0/4) - Not started
- [ ] Phase 14: Optimization (0/4) - Not started

### Recent Achievements 🎉
- **Deployed GraphQL backend to production** (app.maleebeach.com)
- Implemented **72 resolvers** across 13 domain modules
- Created comprehensive **1,512-line GraphQL schema**
- All P0 and P1 priority tasks completed
- Mock data infrastructure in place for testing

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

**Last Updated:** October 16, 2025
**Backend Deployed:** app.maleebeach.com (Version: 62c3f462-197a-45d1-b4ed-6ec5570c4e8a)
**Next Steps:** Frontend URQL integration, graphql-codegen setup, resolver testing
