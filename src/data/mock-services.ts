import type { PropertyService, PropertyType, Service, ServiceTier } from '@/types'

// Mock Service Tiers
// GraphQL IDs: service-query-catalog (nested in services)
export const mockServiceTiers: ServiceTier[] = [
	// Pool service tiers
	{
		id: 'pool-basic',
		name: 'Basic Pool Care',
		description: 'Weekly cleaning and chemical balancing',
		price: 1200,
		features: [
			'Weekly pool cleaning',
			'Chemical testing and balancing',
			'Basic equipment maintenance',
			'Monthly service report',
		],
	},
	{
		id: 'pool-premium',
		name: 'Premium Pool Care',
		description: 'Comprehensive pool maintenance with equipment care',
		price: 2000,
		features: [
			'Twice-weekly cleaning',
			'Advanced chemical management',
			'Equipment maintenance and repairs',
			'Pool equipment upgrades',
			'Bi-weekly service reports',
			'24/7 emergency support',
		],
	},

	// Garden service tiers
	{
		id: 'garden-basic',
		name: 'Basic Garden Care',
		description: 'Regular lawn mowing and basic maintenance',
		price: 800,
		features: ['Weekly lawn mowing', 'Basic weed control', 'Hedge trimming (monthly)', 'Garden waste removal'],
	},
	{
		id: 'garden-premium',
		name: 'Premium Landscaping',
		description: 'Complete landscape design and maintenance',
		price: 1500,
		features: [
			'Professional landscaping',
			'Plant selection and installation',
			'Irrigation system maintenance',
			'Seasonal garden planning',
			'Pest and disease management',
			'Monthly consultation',
		],
	},

	// Security service tiers
	{
		id: 'security-basic',
		name: 'Basic Security',
		description: 'Essential security monitoring',
		price: 600,
		features: [
			'Motion sensor monitoring',
			'Door/window sensors',
			'Mobile app notifications',
			'Basic incident response',
		],
	},
	{
		id: 'security-premium',
		name: 'Premium Security',
		description: 'Comprehensive security system with monitoring',
		price: 1200,
		features: [
			'24/7 professional monitoring',
			'HD security cameras',
			'Smart locks integration',
			'Emergency response team',
			'Monthly security reports',
			'Insurance discount eligibility',
		],
	},
]

const baseServices = [
	{
		id: 'pool-maintenance',
		name: 'Pool Maintenance',
		category: 'pool' as const,
		description: 'Professional pool cleaning and maintenance services tailored to your pool size and materials',
		billingFrequency: 'monthly' as const,
		isMandatory: false,
		availableForTypes: ['HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'variable' as const,
			calculationMethod: 'pool_size_and_material',
		},
		tiers: [mockServiceTiers.find(t => t.id === 'pool-basic')!, mockServiceTiers.find(t => t.id === 'pool-premium')!],
	},
	{
		id: 'garden-landscaping',
		name: 'Garden & Landscaping',
		category: 'landscaping' as const,
		description: 'Complete garden maintenance and landscaping services based on plot size',
		billingFrequency: 'monthly' as const,
		isMandatory: false,
		availableForTypes: ['HOUSE', 'VILLA', 'ROW_HOUSE'] as PropertyType[],
		basePricing: {
			type: 'variable' as const,
			calculationMethod: 'plot_size',
		},
		tiers: [
			mockServiceTiers.find(t => t.id === 'garden-basic')!,
			mockServiceTiers.find(t => t.id === 'garden-premium')!,
		],
	},
	{
		id: 'electricity',
		name: 'Electricity Supply',
		category: 'utilities' as const,
		description: 'Reliable electricity supply with competitive rates and usage monitoring',
		billingFrequency: 'monthly' as const,
		isMandatory: true,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'variable' as const,
			baseAmount: 300,
			calculationMethod: 'per_bedroom',
		},
	},
	{
		id: 'water-supply',
		name: 'Water Supply',
		category: 'utilities' as const,
		description: 'Clean water supply with quality monitoring and usage tracking',
		billingFrequency: 'monthly' as const,
		isMandatory: true,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'variable' as const,
			baseAmount: 200,
			calculationMethod: 'per_occupant',
		},
	},
	{
		id: 'waste-management',
		name: 'Waste Management',
		category: 'utilities' as const,
		description: 'Regular waste collection, recycling services, and special waste disposal',
		billingFrequency: 'monthly' as const,
		isMandatory: true,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'fixed' as const,
			baseAmount: 250,
		},
	},
	{
		id: 'internet-wifi',
		name: 'High-Speed Internet & WiFi',
		category: 'utilities' as const,
		description: 'Reliable high-speed internet with comprehensive WiFi coverage',
		billingFrequency: 'monthly' as const,
		isMandatory: false,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'fixed' as const,
			baseAmount: 800,
		},
	},
	{
		id: 'security-monitoring',
		name: 'Security & Monitoring',
		category: 'security' as const,
		description: '24/7 security monitoring with smart sensors and emergency response',
		billingFrequency: 'monthly' as const,
		isMandatory: false,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'tiered' as const,
		},
		tiers: [
			mockServiceTiers.find(t => t.id === 'security-basic')!,
			mockServiceTiers.find(t => t.id === 'security-premium')!,
		],
	},
	{
		id: 'general-maintenance',
		name: 'General Property Maintenance',
		category: 'maintenance' as const,
		description: 'Regular property inspections, basic repairs, and preventive maintenance',
		billingFrequency: 'monthly' as const,
		isMandatory: false,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'fixed' as const,
			baseAmount: 500,
		},
	},
	{
		id: 'pest-control',
		name: 'Pest Control',
		category: 'maintenance' as const,
		description: 'Professional pest control and prevention services',
		billingFrequency: 'quarterly' as const,
		isMandatory: false,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'fixed' as const,
			baseAmount: 400,
		},
	},
	{
		id: 'cleaning-service',
		name: 'House Cleaning Service',
		category: 'maintenance' as const,
		description: 'Professional house cleaning service with flexible scheduling',
		billingFrequency: 'monthly' as const,
		isMandatory: false,
		availableForTypes: ['HOUSE', 'APARTMENT', 'ROW_HOUSE', 'VILLA'] as PropertyType[],
		basePricing: {
			type: 'variable' as const,
			baseAmount: 100,
			calculationMethod: 'per_sqm',
		},
	},
	// Hidden admin-only service example
	{
		id: 'vip-concierge',
		name: 'VIP Concierge Service',
		category: 'other' as const,
		description: 'Premium concierge services for high-value properties',
		billingFrequency: 'monthly' as const,
		isMandatory: false,
		availableForTypes: ['VILLA'] as PropertyType[],
		basePricing: {
			type: 'fixed' as const,
			baseAmount: 5000,
		},
	},
]

