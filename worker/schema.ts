export const typeDefs = `
	scalar Date
	scalar JSON
	scalar Upload

	# ============================================
	# ENUMS
	# ============================================

	# User & Authentication
	enum UserRole {
		OWNER
		AGENT
		ADMIN
		FAMILY
		VENDOR
	}

	enum UserStatus {
		ACTIVE
		INACTIVE
		SUSPENDED
	}

	enum AuthMethod {
		PASSKEY
		OAUTH_GOOGLE
		OAUTH_MICROSOFT
		MAGIC_LINK
		PASSWORD
	}

	enum OAuthProvider {
		GOOGLE
		MICROSOFT
	}

	# Properties
	enum PropertyType {
		HOUSE
		APARTMENT
		ROW_HOUSE
		VILLA
	}

	enum PropertyStatus {
		ACTIVE
		INACTIVE
		MAINTENANCE
	}

	enum PropertyImageCategory {
		HERO
		EXTERIOR
		INTERIOR
		ROOM
		AMENITY
		POOL
		GARDEN
	}

	# Services
	enum ServiceCategory {
		PROPERTY_MANAGEMENT
		POOL_MAINTENANCE
		GARDEN_MAINTENANCE
		CLEANING
		SECURITY
		MAINTENANCE
		UTILITIES
		INSURANCE
		REPAIRS
		RENOVATION
	}

	enum ServiceBillingFrequency {
		MONTHLY
		QUARTERLY
		ANNUALLY
		ONE_TIME
		ON_DEMAND
	}

	enum ServiceStatus {
		ACTIVE
		PENDING_APPROVAL
		SUSPENDED
		CANCELLED
		PENDING_CANCELLATION
	}

	enum ServiceEventStatus {
		SCHEDULED
		IN_PROGRESS
		COMPLETED
		CANCELLED
		RESCHEDULED
		NO_SHOW
	}

	enum ServiceFrequency {
		DAILY
		WEEKLY
		BIWEEKLY
		MONTHLY
		QUARTERLY
		ANNUALLY
		ONE_TIME
		ON_DEMAND
	}

	# Work Orders
	enum WorkOrderPriority {
		LOW
		NORMAL
		URGENT
		CRITICAL
		DANGEROUS
	}

	enum WorkOrderStatus {
		DRAFT
		SUBMITTED
		ACKNOWLEDGED
		IN_PROGRESS
		COMPLETED
		CANCELLED
		ON_HOLD
	}

	enum WorkOrderCategory {
		PLUMBING
		ELECTRICAL
		STRUCTURAL
		APPLIANCE
		POOL
		GARDEN
		HVAC
		PAINTING
		CLEANING
		PEST_CONTROL
		SECURITY
		OTHER
	}

	# Invoices
	enum InvoiceStatus {
		DRAFT
		ISSUED
		SENT
		PAID
		OVERDUE
		CANCELLED
		REFUNDED
	}

	# Contracts & Warranties
	enum ContractType {
		MANAGEMENT_AGREEMENT
		SERVICE_CONTRACT
		VENDOR_CONTRACT
		MAINTENANCE_AGREEMENT
		RENTAL_AGREEMENT
		OTHER
	}

	enum ContractStatus {
		DRAFT
		ACTIVE
		PENDING
		EXPIRED
		TERMINATED
		RENEWED
	}

	enum WarrantyType {
		MANUFACTURER
		EXTENDED
		INSURANCE
		SERVICE_CONTRACT
		PROPERTY
	}

	enum WarrantyCoverageType {
		FULL
		PARTS_ONLY
		LABOR_ONLY
		LIMITED
	}

	enum WarrantyStatus {
		ACTIVE
		EXPIRED
		CLAIMED
		CANCELLED
	}

	enum WarrantyClaimStatus {
		SUBMITTED
		UNDER_REVIEW
		APPROVED
		DENIED
		IN_PROGRESS
		COMPLETED
		CANCELLED
	}

	# Assets
	enum AssetCategory {
		HVAC
		APPLIANCE
		PLUMBING
		ELECTRICAL
		POOL_EQUIPMENT
		SECURITY
		FURNITURE
		ELECTRONICS
		STRUCTURAL
		LANDSCAPING
		OTHER
	}

	enum AssetOperationalStatus {
		OPERATIONAL
		NEEDS_MAINTENANCE
		OUT_OF_SERVICE
		DECOMMISSIONED
	}

	# Vendors
	enum VendorCategory {
		HVAC
		PLUMBING
		ELECTRICAL
		POOL_MAINTENANCE
		LANDSCAPING
		CLEANING
		PEST_CONTROL
		SECURITY
		PAINTING
		CARPENTRY
		APPLIANCE_REPAIR
		LOCKSMITH
		ROOFING
		HANDYMAN
		GENERAL_CONTRACTOR
		ARCHITECT
		ENGINEER
		INSPECTOR
		OTHER
	}

	enum VendorRegistrationType {
		REGISTERED
		UNREGISTERED
	}

	# Projects
	enum ProjectStatus {
		PLANNING
		IN_PROGRESS
		ON_HOLD
		COMPLETED
		CANCELLED
	}

	enum ProjectTaskStatus {
		TODO
		IN_PROGRESS
		CHECKING
		COMPLETED
	}

	enum ProjectTaskPriority {
		LOW
		MEDIUM
		HIGH
		URGENT
	}

	enum QuotationStatus {
		DRAFT
		SUBMITTED
		UNDER_REVIEW
		ACCEPTED
		REJECTED
		EXPIRED
	}

	# RFQs
	enum RFQStatus {
		DRAFT
		SUBMITTED
		UNDER_REVIEW
		QUOTED
		ACCEPTED
		REJECTED
		EXPIRED
	}

	enum RFQServiceType {
		ONE_TIME
		RECURRING
		PROJECT
		CONTRACT
	}

	enum RFQUrgency {
		LOW
		MEDIUM
		HIGH
		EMERGENCY
	}

	# Announcements
	enum AnnouncementCategory {
		GENERAL
		MAINTENANCE
		EVENT
		EMERGENCY
		BILLING
		SERVICE
		COMMUNITY
	}

	enum AnnouncementPriority {
		LOW
		NORMAL
		HIGH
		URGENT
	}

	# ============================================
	# AUTHENTICATION & USERS
	# ============================================

	type Tenant {
		id: ID!
		domain: String!
		name: String!
		organizationId: String
		createdAt: Date!
		updatedAt: Date!
	}

	type User {
		id: ID!
		email: String!
		name: String!
		phone: String
		alternatePhone: String
		preferredLanguage: String!
		role: UserRole!
		status: UserStatus!
		tenantId: String!
		properties: [Property!]!
		authMethods: [AuthMethod!]!
		createdAt: Date!
		updatedAt: Date!
		lastLoginAt: Date
	}

	type AuthMethodRecord {
		id: ID!
		userId: String!
		method: AuthMethod!
		credentialId: String
		deviceName: String
		lastUsedAt: Date
		createdAt: Date!
	}

	type AuthResponse {
		token: String!
		user: User!
		session: Session!
	}

	type Session {
		expiresAt: Date!
	}

	type MagicLinkResponse {
		success: Boolean!
		message: String!
		cooldownSeconds: Int
	}

	type LogoutResponse {
		success: Boolean!
	}

	# ============================================
	# PROPERTIES
	# ============================================

	type Property {
		id: ID!
		displayName: String!
		type: PropertyType!
		status: PropertyStatus!
		specifications: PropertySpecifications!
		location: PropertyLocation!
		pool: PropertyPool
		rental: PropertyRental
		description: String
		roomDescriptions: JSON
		amenities: [String!]!
		images: [PropertyImage!]!
		tenantId: String!
		owner: User
		agents: [User!]!
		services: [PropertyService!]!
		workOrders: [WorkOrder!]!
		recentWorkOrders(limit: Int): [WorkOrder!]!
		invoices: [Invoice!]!
		contracts: [Contract!]!
		warranties: [Warranty!]!
		assets: [Asset!]!
		createdAt: Date!
		updatedAt: Date!
	}

	type PropertySpecifications {
		bedrooms: Int!
		bathrooms: Int!
		maxOccupancy: Int!
		internalSqm: Float!
		plotSizeSqm: Float!
		yearBuilt: Int
		lastRenovation: Int
	}

	type PropertyLocation {
		geo: GeoCoordinates!
		address: String!
		zone: String
	}

	type GeoCoordinates {
		lat: Float!
		lng: Float!
	}

	type PropertyPool {
		size: String
		depth: String
		tileMaterial: String
		type: String
	}

	type PropertyRental {
		enabled: Boolean!
		agentId: String
		platforms: [String!]
		averageOccupancy: Float
		conversionDate: Date
	}

	type PropertyImage {
		id: ID!
		category: PropertyImageCategory!
		roomName: String
		url: String!
		caption: String
		displayOrder: Int!
		uploadedAt: Date!
	}

	# ============================================
	# SERVICES & SUBSCRIPTIONS
	# ============================================

	type Service {
		id: ID!
		name: String!
		category: ServiceCategory!
		description: String!
		billingFrequency: ServiceBillingFrequency!
		isMandatory: Boolean!
		availableForTypes: [PropertyType!]!
		basePricing: ServicePricing!
		tiers: [ServiceTier!]!
		isVisible: Boolean!
		adminOnly: Boolean!
		approvalRequired: Boolean!
		createdAt: Date!
		updatedAt: Date!
	}

	type ServicePricing {
		type: String!
		baseAmount: Float!
		calculationMethod: String!
	}

	type ServiceTier {
		id: ID!
		name: String!
		description: String!
		price: Float!
		features: [String!]!
	}

	type PropertyService {
		id: ID!
		propertyId: String!
		service: Service!
		tier: ServiceTier
		status: ServiceStatus!
		customConfiguration: JSON
		startDate: Date!
		endDate: Date
		nextBillingDate: Date
		currentRate: Float!
		billingFrequency: ServiceBillingFrequency!
		lastBilledAmount: Float
		lastBilledDate: Date
		notes: String
		approvedBy: String
		approvedAt: Date
		createdAt: Date!
		updatedAt: Date!
	}

	type ServiceSchedule {
		id: ID!
		propertyServiceId: String!
		frequency: ServiceFrequency!
		nextServiceDate: Date
		lastServiceDate: Date
		preferredTimeSlot: String
		specialInstructions: String
		isActive: Boolean!
		recurringPattern: RecurringPattern
		createdAt: Date!
		updatedAt: Date!
	}

	type RecurringPattern {
		interval: Int!
		daysOfWeek: [Int!]
		dayOfMonth: Int
		monthOfYear: Int
	}

	type ServiceEvent {
		id: ID!
		propertyServiceId: String!
		service: Service!
		status: ServiceEventStatus!
		scheduledDate: Date!
		actualDate: Date
		duration: Int
		technicianNotes: String
		userRating: Float
		completionPhotos: [String!]
		originalDate: Date
		rescheduleReason: String
		createdAt: Date!
		updatedAt: Date!
	}

	# ============================================
	# WORK ORDERS
	# ============================================

	type WorkOrder {
		id: ID!
		referenceNumber: String!
		propertyId: String!
		title: String!
		description: String!
		category: WorkOrderCategory!
		priority: WorkOrderPriority!
		status: WorkOrderStatus!
		submittedBy: User!
		assignedTo: User
		property: Property!
		preferredDate: Date
		scheduledDate: Date
		completedDate: Date
		estimatedCost: Float
		actualCost: Float
		images: [String!]!
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	# ============================================
	# INVOICES
	# ============================================

	type Invoice {
		id: ID!
		invoiceNumber: String!
		propertyId: String!
		property: Property!
		periodStart: Date!
		periodEnd: Date!
		lineItems: [InvoiceLineItem!]!
		subtotal: Float!
		taxAmount: Float!
		totalAmount: Float!
		currency: String!
		status: InvoiceStatus!
		issuedDate: Date!
		dueDate: Date!
		paidDate: Date
		pdfUrl: String
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	type InvoiceLineItem {
		id: ID!
		description: String!
		quantity: Float!
		unitPrice: Float!
		amount: Float!
		serviceId: String
		metadata: JSON
	}

	# ============================================
	# CONTRACTS & WARRANTIES
	# ============================================

	type Contract {
		id: ID!
		propertyId: String
		property: Property
		type: ContractType!
		status: ContractStatus!
		title: String!
		description: String
		parties: [ContractParty!]!
		startDate: Date!
		endDate: Date
		renewalDate: Date
		autoRenew: Boolean!
		terms: String
		value: Float
		currency: String
		documents: [ContractDocument!]!
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	type ContractParty {
		name: String!
		role: String!
		email: String
		phone: String
	}

	type ContractDocument {
		id: ID!
		name: String!
		url: String!
		uploadedAt: Date!
	}

	type Warranty {
		id: ID!
		propertyId: String
		assetId: String
		property: Property
		asset: Asset
		type: WarrantyType!
		status: WarrantyStatus!
		provider: String!
		coverageType: WarrantyCoverageType!
		itemDescription: String!
		category: String
		startDate: Date!
		endDate: Date!
		value: Float
		currency: String
		policyNumber: String
		contactName: String
		contactEmail: String
		contactPhone: String
		documents: [WarrantyDocument!]!
		claims: [WarrantyClaim!]!
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	type WarrantyDocument {
		id: ID!
		name: String!
		url: String!
		uploadedAt: Date!
	}

	type WarrantyClaim {
		id: ID!
		warrantyId: String!
		claimNumber: String!
		status: WarrantyClaimStatus!
		description: String!
		claimDate: Date!
		resolvedDate: Date
		claimAmount: Float
		approvedAmount: Float
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	# ============================================
	# ASSETS
	# ============================================

	type Asset {
		id: ID!
		propertyId: String!
		property: Property!
		category: AssetCategory!
		name: String!
		manufacturer: String
		model: String
		serialNumber: String
		purchaseDate: Date
		purchasePrice: Float
		installDate: Date
		warrantyId: String
		warranty: Warranty
		location: String
		operationalStatus: AssetOperationalStatus!
		lastServiceDate: Date
		nextServiceDate: Date
		serviceHistory: [AssetServiceRecord!]!
		totalServiceCost: Float!
		vendorId: String
		vendor: Vendor
		serviceAgreements: [String!]
		specifications: JSON
		manuals: [AssetDocument!]!
		photos: [String!]!
		notes: String
		commonIssues: [AssetCommonIssue!]!
		createdAt: Date!
		updatedAt: Date!
	}

	type AssetServiceRecord {
		id: ID!
		assetId: String!
		date: Date!
		description: String!
		cost: Float!
		vendorId: String
		vendor: Vendor
		technicianName: String
		partsReplaced: [String!]
		wasWarrantyWork: Boolean!
		nextServiceDue: Date
		notes: String
		createdAt: Date!
	}

	type AssetDocument {
		id: ID!
		name: String!
		type: String!
		url: String!
		uploadedAt: Date!
	}

	type AssetCommonIssue {
		id: ID!
		assetId: String!
		issue: String!
		symptoms: [String!]!
		causes: [String!]!
		solutions: [String!]!
		preventiveMeasures: [String!]
		estimatedCost: Float
		urgency: String
		addedAt: Date!
	}

	# ============================================
	# VENDORS
	# ============================================

	type Vendor {
		id: ID!
		registrationType: VendorRegistrationType!
		name: String!
		categories: [VendorCategory!]!
		description: String
		contactName: String!
		email: String!
		phone: String!
		emergencyPhone: String
		website: String
		address: String
		serviceAreas: [String!]
		credentials: [VendorCredential!]!
		rating: VendorRating
		acceptsRFQ: Boolean!
		averageResponseTime: String
		insurancePolicyNumber: String
		insuranceExpiry: Date
		reviews: [VendorReview!]!
		scopeNotes: String
		createdAt: Date!
		updatedAt: Date!
	}

	type VendorCredential {
		id: ID!
		type: String!
		number: String!
		issuedBy: String!
		issuedDate: Date!
		expiryDate: Date
		verified: Boolean!
	}

	type VendorRating {
		overall: Float!
		count: Int!
		quality: Float!
		timeliness: Float!
		communication: Float!
		value: Float!
	}

	type VendorReview {
		id: ID!
		vendorId: String!
		reviewerId: String!
		reviewer: User!
		rating: Int!
		quality: Int!
		timeliness: Int!
		communication: Int!
		value: Int!
		comment: String
		workOrderId: String
		createdAt: Date!
	}

	type RFQ {
		id: ID!
		rfqNumber: String!
		propertyId: String!
		property: Property!
		title: String!
		description: String!
		category: VendorCategory!
		serviceType: RFQServiceType!
		urgency: RFQUrgency!
		preferredStartDate: Date
		budgetRange: BudgetRange
		siteVisitRequired: Boolean!
		contactName: String!
		contactEmail: String!
		contactPhone: String!
		status: RFQStatus!
		responses: [RFQResponse!]!
		selectedVendorId: String
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	type BudgetRange {
		min: Float
		max: Float
		currency: String!
	}

	type RFQResponse {
		id: ID!
		rfqId: String!
		vendorId: String!
		vendor: Vendor!
		quotedAmount: Float!
		currency: String!
		estimatedDuration: String
		proposedStartDate: Date
		notes: String
		attachments: [String!]
		status: String!
		submittedAt: Date!
	}

	# ============================================
	# PROJECTS & TASKS
	# ============================================

	type Project {
		id: ID!
		propertyId: String!
		property: Property!
		name: String!
		description: String
		status: ProjectStatus!
		startDate: Date
		endDate: Date
		budget: Float
		currency: String
		tasks: [ProjectTask!]!
		quotations: [Quotation!]!
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	type ProjectTask {
		id: ID!
		projectId: String!
		title: String!
		body: String
		status: ProjectTaskStatus!
		priority: ProjectTaskPriority!
		dueDate: Date
		estimatedHours: Float
		actualHours: Float
		assignees: [String!]!
		dependencies: [String!]!
		tags: [String!]!
		checklist: [ChecklistItem!]!
		alerts: [TaskAlert!]!
		attachments: [String!]!
		quotationId: String
		createdAt: Date!
		updatedAt: Date!
	}

	type ChecklistItem {
		id: ID!
		text: String!
		completed: Boolean!
		order: Int!
	}

	type TaskAlert {
		id: ID!
		date: Date!
		note: String!
	}

	type Quotation {
		id: ID!
		quotationNumber: String!
		projectId: String
		vendorId: String!
		vendor: Vendor!
		description: String!
		lineItems: [QuotationLineItem!]!
		subtotal: Float!
		tax: Float
		total: Float!
		currency: String!
		status: QuotationStatus!
		validUntil: Date
		notes: String
		createdAt: Date!
		updatedAt: Date!
	}

	type QuotationLineItem {
		id: ID!
		description: String!
		quantity: Float!
		unitPrice: Float!
		amount: Float!
	}

	# ============================================
	# ANNOUNCEMENTS & COMMUNITY
	# ============================================

	type Announcement {
		id: ID!
		title: String!
		content: String!
		category: AnnouncementCategory!
		priority: AnnouncementPriority!
		author: User!
		targetAudience: [String!]!
		scheduledDate: Date
		publishedDate: Date
		expiryDate: Date
		attachments: [String!]
		readBy: [String!]!
		createdAt: Date!
		updatedAt: Date!
	}

	# ============================================
	# CALENDAR & EVENTS
	# ============================================

	type CalendarEvent {
		id: ID!
		title: String!
		type: String!
		date: Date!
		endDate: Date
		description: String
		propertyId: String
		relatedId: String
		color: String!
		icon: String!
		urgency: String
	}

	# ============================================
	# PERMISSIONS & ACCESS CONTROL
	# ============================================

	type Permission {
		id: ID!
		userId: String!
		propertyId: String
		permission: String!
		grantedBy: String!
		grantedAt: Date!
		expiresAt: Date
	}

	type PermissionCheck {
		hasPermission: Boolean!
		reason: String
	}

	# ============================================
	# DASHBOARD & STATS
	# ============================================

	type PropertyDashboard {
		property: Property!
		recentWorkOrders: [WorkOrder!]!
		workOrdersCount: Int!
		stats: PropertyStats!
		upcomingServices: [ServiceEvent!]!
		overdueInvoices: [Invoice!]!
		recentAnnouncements: [Announcement!]!
	}

	type PropertyStats {
		totalWorkOrders: Int!
		openWorkOrders: Int!
		completedWorkOrders: Int!
		totalInvoices: Int!
		paidInvoices: Int!
		overdueInvoices: Int!
		activeServices: Int!
		totalAssets: Int!
	}

	# ============================================
	# INPUT TYPES
	# ============================================

	# Authentication
	input PasskeyRegistrationInput {
		credentialId: String!
		publicKey: String!
		deviceName: String!
		transports: [String!]
	}

	input OAuthInput {
		provider: OAuthProvider!
		code: String!
		redirectUri: String!
	}

	# Properties
	input PropertyFilterInput {
		type: PropertyType
		status: PropertyStatus
		hasPool: Boolean
		rentalEnabled: Boolean
	}

	input PropertyUpdateInput {
		displayName: String
		description: String
		roomDescriptions: JSON
		amenities: [String!]
	}

	input PropertyImageUploadInput {
		propertyId: ID!
		category: PropertyImageCategory!
		roomName: String
		file: Upload!
		caption: String
		displayOrder: Int
	}

	# Services
	input ServiceSubscriptionInput {
		propertyId: ID!
		serviceId: ID!
		tierId: ID
		customConfiguration: JSON
		notes: String
	}

	input ServiceEventFilterInput {
		status: ServiceEventStatus
		dateFrom: Date
		dateTo: Date
	}

	# Work Orders
	input WorkOrderCreateInput {
		propertyId: ID!
		title: String!
		description: String!
		category: WorkOrderCategory!
		priority: WorkOrderPriority!
		preferredDate: Date
		images: [Upload!]
	}

	input WorkOrderFilterInput {
		status: WorkOrderStatus
		priority: WorkOrderPriority
		category: WorkOrderCategory
	}

	# Invoices
	input InvoiceFilterInput {
		status: InvoiceStatus
		dateFrom: Date
		dateTo: Date
	}

	# Contracts & Warranties
	input ContractCreateInput {
		propertyId: ID
		type: ContractType!
		title: String!
		description: String
		parties: [ContractPartyInput!]!
		startDate: Date!
		endDate: Date
		autoRenew: Boolean
		terms: String
		value: Float
		currency: String
		notes: String
	}

	input ContractPartyInput {
		name: String!
		role: String!
		email: String
		phone: String
	}

	input WarrantyCreateInput {
		propertyId: ID
		assetId: ID
		type: WarrantyType!
		provider: String!
		coverageType: WarrantyCoverageType!
		itemDescription: String!
		category: String
		startDate: Date!
		endDate: Date!
		value: Float
		currency: String
		policyNumber: String
		contactName: String
		contactEmail: String
		contactPhone: String
		notes: String
	}

	input WarrantyClaimInput {
		warrantyId: ID!
		description: String!
		claimAmount: Float
		notes: String
	}

	# Assets
	input AssetCreateInput {
		propertyId: ID!
		category: AssetCategory!
		name: String!
		manufacturer: String
		model: String
		serialNumber: String
		purchaseDate: Date
		purchasePrice: Float
		installDate: Date
		warrantyId: ID
		location: String
		operationalStatus: AssetOperationalStatus!
		vendorId: ID
		specifications: JSON
		notes: String
	}

	input AssetServiceRecordInput {
		assetId: ID!
		date: Date!
		description: String!
		cost: Float!
		vendorId: ID
		technicianName: String
		partsReplaced: [String!]
		wasWarrantyWork: Boolean
		nextServiceDue: Date
		notes: String
	}

	input AssetCommonIssueInput {
		assetId: ID!
		issue: String!
		symptoms: [String!]!
		causes: [String!]!
		solutions: [String!]!
		preventiveMeasures: [String!]
		estimatedCost: Float
		urgency: String
	}

	# Vendors
	input VendorCreateInput {
		registrationType: VendorRegistrationType!
		name: String!
		categories: [VendorCategory!]!
		description: String
		contactName: String!
		email: String!
		phone: String!
		emergencyPhone: String
		website: String
		address: String
		serviceAreas: [String!]
		acceptsRFQ: Boolean
		insurancePolicyNumber: String
		insuranceExpiry: Date
		scopeNotes: String
	}

	input VendorReviewInput {
		vendorId: ID!
		rating: Int!
		quality: Int!
		timeliness: Int!
		communication: Int!
		value: Int!
		comment: String
		workOrderId: ID
	}

	input RFQCreateInput {
		propertyId: ID!
		title: String!
		description: String!
		category: VendorCategory!
		serviceType: RFQServiceType!
		urgency: RFQUrgency!
		preferredStartDate: Date
		budgetMin: Float
		budgetMax: Float
		siteVisitRequired: Boolean!
		contactName: String!
		contactEmail: String!
		contactPhone: String!
		notes: String
	}

	# Projects
	input ProjectCreateInput {
		propertyId: ID!
		name: String!
		description: String
		startDate: Date
		endDate: Date
		budget: Float
		currency: String
		notes: String
	}

	input ProjectTaskCreateInput {
		projectId: ID!
		title: String!
		body: String
		status: ProjectTaskStatus
		priority: ProjectTaskPriority
		dueDate: Date
		estimatedHours: Float
		assignees: [String!]
		dependencies: [String!]
		tags: [String!]
		quotationId: ID
	}

	input ProjectTaskUpdateInput {
		title: String
		body: String
		status: ProjectTaskStatus
		priority: ProjectTaskPriority
		dueDate: Date
		estimatedHours: Float
		actualHours: Float
		assignees: [String!]
		dependencies: [String!]
		tags: [String!]
		quotationId: ID
	}

	input ChecklistItemInput {
		text: String!
		completed: Boolean!
		order: Int!
	}

	input TaskAlertInput {
		date: Date!
		note: String!
	}

	input QuotationCreateInput {
		projectId: ID
		vendorId: ID!
		description: String!
		lineItems: [QuotationLineItemInput!]!
		tax: Float
		currency: String!
		validUntil: Date
		notes: String
	}

	input QuotationLineItemInput {
		description: String!
		quantity: Float!
		unitPrice: Float!
	}

	# Announcements
	input AnnouncementCreateInput {
		title: String!
		content: String!
		category: AnnouncementCategory!
		priority: AnnouncementPriority!
		targetAudience: [String!]!
		scheduledDate: Date
		expiryDate: Date
		attachments: [Upload!]
	}

	# Calendar
	input CalendarEventFilterInput {
		dateFrom: Date!
		dateTo: Date!
		propertyId: ID
		types: [String!]
	}

	# Permissions
	input PermissionGrantInput {
		userId: ID!
		propertyId: ID
		permission: String!
		expiresAt: Date
	}

	# ============================================
	# ROOT TYPES
	# ============================================

	type Query {
		# Authentication & Users
		me: User
		user(id: ID!): User
		users: [User!]!

		# Properties
		property(id: ID!): Property
		properties(filter: PropertyFilterInput): [Property!]!

		# Services
		services(propertyType: PropertyType): [Service!]!
		service(id: ID!): Service
		propertyServices(propertyId: ID!): [PropertyService!]!
		serviceSchedules(propertyId: ID!): [ServiceSchedule!]!
		serviceEvents(propertyId: ID!, filter: ServiceEventFilterInput): [ServiceEvent!]!

		# Work Orders
		workOrder(id: ID!): WorkOrder
		workOrders(propertyId: ID, filter: WorkOrderFilterInput): [WorkOrder!]!

		# Invoices
		invoice(id: ID!): Invoice
		invoices(propertyId: ID!, filter: InvoiceFilterInput): [Invoice!]!

		# Contracts & Warranties
		contract(id: ID!): Contract
		contracts(propertyId: ID): [Contract!]!
		warranty(id: ID!): Warranty
		warranties(propertyId: ID, assetId: ID): [Warranty!]!

		# Assets
		asset(id: ID!): Asset
		assets(propertyId: ID!): [Asset!]!

		# Vendors
		vendor(id: ID!): Vendor
		vendors(category: VendorCategory, registrationType: VendorRegistrationType): [Vendor!]!
		rfq(id: ID!): RFQ
		rfqs(propertyId: ID): [RFQ!]!

		# Projects
		project(id: ID!): Project
		projects(propertyId: ID!): [Project!]!
		projectTask(id: ID!): ProjectTask
		quotation(id: ID!): Quotation

		# Announcements
		announcement(id: ID!): Announcement
		announcements(category: AnnouncementCategory): [Announcement!]!

		# Calendar
		calendarEvents(filter: CalendarEventFilterInput!): [CalendarEvent!]!

		# Permissions
		myPermissions: [Permission!]!
		checkPermission(propertyId: ID, permission: String!): PermissionCheck!

		# Dashboard
		propertyDashboard(propertyId: ID!): PropertyDashboard!
	}

	type Mutation {
		# Authentication
		registerPasskey(input: PasskeyRegistrationInput!): AuthMethodRecord!
		authenticateOAuth(input: OAuthInput!): AuthResponse!
		requestMagicLink(email: String!): MagicLinkResponse!
		logout: LogoutResponse!

		# Properties
		updateProperty(id: ID!, input: PropertyUpdateInput!): Property!
		uploadPropertyImage(input: PropertyImageUploadInput!): PropertyImage!

		# Services
		subscribeToService(input: ServiceSubscriptionInput!): PropertyService!
		unsubscribeFromService(id: ID!, reason: String): PropertyService!
		rateServiceEvent(id: ID!, rating: Float!, comment: String): ServiceEvent!

		# Work Orders
		createWorkOrder(input: WorkOrderCreateInput!): WorkOrder!
		updateWorkOrderStatus(id: ID!, status: WorkOrderStatus!): WorkOrder!
		uploadWorkOrderImage(workOrderId: ID!, file: Upload!): String!

		# Invoices
		markInvoicePaid(id: ID!, paidDate: Date!): Invoice!
		generateInvoicePDF(id: ID!): String!

		# Contracts & Warranties
		createContract(input: ContractCreateInput!): Contract!
		updateContract(id: ID!, input: ContractCreateInput!): Contract!
		createWarranty(input: WarrantyCreateInput!): Warranty!
		fileWarrantyClaim(input: WarrantyClaimInput!): WarrantyClaim!

		# Assets
		createAsset(input: AssetCreateInput!): Asset!
		addAssetServiceRecord(input: AssetServiceRecordInput!): AssetServiceRecord!
		addAssetCommonIssue(input: AssetCommonIssueInput!): AssetCommonIssue!

		# Vendors
		createVendor(input: VendorCreateInput!): Vendor!
		submitVendorReview(input: VendorReviewInput!): VendorReview!
		createRFQ(input: RFQCreateInput!): RFQ!

		# Projects
		createProject(input: ProjectCreateInput!): Project!
		createProjectTask(input: ProjectTaskCreateInput!): ProjectTask!
		updateProjectTask(id: ID!, input: ProjectTaskUpdateInput!): ProjectTask!
		updateTaskChecklist(taskId: ID!, checklist: [ChecklistItemInput!]!): ProjectTask!
		updateTaskAlerts(taskId: ID!, alerts: [TaskAlertInput!]!): ProjectTask!
		createQuotation(input: QuotationCreateInput!): Quotation!
		updateQuotationStatus(id: ID!, status: QuotationStatus!): Quotation!

		# Announcements
		createAnnouncement(input: AnnouncementCreateInput!): Announcement!
		markAnnouncementRead(id: ID!): Announcement!

		# Permissions
		grantPermission(input: PermissionGrantInput!): Permission!
		revokePermission(id: ID!): Boolean!
	}

	type Subscription {
		# Real-time property updates
		propertyUpdated(propertyId: ID!): Property!
		workOrderStatusChanged(propertyId: ID!): WorkOrder!
		newInvoice(propertyId: ID!): Invoice!
		serviceAlert(propertyId: ID!): ServiceEvent!
		newAnnouncement: Announcement!
	}
`
