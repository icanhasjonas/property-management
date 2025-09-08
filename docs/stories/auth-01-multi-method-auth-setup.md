# US-1.1: Multi-Method Authentication Setup

**Epic**: Authentication & User Management  
**Priority**: High  
**Story Points**: 8

## User Story
*As a user, I want to set up multiple authentication methods so I can access my account from different devices securely.*

## Acceptance Criteria
- User can add multiple authentication methods to their account:
  - Passkeys (WebAuthn)
  - Google OAuth
  - Microsoft OAuth
  - Password (optional)
- User can view all active authentication methods
- User can remove authentication methods (minimum one required)
- Each method is labeled with device/browser information

## Technical Requirements
- Implement WebAuthn/Passkey support
- OAuth 2.0 integration for Google and Microsoft
- Authentication method management UI
- Device/browser fingerprinting for labeling
- Validation to ensure at least one method remains active

## Definition of Done
- [ ] User can successfully add passkeys
- [ ] OAuth flows work for Google and Microsoft
- [ ] Authentication methods list displays correctly
- [ ] User can remove methods with proper validation
- [ ] Device information is captured and displayed
- [ ] Unit tests written and passing
- [ ] Integration tests for all auth methods