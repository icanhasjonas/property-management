// Community Resources and Announcements API

export interface Contact {
	id: string
	name: string
	category: 'emergency' | 'maintenance' | 'medical' | 'transport' | 'government'
	phone: string
	altPhone?: string
	address?: string
	hours?: string
	description?: string
	rating?: number
}

export interface Business {
	id: string
	name: string
	category: 'restaurant' | 'shop' | 'service' | 'attraction'
	phone?: string
	address?: string
	hours?: string
	description?: string
	rating?: number
	price?: string
}

export interface CommunityRule {
	id: string
	title: string
	category: 'community' | 'property' | 'rental' | 'maintenance'
	content: string
	lastUpdated: Date
	createdBy: string
}

export interface Announcement {
	id: string
	title: string
	content: string
	priority: 'low' | 'normal' | 'high' | 'urgent'
	targetAudience: 'all' | 'owners' | 'agents' | 'specific'
	targetProperties?: string[]
	publishDate: Date
	expiryDate?: Date
	createdBy: string
	createdAt: Date
	updatedAt: Date
	readBy: ReadReceipt[]
	attachments?: string[]
}

export interface ReadReceipt {
	userId: string
	readAt: Date
}

export interface CommunityResource {
	id: string
	title: string
	type: 'guide' | 'form' | 'contact_list' | 'map'
	content: string
	downloadUrl?: string
	lastUpdated: Date
	category: string
}

class CommunityAPI {
	// Mock data
	private mockContacts: Contact[] = [
		{
			id: '1',
			name: 'Emergency Services (Thailand)',
			category: 'emergency',
			phone: '191',
			description: 'National emergency hotline',
		},
		{
			id: '2',
			name: 'Krabi Hospital',
			category: 'medical',
			phone: '+66 75 611 212',
			address: '325 Utarakit Road, Krabi Town',
			hours: '24 hours',
			description: 'Main hospital serving Ko Lanta area',
			rating: 4.2,
		},
		{
			id: '3',
			name: 'Malee Beach Maintenance',
			category: 'maintenance',
			phone: '+66 89 123 4567',
			altPhone: '+66 91 234 5678',
			hours: '8:00 AM - 5:00 PM',
			description: 'Community maintenance team',
		},
		{
			id: '4',
			name: 'Ko Lanta Ferry Terminal',
			category: 'transport',
			phone: '+66 75 684 109',
			address: 'Ban Saladan Pier, Ko Lanta',
			hours: '6:00 AM - 6:00 PM',
			description: 'Main ferry connection to mainland',
			rating: 4.0,
		},
		{
			id: '5',
			name: 'Ko Lanta Police Station',
			category: 'government',
			phone: '+66 75 684 222',
			address: 'Ban Saladan, Ko Lanta',
			hours: '24 hours',
			description: 'Local police station',
		},
	]

	private mockBusinesses: Business[] = [
		{
			id: '1',
			name: 'Time for Lime',
			category: 'restaurant',
			phone: '+66 75 684 590',
			address: 'Long Beach, Ko Lanta',
			hours: '11:00 AM - 10:00 PM',
			description: 'Cooking school and restaurant',
			rating: 4.5,
			price: '฿฿฿',
		},
		{
			id: '2',
			name: '7-Eleven Saladan',
			category: 'shop',
			phone: '+66 75 684 123',
			address: 'Ban Saladan, Ko Lanta',
			hours: '24 hours',
			description: 'Convenience store, ATM available',
			rating: 4.0,
			price: '฿',
		},
		{
			id: '3',
			name: 'Lanta Animal Welfare',
			category: 'service',
			phone: '+66 80 143 5557',
			address: 'Long Beach Road, Ko Lanta',
			hours: '9:00 AM - 5:00 PM',
			description: 'Veterinary services and animal shelter',
			rating: 4.8,
		},
		{
			id: '4',
			name: 'Diamond Cliff Resort & Spa',
			category: 'attraction',
			phone: '+66 75 684 800',
			address: 'Klong Dao Beach, Ko Lanta',
			hours: 'Check spa hours',
			description: 'Luxury resort with spa services',
			rating: 4.3,
			price: '฿฿฿฿',
		},
	]

	private mockRules: CommunityRule[] = [
		{
			id: '1',
			title: 'Community Quiet Hours',
			category: 'community',
			content: 'Quiet hours are from 10:00 PM to 7:00 AM daily. Please be considerate of neighbors during these times.',
			lastUpdated: new Date('2024-12-01'),
			createdBy: 'Community Management',
		},
		{
			id: '2',
			title: 'Pool Usage Guidelines',
			category: 'property',
			content:
				'Pool hours are 6:00 AM to 10:00 PM. Children must be supervised at all times. No glass containers in pool area.',
			lastUpdated: new Date('2024-11-15'),
			createdBy: 'Community Management',
		},
		{
			id: '3',
			title: 'Rental Property Requirements',
			category: 'rental',
			content:
				'All rental properties must be registered with community management. Maximum occupancy limits must be observed.',
			lastUpdated: new Date('2024-10-20'),
			createdBy: 'Community Management',
		},
		{
			id: '4',
			title: 'Waste Management',
			category: 'maintenance',
			content:
				'Garbage collection is on Tuesday and Friday mornings. Please separate recyclables. No dumping in common areas.',
			lastUpdated: new Date('2024-11-30'),
			createdBy: 'Community Management',
		},
	]

