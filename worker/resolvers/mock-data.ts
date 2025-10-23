/**
 * Mock Data for GraphQL Resolvers
 *
 * This file imports mock data from the frontend for use in GraphQL resolvers.
 * Eventually, these will be replaced with real database queries.
 *
 * Each data collection is marked with GraphQL IDs from GRAPHQL.md for easy cross-reference.
 */

// Mock Users
// GraphQL IDs: auth-query-current-user, auth-query-user-by-id
export const mockUsers = [
	{
		id: 'user-1',
		email: 'john.smith@example.com',
		name: 'John Smith',
		phone: '+66 81 234 5678',
		alternatePhone: '+1 555 123 4567',
		preferredLanguage: 'en',
		role: 'OWNER',
		status: 'ACTIVE',
		tenantId: 'demo',
		createdAt: new Date('2023-01-15'),
		updatedAt: new Date('2024-09-01'),
		lastLoginAt: new Date('2024-09-07'),
	},
	{
		id: 'user-2',
		email: 'sarah.johnson@example.com',
		name: 'Sarah Johnson',
		phone: '+66 81 987 6543',
		preferredLanguage: 'en',
		role: 'AGENT',
		status: 'ACTIVE',
		tenantId: 'demo',
		createdAt: new Date('2023-03-10'),
		updatedAt: new Date('2024-08-15'),
		lastLoginAt: new Date('2024-09-06'),
	},
	{
		id: 'admin-1',
		email: 'admin@maleebeach.com',
		name: 'Admin User',
		phone: '+66 81 555 0001',
		preferredLanguage: 'en',
		role: 'ADMIN',
		status: 'ACTIVE',
		tenantId: 'demo',
		createdAt: new Date('2022-01-01'),
		updatedAt: new Date('2024-09-07'),
		lastLoginAt: new Date('2024-09-07'),
	},
]

// Mock Authentication Methods
// GraphQL IDs: auth-query-user-auth-methods, auth-mutation-passkey-register
export const mockAuthMethods = [
	{
		id: 'auth-1',
		userId: 'user-1',
		method: 'PASSKEY',
		credentialId: 'cred-123',
		deviceName: 'iPhone 15 Pro',
		lastUsedAt: new Date('2024-09-07'),
		createdAt: new Date('2024-01-15'),
	},
	{
		id: 'auth-2',
		userId: 'user-1',
		method: 'OAUTH_GOOGLE',
		deviceName: 'MacBook Pro',
		lastUsedAt: new Date('2024-09-05'),
		createdAt: new Date('2024-01-20'),
	},
]

// Mock Properties
// GraphQL IDs: property-query-list, property-query-by-id
export const mockProperties = [
	{
		id: 'E9',
		displayName: 'Villa E9',
		type: 'HOUSE',
		status: 'ACTIVE',
		tenantId: 'demo',
		ownerId: 'user-1',
		specifications: {
			bedrooms: 3,
			bathrooms: 2,
			maxOccupancy: 6,
			internalSqm: 120,
			plotSizeSqm: 400,
			yearBuilt: 2020,
			lastRenovation: 2023,
		},
		location: {
			geo: { lat: 7.5649, lng: 99.0309 },
			address: 'Malee Beach Villa E9, Ko Lanta, Thailand',
			zone: 'Beach Zone A',
		},
		pool: {
			size: '8m x 4m',
			depth: '1.8m',
			tileMaterial: 'Ceramic',
			type: 'Private',
		},
		rental: {
			enabled: true,
			agentId: 'user-2',
			platforms: ['Airbnb', 'Booking.com'],
			averageOccupancy: 75.5,
			conversionDate: new Date('2024-01-01'),
		},
		description: 'Beautiful 3-bedroom villa with private pool',
		roomDescriptions: {
			'Master Bedroom': 'Large master suite with en-suite bathroom',
			Kitchen: 'Fully equipped modern kitchen',
		},
		amenities: ['WiFi', 'Air Conditioning', 'Pool', 'Garden', 'BBQ'],
		images: [],
		createdAt: new Date('2020-03-15'),
		updatedAt: new Date('2024-09-01'),
	},
	{
		id: 'A12',
		displayName: 'Apartment A12',
		type: 'APARTMENT',
		status: 'ACTIVE',
		tenantId: 'demo',
		ownerId: 'user-2',
		specifications: {
			bedrooms: 2,
			bathrooms: 1,
			maxOccupancy: 4,
			internalSqm: 75,
			plotSizeSqm: 0,
			yearBuilt: 2021,
		},
		location: {
			geo: { lat: 7.565, lng: 99.031 },
			address: 'Malee Beach Apartment A12, Ko Lanta, Thailand',
			zone: 'Building A',
		},
		pool: null,
		rental: {
			enabled: false,
			agentId: null,
			platforms: [],
			averageOccupancy: 0,
			conversionDate: null,
		},
		description: 'Cozy 2-bedroom apartment with sea view',
		roomDescriptions: {},
		amenities: ['WiFi', 'Air Conditioning', 'Shared Pool'],
		images: [],
		createdAt: new Date('2021-05-20'),
		updatedAt: new Date('2024-08-15'),
	},
]

