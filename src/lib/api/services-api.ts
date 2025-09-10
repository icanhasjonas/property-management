'use client'

import { Service, PropertyService, PropertyType } from '@/types'
import { mockServices, mockPropertyServices } from '@/data/mock-services'

// Simulate API delay
function delay(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms))
}

// Mock service subscription state - in real app this would be managed by backend
let mockServiceSubscriptions = [...mockPropertyServices]

export interface ServiceSubscriptionRequest {
	serviceId: string
	tierId?: string
	startDate: Date
	notes?: string
	customConfiguration?: Record<string, unknown>
}

export interface ServiceSubscriptionResponse {
	id: string
	status: 'pending_approval' | 'active' | 'rejected'
	message: string
	approvalRequired: boolean
	estimatedApprovalTime?: string
}

export class ServicesAPI {
	// Get all available services for a property type
	static async getAvailableServices(propertyType: string): Promise<Service[]> {
		await delay(300)
		
		return mockServices.filter(service => 
			service.availableForTypes.includes(propertyType as PropertyType) &&
			service.isVisible && 
			!service.adminOnly
		)
	}

	// Get current property service subscriptions
	static async getPropertyServices(propertyId: string): Promise<PropertyService[]> {
		await delay(200)
		
		return mockServiceSubscriptions.filter(ps => ps.propertyId === propertyId)
	}

