# US-4.1: Work Order Submission

**Epic**: Work Order Management  
**Priority**: High  
**Story Points**: 8

## User Story
*As a property owner/agent, I want to submit categorized work orders.*

## Acceptance Criteria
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

## Technical Requirements
- Work order form with validation
- File upload for photos (max 5, size limits)
- Priority-based workflow logic
- Draft saving mechanism
- Reference number generation
- Admin notification system

## Definition of Done
- [ ] Work order form with all required fields
- [ ] Photo upload (up to 5 images)
- [ ] Priority selection with DANGEROUS validation
- [ ] Confirmation dialog for DANGEROUS priority
- [ ] Property details auto-populated
- [ ] Draft saving functionality
- [ ] Reference number generated on submission
- [ ] Admin notifications for urgent/dangerous items