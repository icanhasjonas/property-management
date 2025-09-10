import { Service, PropertyService, PropertyType } from '@/types'
import { mockServices, mockPropertyServices } from './mock-data'

// Simulate API delay
function delay(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms))
}

// Get all available services
export async function getServices(): Promise<Service[]> {
	await delay(200)
	return mockServices
}

// Get services by property type
export async function getServicesByPropertyType(propertyType: string): Promise<Service[]> {
	await delay(150)
	return mockServices.filter(service => 
		service.availableForTypes.includes(propertyType as PropertyType)
	)
}

// Get service by ID
export async function getService(id: string): Promise<Service | null> {
	await delay(100)
	const service = mockServices.find(s => s.id === id)
	return service || null
}

// Calculate service cost for a property
export async function calculateServiceCost(
	serviceId: string,
	propertyId: string,
	tierId?: string
): Promise<{ cost: number; details: string }> {
	await delay(100)
	
	const service = mockServices.find(s => s.id === serviceId)
	if (!service) {
		throw new Error('Service not found')
	}
	
	let cost = service.basePricing.baseAmount || 0
	let details = service.description
	
	// If service has tiers and tier is selected
	if (service.tiers && tierId) {
		const tier = service.tiers.find(t => t.id === tierId)
		if (tier) {
			cost = tier.price
			details = `${service.name} - ${tier.name}: ${tier.description}`
		}
	}
	
	// Apply property-specific calculations (mock)
	if (service.basePricing.calculationMethod) {
		switch (service.basePricing.calculationMethod) {
			case 'per_pool_size':
				// Mock: pool size affects pricing
				cost = Math.round(cost * 1.1) // 10% markup for demo
				details += ` (calculated for pool size)`
				break
			case 'per_plot_size':
				// Mock: plot size affects pricing
				cost = Math.round(cost * 1.05) // 5% markup for demo
				details += ` (calculated for plot size)`
				break
			case 'per_sqm':
				cost = Math.round(cost * 1.2) // 20% markup for demo
				details += ` (per square meter)`
				break
		}
	}
	
	return { cost, details }
}

// Subscribe to a service
export async function subscribeToService({
	propertyId,
	serviceId,
	tierId,
	startDate,
}: {
	propertyId: string
	serviceId: string
	tierId?: string
	startDate?: Date
}): Promise<{ success: boolean; message: string; subscriptionId?: string }> {
	await delay(800) // Simulate processing time
	
	const service = mockServices.find(s => s.id === serviceId)
	if (!service) {
		return { success: false, message: 'Service not found' }
	}
	
	// Check if already subscribed
	const existingSubscription = mockPropertyServices.find(
		ps => ps.propertyId === propertyId && ps.serviceId === serviceId && ps.status === 'active'
	)
	
	if (existingSubscription) {
		return { success: false, message: 'Already subscribed to this service' }
	}
	
	// Mock subscription creation
	const { cost } = await calculateServiceCost(serviceId, propertyId, tierId)
	
	const newSubscription: PropertyService = {
		id: `ps-${Date.now()}`,
		propertyId,
		serviceId,
		tierId,
		status: service.isMandatory ? 'active' : 'pending_approval',
		startDate: startDate || new Date(),
		currentRate: cost,
		billingFrequency: service.billingFrequency,
		nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
	}
	
	// Add to mock data
	mockPropertyServices.push(newSubscription)
	
	return {
		success: true,
		message: service.isMandatory 
			? 'Subscription activated successfully'
			: 'Subscription request submitted for approval',
		subscriptionId: newSubscription.id,
	}
}

// Unsubscribe from a service
export async function unsubscribeFromService(
	subscriptionId: string,
	effectiveDate?: Date
): Promise<{ success: boolean; message: string }> {
	await delay(500)
	
	const subscriptionIndex = mockPropertyServices.findIndex(ps => ps.id === subscriptionId)
	if (subscriptionIndex === -1) {
		return { success: false, message: 'Subscription not found' }
	}
	
	const subscription = mockPropertyServices[subscriptionIndex]
	const service = mockServices.find(s => s.id === subscription.serviceId)
	
	if (service?.isMandatory) {
		return { success: false, message: 'Cannot unsubscribe from mandatory services' }
	}
	
	// Update subscription status
	mockPropertyServices[subscriptionIndex] = {
		...subscription,
		status: 'pending_cancellation',
		cancellationRequestDate: new Date(),
		cancellationEffectiveDate: effectiveDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), // 14 days notice
	}
	
	return {
		success: true,
		message: 'Cancellation request submitted. Service will remain active until the end of the current billing period.',
	}
}

// Get service adoption metrics (for admin)
export async function getServiceAdoptionMetrics() {
		await delay(300)
		
		const metrics = mockServices.map(service => {
			const subscriptions = mockPropertyServices.filter(
				ps => ps.serviceId === service.id && ps.status === 'active'
			)
			
			const totalProperties = mockServices.length // Mock total
			const adoptionRate = Math.round((subscriptions.length / totalProperties) * 100)
			
			return {
				serviceId: service.id,
				serviceName: service.name,
				category: service.category,
				subscriptions: subscriptions.length,
				adoptionRate,
				monthlyRevenue: subscriptions.reduce((total, sub) => total + sub.currentRate, 0),
			}
		})
		
	return metrics
}