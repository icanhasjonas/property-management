# Property Usage Tracking

**Story ID**: PROP-05  
**Epic**: Property Management  
**Status**: Not Started  
**Priority**: Medium  
**Estimate**: 8 Story Points  
**Created**: January 9, 2025  
**Updated**: January 9, 2025  

## User Story

**As a** property owner or agent  
**I want** to track and monitor utility usage (water, electricity) for my property  
**So that** I can understand consumption patterns, identify anomalies, and manage costs effectively

**As a** community administrator  
**I want** to collect and manage meter readings  
**So that** I can bill property owners accurately and track overall community resource usage

## Acceptance Criteria

### Usage Data Collection
- [ ] System supports multiple meter types:
  - [ ] Water meters (main water, pool water if applicable)
  - [ ] Electricity meters (main electrical, pool/garden electrical if applicable)
  - [ ] Future: Gas, solar generation meters
- [ ] Manual meter reading entry with:
  - [ ] Reading value (numerical)
  - [ ] Reading date (can be backdated for irregular readings)
  - [ ] Meter type and location
  - [ ] Photo attachment of meter display (optional)
  - [ ] Notes field for any anomalies or issues

### Usage Visualization
- [ ] Line chart displays showing usage over time:
  - [ ] Monthly, quarterly, and yearly views
  - [ ] Multiple meter types on same or separate charts
  - [ ] Consumption trends and patterns
  - [ ] Seasonal variation highlighting
- [ ] Usage statistics cards showing:
  - [ ] Current month consumption vs previous month
  - [ ] Year-to-date totals
  - [ ] Average daily/monthly consumption
  - [ ] Highest and lowest consumption periods

### Data Management
- [ ] Irregular reading interval support (readings don't need to be exactly monthly)
- [ ] Data validation and anomaly detection:
  - [ ] Highlight readings that seem too high/low compared to historical data
  - [ ] Flag negative usage (meter reading errors)
  - [ ] Suggest potential meter issues or leaks
- [ ] Export functionality:
  - [ ] CSV export for accounting purposes
  - [ ] Date range selection for exports
  - [ ] Property-specific or consolidated exports

### Mobile Support
- [ ] Mobile-optimized interface for field readings
- [ ] Camera integration for meter photos
- [ ] Offline reading capture with sync when online

## Technical Requirements

### Frontend Components
- `UsageTrackingPage` - Main usage tracking interface
- `UsageChart` - Line chart component using shadcn/ui charts
- `UsageStatistics` - Statistics cards display
- `MeterReadingDialog` - Reading entry form
- `MeterList` - List of meters for property
- `ReadingHistory` - Historical readings table
- `UsageExport` - Export functionality

### Backend Requirements
- Usage tracking data model:
  - UsageReading, MeterType, UsageStatistics interfaces
  - Property-meter associations
  - Reading validation and anomaly detection
- Mock API for usage data in `src/lib/api/usage.ts`
- Data aggregation and statistics calculation
- Export functionality

### Testing Requirements
- [ ] Unit tests for usage calculations and statistics
- [ ] Integration tests for chart data processing
- [ ] E2E tests for reading entry workflow

## Definition of Done

- [ ] Code implemented and reviewed
- [ ] All acceptance criteria met
- [ ] Tests written and passing
- [ ] Documentation updated
- [ ] PROGRESS.md updated with completion status
- [ ] Navigation menu updated with usage tracking access

## Dependencies

- Chart components (shadcn/ui) - completed
- Property context system
- File upload system for meter photos (R2 integration)

## Notes

### Data Model Considerations
```typescript
interface UsageReading {
  id: string
  propertyId: string
  meterType: 'water_main' | 'water_pool' | 'electricity_main' | 'electricity_pool'
  meterLocation: string
  reading: number // actual meter reading
  readingDate: Date
  previousReading?: number
  consumption?: number // calculated consumption since last reading
  period?: number // days since last reading
  photoUrl?: string
  notes?: string
  recordedBy: string
  recordedAt: Date
  validated: boolean
  anomalyFlags?: string[]
}
```

### Chart Features
- Use the provided shadcn line chart example as base
- Support for multiple data series (water + electricity)
- Interactive tooltips showing exact values and consumption periods
- Trend indicators (up/down arrows with percentages)
- Color coding for different meter types

### Anomaly Detection
- Consumption rate changes > 50% from historical average
- Negative consumption (reading error)
- Readings that haven't been updated in > 45 days
- Unusually high consumption that might indicate leaks

---

**Related Stories**: US-2.2 (Property Information Display), Financial stories for billing integration  
**Epic Link**: Epic 2: Property Management