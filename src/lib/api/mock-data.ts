import { 
	Property, 
	User, 
	Service, 
	WorkOrder, 
	Invoice, 
	Contract,
	PropertyService,
	PropertyType,
	Announcement,
	UserAuthentication 
} from '@/types'

// Mock Users
export const mockUsers: User[] = [
	{
		id: 'user-1',
		email: 'john.smith@example.com',
		name: 'John Smith',
		phone: '+66 81 234 5678',
		alternatePhone: '+1 555 123 4567',
		preferredLanguage: 'en',
		createdAt: new Date('2023-01-15'),
		updatedAt: new Date('2024-09-01'),
		lastLoginAt: new Date('2024-09-07'),
		status: 'active',
	},
	{
		id: 'user-2', 
		email: 'sarah.johnson@example.com',
		name: 'Sarah Johnson',
		phone: '+66 81 987 6543',
		preferredLanguage: 'en',
		createdAt: new Date('2023-03-10'),
		updatedAt: new Date('2024-08-15'),
		lastLoginAt: new Date('2024-09-06'),
		status: 'active',
	},
	{
		id: 'admin-1',
		email: 'admin@maleebeach.com',
		name: 'Admin User',
		phone: '+66 81 555 0001',
		preferredLanguage: 'en',
		createdAt: new Date('2022-01-01'),
		updatedAt: new Date('2024-09-07'),
		lastLoginAt: new Date('2024-09-07'),
		status: 'active',
	}
]

// Mock Authentication Methods
export const mockAuthMethods: UserAuthentication[] = [
	{
		id: 'auth-1',
		userId: 'user-1',
		method: 'passkey',
		credentialId: 'cred-123',
		deviceName: 'iPhone 15 Pro',
		lastUsedAt: new Date('2024-09-07'),
		createdAt: new Date('2024-01-15'),
	},
	{
		id: 'auth-2',
		userId: 'user-1',
		method: 'google',
		deviceName: 'MacBook Pro',
		lastUsedAt: new Date('2024-09-05'),
		createdAt: new Date('2024-01-20'),
	}
]

// Mock Properties
export const mockProperties: Property[] = [
	{
		id: 'E9',
		displayName: 'Villa E9',
		type: 'HOUSE',
		status: 'active',
		specifications: {
			bedrooms: 3,
			bathrooms: 2,
			maxOccupancy: 6,
			internalSqm: 120,
			plotSizeSqm: 400,
			yearBuilt: 2020,
			lastRenovation: new Date('2023-06-01'),
		},
		location: {
			geo: { lat: 7.5649, lng: 99.0309 },
			address: 'Malee Beach Villa E9, Ko Lanta, Thailand',
			zone: 'East',
		},
		pool: {
			size: 32,
			depth: 1.5,
			tileMaterial: 'ceramic',
			type: 'private',
		},
		rental: {
			enabled: true,
			agentId: 'agent-1',
			platforms: ['Airbnb', 'Booking.com'],
			averageOccupancy: 75,
			conversionDate: new Date('2023-01-01'),
		},
		description: 'Beautiful 3-bedroom villa with private pool and garden. Perfect for families.',
		roomDescriptions: {
			'master_bedroom': 'Spacious master bedroom with king bed and en-suite bathroom',
			'bedroom_2': 'Double bedroom with garden view',
			'bedroom_3': 'Twin bedroom, perfect for children',
			'living_room': 'Open-plan living area with modern furnishings',
			'kitchen': 'Fully equipped modern kitchen with island',
			'garden': 'Private tropical garden with outdoor dining area',
		},
		amenities: ['Pool', 'Garden', 'WiFi', 'Air Conditioning', 'Kitchen', 'Parking', 'Security'],
		createdAt: new Date('2023-01-15'),
		updatedAt: new Date('2024-08-15'),
	},
	{
		id: 'A12',
		displayName: 'Apartment A12',
		type: 'APARTMENT',
		status: 'active',
		specifications: {
			bedrooms: 2,
			bathrooms: 1,
			maxOccupancy: 4,
			internalSqm: 65,
			plotSizeSqm: 0,
		},
		location: {
			geo: { lat: 7.5655, lng: 99.0315 },
			address: 'Malee Beach Apartment A12, Ko Lanta, Thailand',
			zone: 'Central',
		},
		rental: {
			enabled: false,
		},
		description: 'Cozy 2-bedroom apartment with sea view and shared pool access.',
		roomDescriptions: {
			'master_bedroom': 'Bedroom with double bed and sea view',
			'bedroom_2': 'Single bedroom with garden view',
			'living_room': 'Compact living area with kitchenette',
		},
		amenities: ['Shared Pool', 'WiFi', 'Air Conditioning', 'Sea View', 'Security'],
		createdAt: new Date('2023-02-01'),
		updatedAt: new Date('2024-07-10'),
	},
	{
		id: 'R5',
		displayName: 'Row House R5',
		type: 'ROW_HOUSE',
		status: 'active',
		specifications: {
			bedrooms: 2,
			bathrooms: 2,
			maxOccupancy: 4,
			internalSqm: 85,
			plotSizeSqm: 150,
			yearBuilt: 2021,
		},
		location: {
			geo: { lat: 7.5642, lng: 99.0298 },
			address: 'Malee Beach Row House R5, Ko Lanta, Thailand',
			zone: 'West',
		},
		pool: {
			size: 16,
			depth: 1.2,
			tileMaterial: 'mosaic',
			type: 'private',
		},
		rental: {
			enabled: true,
			agentId: 'agent-1',
			platforms: ['Booking.com'],
			averageOccupancy: 60,
			conversionDate: new Date('2023-06-01'),
		},
		description: 'Modern row house with private plunge pool and rooftop terrace.',
		roomDescriptions: {
			'master_bedroom': 'Master bedroom with ensuite on second floor',
			'bedroom_2': 'Guest bedroom on ground floor',
			'living_room': 'Open living space with high ceilings',
			'rooftop': 'Private rooftop terrace with sunset view',
		},
		amenities: ['Private Pool', 'Rooftop Terrace', 'WiFi', 'Air Conditioning', 'Kitchen', 'Parking'],
		createdAt: new Date('2023-03-01'),
		updatedAt: new Date('2024-06-20'),
	}
]