	// Subscribe to a service
	static async subscribeToService(
		propertyId: string, 
		request: ServiceSubscriptionRequest
	): Promise<ServiceSubscriptionResponse> {
		await delay(800) // Simulate API processing time
		
		const service = mockServices.find(s => s.id === request.serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		// Check if already subscribed
		const existingSubscription = mockServiceSubscriptions.find(
			ps => ps.propertyId === propertyId && ps.serviceId === request.serviceId
		)
		
		if (existingSubscription) {
			throw new Error('Already subscribed to this service')
		}

		// Determine if approval is required
		const requiresApproval = service.approvalRequired || service.category === 'security'
		
		// Calculate pricing (simplified - in real app this would be done on backend)
		let calculatedRate = 0
		if (service.basePricing.type === 'tiered' && request.tierId) {
			const tier = service.tiers?.find(t => t.id === request.tierId)
			calculatedRate = tier?.price || 0
		} else if (service.basePricing.type === 'fixed') {
			calculatedRate = service.basePricing.baseAmount || 0
		} else {
			// Variable pricing would need property data
			calculatedRate = service.basePricing.baseAmount || 500
		}

		// Create new subscription
		const newSubscription: PropertyService = {
			id: `ps-${Date.now()}`,
			propertyId,
			serviceId: request.serviceId,
			tierId: request.tierId,
			status: requiresApproval ? 'pending_approval' : 'active',
			startDate: request.startDate,
			nextBillingDate: new Date(request.startDate.getTime() + 30 * 24 * 60 * 60 * 1000), // 30 days later
			currentRate: calculatedRate,
			billingFrequency: service.billingFrequency,
			notes: request.notes,
			customConfiguration: request.customConfiguration
		}

		mockServiceSubscriptions.push(newSubscription)

		return {
			id: newSubscription.id,
			status: newSubscription.status,
			message: requiresApproval 
				? 'Subscription request submitted for approval. You will be notified once reviewed.'
				: 'Successfully subscribed to service!',
			approvalRequired: requiresApproval,
			estimatedApprovalTime: requiresApproval ? '2-3 business days' : undefined
		}
	}

	// Unsubscribe from a service
	static async unsubscribeFromService(
		propertyId: string, 
		serviceId: string
	): Promise<{ success: boolean; message: string; effectiveDate?: Date }> {
		await delay(600)
		
		const subscriptionIndex = mockServiceSubscriptions.findIndex(
			ps => ps.propertyId === propertyId && ps.serviceId === serviceId
		)
		
		if (subscriptionIndex === -1) {
			throw new Error('Subscription not found')
		}

		const subscription = mockServiceSubscriptions[subscriptionIndex]
		const service = mockServices.find(s => s.id === serviceId)
		
		if (service?.isMandatory) {
			throw new Error('Cannot unsubscribe from mandatory services')
		}

		// Calculate effective cancellation date (end of current billing period)
		const effectiveDate = subscription.nextBillingDate || new Date()
		
		// Update subscription status instead of removing immediately
		mockServiceSubscriptions[subscriptionIndex] = {
			...subscription,
			status: 'pending_cancellation',
			cancellationRequestDate: new Date(),
			cancellationEffectiveDate: effectiveDate
		}

		return {
			success: true,
			message: `Unsubscription scheduled. Service will remain active until ${effectiveDate.toLocaleDateString()}.`,
			effectiveDate
		}
	}

	// Change service tier
	static async changeServiceTier(
		propertyId: string, 
		serviceId: string, 
		newTierId: string
	): Promise<ServiceSubscriptionResponse> {
		await delay(700)
		
		const subscriptionIndex = mockServiceSubscriptions.findIndex(
			ps => ps.propertyId === propertyId && ps.serviceId === serviceId
		)
		
		if (subscriptionIndex === -1) {
			throw new Error('Subscription not found')
		}

		const service = mockServices.find(s => s.id === serviceId)
		if (!service) {
			throw new Error('Service not found')
		}

		const newTier = service.tiers?.find(t => t.id === newTierId)
		if (!newTier) {
			throw new Error('Service tier not found')
		}

		const subscription = mockServiceSubscriptions[subscriptionIndex]
		const requiresApproval = service.approvalRequired || service.category === 'security'
		
		// Update subscription
		mockServiceSubscriptions[subscriptionIndex] = {
			...subscription,
			tierId: newTierId,
			currentRate: newTier.price,
			status: requiresApproval ? 'pending_approval' : 'active',
			notes: `${subscription.notes || ''}\nTier changed to ${newTier.name} on ${new Date().toLocaleDateString()}`.trim()
		}

		return {
			id: subscription.id,
			status: mockServiceSubscriptions[subscriptionIndex].status,
			message: requiresApproval 
				? 'Tier change request submitted for approval.'
				: 'Service tier updated successfully!',
			approvalRequired: requiresApproval
		}
	}

	// Get service subscription requests requiring approval (admin function)
	static async getPendingApprovals(): Promise<PropertyService[]> {
		await delay(400)
		
		return mockServiceSubscriptions.filter(ps => ps.status === 'pending_approval')
	}

	// Approve service subscription (admin function)
	static async approveSubscription(subscriptionId: string, adminId: string): Promise<void> {
		await delay(500)
		
		const subscriptionIndex = mockServiceSubscriptions.findIndex(ps => ps.id === subscriptionId)
		if (subscriptionIndex === -1) {
			throw new Error('Subscription not found')
		}

		mockServiceSubscriptions[subscriptionIndex] = {
			...mockServiceSubscriptions[subscriptionIndex],
			status: 'active',
			approvedBy: adminId,
			approvedAt: new Date()
		}
	}

	// Reject service subscription (admin function)
	static async rejectSubscription(
		subscriptionId: string, 
		_adminId: string, 
		_reason: string
	): Promise<void> {
		await delay(500)
		
		const subscriptionIndex = mockServiceSubscriptions.findIndex(ps => ps.id === subscriptionId)
		if (subscriptionIndex === -1) {
			throw new Error('Subscription not found')
		}

		// Remove rejected subscription
		mockServiceSubscriptions.splice(subscriptionIndex, 1)
	}

	// Get service usage analytics
	static async getServiceAnalytics(propertyId: string): Promise<{
		totalMonthlySpend: number
		serviceCount: number
		categoryBreakdown: Record<string, number>
		trends: { month: string; amount: number }[]
	}> {
		await delay(600)
		
		const subscriptions = mockServiceSubscriptions.filter(ps => 
			ps.propertyId === propertyId && ps.status === 'active'
		)
		
		const totalMonthlySpend = subscriptions.reduce((sum, ps) => sum + ps.currentRate, 0)
		
		// Category breakdown
		const categoryBreakdown: Record<string, number> = {}
		subscriptions.forEach(ps => {
			const service = mockServices.find(s => s.id === ps.serviceId)
			if (service) {
				categoryBreakdown[service.category] = (categoryBreakdown[service.category] || 0) + ps.currentRate
			}
		})

		// Mock trend data
		const trends = [
			{ month: 'Jan', amount: totalMonthlySpend * 0.9 },
			{ month: 'Feb', amount: totalMonthlySpend * 0.95 },
			{ month: 'Mar', amount: totalMonthlySpend },
		]

		return {
			totalMonthlySpend,
			serviceCount: subscriptions.length,
			categoryBreakdown,
			trends
		}
	}
}