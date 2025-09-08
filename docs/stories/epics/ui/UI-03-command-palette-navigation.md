# UI-03: Command Palette for Universal Navigation

## Overview
**Epic:** UI (User Interface)  
**Story Points:** 5  
**Priority:** High  
**Status:** Not Started

## User Story
**As a** property owner, agent, or admin using the Malee Beach Community Portal  
**I want** a command palette accessible via CMD+K/CTRL+K keyboard shortcuts  
**So that** I can quickly navigate to any section, property, or function without using the mouse or searching through menus, significantly improving my workflow efficiency

## Business Value
- **Enhanced UX**: Provides power users with lightning-fast navigation
- **Accessibility**: Keyboard-first navigation for users who prefer or require it
- **Efficiency**: Reduces time spent navigating between sections and properties
- **Scalability**: Creates foundation for future admin/management commands
- **Modern UX**: Aligns with contemporary web app standards (GitHub, Notion, Linear, etc.)

## Technical Context
This feature will implement a command palette using the shadcn/ui `Command` component with the `cmdk` library. The current navigation includes:
- **Main Sections**: Dashboard, Properties, Services, Service Scheduling, Work Orders, Invoices, Contracts, Settings
- **Property Context**: Users can access multiple properties they own/manage
- **Future Commands**: Admin/management commands for power users

## Acceptance Criteria

### Core Functionality
- [ ] **Keyboard Shortcut**: CMD+K (Mac) or CTRL+K (Windows/Linux) opens the command palette
- [ ] **Modal Dialog**: Command palette opens as a modal dialog overlaying the current page
- [ ] **Search Interface**: Input field with placeholder "Type a command or search..."
- [ ] **Instant Search**: Results filter in real-time as user types
- [ ] **Keyboard Navigation**: Arrow keys navigate results, Enter selects, Escape closes
- [ ] **Click Navigation**: Mouse clicks on results work as expected
- [ ] **Auto-close**: Palette closes after navigation or when clicking outside

### Navigation Commands
- [ ] **Main Sections**: All sidebar items are searchable
  - "Dashboard" → `/dashboard`
  - "Properties" → `/properties`
  - "Services" → `/services`
  - "Service Scheduling" → `/scheduling`
  - "Work Orders" → `/work-orders`
  - "Invoices" → `/invoices`
  - "Contracts" → `/contracts`
  - "Settings" → `/settings` (admin only)

### Property Context Navigation
- [ ] **Property List**: Show all properties user has access to
- [ ] **Property Format**: Display as "Property E9" or "Villa A123" based on displayName
- [ ] **Property Actions**: Navigate to property-specific views
  - "E9 Services" → `/properties/E9/services`
  - "E9 Work Orders" → `/properties/E9/work-orders`
  - "E9 Invoices" → `/properties/E9/invoices`
  - "E9 Settings" → `/properties/E9/settings`

### Search & Filtering
- [ ] **Fuzzy Search**: Matches partial strings (e.g., "work" matches "Work Orders")
- [ ] **Grouped Results**: Commands grouped by category (Navigation, Properties, etc.)
- [ ] **Result Highlighting**: Search terms highlighted in results
- [ ] **No Results State**: Clear message when no matches found
- [ ] **Recent Commands**: Show recently used commands when no search term

### UI & Visual Design
- [ ] **Consistent Styling**: Matches existing app design system
- [ ] **Loading States**: Show loading if needed for dynamic content
- [ ] **Icons**: Use Lucide icons matching sidebar navigation
- [ ] **Keyboard Shortcuts Display**: Show shortcuts in results (e.g., "⌘K")
- [ ] **Responsive**: Works on all screen sizes

### Integration & State
- [ ] **Router Integration**: Uses existing `SmoothLink` or `useNavigation` hooks
- [ ] **Permission Respect**: Only show commands user has access to
- [ ] **Property Context**: Respects current property selection state
- [ ] **Sidebar State**: Works regardless of sidebar collapsed/expanded state

### Performance
- [ ] **Fast Rendering**: Command palette opens instantly (<100ms)
- [ ] **Efficient Search**: Search filtering is performant with large lists
- [ ] **Minimal Bundle Impact**: Uses existing dependencies where possible

### Accessibility
- [ ] **Screen Reader**: Proper ARIA labels and announcements
- [ ] **Focus Management**: Focus trapped in modal when open
- [ ] **Keyboard Only**: Fully operable without mouse
- [ ] **Color Contrast**: Meets WCAG accessibility standards

## Technical Requirements

### Dependencies
- **cmdk**: Already specified in shadcn/ui Command component
- **shadcn/ui Command Components**: Install Command, CommandDialog, CommandInput, etc.

### File Structure
```
src/components/
├── ui/
│   └── command.tsx                    # shadcn/ui command components
└── navigation/
    └── command-palette.tsx            # Main command palette component
```

### Key Components
- **CommandPalette**: Main component with keyboard shortcut handling
- **NavigationCommands**: Commands for main app sections
- **PropertyCommands**: Property-specific navigation commands
- **SearchProvider**: Context for managing command search state

### Integration Points
- **App.tsx**: Global keyboard shortcut listener
- **Navigation hooks**: Reuse existing `useNavigation`, `useMainNavigation`
- **Property store**: Access user's properties for property commands
- **Permission system**: Filter commands based on user permissions

### Data Structure
```typescript
interface Command {
  id: string
  label: string
  description?: string
  group: 'navigation' | 'properties' | 'admin'
  action: () => void
  icon: LucideIcon
  keywords: string[]
  shortcut?: string
}
```

## Definition of Done
- [ ] **Implementation Complete**: All acceptance criteria implemented
- [ ] **Tests Passing**: Unit tests for command palette functionality
- [ ] **Integration Tested**: Works with existing navigation system
- [ ] **Accessibility Verified**: Passes accessibility testing
- [ ] **Performance Validated**: No performance regressions
- [ ] **Documentation Updated**: Usage documented in relevant files
- [ ] **Design Review**: UX/UI reviewed and approved
- [ ] **Cross-browser**: Works in Chrome, Firefox, Safari, Edge

## Dependencies & Blockers
- **None**: Can be implemented with existing infrastructure
- **Enhancement Opportunity**: Could integrate with future search features

## Estimated Implementation Time
**5 Story Points** (approximately 1-2 days for experienced developer)

### Implementation Phases
1. **Setup** (0.5 day): Install shadcn/ui Command component, create base structure
2. **Core Functionality** (1 day): Implement keyboard shortcuts, modal, basic navigation
3. **Property Integration** (0.5 day): Add property-specific commands and context awareness
4. **Polish & Testing** (0.5 day): Accessibility, performance, edge cases

## Related Stories
- **UI-01**: Enhanced navigation system (dependency)
- **AUTH-XX**: Permission-based command filtering (related)
- **Future**: Admin command palette expansion

## Notes
- This implements a foundational feature that can be extended with admin/management commands
- Consider analytics tracking for command usage to inform UX improvements
- The command palette pattern is familiar to developers and power users
- Can serve as foundation for global search functionality in future iterations

---
**Created:** 2025-01-09  
**Last Updated:** 2025-01-09  
**Created By:** Product Management (via /create-story command)