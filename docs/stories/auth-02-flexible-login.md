# US-1.2: Flexible Login

**Epic**: Authentication & User Management  
**Priority**: High  
**Story Points**: 5

## User Story
*As a user, I want to choose my authentication method when logging in based on my current device and preference.*

## Acceptance Criteria
- Login page detects available authentication methods
- Passkey is offered as primary option when available
- OAuth options displayed as alternatives
- Magic link option for temporary access
- Session persists based on method (passkey: 30 days, OAuth: 7 days, magic link: 24 hours)

## Technical Requirements
- Dynamic authentication method detection
- Session management with different expiration times
- Login page UI adapts based on available methods
- Fallback handling for unavailable methods

## Definition of Done
- [ ] Login page shows appropriate auth options
- [ ] Passkey login works as primary method
- [ ] OAuth login flows complete successfully
- [ ] Magic link option available
- [ ] Session expiration works per method type
- [ ] Responsive login UI
- [ ] Error handling for failed authentication