// Mock Services (extended from baseServices)
// GraphQL IDs: service-query-catalog
export const mockServices: Service[] = baseServices.map(service => ({
	...service,
	// Add admin management fields to all services
	isVisible: service.id === 'vip-concierge' ? false : true, // Hide VIP service from public catalog
	adminOnly: service.id === 'vip-concierge' ? true : false, // VIP service requires admin assignment
	approvalRequired: service.category === 'security' ? true : false, // Security services need approval
	maxSubscribers: service.id === 'vip-concierge' ? 10 : undefined, // Limit VIP subscribers
	geographicRestrictions: service.id === 'vip-concierge' ? ['premium-zone'] : undefined,
}))

// Mock property services (current subscriptions)
// GraphQL IDs: service-query-property-subscriptions, service-mutation-subscribe, service-mutation-unsubscribe
export const mockPropertyServices: PropertyService[] = [
	{
		id: 'ps-1',
		propertyId: 'E9',
		serviceId: 'electricity',
		status: 'active',
		startDate: new Date('2024-01-01'),
		nextBillingDate: new Date('2025-02-01'),
		currentRate: 900, // 3 bedrooms * 300
		billingFrequency: 'monthly',
	},
	{
		id: 'ps-2',
		propertyId: 'E9',
		serviceId: 'water-supply',
		status: 'active',
		startDate: new Date('2024-01-01'),
		nextBillingDate: new Date('2025-02-01'),
		currentRate: 1200, // 6 occupants * 200
		billingFrequency: 'monthly',
	},
	{
		id: 'ps-3',
		propertyId: 'E9',
		serviceId: 'waste-management',
		status: 'active',
		startDate: new Date('2024-01-01'),
		nextBillingDate: new Date('2025-02-01'),
		currentRate: 250,
		billingFrequency: 'monthly',
	},
	{
		id: 'ps-4',
		propertyId: 'E9',
		serviceId: 'pool-maintenance',
		tierId: 'pool-premium',
		status: 'active',
		startDate: new Date('2024-06-01'),
		nextBillingDate: new Date('2025-02-01'),
		currentRate: 2400, // Premium tier adjusted for pool size/material
		billingFrequency: 'monthly',
	},
	{
		id: 'ps-5',
		propertyId: 'E9',
		serviceId: 'internet-wifi',
		status: 'active',
		startDate: new Date('2024-01-01'),
		nextBillingDate: new Date('2025-02-01'),
		currentRate: 800,
		billingFrequency: 'monthly',
	},
]
