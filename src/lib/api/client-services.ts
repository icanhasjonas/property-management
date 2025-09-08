'use client'

import { Service, PropertyService, PropertyType } from '@/types'
import { mockServices, mockPropertyServices } from './mock-data'

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

export async function getServices(): Promise<Service[]> {
	await delay(200)
	return mockServices
}

export async function getServicesByPropertyType(propertyType: string): Promise<Service[]> {
	await delay(150)
	return mockServices.filter(service => 
		service.availableForTypes.includes(propertyType as PropertyType)
	)
}

export async function getService(id: string): Promise<Service | null> {
	await delay(100)
	const service = mockServices.find(s => s.id === id)
	return service || null
}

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
	
	if (service.tiers && tierId) {
		const tier = service.tiers.find(t => t.id === tierId)
		if (tier) {
			cost = tier.price
			details = `${service.name} - ${tier.name}: ${tier.description}`
		}
	}
	
	if (service.basePricing.calculationMethod) {
		switch (service.basePricing.calculationMethod) {
			case 'per_pool_size':
				cost = Math.round(cost * 1.1)
				details += ` (calculated for pool size)`
				break
			case 'per_plot_size':
				cost = Math.round(cost * 1.05)
				details += ` (calculated for plot size)`
				break
			case 'per_sqm':
				cost = Math.round(cost * 1.2)
				details += ` (per square meter)`
				break
		}
	}
	
	return { cost, details }
}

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
	await delay(800)
	
	const service = mockServices.find(s => s.id === serviceId)
	if (!service) {
		return { success: false, message: 'Service not found' }
	}
	
	const existingSubscription = mockPropertyServices.find(
		ps => ps.propertyId === propertyId && ps.serviceId === serviceId && ps.status === 'active'
	)
	
	if (existingSubscription) {
		return { success: false, message: 'Already subscribed to this service' }
	}
	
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
		nextBillingDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
	}
	
	mockPropertyServices.push(newSubscription)
	
	return {
		success: true,
		message: service.isMandatory 
			? 'Subscription activated successfully'
			: 'Subscription request submitted for approval',
		subscriptionId: newSubscription.id,
	}
}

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
	
	mockPropertyServices[subscriptionIndex] = {
		...subscription,
		status: 'pending_cancellation',
		cancellationRequestDate: new Date(),
		cancellationEffectiveDate: effectiveDate || new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
	}
	
	return {
		success: true,
		message: 'Cancellation request submitted. Service will remain active until the end of the current billing period.',
	}
}