// Mock Services
export const mockServices: Service[] = [
	{
		id: 'svc-1',
		name: 'Pool Maintenance',
		category: 'pool',
		description: 'Weekly pool cleaning, chemical balancing, and equipment maintenance',
		billingFrequency: 'monthly',
		isMandatory: false,
		availableForTypes: ['HOUSE', 'ROW_HOUSE'] as PropertyType[],
		basePricing: {
			type: 'variable',
			baseAmount: 1500,
			calculationMethod: 'per_pool_size',
		},
		tiers: [
			{
				id: 'tier-basic',
				name: 'Basic',
				description: 'Weekly cleaning and chemical check',
				price: 1500,
				features: ['Weekly cleaning', 'Chemical balancing', 'Equipment check'],
			},
			{
				id: 'tier-premium',
				name: 'Premium',
				description: 'Bi-weekly cleaning with equipment maintenance',
				price: 2200,
				features: ['Bi-weekly cleaning', 'Chemical balancing', 'Equipment maintenance', 'Filter cleaning'],
			},
		],
		// Admin management fields
		isVisible: true,
		adminOnly: false,
		approvalRequired: false,
	},
	{
		id: 'svc-2',
		name: 'Garden Maintenance',
		category: 'landscaping',
		description: 'Regular garden maintenance including lawn care, plant care, and landscaping',
		billingFrequency: 'monthly',
		isMandatory: false,
		availableForTypes: ['HOUSE', 'ROW_HOUSE'] as PropertyType[],
		basePricing: {
			type: 'variable',
			baseAmount: 800,
			calculationMethod: 'per_plot_size',
		},
		tiers: [
			{
				id: 'tier-standard',
				name: 'Standard',
				description: 'Monthly garden maintenance',
				price: 800,
				features: ['Lawn mowing', 'Plant watering', 'Weed removal'],
			},
			{
				id: 'tier-deluxe',
				name: 'Deluxe',
				description: 'Weekly garden care with landscaping',
				price: 1400,
				features: ['Weekly maintenance', 'Landscaping', 'Plant replacement', 'Fertilizing'],
			},
		],
		// Admin management fields
		isVisible: true,
		adminOnly: false,
		approvalRequired: false,
	},
	{
		id: 'svc-3',
		name: 'Utilities Package',
		category: 'utilities',
		description: 'Water, electricity, and internet services',
		billingFrequency: 'monthly',
		isMandatory: true,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE'] as PropertyType[],
		basePricing: {
			type: 'fixed',
			baseAmount: 3500,
		},
		// Admin management fields
		isVisible: true,
		adminOnly: false,
		approvalRequired: false,
	},
	{
		id: 'svc-4',
		name: 'Security Service',
		category: 'security',
		description: '24/7 security patrol and monitoring',
		billingFrequency: 'monthly',
		isMandatory: true,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE'] as PropertyType[],
		basePricing: {
			type: 'fixed',
			baseAmount: 1200,
		},
		// Admin management fields
		isVisible: true,
		adminOnly: false,
		approvalRequired: true, // Security services need approval
	},
]

