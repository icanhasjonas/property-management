# US-9.1: Permission Assignment

**Epic**: Permission & Access Management  
**Priority**: High  
**Story Points**: 8

## User Story
*As a property owner, I want to control who can access my property information.*

## Acceptance Criteria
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
  - Temporary access with explicit start/end dates
  - Contract-based permissions (inherit contract start/end dates)
  - Override capability with notBefore/notAfter dates
  - Recurring schedules
  - Automatic expiration

## Technical Requirements
- Granular permission system
- Role-based templates
- Time-based permission management with contract integration
- Bulk assignment interface
- Permission audit trail
- Automatic expiration handling

## Definition of Done
- [ ] All permission types implemented
- [ ] Individual and bulk assignment works
- [ ] Role templates functional
- [ ] Time-based permissions with expiration
- [ ] Permission audit logging
- [ ] UI for permission management
- [ ] Automatic cleanup of expired permissions