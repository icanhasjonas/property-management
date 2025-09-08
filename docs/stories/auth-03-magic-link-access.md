# US-1.3: Magic Link Temporary Access

**Epic**: Authentication & User Management  
**Priority**: Medium  
**Story Points**: 3

## User Story
*As a user, I want to request a magic link for quick access without setting up permanent authentication.*

## Acceptance Criteria
- User enters email to receive magic link
- Link expires after 15 minutes if unused
- Session expires after 24 hours
- No permanent authentication record created
- Limited to 3 magic link requests per hour

## Technical Requirements
- Magic link generation with secure tokens
- Email sending service integration
- Rate limiting implementation
- Temporary session management
- Link expiration handling

## Definition of Done
- [ ] Magic link request form works
- [ ] Email with magic link sent successfully
- [ ] Link expires after 15 minutes
- [ ] Session expires after 24 hours
- [ ] Rate limiting prevents abuse (3/hour)
- [ ] No permanent auth records created
- [ ] Email template designed and tested