// Mock Property Services
export const mockPropertyServices: PropertyService[] = [
	{
		id: 'ps-1',
		propertyId: 'E9',
		serviceId: 'svc-1',
		tierId: 'tier-premium',
		status: 'active',
		customConfiguration: { poolSize: 32 },
		startDate: new Date('2024-01-01'),
		nextBillingDate: new Date('2024-10-01'),
		currentRate: 2200,
		billingFrequency: 'monthly',
		lastBilledAmount: 2200,
		lastBilledDate: new Date('2024-09-01'),
		approvedBy: 'admin-1',
		approvedAt: new Date('2023-12-20'),
	},
	{
		id: 'ps-2',
		propertyId: 'E9',
		serviceId: 'svc-2',
		tierId: 'tier-deluxe',
		status: 'active',
		customConfiguration: { plotSize: 400 },
		startDate: new Date('2024-01-01'),
		nextBillingDate: new Date('2024-10-01'),
		currentRate: 1400,
		billingFrequency: 'monthly',
		lastBilledAmount: 1400,
		lastBilledDate: new Date('2024-09-01'),
		approvedBy: 'admin-1',
		approvedAt: new Date('2023-12-20'),
	},
]

// Mock Work Orders
export const mockWorkOrders: WorkOrder[] = [
	{
		id: 'wo-1',
		referenceNumber: 'WO-2024-0156',
		propertyId: 'E9',
		title: 'Pool pump making noise',
		description: 'The pool pump has been making loud grinding noises for the past few days. It seems to be working but the noise is concerning.',
		category: 'pool',
		priority: 'NORMAL',
		status: 'in_progress',
		statusHistory: [
			{ status: 'submitted', changedBy: 'user-1', changedAt: new Date('2024-09-01'), notes: 'Initial submission' },
			{ status: 'acknowledged', changedBy: 'admin-1', changedAt: new Date('2024-09-02'), notes: 'Work order received' },
			{ status: 'in_progress', changedBy: 'tech-1', changedAt: new Date('2024-09-04'), notes: 'Technician assigned' },
		],
		submittedBy: 'user-1',
		assignedTo: 'tech-1',
		preferredDate: new Date('2024-09-05'),
		scheduledDate: new Date('2024-09-08'),
		estimatedCost: 2500,
		images: ['https://picsum.photos/400/300?random=1'],
		createdAt: new Date('2024-09-01'),
		updatedAt: new Date('2024-09-04'),
	},
	{
		id: 'wo-2',
		referenceNumber: 'WO-2024-0157',
		propertyId: 'E9',
		title: 'Air conditioning not cooling bedroom 2',
		description: 'The AC unit in bedroom 2 is running but not producing cold air. Room temperature remains high.',
		category: 'electrical',
		priority: 'URGENT',
		status: 'submitted',
		statusHistory: [
			{ status: 'submitted', changedBy: 'user-1', changedAt: new Date('2024-09-06'), notes: 'Urgent - guests arriving tomorrow' },
		],
		submittedBy: 'user-1',
		preferredDate: new Date('2024-09-07'),
		images: [],
		createdAt: new Date('2024-09-06'),
		updatedAt: new Date('2024-09-06'),
	},
]

