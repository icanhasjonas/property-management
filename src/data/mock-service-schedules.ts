import type { ServiceAlert, ServiceEvent, ServiceSchedule } from '@/types'

// Mock Service Schedules
// GraphQL IDs: service-query-schedules
export const mockServiceSchedules: ServiceSchedule[] = [
	{
		id: 'schedule-1',
		propertyServiceId: 'ps-4', // Pool maintenance
		frequency: 'bi-weekly',
		nextServiceDate: new Date('2025-01-15'),
		lastServiceDate: new Date('2025-01-01'),
		preferredTimeSlot: 'morning',
		specialInstructions: 'Please check pool heater during service',
		isActive: true,
		recurringPattern: {
			interval: 2,
			daysOfWeek: [3], // Wednesday
		},
	},
	{
		id: 'schedule-2',
		propertyServiceId: 'ps-1', // Electricity
		frequency: 'monthly',
		nextServiceDate: new Date('2025-02-01'),
		lastServiceDate: new Date('2025-01-01'),
		preferredTimeSlot: 'afternoon',
		isActive: true,
		recurringPattern: {
			interval: 1,
			dayOfMonth: 1,
		},
	},
	{
		id: 'schedule-3',
		propertyServiceId: 'ps-2', // Water supply
		frequency: 'monthly',
		nextServiceDate: new Date('2025-02-01'),
		lastServiceDate: new Date('2025-01-01'),
		preferredTimeSlot: 'morning',
		isActive: true,
		recurringPattern: {
			interval: 1,
			dayOfMonth: 1,
		},
	},
]

// Mock Service Events
// GraphQL IDs: service-query-events, service-mutation-rate-event
export const mockServiceEvents: ServiceEvent[] = [
	{
		id: 'event-1',
		propertyServiceId: 'ps-4',
		serviceId: 'pool-maintenance',
		serviceName: 'Pool Maintenance',
		propertyId: 'E9',
		status: 'scheduled',
		scheduledDate: new Date('2025-01-15T09:00:00'),
		duration: 120,
	},
	{
		id: 'event-2',
		propertyServiceId: 'ps-4',
		serviceId: 'pool-maintenance',
		serviceName: 'Pool Maintenance',
		propertyId: 'E9',
		status: 'completed',
		scheduledDate: new Date('2025-01-01T09:00:00'),
		actualDate: new Date('2025-01-01T09:15:00'),
		duration: 135,
		technicianNotes: 'Pool heater checked and working properly. Chemical levels adjusted.',
		userRating: 5,
		completionPhotos: ['/images/pool-service-jan1-1.jpg', '/images/pool-service-jan1-2.jpg'],
	},
	{
		id: 'event-3',
		propertyServiceId: 'ps-1',
		serviceId: 'electricity',
		serviceName: 'Electricity Supply',
		propertyId: 'E9',
		status: 'scheduled',
		scheduledDate: new Date('2025-02-01T14:00:00'),
		duration: 60,
	},
	{
		id: 'event-4',
		propertyServiceId: 'ps-2',
		serviceId: 'water-supply',
		serviceName: 'Water Supply',
		propertyId: 'E9',
		status: 'completed',
		scheduledDate: new Date('2024-12-18T08:00:00'),
		actualDate: new Date('2024-12-18T08:30:00'),
		duration: 45,
		technicianNotes: 'Water quality tested - all parameters within normal range.',
		userRating: 4,
	},
	{
		id: 'event-5',
		propertyServiceId: 'ps-4',
		serviceId: 'pool-maintenance',
		serviceName: 'Pool Maintenance',
		propertyId: 'E9',
		status: 'scheduled',
		scheduledDate: new Date('2025-01-29T09:00:00'),
		duration: 120,
	},
]

// Mock Service Alerts
// GraphQL IDs: (used in service dashboard, no direct query yet)
export const mockServiceAlerts: ServiceAlert[] = [
	{
		id: 'alert-1',
		propertyServiceId: 'ps-4',
		type: 'upcoming_service',
		message: 'Pool maintenance service scheduled for tomorrow at 9:00 AM',
		scheduledDate: new Date('2025-01-14T09:00:00'),
		isRead: false,
		priority: 'medium',
	},
	{
		id: 'alert-2',
		propertyServiceId: 'ps-1',
		type: 'renewal_reminder',
		message: 'Electricity service renewal due in 30 days',
		scheduledDate: new Date('2025-01-05T00:00:00'),
		isRead: false,
		priority: 'low',
	},
	{
		id: 'alert-3',
		propertyServiceId: 'ps-4',
		type: 'service_completed',
		message: 'Pool maintenance completed successfully. Rating: 5/5',
		scheduledDate: new Date('2025-01-01T11:00:00'),
		sentAt: new Date('2025-01-01T11:30:00'),
		isRead: true,
		priority: 'low',
	},
]
