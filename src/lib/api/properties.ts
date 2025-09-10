import { Property, PropertyService, PropertyImage } from '@/types'
import { mockProperties, mockPropertyServices } from './mock-data'

// Simulate API delay
function delay(ms: number): Promise<void> {
	return new Promise(resolve => setTimeout(resolve, ms))
}

// Get all properties
export async function getProperties(): Promise<Property[]> {
	await delay(300)
	return mockProperties
}

// Get property by ID
export async function getProperty(id: string): Promise<Property | null> {
	await delay(200)
	const property = mockProperties.find(p => p.id === id)
	return property || null
}

// Get properties for a user
export async function getUserProperties(_userId: string): Promise<Property[]> {
	await delay(250)
	// Mock: return all properties for demo
	return mockProperties
}

// Get property services
export async function getPropertyServices(propertyId: string): Promise<PropertyService[]> {
	await delay(150)
	return mockPropertyServices.filter(ps => ps.propertyId === propertyId)
}

// Get property images (mock)
export async function getPropertyImages(propertyId: string): Promise<PropertyImage[]> {
		await delay(100)
		// Generate mock images for demo
		const mockImages: PropertyImage[] = [
			{
				id: `img-${propertyId}-1`,
				propertyId,
				category: 'hero',
				url: `https://picsum.photos/800/600?random=${propertyId}1`,
				caption: 'Main exterior view',
				displayOrder: 1,
				uploadedBy: 'user-1',
				uploadedAt: new Date('2024-01-15'),
			},
			{
				id: `img-${propertyId}-2`,
				propertyId,
				category: 'interior',
				roomName: 'living_room',
				url: `https://picsum.photos/800/600?random=${propertyId}2`,
				caption: 'Living room',
				displayOrder: 2,
				uploadedBy: 'user-1',
				uploadedAt: new Date('2024-01-15'),
			},
			{
				id: `img-${propertyId}-3`,
				propertyId,
				category: 'room',
				roomName: 'master_bedroom',
				url: `https://picsum.photos/800/600?random=${propertyId}3`,
				caption: 'Master bedroom',
				displayOrder: 3,
				uploadedBy: 'user-1',
				uploadedAt: new Date('2024-01-15'),
			},
		]
		
		// Add pool image if property has pool
		const property = mockProperties.find(p => p.id === propertyId)
		if (property?.pool) {
			mockImages.push({
				id: `img-${propertyId}-pool`,
				propertyId,
				category: 'amenity',
				url: `https://picsum.photos/800/600?random=${propertyId}pool`,
				caption: 'Private pool',
				displayOrder: 4,
				uploadedBy: 'user-1',
				uploadedAt: new Date('2024-01-15'),
			})
		}
		
	return mockImages
}

// Update property rental status (mock)
export async function updatePropertyRental(
	propertyId: string,
	enabled: boolean
): Promise<{ success: boolean; message?: string }> {
	await delay(500)
	
	// Mock update - in real implementation, this would update database
	const propertyIndex = mockProperties.findIndex(p => p.id === propertyId)
	if (propertyIndex !== -1) {
		mockProperties[propertyIndex].rental.enabled = enabled
		mockProperties[propertyIndex].updatedAt = new Date()
		
		return { success: true, message: `Rental status ${enabled ? 'enabled' : 'disabled'}` }
	}
	
	return { success: false, message: 'Property not found' }
}

// Get property metrics for dashboard
export async function getPropertyMetrics(propertyId: string) {
		await delay(200)
		
		const property = mockProperties.find(p => p.id === propertyId)
		if (!property) return null
		
		// Mock metrics calculation
		const services = mockPropertyServices.filter(ps => ps.propertyId === propertyId)
		const monthlyServiceCost = services.reduce((total, service) => {
			return total + (service.lastBilledAmount || 0)
		}, 0)
		
	return {
		monthlyServiceCost,
		activeServices: services.length,
		occupancyRate: property.rental.enabled ? property.rental.averageOccupancy : 0,
		lastMaintenance: new Date('2024-08-15'),
		nextBilling: new Date('2024-10-01'),
	}
}