// Mock Invoices
export const mockInvoices: Invoice[] = [
	{
		id: 'inv-1',
		invoiceNumber: 'INV-2024-09-E9',
		propertyId: 'E9',
		periodStart: new Date('2024-09-01'),
		periodEnd: new Date('2024-09-30'),
		lineItems: [
			{
				id: 'li-1',
				serviceId: 'svc-1',
				description: 'Pool Maintenance - Premium',
				quantity: 1,
				unitPrice: 2200,
				amount: 2200,
				calculationDetails: 'Premium pool service for 32 sqm pool',
			},
			{
				id: 'li-2',
				serviceId: 'svc-2',
				description: 'Garden Maintenance - Deluxe',
				quantity: 1,
				unitPrice: 1400,
				amount: 1400,
				calculationDetails: 'Deluxe garden service for 400 sqm plot',
			},
			{
				id: 'li-3',
				serviceId: 'svc-3',
				description: 'Utilities Package',
				quantity: 1,
				unitPrice: 3500,
				amount: 3500,
				calculationDetails: 'Water, electricity, and internet',
			},
			{
				id: 'li-4',
				serviceId: 'svc-4',
				description: 'Security Service',
				quantity: 1,
				unitPrice: 1200,
				amount: 1200,
				calculationDetails: '24/7 security patrol',
			},
		],
		subtotal: 8300,
		taxAmount: 581,
		totalAmount: 8881,
		currency: 'THB',
		status: 'sent',
		issuedDate: new Date('2024-08-25'),
		dueDate: new Date('2024-09-25'),
		paymentInstructions: 'Bank transfer to Kasikorn Bank Account: 123-4-56789-0',
		createdAt: new Date('2024-08-25'),
		updatedAt: new Date('2024-08-25'),
	},
]

// Mock Contracts
export const mockContracts: Contract[] = [
	{
		id: 'contract-1',
		propertyId: 'E9',
		type: 'agent',
		title: 'Property Management Agreement',
		description: 'Management agreement for rental property services',
		contractNumber: 'PMA-2024-E9',
		parties: [
			{ name: 'John Smith', role: 'owner', contactInfo: 'john.smith@example.com' },
			{ name: 'Malee Beach Management', role: 'agent', contactInfo: 'management@maleebeach.com' },
		],
		startDate: new Date('2024-01-01'),
		endDate: new Date('2024-12-31'),
		signedDate: new Date('2023-12-15'),
		autoRenew: true,
		renewalNoticeDays: 30,
		alertBeforeExpiry: [90, 60, 30, 14],
		documentUrl: 'https://example.com/contracts/pma-2024-e9.pdf',
		documentVersion: 1,
		visibility: 'private',
		sharedWith: ['user-1'],
		uploadedBy: 'user-1',
		createdAt: new Date('2023-12-15'),
		updatedAt: new Date('2023-12-15'),
	},
]

// Mock Announcements
export const mockAnnouncements: Announcement[] = [
	{
		id: 'ann-1',
		title: 'Pool Maintenance Schedule Update',
		content: '<p>Dear residents,</p><p>Please note that pool maintenance will be conducted every Wednesday from 9 AM to 11 AM starting next week. Pools will be temporarily unavailable during this time.</p><p>Thank you for your understanding.</p>',
		priority: 'normal',
		targetAudience: 'all',
		publishDate: new Date('2024-09-01'),
		expiryDate: new Date('2024-12-31'),
		readBy: [
			{ userId: 'user-1', readAt: new Date('2024-09-02') },
		],
		createdBy: 'admin-1',
		createdAt: new Date('2024-09-01'),
		updatedAt: new Date('2024-09-01'),
	},
	{
		id: 'ann-2',
		title: 'New Security Measures',
		content: '<p>We are implementing enhanced security measures including:</p><ul><li>24/7 CCTV monitoring</li><li>Key card access for common areas</li><li>Regular security patrols</li></ul><p>Key cards will be distributed next week.</p>',
		priority: 'high',
		targetAudience: 'all',
		publishDate: new Date('2024-09-05'),
		readBy: [],
		createdBy: 'admin-1',
		createdAt: new Date('2024-09-05'),
		updatedAt: new Date('2024-09-05'),
	},
]