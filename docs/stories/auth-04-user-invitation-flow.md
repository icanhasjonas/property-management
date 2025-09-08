# US-1.4: User Invitation Flow

**Epic**: Authentication & User Management  
**Priority**: High  
**Story Points**: 5

## User Story
*As an admin, I want to invite new users with predefined roles and property associations.*

## Acceptance Criteria
- Admin creates invitation with:
  - Email address
  - Initial role (owner/agent/family)
  - Property associations
  - Optional personal message
- Invitation email sent with setup link
- Link valid for 7 days
- User completes profile and sets up authentication
- Invitation status tracked (sent/accepted/expired)

## Technical Requirements
- Admin invitation interface
- Invitation email templates
- User onboarding flow
- Invitation status tracking
- Role and property pre-assignment

## Definition of Done
- [ ] Admin can create invitations with all required fields
- [ ] Invitation emails sent with setup links
- [ ] Links expire after 7 days
- [ ] User onboarding flow complete
- [ ] Invitation status tracking works
- [ ] Role and property assignment during setup
- [ ] Invitation management interface for admins