	private mockAnnouncements: Announcement[] = [
		{
			id: '1',
			title: 'Scheduled Maintenance - Water System',
			content:
				'The community water system will undergo routine maintenance on January 15, 2025, from 9:00 AM to 2:00 PM. Please store water in advance.',
			priority: 'high',
			targetAudience: 'all',
			publishDate: new Date('2025-01-08'),
			expiryDate: new Date('2025-01-16'),
			createdBy: 'Community Management',
			createdAt: new Date('2025-01-08'),
			updatedAt: new Date('2025-01-08'),
			readBy: [],
		},
		{
			id: '2',
			title: 'New Community Pool Rules',
			content: 'Updated pool guidelines are now in effect. Please review the new safety requirements and usage hours.',
			priority: 'normal',
			targetAudience: 'all',
			publishDate: new Date('2025-01-05'),
			expiryDate: new Date('2025-02-05'),
			createdBy: 'Community Management',
			createdAt: new Date('2025-01-05'),
			updatedAt: new Date('2025-01-05'),
			readBy: [
				{ userId: 'user1', readAt: new Date('2025-01-06') },
				{ userId: 'user2', readAt: new Date('2025-01-07') },
			],
		},
		{
			id: '3',
			title: 'Annual Community Meeting',
			content:
				'The annual community meeting will be held on February 1, 2025, at 7:00 PM in the community center. All property owners are invited.',
			priority: 'normal',
			targetAudience: 'owners',
			publishDate: new Date('2025-01-01'),
			expiryDate: new Date('2025-02-02'),
			createdBy: 'Community Management',
			createdAt: new Date('2025-01-01'),
			updatedAt: new Date('2025-01-01'),
			readBy: [],
		},
	]

	// Contacts API
	async getContacts(): Promise<Contact[]> {
		// Simulate API delay
		await new Promise(resolve => setTimeout(resolve, 300))
		return this.mockContacts
	}

	async getContactsByCategory(category: string): Promise<Contact[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		return this.mockContacts.filter(contact => contact.category === category)
	}

	// Businesses API
	async getBusinesses(): Promise<Business[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		return this.mockBusinesses
	}

	async getBusinessesByCategory(category: string): Promise<Business[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		return this.mockBusinesses.filter(business => business.category === category)
	}

	// Rules API
	async getRules(): Promise<CommunityRule[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		return this.mockRules
	}

	async getRulesByCategory(category: string): Promise<CommunityRule[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		return this.mockRules.filter(rule => rule.category === category)
	}

	// Announcements API
	async getAnnouncements(_userId: string): Promise<Announcement[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		// Filter announcements based on user permissions and target audience
		// For now, return all announcements
		return this.mockAnnouncements.sort((a, b) => b.publishDate.getTime() - a.publishDate.getTime())
	}

	async getActiveAnnouncements(userId: string): Promise<Announcement[]> {
		const now = new Date()
		const announcements = await this.getAnnouncements(userId)
		return announcements.filter(announcement => !announcement.expiryDate || announcement.expiryDate > now)
	}

	async markAnnouncementAsRead(announcementId: string, userId: string): Promise<void> {
		await new Promise(resolve => setTimeout(resolve, 200))

		const announcement = this.mockAnnouncements.find(a => a.id === announcementId)
		if (announcement) {
			// Remove existing read receipt for this user
			announcement.readBy = announcement.readBy.filter(r => r.userId !== userId)
			// Add new read receipt
			announcement.readBy.push({
				userId,
				readAt: new Date(),
			})
		}
	}

	async createAnnouncement(
		title: string,
		content: string,
		priority: Announcement['priority'],
		targetAudience: Announcement['targetAudience'],
		expiryDate?: Date,
		targetProperties?: string[],
	): Promise<Announcement> {
		await new Promise(resolve => setTimeout(resolve, 500))

		const newAnnouncement: Announcement = {
			id: `announcement-${Date.now()}`,
			title,
			content,
			priority,
			targetAudience,
			targetProperties,
			publishDate: new Date(),
			expiryDate,
			createdBy: 'Current User', // TODO: Get from auth context
			createdAt: new Date(),
			updatedAt: new Date(),
			readBy: [],
		}

		this.mockAnnouncements.unshift(newAnnouncement)
		return newAnnouncement
	}

	// Search API
	async searchCommunityResources(query: string): Promise<{
		contacts: Contact[]
		businesses: Business[]
		rules: CommunityRule[]
	}> {
		await new Promise(resolve => setTimeout(resolve, 300))

		const searchTerm = query.toLowerCase()

		return {
			contacts: this.mockContacts.filter(
				contact =>
					contact.name.toLowerCase().includes(searchTerm) || contact.description?.toLowerCase().includes(searchTerm),
			),
			businesses: this.mockBusinesses.filter(
				business =>
					business.name.toLowerCase().includes(searchTerm) || business.description?.toLowerCase().includes(searchTerm),
			),
			rules: this.mockRules.filter(
				rule => rule.title.toLowerCase().includes(searchTerm) || rule.content.toLowerCase().includes(searchTerm),
			),
		}
	}
}

export const communityAPI = new CommunityAPI()
