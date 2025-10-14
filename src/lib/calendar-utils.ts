import type { CalendarEvent, ProjectTask, Warranty, Asset, Contract } from '@/types'

/**
 * Aggregate calendar events from all data sources
 */
export function aggregateCalendarEvents(
	tasks: ProjectTask[],
	warranties: Warranty[],
	assets: Asset[],
	contracts: Contract[],
	propertyId?: string
): CalendarEvent[] {
	const events: CalendarEvent[] = []
	const now = new Date()

	// Helper to calculate days until a date
	function calculateDaysUntil(date: Date): number {
		return Math.ceil((date.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
	}

	// Helper to determine status based on date
	function getStatus(date: Date, completed?: boolean): CalendarEvent['status'] {
		if (completed) return 'completed'
		const daysUntil = calculateDaysUntil(date)
		if (daysUntil < 0) return 'overdue'
		if (daysUntil === 0) return 'today'
		return 'upcoming'
	}

	// Aggregate task due dates
	tasks.forEach(task => {
		// Filter by property if specified
		if (propertyId && task.projectId && !task.projectId.includes(propertyId)) {
			return
		}

		// Task due date
		if (task.dueDate) {
			events.push({
				id: `task-due-${task.id}`,
				category: 'task_due',
				title: task.title,
				description: task.description,
				date: new Date(task.dueDate),
				priority: task.priority,
				daysUntil: calculateDaysUntil(new Date(task.dueDate)),
				relatedId: task.id,
				relatedType: 'task',
				status: getStatus(new Date(task.dueDate), task.status === 'completed'),
				actionUrl: `/projects/${task.projectId}`,
				actionLabel: 'View Task',
				createdAt: task.createdAt,
				updatedAt: task.updatedAt,
			})
		}

		// Task alerts
		if (task.alerts && task.alerts.length > 0) {
			task.alerts.forEach(alert => {
				events.push({
					id: `task-alert-${alert.id}`,
					category: 'task_alert',
					title: `Alert: ${task.title}`,
					description: alert.note,
					date: new Date(alert.date),
					priority: task.priority,
					daysUntil: calculateDaysUntil(new Date(alert.date)),
					relatedId: task.id,
					relatedType: 'task',
					status: getStatus(new Date(alert.date)),
					actionUrl: `/projects/${task.projectId}`,
					actionLabel: 'View Task',
					createdAt: alert.createdAt,
					updatedAt: task.updatedAt,
				})
			})
		}
	})

	// Aggregate warranty expirations
	warranties.forEach(warranty => {
		// Filter by property if specified
		if (propertyId && warranty.propertyId && warranty.propertyId !== propertyId) {
			return
		}

		if (warranty.endDate) {
			const daysUntil = calculateDaysUntil(new Date(warranty.endDate))
			// Only show warranties expiring within 90 days or already expired
			if (daysUntil <= 90) {
				events.push({
					id: `warranty-expiry-${warranty.id}`,
					category: 'warranty_expiry',
					title: `Warranty Expiry: ${warranty.itemName}`,
					description: `${warranty.manufacturer} - ${warranty.warrantyType}`,
					date: new Date(warranty.endDate),
					priority: daysUntil <= 30 ? 'high' : daysUntil <= 60 ? 'medium' : 'low',
					daysUntil,
					propertyId: warranty.propertyId,
					relatedId: warranty.id,
					relatedType: 'warranty',
					status: getStatus(new Date(warranty.endDate)),
					actionUrl: warranty.propertyId ? `/properties/${warranty.propertyId}/contracts` : '/contracts',
					actionLabel: 'View Warranty',
					createdAt: warranty.createdAt,
					updatedAt: warranty.updatedAt,
				})
			}
		}
	})

	// Aggregate asset maintenance schedules
	assets.forEach(asset => {
		// Filter by property if specified
		if (propertyId && asset.propertyId !== propertyId) {
			return
		}

		// Next service date
		if (asset.nextServiceDate) {
			const daysUntil = calculateDaysUntil(new Date(asset.nextServiceDate))
			events.push({
				id: `asset-maintenance-${asset.id}`,
				category: 'asset_maintenance',
				title: `Service: ${asset.name}`,
				description: asset.manufacturer ? `${asset.manufacturer} - ${asset.category}` : asset.category,
				date: new Date(asset.nextServiceDate),
				priority: daysUntil < 0 ? 'urgent' : daysUntil <= 7 ? 'high' : 'medium',
				daysUntil,
				propertyId: asset.propertyId,
				relatedId: asset.id,
				relatedType: 'asset',
				status: getStatus(new Date(asset.nextServiceDate)),
				actionUrl: `/properties/${asset.propertyId}/assets`,
				actionLabel: 'View Asset',
				createdAt: asset.installDate,
				updatedAt: asset.lastServiceDate || asset.installDate,
			})
		}

		// Service agreement expiry
		if (asset.hasServiceAgreement && asset.serviceAgreementExpiryDate) {
			const daysUntil = calculateDaysUntil(new Date(asset.serviceAgreementExpiryDate))
			// Only show agreements expiring within 60 days
			if (daysUntil <= 60) {
				events.push({
					id: `service-renewal-${asset.id}`,
					category: 'service_renewal',
					title: `Service Agreement: ${asset.name}`,
					description: asset.serviceProvider || 'Service agreement renewal',
					date: new Date(asset.serviceAgreementExpiryDate),
					priority: daysUntil <= 30 ? 'high' : 'medium',
					daysUntil,
					propertyId: asset.propertyId,
					relatedId: asset.id,
					relatedType: 'asset',
					status: getStatus(new Date(asset.serviceAgreementExpiryDate)),
					actionUrl: `/properties/${asset.propertyId}/assets`,
					actionLabel: 'View Asset',
					createdAt: asset.installDate,
					updatedAt: asset.lastServiceDate || asset.installDate,
				})
			}
		}
	})

	// Aggregate contract renewals and expirations
	contracts.forEach(contract => {
		// Filter by property if specified
		if (propertyId && contract.propertyId && contract.propertyId !== propertyId) {
			return
		}

		// Contract end date
		if (contract.endDate) {
			const daysUntil = calculateDaysUntil(new Date(contract.endDate))
			// Only show contracts ending within 90 days
			if (daysUntil <= 90) {
				// Check if auto-renewable
				const category = contract.autoRenew ? 'contract_renewal' : 'contract_expiry'
				const title = contract.autoRenew
					? `Contract Renewal: ${contract.title}`
					: `Contract Expiry: ${contract.title}`

				events.push({
					id: `contract-${contract.id}`,
					category,
					title,
					description: contract.description,
					date: new Date(contract.endDate),
					priority: daysUntil <= 30 ? 'high' : daysUntil <= 60 ? 'medium' : 'low',
					daysUntil,
					propertyId: contract.propertyId,
					relatedId: contract.id,
					relatedType: 'contract',
					status: getStatus(new Date(contract.endDate)),
					actionUrl: contract.propertyId ? `/properties/${contract.propertyId}/contracts` : '/contracts',
					actionLabel: 'View Contract',
					createdAt: contract.startDate,
					updatedAt: contract.lastModifiedAt || contract.startDate,
				})
			}
		}
	})

	// Sort by date (earliest first)
	return events.sort((a, b) => a.date.getTime() - b.date.getTime())
}

/**
 * Get upcoming events (within next 30 days)
 */
export function getUpcomingEvents(events: CalendarEvent[], days: number = 30): CalendarEvent[] {
	const now = new Date()
	const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)

	return events.filter(event => {
		const eventDate = new Date(event.date)
		return eventDate >= now && eventDate <= futureDate
	})
}

/**
 * Get overdue events
 */
export function getOverdueEvents(events: CalendarEvent[]): CalendarEvent[] {
	return events.filter(event => event.status === 'overdue')
}

/**
 * Get events for a specific date
 */
export function getEventsForDate(events: CalendarEvent[], date: Date): CalendarEvent[] {
	return events.filter(event => {
		const eventDate = new Date(event.date)
		return (
			eventDate.getDate() === date.getDate() &&
			eventDate.getMonth() === date.getMonth() &&
			eventDate.getFullYear() === date.getFullYear()
		)
	})
}