// Mock Services
// GraphQL IDs: service-query-catalog, service-query-property-subscriptions
export const mockServices = [
	{
		id: 'service-pm',
		name: 'Property Management',
		category: 'PROPERTY_MANAGEMENT',
		description: 'Complete property management services',
		billingFrequency: 'MONTHLY',
		isMandatory: true,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'],
		basePricing: {
			type: 'FIXED',
			baseAmount: 5000,
			calculationMethod: 'per_month',
		},
		tiers: [
			{
				id: 'pm-basic',
				name: 'Basic',
				description: 'Essential property management',
				price: 5000,
				features: ['Monthly inspections', 'Maintenance coordination', '24/7 emergency support'],
			},
			{
				id: 'pm-premium',
				name: 'Premium',
				description: 'Full-service property management',
				price: 8000,
				features: ['Weekly inspections', 'Priority maintenance', '24/7 concierge', 'Rental management'],
			},
		],
		isVisible: true,
		adminOnly: false,
		approvalRequired: false,
		createdAt: new Date('2022-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
	{
		id: 'service-pool',
		name: 'Pool Maintenance',
		category: 'POOL_MAINTENANCE',
		description: 'Weekly pool cleaning and chemical balancing',
		billingFrequency: 'MONTHLY',
		isMandatory: false,
		availableForTypes: ['HOUSE', 'VILLA'],
		basePricing: {
			type: 'FIXED',
			baseAmount: 2000,
			calculationMethod: 'per_month',
		},
		tiers: [],
		isVisible: true,
		adminOnly: false,
		approvalRequired: false,
		createdAt: new Date('2022-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
]

// Mock Property Services
// GraphQL IDs: service-query-property-subscriptions
export const mockPropertyServices = [
	{
		id: 'ps-1',
		propertyId: 'E9',
		serviceId: 'service-pm',
		tierId: 'pm-premium',
		status: 'ACTIVE',
		customConfiguration: null,
		startDate: new Date('2024-01-01'),
		endDate: null,
		nextBillingDate: new Date('2024-10-01'),
		currentRate: 8000,
		billingFrequency: 'MONTHLY',
		lastBilledAmount: 8000,
		lastBilledDate: new Date('2024-09-01'),
		notes: null,
		approvedBy: 'admin-1',
		approvedAt: new Date('2023-12-15'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-09-01'),
	},
	{
		id: 'ps-2',
		propertyId: 'E9',
		serviceId: 'service-pool',
		tierId: null,
		status: 'ACTIVE',
		customConfiguration: { frequency: 'weekly' },
		startDate: new Date('2024-01-01'),
		endDate: null,
		nextBillingDate: new Date('2024-10-01'),
		currentRate: 2000,
		billingFrequency: 'MONTHLY',
		lastBilledAmount: 2000,
		lastBilledDate: new Date('2024-09-01'),
		notes: null,
		approvedBy: 'admin-1',
		approvedAt: new Date('2023-12-15'),
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-09-01'),
	},
]

// Mock Work Orders
// GraphQL IDs: workorder-query-list, workorder-mutation-create
export const mockWorkOrders = [
	{
		id: 'wo-1',
		referenceNumber: 'WO-2024-001',
		propertyId: 'E9',
		title: 'Fix leaky faucet in kitchen',
		description: 'The kitchen faucet has been leaking for several days',
		category: 'PLUMBING',
		priority: 'NORMAL',
		status: 'SUBMITTED',
		submittedById: 'user-1',
		assignedToId: null,
		preferredDate: new Date('2024-09-15'),
		scheduledDate: null,
		completedDate: null,
		estimatedCost: 1500,
		actualCost: null,
		images: [],
		notes: null,
		createdAt: new Date('2024-09-10'),
		updatedAt: new Date('2024-09-10'),
	},
	{
		id: 'wo-2',
		referenceNumber: 'WO-2024-002',
		propertyId: 'E9',
		title: 'Pool pump not working',
		description: 'Pool pump stopped working yesterday',
		category: 'POOL',
		priority: 'URGENT',
		status: 'IN_PROGRESS',
		submittedById: 'user-1',
		assignedToId: 'admin-1',
		preferredDate: new Date('2024-09-12'),
		scheduledDate: new Date('2024-09-13'),
		completedDate: null,
		estimatedCost: 3500,
		actualCost: null,
		images: [],
		notes: 'Technician scheduled for tomorrow',
		createdAt: new Date('2024-09-11'),
		updatedAt: new Date('2024-09-12'),
	},
]

// Mock Invoices
// GraphQL IDs: invoice-query-list, invoice-query-by-id
export const mockInvoices = [
	{
		id: 'inv-1',
		invoiceNumber: 'INV-2024-09-001',
		propertyId: 'E9',
		periodStart: new Date('2024-09-01'),
		periodEnd: new Date('2024-09-30'),
		lineItems: [
			{
				id: 'li-1',
				description: 'Property Management - Premium',
				quantity: 1,
				unitPrice: 8000,
				amount: 8000,
				serviceId: 'service-pm',
				metadata: { tierId: 'pm-premium' },
			},
			{
				id: 'li-2',
				description: 'Pool Maintenance',
				quantity: 1,
				unitPrice: 2000,
				amount: 2000,
				serviceId: 'service-pool',
				metadata: {},
			},
		],
		subtotal: 10000,
		taxAmount: 700,
		totalAmount: 10700,
		currency: 'THB',
		status: 'SENT',
		issuedDate: new Date('2024-09-01'),
		dueDate: new Date('2024-09-15'),
		paidDate: null,
		pdfUrl: 'https://example.com/invoices/INV-2024-09-001.pdf',
		notes: null,
		createdAt: new Date('2024-09-01'),
		updatedAt: new Date('2024-09-01'),
	},
]

// Mock Contracts
// GraphQL IDs: contract-query-list, contract-mutation-create
export const mockContracts = [
	{
		id: 'contract-1',
		propertyId: 'E9',
		type: 'MANAGEMENT_AGREEMENT',
		status: 'ACTIVE',
		title: 'Property Management Agreement 2024',
		description: 'Annual property management contract',
		parties: [
			{
				name: 'John Smith',
				role: 'Property Owner',
				email: 'john.smith@example.com',
				phone: '+66 81 234 5678',
			},
			{
				name: 'Malee Beach Management',
				role: 'Management Company',
				email: 'admin@maleebeach.com',
				phone: '+66 81 555 0001',
			},
		],
		startDate: new Date('2024-01-01'),
		endDate: new Date('2024-12-31'),
		renewalDate: new Date('2024-12-01'),
		autoRenew: true,
		terms: 'Standard property management terms and conditions',
		value: 96000,
		currency: 'THB',
		documents: [
			{
				id: 'doc-1',
				name: 'Signed Agreement.pdf',
				url: 'https://example.com/contracts/contract-1.pdf',
				uploadedAt: new Date('2024-01-01'),
			},
		],
		notes: null,
		createdAt: new Date('2024-01-01'),
		updatedAt: new Date('2024-01-01'),
	},
]

// Mock Warranties
// GraphQL IDs: warranty-query-list, warranty-mutation-create
export const mockWarranties = [
	{
		id: 'warranty-1',
		propertyId: 'E9',
		assetId: 'asset-1',
		type: 'MANUFACTURER',
		status: 'ACTIVE',
		provider: 'Daikin Industries',
		coverageType: 'FULL',
		itemDescription: 'Central Air Conditioning System',
		category: 'HVAC',
		startDate: new Date('2023-06-01'),
		endDate: new Date('2028-06-01'),
		value: 150000,
		currency: 'THB',
		policyNumber: 'DAIKIN-2023-12345',
		contactName: 'Daikin Service Center',
		contactEmail: 'service@daikin.co.th',
		contactPhone: '+66 2 123 4567',
		documents: [
			{
				id: 'doc-w-1',
				name: 'Warranty Certificate.pdf',
				url: 'https://example.com/warranties/warranty-1.pdf',
				uploadedAt: new Date('2023-06-01'),
			},
		],
		claims: [],
		notes: '5-year full coverage warranty',
		createdAt: new Date('2023-06-01'),
		updatedAt: new Date('2023-06-01'),
	},
]

// Mock Assets
// GraphQL IDs: asset-query-list, asset-mutation-create
export const mockAssets = [
	{
		id: 'asset-1',
		propertyId: 'E9',
		category: 'HVAC',
		name: 'Central Air Conditioning System',
		manufacturer: 'Daikin',
		model: 'VRV IV-S',
		serialNumber: 'DKN-2023-E9-001',
		purchaseDate: new Date('2023-06-01'),
		purchasePrice: 150000,
		installDate: new Date('2023-06-15'),
		warrantyId: 'warranty-1',
		location: 'Main Building',
		operationalStatus: 'OPERATIONAL',
		lastServiceDate: new Date('2024-08-15'),
		nextServiceDate: new Date('2024-11-15'),
		serviceHistory: [
			{
				id: 'svc-1',
				assetId: 'asset-1',
				date: new Date('2024-08-15'),
				description: 'Routine maintenance and filter replacement',
				cost: 2500,
				vendorId: 'vendor-1',
				technicianName: 'Somchai Technician',
				partsReplaced: ['Air filter', 'Coolant top-up'],
				wasWarrantyWork: false,
				nextServiceDue: new Date('2024-11-15'),
				notes: 'System running optimally',
				createdAt: new Date('2024-08-15'),
			},
		],
		totalServiceCost: 2500,
		vendorId: 'vendor-1',
		vendor: null,
		serviceAgreements: ['Annual Maintenance Contract'],
		specifications: {
			coolingCapacity: '24,000 BTU',
			powerConsumption: '2.5 kW',
			refrigerant: 'R-410A',
		},
		manuals: [
			{
				id: 'manual-1',
				name: 'Installation Manual.pdf',
				type: 'manual',
				url: 'https://example.com/manuals/daikin-vrv-iv-s.pdf',
				uploadedAt: new Date('2023-06-15'),
			},
		],
		photos: [],
		notes: 'Regular 3-month service schedule',
		commonIssues: [],
		createdAt: new Date('2023-06-15'),
		updatedAt: new Date('2024-08-15'),
	},
]

// Mock Vendors
// GraphQL IDs: vendor-query-list, vendor-mutation-create
export const mockVendors = [
	{
		id: 'vendor-1',
		registrationType: 'REGISTERED',
		name: 'Cool Air HVAC Services',
		categories: ['HVAC'],
		description: 'Professional HVAC installation and maintenance',
		contactName: 'Somchai Technician',
		email: 'info@coolair.co.th',
		phone: '+66 81 111 2222',
		emergencyPhone: '+66 81 111 2223',
		website: 'https://coolair.co.th',
		address: '123 Service Road, Ko Lanta, Thailand',
		serviceAreas: ['Ko Lanta', 'Krabi Province'],
		credentials: [
			{
				id: 'cred-1',
				type: 'HVAC Certification',
				number: 'HVAC-2023-001',
				issuedBy: 'Thai HVAC Association',
				issuedDate: new Date('2023-01-01'),
				expiryDate: new Date('2028-01-01'),
				verified: true,
			},
		],
		rating: {
			overall: 4.8,
			count: 45,
			quality: 4.9,
			timeliness: 4.7,
			communication: 4.8,
			value: 4.7,
		},
		acceptsRFQ: true,
		averageResponseTime: '2 hours',
		insurancePolicyNumber: 'INS-2024-HVAC-001',
		insuranceExpiry: new Date('2025-12-31'),
		reviews: [],
		scopeNotes: 'Specializes in Daikin and Mitsubishi systems',
		createdAt: new Date('2023-01-01'),
		updatedAt: new Date('2024-09-01'),
	},
]

// Mock Projects
// GraphQL IDs: project-query-list, project-mutation-create
export const mockProjects = [
	{
		id: 'project-1',
		propertyId: 'E9',
		name: 'Villa Renovation 2024',
		description: 'Complete renovation of kitchen and bathrooms',
		status: 'IN_PROGRESS',
		startDate: new Date('2024-08-01'),
		endDate: new Date('2024-12-31'),
		budget: 500000,
		currency: 'THB',
		tasks: [],
		quotations: [],
		notes: 'Focus on modern finishes',
		createdAt: new Date('2024-07-15'),
		updatedAt: new Date('2024-09-01'),
	},
]

// Mock Project Tasks
// GraphQL IDs: project-task-query, project-mutation-add-task
export const mockProjectTasks = [
	{
		id: 'task-1',
		projectId: 'project-1',
		title: 'Kitchen Design Finalization',
		body: 'Finalize kitchen layout and material selections',
		status: 'IN_PROGRESS',
		priority: 'HIGH',
		dueDate: new Date('2024-09-20'),
		estimatedHours: 10,
		actualHours: 6,
		assignees: ['user-1', 'user-2'],
		dependencies: [],
		tags: ['design', 'kitchen'],
		checklist: [
			{
				id: 'check-1',
				text: 'Select countertop material',
				completed: true,
				order: 1,
			},
			{
				id: 'check-2',
				text: 'Choose cabinet finishes',
				completed: false,
				order: 2,
			},
		],
		alerts: [
			{
				id: 'alert-1',
				date: new Date('2024-09-15'),
				note: 'Supplier meeting scheduled',
			},
			{
				id: 'alert-2',
				date: new Date('2024-09-18'),
				note: 'Final approval deadline',
			},
		],
		attachments: [],
		quotationId: null,
		createdAt: new Date('2024-08-01'),
		updatedAt: new Date('2024-09-10'),
	},
]

// Mock Announcements
// GraphQL IDs: announcement-query-list, announcement-mutation-create
export const mockAnnouncements = [
	{
		id: 'ann-1',
		title: 'Community Pool Maintenance',
		content: 'The community pool will be closed for maintenance on September 20-21',
		category: 'MAINTENANCE',
		priority: 'NORMAL',
		authorId: 'admin-1',
		targetAudience: ['ALL'],
		scheduledDate: new Date('2024-09-15'),
		publishedDate: new Date('2024-09-15'),
		expiryDate: new Date('2024-09-22'),
		attachments: [],
		readBy: ['user-1'],
		createdAt: new Date('2024-09-15'),
		updatedAt: new Date('2024-09-15'),
	},
]

// Mock Permissions
// GraphQL IDs: permission-query-user-permissions, permission-mutation-grant
export const mockPermissions = [
	{
		id: 'perm-1',
		userId: 'user-1',
		propertyId: 'E9',
		permission: 'view_property',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		expiresAt: null,
	},
	{
		id: 'perm-2',
		userId: 'user-1',
		propertyId: 'E9',
		permission: 'submit_work_orders',
		grantedBy: 'admin-1',
		grantedAt: new Date('2024-01-01'),
		expiresAt: null,
	},
]
