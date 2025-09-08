# US-3.4: Service Administration & Management

**Epic**: Service & Product Management  
**Priority**: High  
**Story Points**: 8

## User Story
*As an admin or management team member, I want to manage all services and view subscriber information to effectively oversee service operations.*

## Acceptance Criteria

### Service Management
- Create new services with full configuration options
- Edit existing service details, pricing, and availability
- Enable/disable services for subscription
- Hide services from user catalog (admin-only assignment capability)
- Set service prerequisites and property type restrictions
- Configure dynamic pricing rules and calculation methods

### Technical Asset Tracking
- Link services to physical/technical assets on properties
- Track asset details: Provider, Contract #, Installation Date, Notes
- Equipment specifications (e.g., pool chemical type: Salt/Chlorine/Bionizer)
- Maintenance schedules and service history
- Asset condition monitoring and replacement planning
- Integration with work order system for asset-specific tasks

### Subscriber Overview
- View all subscribers for each service
- Filter subscribers by property type, subscription status, billing frequency
- Export subscriber lists with contact information
- View subscription start/end dates and billing cycles
- Display service tier selections and pricing

### On/Offboarding Schedule
- Dashboard showing upcoming service activations
- Schedule of pending service cancellations  
- Batch processing tools for service changes
- Automated notification system for service transitions
- Calendar view of service lifecycle events

### Hidden Services
- Admin-only service catalog for internal/special services
- Manual assignment capability for restricted services
- Approval workflow for special service requests
- Pricing override capabilities for custom arrangements

## Technical Requirements

### Admin Dashboard
- Service management interface with full CRUD operations
- Subscriber management with search and filtering
- Bulk operations for service assignment/removal
- Real-time subscription status monitoring

### Service Visibility Controls
- `isVisible` flag to control public catalog visibility
- `adminOnly` flag for management-restricted services
- Role-based access controls for service management
- Service category restrictions by user permissions

### Reporting & Analytics
- Service adoption metrics and trends
- Revenue reporting by service and property type
- Subscriber churn analysis and retention metrics
- Service performance dashboards

### Workflow Management
- Approval queues for service changes
- Automated service lifecycle management
- Integration with billing and work order systems
- Audit trail for all service modifications

## Definition of Done

- [ ] Complete admin service management interface
- [ ] Subscriber listing with comprehensive filters
- [ ] On/offboarding schedule dashboard
- [ ] Hidden service functionality with admin-only access
- [ ] Service creation/editing forms with all options
- [ ] Bulk operations for subscriber management
- [ ] Service visibility controls implemented
- [ ] Reporting dashboard with key metrics
- [ ] Approval workflow system functional
- [ ] Audit logging for all admin actions
- [ ] Mobile-responsive admin interface
- [ ] Role-based access control integration

## Technical Implementation Notes

### Service Model Extensions
```typescript
interface Service {
  // ... existing fields
  isVisible: boolean        // Controls catalog visibility
  adminOnly: boolean       // Restricts to admin assignment only
  approvalRequired: boolean // Requires admin approval for subscription
  maxSubscribers?: number  // Limit total subscribers
  geographicRestrictions?: string[] // Limit by location/property
}
```

### Admin Permissions Required
- `manage_services` - Create/edit/disable services
- `view_all_subscribers` - Access subscriber information
- `assign_hidden_services` - Add admin-only services to properties
- `approve_service_changes` - Process service change requests
- `export_service_data` - Download subscriber and service reports

## User Interface Requirements

### Service Management Dashboard
- Service catalog with admin controls
- Quick enable/disable toggles
- Bulk editing capabilities
- Service performance metrics

### Subscriber Management
- Searchable subscriber list with property details
- Filter by service status, billing frequency, property type
- Export functionality with customizable fields
- Direct communication tools for subscriber outreach

### Schedule Management
- Calendar view of service lifecycle events
- Automated notifications for upcoming changes
- Batch processing queues
- Exception handling for failed transitions