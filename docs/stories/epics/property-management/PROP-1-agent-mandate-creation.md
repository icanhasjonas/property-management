# Agent Mandate Creation and Management

**Story ID**: PROP-1  
**Epic**: Property Management  
**Status**: Not Started  
**Priority**: Medium  
**Estimate**: 8 Story Points  
**Assigned To**: TBD  
**Created**: 2025-09-08  
**Updated**: 2025-09-08  

## User Story

**As a** property owner  
**I want** to create and manage agent mandates that delegate specific authorities to rental agents  
**So that** agents can perform necessary tasks on my behalf within defined limits, reducing my workload while maintaining control and enabling faster response times for property management needs

## Acceptance Criteria

- [ ] Property owner can create new agent mandates from their property dashboard
- [ ] Owner can select from predefined mandate types (work orders, service subscriptions, tenant communications, maintenance scheduling, financial approvals)
- [ ] Owner can set spending limits for financial mandates (e.g., "up to 100,000 THB for work orders")
- [ ] Owner can add custom mandate descriptions via free-text input
- [ ] Owner can set mandate validity period with notBefore and notAfter dates
- [ ] Owner can assign mandates to specific agents from their agent list
- [ ] Owner can view all active mandates in a dedicated management interface
- [ ] Owner can update existing mandates (modify limits, dates, scope)
- [ ] Owner can revoke mandates instantly with immediate effect
- [ ] System sends notifications to agents when mandates are created, updated, or revoked
- [ ] System sends notifications to management team(s) for all mandate changes
- [ ] Mandate changes are logged with full audit trail (who, what, when)
- [ ] Agents can view their active mandates and associated authorities
- [ ] System prevents agent actions that exceed their mandate scope or limits

## Technical Requirements

### Frontend Components
- Agent mandate creation form with dynamic mandate type selection
- Spending limit input with currency formatting (THB)
- Date range picker for validity period (notBefore/notAfter)
- Agent selection dropdown with search/filter
- Mandate management dashboard with CRUD operations
- Audit log viewer for mandate history
- Agent mandate viewer (read-only for agents)

### Backend Requirements
- `agent_mandates` table with fields:
  - id, property_id, agent_id, owner_id
  - mandate_type, spending_limit, custom_description
  - not_before, not_after, created_at, updated_at, revoked_at
  - is_active status
- `mandate_audit_log` table for change tracking
- API endpoints:
  - POST /api/mandates - Create mandate
  - GET /api/mandates/property/{id} - List property mandates
  - PUT /api/mandates/{id} - Update mandate
  - DELETE /api/mandates/{id} - Revoke mandate
  - GET /api/mandates/agent/{id} - Agent's active mandates
- Business logic for mandate validation and scope checking
- Integration with notification system (out of scope for this story)
- Support for multiple management teams (future-proofed)

### Testing Requirements
- [ ] Unit tests for mandate creation, update, and revocation logic
- [ ] Unit tests for mandate scope validation functions
- [ ] Integration tests for mandate CRUD API endpoints
- [ ] E2E tests for complete mandate workflow (create → use → revoke)
- [ ] E2E tests for mandate expiration handling
- [ ] Tests for spending limit enforcement in work order scenarios

## Definition of Done

- [ ] Code implemented and reviewed
- [ ] All acceptance criteria met
- [ ] Tests written and passing (unit, integration, E2E)
- [ ] Database schema created and migrated
- [ ] API documentation updated
- [ ] Frontend components documented with Storybook (if applicable)
- [ ] PROGRESS.md updated with completion status
- [ ] Deployed to staging and tested end-to-end
- [ ] User acceptance testing completed by product owner

## Dependencies

- User authentication system (AUTH epic)
- Property-agent relationship management
- Basic notification system architecture (can be mocked for initial implementation)
- Management team user role definitions

## Notes

### Predefined Mandate Types
- **Work Orders**: Authority to create/approve maintenance work orders up to spending limit
- **Service Subscriptions**: Manage service subscriptions (add/cancel/modify)
- **Tenant Communications**: Handle tenant inquiries and communications
- **Maintenance Scheduling**: Schedule and coordinate maintenance activities
- **Financial Approvals**: General financial approvals beyond work orders

### Technical Considerations
- Mandate scope checking should be implemented as reusable middleware/service
- Consider implementing mandate templates for common scenarios
- Audit logging should capture IP addresses and user agents for security
- Currency formatting should be localized (Thai Baht primary, but support others)
- Date handling must account for Thailand timezone (UTC+7)

### Future Enhancements
- Mandate templates and quick-apply options
- Bulk mandate operations for multiple agents
- Mandate approval workflows for high-value limits
- Integration with external property management systems
- Mobile push notifications for mandate changes

## Wireframes/Mockups

TBD - Will be created during design phase

---

**Related Stories**: TBD (will link to work order and notification stories)  
**Epic Link**: Property Management Epic