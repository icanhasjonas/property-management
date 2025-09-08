import { unstable_cache } from 'next/cache'
import { Property, PropertyService, PropertyImage } from '@/types'
import { mockProperties, mockPropertyServices } from './mock-data'

// Simulate API delay
const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

// Get all properties
export const getProperties = unstable_cache(
	async (): Promise<Property[]> => {
		await delay(300)
		return mockProperties
	},
	['properties'],
	{
		revalidate: 3600, // 1 hour
		tags: ['properties']
	}
)

// Get property by ID
export const getProperty = unstable_cache(
	async (id: string): Promise<Property | null> => {
		await delay(200)
		const property = mockProperties.find(p => p.id === id)
		return property || null
	},
	['property'],
	{
		revalidate: 1800, // 30 minutes
		tags: ['properties']
	}
)

// Get properties for a user
export const getUserProperties = unstable_cache(
	async (userId: string): Promise<Property[]> => {
		await delay(250)
		// Mock: return all properties for demo
		return mockProperties
	},
	['user-properties'],
	{
		revalidate: 1800, // 30 minutes
		tags: ['properties', 'user-properties']
	}
)

// Get property services
export const getPropertyServices = unstable_cache(
	async (propertyId: string): Promise<PropertyService[]> => {
		await delay(150)
		return mockPropertyServices.filter(ps => ps.propertyId === propertyId)
	},
	['property-services'],
	{
		revalidate: 900, // 15 minutes
		tags: ['property-services']
	}
)

// Get property images (mock)
export const getPropertyImages = unstable_cache(
	async (propertyId: string): Promise<PropertyImage[]> => {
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
	},
	['property-images'],
	{
		revalidate: 7200, // 2 hours
		tags: ['property-images']
	}
)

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
export const getPropertyMetrics = unstable_cache(
	async (propertyId: string) => {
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
	},
	['property-metrics'],
	{
		revalidate: 3600, // 1 hour
		tags: ['property-metrics']
	}
)