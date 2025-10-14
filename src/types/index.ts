// Common Interfaces
export interface GeoLocation {
	lat: number  // Latitude (-90 to 90)
	lng: number  // Longitude (-180 to 180)
}

// User and Authentication
export interface User {
	id: string
	email: string
	name: string
	phone?: string
	alternatePhone?: string
	preferredLanguage: 'en' | 'th'
	createdAt: Date
	updatedAt: Date
	lastLoginAt?: Date
	status: 'active' | 'suspended' | 'deleted'
}

export interface UserAuthentication {
	id: string
	userId: string
	method: 'passkey' | 'google' | 'microsoft' | 'password'
	credentialId?: string // For passkey
	deviceName?: string
	lastUsedAt: Date
	createdAt: Date
}

export interface UserSession {
	id: string
	userId: string
	authenticationId: string
	token: string
	expiresAt: Date
	ipAddress: string
	userAgent: string
	createdAt: Date
}

// Authentication Credentials
export interface PasskeyCredential {
	type: 'passkey'
	id: string
	publicKey: string
	challenge?: string
	transports?: string[]
}

export interface PasswordCredential {
	type: 'password'
	hashedPassword: string
	salt: string
}

export interface OAuthCredential {
	type: 'oauth'
	providerId: 'google' | 'microsoft'
	accessToken: string
	refreshToken?: string
	expiresAt: Date
	userInfo: {
		email: string
		name: string
		picture?: string
	}
}

export type AuthCredential = PasskeyCredential | PasswordCredential | OAuthCredential

// Service Configurations
export interface PoolConfiguration {
	poolSize?: number
	chemicalType?: 'chlorine' | 'saltwater' | 'mineral'
	cleaningFrequency?: 'daily' | 'weekly' | 'bi-weekly'
	equipment?: string[]
	heatingSystem?: string
	coverType?: string
}

export interface SecurityConfiguration {
	cameraCount?: number
	systemType?: 'basic' | 'advanced' | 'premium'
	monitoringHours?: '24/7' | 'daytime' | 'nighttime'
	accessControlType?: string
	emergencyResponse?: boolean
}

export interface MaintenanceConfiguration {
	frequency?: 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly'
	scope?: 'basic' | 'full' | 'premium'
	includedServices?: string[]
	materialPreferences?: string[]
	accessInstructions?: string
}

export interface UtilityConfiguration {
	connectionType?: string
	capacity?: number
	provider?: string
	backupRequired?: boolean
}

export interface LandscapingConfiguration {
	gardenType?: 'tropical' | 'minimalist' | 'traditional'
	maintenanceLevel?: 'basic' | 'standard' | 'premium'
	irrigation?: boolean
	plantTypes?: string[]
}

export type ServiceConfiguration = 
	| PoolConfiguration
	| SecurityConfiguration 
	| MaintenanceConfiguration
	| UtilityConfiguration
	| LandscapingConfiguration
	| { [key: string]: string | number | boolean | Date }

// Technical Specifications
export interface PoolEquipmentSpecs {
	pumpType?: string
	filterType?: string
	heaterCapacity?: number
	chemicalSystemType?: string
	maxFlowRate?: number
	poolVolume?: number
}

export interface InternetSpecs {
	downloadSpeed?: number
	uploadSpeed?: number
	provider?: string
	routerModel?: string
	wifiStandard?: string
	coverageArea?: number
}

export interface SecuritySpecs {
	cameraResolution?: string
	storageCapacity?: number
	nightVision?: boolean
	motionDetection?: boolean
	audioRecording?: boolean
	remoteAccess?: boolean
}

export interface UtilitySpecs {
	voltage?: string
	amperage?: number
	phases?: number
	capacity?: string
	efficiency?: string
}

export type TechnicalSpecifications = 
	| PoolEquipmentSpecs
	| InternetSpecs
	| SecuritySpecs
	| UtilitySpecs
	| { [key: string]: string | number | boolean }

// Property Metrics
export interface PropertyMetrics {
	internalSqm?: number
	plotSizeSqm?: number
	bedrooms?: number
	bathrooms?: number
	poolSize?: number
	occupancyRate?: number
	lastServiceDate?: Date
	averageElectricityCost?: number
	waterUsage?: number
	securityIncidents?: number
}

// Audit Change Tracking
export interface AuditChange {
	field: string
	oldValue: string | number | boolean | null
	newValue: string | number | boolean | null
	timestamp: Date
}

export interface AuditChanges {
	[fieldName: string]: AuditChange
}

// Property Management
export type PropertyType = 'HOUSE' | 'APARTMENT' | 'ROW_HOUSE' | 'VILLA'

export interface Property {
	id: string // Format: "A123"
	displayName: string // e.g., "Villa E9"
	type: PropertyType
	status: 'active' | 'inactive' | 'maintenance'
	
	// Specifications
	specifications: {
		bedrooms: number
		bathrooms: number
		maxOccupancy: number
		internalSqm: number
		plotSizeSqm: number
		yearBuilt?: number
		lastRenovation?: Date
	}
	
	// Location
	location: {
		geo: GeoLocation
		address?: string
		zone?: string
	}
	
	// Pool (optional)
	pool?: {
		size: number // in sqm
		depth: number // in meters
		tileMaterial: 'ceramic' | 'mosaic' | 'natural_stone' | 'glass'
		type: 'private' | 'shared'
	}
	
	// Rental
	rental: {
		enabled: boolean
		agentId?: string
		platforms?: string[] // Airbnb, Booking.com, etc.
		averageOccupancy?: number
		conversionDate?: Date
	}
	
	description: string
	roomDescriptions: Record<string, string>
	amenities: string[]
	
	createdAt: Date
	updatedAt: Date
}

export interface PropertyOwnership {
	id: string
	propertyId: string
	userId: string
	ownershipType: 'primary' | 'joint'
	ownershipPercentage: number
	startDate: Date
	endDate?: Date
	status: 'active' | 'transferred' | 'archived'
}

export interface PropertyImage {
	id: string
	propertyId: string
	category: 'hero' | 'exterior' | 'interior' | 'room' | 'amenity'
	roomName?: string
	url: string // R2 URL
	caption?: string
	displayOrder: number
	uploadedBy: string
	uploadedAt: Date
}

// Service Management
export interface Service {
	id: string
	name: string
	category: 'utilities' | 'maintenance' | 'security' | 'landscaping' | 'pool' | 'other'
	description: string
	billingFrequency: 'monthly' | 'quarterly' | 'annually' | 'on_demand'
	isMandatory: boolean
	availableForTypes: PropertyType[]
	basePricing: {
		type: 'fixed' | 'variable' | 'tiered'
		baseAmount?: number
		calculationMethod?: string // e.g., "per_sqm", "per_bedroom"
	}
	tiers?: ServiceTier[]
	prerequisites?: string[] // Service IDs
	
	// Admin management fields
	isVisible: boolean        // Controls catalog visibility to users
	adminOnly: boolean       // Restricts to admin assignment only
	approvalRequired: boolean // Requires admin approval for subscription
	maxSubscribers?: number  // Limit total subscribers
	geographicRestrictions?: string[] // Limit by location/property
}

export interface ServiceTier {
	id: string
	name: string
	description: string
	price: number
	features: string[]
}

export interface PropertyService {
	id: string
	propertyId: string
	serviceId: string
	tierId?: string
	status: 'active' | 'pending_approval' | 'pending_cancellation' | 'cancelled'
	customConfiguration?: ServiceConfiguration
	
	// Dates
	startDate: Date
	endDate?: Date
	nextBillingDate?: Date
	cancellationRequestDate?: Date
	cancellationEffectiveDate?: Date
	
	// Billing
	currentRate: number
	billingFrequency: string
	lastBilledAmount?: number
	lastBilledDate?: Date
	
	notes?: string
	approvedBy?: string
	approvedAt?: Date
	
	// Technical asset information
	technicalAssets?: TechnicalAsset[]
	
	// Scheduling information
	schedule?: ServiceSchedule
}

// Service Scheduling
export interface ServiceSchedule {
	id: string
	propertyServiceId: string
	frequency: 'daily' | 'weekly' | 'bi-weekly' | 'monthly' | 'quarterly' | 'annually'
	nextServiceDate?: Date
	lastServiceDate?: Date
	preferredTimeSlot?: 'morning' | 'afternoon' | 'evening'
	specialInstructions?: string
	isActive: boolean
	
	// Recurring pattern
	recurringPattern?: {
		interval: number // e.g., every 2 weeks
		daysOfWeek?: number[] // 0=Sunday, 1=Monday, etc.
		dayOfMonth?: number // for monthly services
		monthOfYear?: number // for annual services
	}
}

export interface ServiceEvent {
	id: string
	propertyServiceId: string
	serviceId: string
	serviceName: string
	propertyId: string
	status: 'scheduled' | 'in_progress' | 'completed' | 'cancelled' | 'rescheduled'
	scheduledDate: Date
	actualDate?: Date
	duration?: number // in minutes
	technicianNotes?: string
	userRating?: number
	completionPhotos?: string[]
	
	// Rescheduling
	originalDate?: Date
	rescheduleReason?: string
	rescheduledBy?: string
}

export interface ServiceAlert {
	id: string
	propertyServiceId: string
	type: 'upcoming_service' | 'renewal_reminder' | 'service_completed' | 'service_cancelled'
	message: string
	scheduledDate: Date
	sentAt?: Date
	isRead: boolean
	priority: 'low' | 'medium' | 'high'
}

export interface TechnicalAsset {
	id: string
	propertyServiceId: string
	propertyId: string
	serviceId: string
	
	// Asset identification
	name: string
	type: 'equipment' | 'infrastructure' | 'system' | 'software'
	category: string // e.g., 'pool_equipment', 'internet_router', 'security_camera'
	
	// Provider information
	provider: string
	contractNumber?: string
	installationDate: Date
	warrantyEndDate?: Date
	
	// Technical specifications
	model?: string
	serialNumber?: string
	specifications: TechnicalSpecifications
	
	// Maintenance information
	lastServiceDate?: Date
	nextServiceDate?: Date
	maintenanceSchedule?: 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'as_needed'
	condition: 'excellent' | 'good' | 'fair' | 'poor' | 'needs_replacement'
	
	// Documentation
	notes?: string
	manualUrl?: string
	photos?: string[]
	
	// Status tracking
	status: 'active' | 'inactive' | 'maintenance' | 'decommissioned'
	createdAt: Date
	updatedAt: Date
}

// Work Orders
export type WorkOrderPriority = 'LOW' | 'NORMAL' | 'URGENT' | 'CRITICAL'
export type WorkOrderStatus = 'draft' | 'submitted' | 'acknowledged' | 'in_progress' | 'completed' | 'cancelled'

export interface WorkOrder {
	id: string
	referenceNumber: string // Human-readable
	propertyId: string
	
	// Request details
	title: string
	description: string
	category: 'plumbing' | 'electrical' | 'structural' | 'appliance' | 'pool' | 'garden' | 'other'
	priority: WorkOrderPriority
	
	// Status tracking
	status: WorkOrderStatus
	statusHistory: StatusChange[]
	
	// People
	submittedBy: string
	assignedTo?: string
	
	// Scheduling
	preferredDate?: Date
	scheduledDate?: Date
	completedDate?: Date
	
	// Cost
	estimatedCost?: number
	actualCost?: number
	
	// External
	externalId?: string // UpKeep ID
	externalStatus?: string
	
	// Metadata
	images?: string[] // R2 URLs
	dangerConfirmedAt?: Date
	createdAt: Date
	updatedAt: Date
}

export interface StatusChange {
	status: string
	changedBy: string
	changedAt: Date
	notes?: string
}

// Projects & Quotations
export type ProjectStatus = 'todo' | 'in_progress' | 'checking' | 'completed'
export type ProjectViewMode = 'kanban' | 'gantt' | 'table' | 'list'

export interface ProjectStatusConfig {
	id: ProjectStatus
	label: string           // User-friendly display name
	color: string          // Tailwind color class
	order: number          // Column order in Kanban
}

// Task/Work Item within a project (for project's Kanban board)
export interface ChecklistItem {
	id: string
	text: string
	completed: boolean
	createdAt: Date
}

export interface TaskAlert {
	id: string
	date: Date
	note: string
	createdAt: Date
}

export interface ProjectTask {
	id: string
	projectId: string
	title: string
	description?: string
	body?: string  // Markdown content for detailed task description
	status: ProjectStatus  // Uses same statuses as project
	assignedTo?: string[]  // Participant IDs
	priority: 'low' | 'medium' | 'high' | 'urgent'
	estimatedHours?: number
	actualHours?: number
	dueDate?: Date
	alerts?: TaskAlert[]  // List of alerts/reminders for this task
	completedDate?: Date
	tags: string[]
	attachments?: string[]  // R2 URLs or file paths
	dependencies?: string[]  // IDs of other tasks this depends on
	quotationIds?: string[]  // Quotations attached to this task
	checklist?: ChecklistItem[]  // Task checklist items
	order: number  // For maintaining order within a status column
	createdAt: Date
	updatedAt: Date
}

export interface Project {
	id: string
	title: string
	description: string
	status: ProjectStatus

	// Property association (optional - can be standalone)
	propertyId?: string

	// People & Roles
	participants: ProjectParticipant[]
	createdBy: string

	// Timeline (for Gantt view)
	startDate?: Date
	targetDate?: Date        // Due date
	completedDate?: Date

	// Cost tracking
	estimatedCost?: number
	actualCost?: number
	currency: 'THB' | 'USD' | 'EUR'

	// Associated data
	quotationIds: string[]
	workOrderIds?: string[]  // Can link to existing work orders
	tasks: ProjectTask[]     // Work items/tasks within this project

	// Metadata
	priority: 'low' | 'medium' | 'high' | 'urgent'
	tags: string[]
	attachments?: string[]   // R2 URLs

	createdAt: Date
	updatedAt: Date
}

export interface ProjectParticipant {
	id: string
	type: 'me' | 'contractor' | 'management' | 'vendor' | 'other'
	userId?: string          // If system user
	externalName?: string    // If external contractor
	role: string            // e.g., "Plumber", "Project Manager", "Owner"
	contactInfo?: {
		email?: string
		phone?: string
		company?: string
	}
	addedAt: Date
}

export interface ProjectQuotation {
	id: string
	projectId: string
	quotationNumber: string  // "Q-2025-001"

	// Provider
	providerId: string
	providerType: 'contractor' | 'vendor' | 'internal'
	providerName: string
	contactInfo: {
		email?: string
		phone?: string
		company?: string
	}

	// People & Roles - can be shared with multiple users/roles
	participants: ProjectParticipant[]

	// Quote details
	title: string
	description: string
	lineItems: QuotationLineItem[]
	subtotal: number
	taxAmount?: number
	totalAmount: number
	currency: 'THB' | 'USD' | 'EUR'

	// Status
	status: 'draft' | 'submitted' | 'under_review' | 'accepted' | 'rejected' | 'expired'

	// Dates
	submittedAt?: Date
	validUntil?: Date
	acceptedAt?: Date
	rejectedAt?: Date

	// History & Communication
	historyEntries: QuotationHistoryEntry[]

	// Files
	attachments?: string[]   // R2 URLs

	createdAt: Date
	updatedAt: Date
}

export interface QuotationLineItem {
	id: string
	description: string
	quantity: number
	unitPrice: number
	amount: number
	notes?: string
}

export interface QuotationHistoryEntry {
	id: string
	type: 'price_change' | 'status_change' | 'message' | 'file_added' | 'comment'
	userId?: string
	userName: string

	// Price changes
	oldValue?: number
	newValue?: number
	field?: string           // e.g., "totalAmount", "lineItem.unitPrice"

	// Status changes
	oldStatus?: string
	newStatus?: string

	// Messages/comments
	message?: string

	// Files
	attachmentUrl?: string

	timestamp: Date
}

// Financial
export interface Invoice {
	id: string
	invoiceNumber: string
	propertyId: string
	
	// Billing period
	periodStart: Date
	periodEnd: Date
	
	// Amounts
	lineItems: InvoiceLineItem[]
	subtotal: number
	taxAmount: number
	totalAmount: number
	currency: 'THB' | 'USD' | 'EUR'
	exchangeRate?: number
	
	// Status
	status: 'draft' | 'issued' | 'sent' | 'paid' | 'overdue' | 'cancelled'
	
	// Dates
	issuedDate: Date
	dueDate: Date
	paidDate?: Date
	
	// Payment
	paymentInstructions: string
	paymentReference?: string
	paymentMethod?: string
	
	// Files
	pdfUrl?: string // R2 URL
	
	// External
	externalId?: string // PeakAccounting ID
	
	createdAt: Date
	updatedAt: Date
}

export interface InvoiceLineItem {
	id: string
	serviceId?: string
	description: string
	quantity: number
	unitPrice: number
	amount: number
	calculationDetails?: string // Explanation of how amount was calculated
	propertyMetricsUsed?: PropertyMetrics
}

// Contracts
export interface Contract {
	id: string
	propertyId?: string // null for community contracts
	
	// Contract details
	type: 'community' | 'service' | 'agent' | 'insurance' | 'other'
	title: string
	description?: string
	contractNumber?: string
	
	// Parties
	parties: ContractParty[]
	
	// Dates
	startDate: Date
	endDate?: Date
	signedDate?: Date
	
	// Renewal
	autoRenew: boolean
	renewalNoticeDays?: number
	renewalTerms?: string
	
	// Alerts
	alertBeforeExpiry?: number[] // Days before expiry to alert
	lastAlertSent?: Date
	
	// Financial
	value?: number // Contract value in Thai Baht
	
	// Status
	status?: 'active' | 'expired' | 'cancelled' | 'pending'
	
	// Files
	documentUrl: string // R2 URL
	documentVersion: number
	
	// Sharing
	visibility: 'private' | 'owners' | 'community'
	sharedWith: string[] // User IDs
	
	// Metadata
	tags?: string[]
	uploadedBy: string
	createdAt: Date
	updatedAt: Date
}

export interface ContractParty {
	name: string
	role: 'owner' | 'agent' | 'service_provider' | 'community' | 'other'
	contactInfo?: string
}

// Warranties
export interface Warranty {
	id: string
	propertyId?: string // null for community equipment

	// Item details
	itemName: string
	itemCategory: 'appliance' | 'hvac' | 'plumbing' | 'electrical' | 'structural' | 'pool' | 'security' | 'furniture' | 'electronics' | 'other'
	manufacturer: string
	model?: string
	serialNumber?: string
	location?: string // Where in the property

	// Purchase information
	purchaseDate: Date
	purchasePrice?: number
	seller?: string
	invoiceNumber?: string

	// Warranty details
	warrantyProvider: string // Could be manufacturer, seller, or third-party
	warrantyType: 'manufacturer' | 'extended' | 'insurance' | 'service_contract'
	coverageType: 'full' | 'parts_only' | 'labor_only' | 'limited'
	coverageDescription?: string

	// Duration
	startDate: Date
	endDate: Date
	warrantyPeriodMonths: number

	// Status
	status: 'active' | 'expired' | 'claimed' | 'cancelled'

	// Claims
	claimHistory?: WarrantyClaim[]

	// Alerts
	alertBeforeExpiry?: number[] // Days before expiry to alert
	lastAlertSent?: Date

	// Documentation
	documents: WarrantyDocument[]

	// Terms
	terms?: string
	exclusions?: string
	transferable: boolean

	// Contact
	providerContact?: {
		name: string
		phone?: string
		email?: string
		website?: string
	}

	// Notes
	notes?: string

	// Metadata
	createdAt: Date
	updatedAt: Date
	createdBy: string
}

export interface WarrantyClaim {
	id: string
	claimDate: Date
	issueDescription: string
	claimStatus: 'pending' | 'approved' | 'rejected' | 'completed'
	resolution?: string
	completedDate?: Date
	cost?: number // If any out-of-pocket cost
	documents?: WarrantyDocument[]
}

export interface WarrantyDocument {
	id: string
	type: 'warranty_certificate' | 'purchase_receipt' | 'invoice' | 'manual' | 'claim' | 'photo' | 'other'
	name: string
	url: string // R2 URL
	uploadedAt: Date
	uploadedBy: string
}

// Assets
export interface Asset {
	id: string
	propertyId: string

	// Basic info
	name: string
	category: 'hvac' | 'appliance' | 'plumbing' | 'electrical' | 'pool' | 'security' | 'furniture' | 'electronics' | 'structural' | 'landscaping' | 'other'
	subcategory?: string // e.g., "Split AC", "Washer", "Pool Pump"

	// Asset details
	manufacturer: string
	model?: string
	serialNumber?: string
	location: string // Where in the property
	assetTag?: string // Internal tracking number

	// Installation
	installDate: Date
	installedBy?: string
	installCost?: number
	purchaseDate?: Date
	purchasePrice?: number
	supplier?: string

	// Vendor details
	vendor?: {
		name: string
		contactPerson?: string
		phone?: string
		email?: string
		website?: string
		address?: string
		purchaseOrderNumber?: string
		invoiceNumber?: string
		warrantyContact?: {
			phone?: string
			email?: string
		}
	}

	// Cost of ownership
	costTracking?: {
		initialPurchase: number
		installation: number
		totalServiceCosts: number // Sum of all service history costs
		totalPartsCosts: number // Sum of all parts replacement costs
		annualMaintenanceCost?: number // Average annual maintenance
		estimatedAnnualOperatingCost?: number // Energy, consumables
		totalCostOfOwnership: number // Sum of all costs
		lastUpdated: Date
	}

	// Operational status
	operationalStatus: 'operational' | 'maintenance' | 'broken' | 'retired'
	condition?: 'excellent' | 'good' | 'fair' | 'poor'

	// Warranty relationship
	warrantyId?: string // Link to Warranty
	warrantyStatus?: 'in_warranty' | 'expired' | 'no_warranty'
	warrantyExpiryDate?: Date

	// Service agreement
	hasServiceAgreement: boolean
	serviceAgreementId?: string // Link to Contract
	serviceProvider?: string
	serviceStatus?: 'active' | 'expired' | 'none'

	// Service schedule
	serviceInterval?: number // Days between services
	lastServiceDate?: Date
	nextServiceDate?: Date
	serviceHistory: ServiceRecord[]

	// Expected lifecycle
	expectedLifespanYears?: number
	expectedReplacementDate?: Date

	// Documentation
	documents: AssetDocument[]
	photos?: AssetDocument[]

	// Product information & links
	manufacturerLinks?: {
		website?: string
		supportPage?: string
		manualUrl?: string
		warrantyUrl?: string
		partsUrl?: string
	}
	productDatasheetUrl?: string

	// Knowledge base
	commonIssues?: CommonIssue[]

	// Notes
	notes?: string
	specifications?: Record<string, string> // Key-value pairs for specs

	// Metadata
	createdAt: Date
	updatedAt: Date
	createdBy: string
}

export interface CommonIssue {
	id: string
	title: string
	description: string
	symptoms: string[]
	possibleCauses: string[]
	solutions: string[]
	severity: 'low' | 'medium' | 'high' | 'critical'
	frequency: 'rare' | 'occasional' | 'common' | 'frequent'
	estimatedCost?: {
		min: number
		max: number
	}
	partsNeeded?: string[]
	relatedServiceRecordIds?: string[]
	preventiveMeasures?: string[]
	addedBy: string
	addedAt: Date
}

export interface ServiceRecord {
	id: string
	serviceDate: Date
	serviceType: 'routine' | 'repair' | 'inspection' | 'emergency' | 'installation' | 'replacement'
	servicedBy: string // Company/technician name
	description: string
	issuesFound?: string[]
	partsReplaced?: {
		part: string
		partNumber?: string
		cost?: number
	}[]
	laborCost?: number
	totalCost?: number
	workOrderId?: string // Link to WorkOrder if applicable
	nextServiceDate?: Date
	warrantyWork: boolean // Was this covered by warranty?
	documents?: AssetDocument[]
	notes?: string
	performedBy: string // User ID
	createdAt: Date
}

export interface AssetDocument {
	id: string
	type: 'manual' | 'warranty' | 'invoice' | 'service_report' | 'photo' | 'specification' | 'other'
	name: string
	url: string // R2 URL
	uploadedAt: Date
	uploadedBy: string
}

// Vendors
export interface Vendor {
	id: string

	// Registration status
	registered: boolean // true = global vendor, false = management company scoped
	managementCompanyId?: string // Only for unregistered vendors

	// Basic information
	name: string
	businessName?: string // Legal business name
	logo?: string // URL to logo
	description?: string

	// Vendor type
	vendorType: 'contractor' | 'supplier' | 'service_provider' | 'consultant' | 'maintenance' | 'other'
	categories: VendorCategory[] // Multiple categories they serve

	// Contact information
	contactInfo: {
		primaryContact?: string
		phone?: string
		email?: string
		website?: string
		address?: {
			street?: string
			city?: string
			province?: string
			postalCode?: string
			country: string
		}
	}

	// Business details (for registered vendors)
	businessDetails?: {
		taxId?: string
		businessRegistrationNumber?: string
		yearEstablished?: number
		numberOfEmployees?: number
		operatingHours?: string
		emergencyService?: boolean
		emergencyPhone?: string
	}

	// Services & capabilities
	servicesOffered: string[]
	specializations?: string[]
	serviceAreas?: string[] // Geographic areas they serve

	// Certifications & credentials
	certifications?: {
		name: string
		issuingBody: string
		number?: string
		issueDate?: Date
		expiryDate?: Date
		verified: boolean
	}[]
	licenses?: {
		type: string
		number: string
		issueDate?: Date
		expiryDate?: Date
		verified: boolean
	}[]
	insurance?: {
		type: 'liability' | 'workers_comp' | 'professional' | 'other'
		provider: string
		policyNumber?: string
		coverage: number
		expiryDate?: Date
		verified: boolean
	}[]

	// Ratings & reviews
	rating?: {
		average: number // 0-5
		totalReviews: number
		breakdown: {
			quality: number
			timeliness: number
			communication: number
			value: number
		}
	}
	reviews?: VendorReview[]

	// Financial
	paymentTerms?: string
	preferredPaymentMethods?: string[]
	currency?: string

	// Service history
	totalJobsCompleted?: number
	totalPropertiesServed?: number
	activeContracts?: number

	// Status
	status: 'active' | 'inactive' | 'suspended' | 'pending_verification'
	verified: boolean // Has the management company verified this vendor?
	featured?: boolean // Featured vendor in directory

	// RFQ settings
	acceptsRFQ: boolean
	rfqResponseTime?: number // Average hours to respond
	minimumJobValue?: number

	// Documents
	documents?: VendorDocument[]

	// Internal notes (not visible to vendor)
	internalNotes?: string
	tags?: string[]

	// Metadata
	createdAt: Date
	updatedAt: Date
	createdBy: string
	lastContactedAt?: Date
}

export type VendorCategory =
	| 'hvac'
	| 'plumbing'
	| 'electrical'
	| 'pool_maintenance'
	| 'landscaping'
	| 'cleaning'
	| 'pest_control'
	| 'security'
	| 'appliance_repair'
	| 'carpentry'
	| 'painting'
	| 'roofing'
	| 'general_contractor'
	| 'property_management'
	| 'legal'
	| 'accounting'
	| 'insurance'
	| 'supplies'
	| 'other'

export interface VendorReview {
	id: string
	vendorId: string
	propertyId: string
	workOrderId?: string
	projectId?: string

	// Ratings
	overallRating: number // 1-5
	qualityRating: number
	timelinessRating: number
	communicationRating: number
	valueRating: number

	// Review content
	title?: string
	comment?: string
	photos?: string[]

	// Response
	vendorResponse?: {
		comment: string
		respondedAt: Date
		respondedBy: string
	}

	// Status
	verified: boolean // Was this from actual completed work?
	helpful?: number // How many found this helpful

	// Metadata
	reviewedBy: string
	reviewedAt: Date
}

export interface VendorDocument {
	id: string
	type: 'license' | 'insurance' | 'certification' | 'contract' | 'portfolio' | 'reference' | 'other'
	name: string
	url: string
	expiryDate?: Date
	verified: boolean
	uploadedAt: Date
	uploadedBy: string
}

// Request for Quote (RFQ)
export interface RFQ {
	id: string
	rfqNumber: string // User-friendly reference number

	// Request details
	propertyId: string
	title: string
	description: string
	category: VendorCategory
	urgency: 'low' | 'medium' | 'high' | 'emergency'

	// Scope
	serviceType: 'one_time' | 'recurring' | 'project' | 'contract'
	startDate?: Date
	endDate?: Date
	budget?: {
		min?: number
		max?: number
		currency: string
	}

	// Requirements
	requirements?: string[]
	specifications?: Record<string, string>
	documents?: RFQDocument[]
	photos?: string[]

	// Site visit
	siteVisitRequired: boolean
	preferredVisitDate?: Date

	// Vendors
	invitedVendors: string[] // Vendor IDs
	responses: RFQResponse[]

	// Timeline
	responseDeadline?: Date
	decisionDate?: Date

	// Status
	status: 'draft' | 'published' | 'reviewing' | 'awarded' | 'cancelled' | 'expired'
	awardedTo?: string // Vendor ID

	// Metadata
	createdBy: string
	createdAt: Date
	updatedAt: Date
	publishedAt?: Date
}

export interface RFQResponse {
	id: string
	rfqId: string
	vendorId: string

	// Response
	responseDate: Date
	estimatedCost: number
	currency: string
	breakdown?: {
		item: string
		description?: string
		quantity?: number
		unitCost?: number
		totalCost: number
	}[]

	// Timeline
	estimatedStartDate?: Date
	estimatedCompletionDate?: Date
	estimatedDuration?: number // Days

	// Proposal
	proposalSummary: string
	methodology?: string
	materials?: string[]
	equipment?: string[]
	certifications?: string[]
	references?: {
		client: string
		project: string
		contactInfo?: string
	}[]

	// Terms
	paymentTerms?: string
	warrantyTerms?: string
	cancellationPolicy?: string

	// Documents
	documents?: RFQDocument[]

	// Status
	status: 'pending' | 'accepted' | 'rejected' | 'withdrawn'
	notes?: string

	// Metadata
	submittedBy: string
	submittedAt: Date
	reviewedAt?: Date
	reviewedBy?: string
}

export interface RFQDocument {
	id: string
	type: 'specification' | 'drawing' | 'photo' | 'proposal' | 'contract' | 'other'
	name: string
	url: string
	uploadedAt: Date
	uploadedBy: string
}

// Permissions
export type PermissionType = 
	| 'view_property'
	| 'view_invoices'
	| 'view_contracts'
	| 'submit_work_orders'
	| 'modify_services'
	| 'manage_permissions'
	| 'approve_service_changes'
	| 'manage_contracts'
	| 'export_reports';

export interface UserPermission {
	id: string
	propertyId: string
	userId: string
	
	// Single permission
	permission: PermissionType
	
	// Time-based validity
	notBefore?: Date  // Permission becomes active (null = immediate or contract-based)
	notAfter?: Date   // Permission expires (null = permanent or contract-based)
	
	// Contract-based permissions
	contractId?: string  // If set, permission follows contract start/end dates
	                     // notBefore/notAfter override contract dates if provided
	
	// Audit trail
	grantedBy: string
	grantedAt: Date
	revokedBy?: string
	revokedAt?: Date
	
	// Metadata
	notes?: string
	createdAt: Date
	updatedAt: Date
}

// Community
export interface Announcement {
	id: string
	title: string
	content: string // Rich text/HTML
	priority: 'low' | 'normal' | 'high' | 'urgent'
	
	// Targeting
	targetAudience: 'all' | 'owners' | 'agents' | 'specific'
	targetProperties?: string[] // If specific
	
	// Dates
	publishDate: Date
	expiryDate?: Date
	
	// Tracking
	readBy: ReadReceipt[]
	
	// Files
	attachments?: string[] // R2 URLs
	
	createdBy: string
	createdAt: Date
	updatedAt: Date
}

export interface ReadReceipt {
	userId: string
	readAt: Date
}

// Audit & Logging
export interface AuditLog {
	id: string
	userId: string
	action: string
	entityType: string
	entityId: string
	changes?: AuditChanges
	ipAddress: string
	userAgent: string
	timestamp: Date
}

// Application State
export interface AppState {
	// User & Auth
	user: User | null
	isAuthenticated: boolean
	authMethods: UserAuthentication[]
	
	// Properties
	currentProperty: Property | null
	properties: Property[]
	
	// UI State
	sidebarCollapsed: boolean
	theme: 'light' | 'dark' | 'system'
	
	// Loading states
	isLoading: boolean
	error: string | null
}

// API Response Types
export interface ApiResponse<T> {
	data: T
	success: boolean
	message?: string
	errors?: string[]
}

export interface PaginatedResponse<T> {
	data: T[]
	total: number
	page: number
	limit: number
	hasNextPage: boolean
	hasPreviousPage: boolean
}

// User Invitation System
export type InvitationStatus = 'sent' | 'accepted' | 'expired' | 'cancelled'
export type InvitationRole = 'owner' | 'agent' | 'family' | 'guest'

export interface UserInvitation {
	id: string
	email: string
	role: InvitationRole
	propertyIds: string[]
	invitedBy: string // User ID of the admin who sent the invitation
	message?: string // Optional personal message
	status: InvitationStatus
	token: string // Unique token for the invitation link
	expiresAt: Date // 7 days from creation
	sentAt: Date
	acceptedAt?: Date
	createdAt: Date
	updatedAt: Date
}

export interface InvitationAcceptance {
	token: string
	userData: {
		name: string
		phone?: string
		preferredLanguage: 'en' | 'th'
	}
	authMethod: {
		type: 'passkey' | 'google' | 'microsoft' | 'password'
		credential?: AuthCredential
	}
}

// Account Recovery System
export type RecoveryStatus = 'initiated' | 'pending_approval' | 'approved' | 'completed' | 'expired' | 'rejected'
export type RecoveryMethod = 'security_questions' | 'admin_approval'

export interface SecurityQuestion {
	id: string
	question: string
	category: 'personal' | 'property' | 'service'
}

export interface AccountRecovery {
	id: string
	userId: string
	email: string
	recoveryMethod: RecoveryMethod
	status: RecoveryStatus
	token: string // Unique token for recovery link
	securityQuestions?: {
		questionId: string
		question: string
		answer: string // Encrypted/hashed
	}[]
	adminNotes?: string
	requestReason: string
	ipAddress: string
	userAgent: string
	expiresAt: Date // 24 hours from creation
	createdAt: Date
	approvedAt?: Date
	completedAt?: Date
	approvedBy?: string // Admin user ID
}

export interface RecoveryRequest {
	email: string
	recoveryMethod: RecoveryMethod
	reason: string
	securityAnswers?: { questionId: string; answer: string }[]
}

export interface RecoveryCompletion {
	token: string
	newAuthMethod: {
		type: 'passkey' | 'google' | 'microsoft' | 'password'
		credential?: AuthCredential
	}
}

// Property Rental Status Management
export type RentalConversionStatus = 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'completed'

export interface RentalConversionRequest {
	id: string
	propertyId: string
	requestedBy: string // User ID
	currentStatus: 'rental' | 'non-rental'
	targetStatus: 'rental' | 'non-rental'
	status: RentalConversionStatus
	
	// Required information
	agentDetails: {
		agentId?: string
		agentName: string
		agentEmail: string
		agentPhone: string
		commissionRate: number
	}
	emergencyContacts: {
		name: string
		relationship: string
		phone: string
		email: string
	}[]
	rentalPlatforms: string[] // Airbnb, Booking.com, etc.
	expectedOccupancyRate: number // percentage
	
	// Documents
	documents: {
		id: string
		type: 'contract' | 'insurance' | 'license' | 'other'
		fileName: string
		uploadedAt: Date
		url: string
	}[]
	
	// Admin fields
	adminNotes?: string
	reviewedBy?: string
	effectiveDate?: Date
	proRatedFee?: number
	
	createdAt: Date
	updatedAt: Date
	submittedAt?: Date
	approvedAt?: Date
	completedAt?: Date
}

// Calendar & Scheduling
export type CalendarEventCategory =
	| 'task_due'           // Task due dates
	| 'task_alert'         // Task alert reminders
	| 'warranty_expiry'    // Warranty expiration dates
	| 'service_renewal'    // Service agreement renewals
	| 'asset_maintenance'  // Asset scheduled maintenance
	| 'contract_renewal'   // Contract renewal dates
	| 'contract_expiry'    // Contract expiration dates
	| 'community_event'    // Community scheduled events
	| 'inspection'         // Property inspections
	| 'payment_due'        // Payment due dates

export interface CalendarEvent {
	id: string
	category: CalendarEventCategory
	title: string
	description?: string
	date: Date
	endDate?: Date  // For multi-day events
	allDay?: boolean

	// Urgency
	priority?: 'low' | 'medium' | 'high' | 'urgent'
	daysUntil?: number  // Computed field

	// Related entities
	propertyId?: string
	relatedId: string  // ID of task, warranty, asset, contract, etc.
	relatedType: 'task' | 'warranty' | 'asset' | 'contract' | 'service' | 'community'

	// Status
	status?: 'upcoming' | 'today' | 'overdue' | 'completed' | 'cancelled'

	// Actions
	actionUrl?: string  // Navigate to related item
	actionLabel?: string  // "View Task", "Renew Contract", etc.

	// Metadata
	createdAt: Date
	updatedAt: Date
}

export interface CalendarFilters {
	propertyId?: string | 'all'
	categories?: CalendarEventCategory[]
	dateRange?: {
		start: Date
		end: Date
	}
	status?: CalendarEvent['status'][]
	priority?: CalendarEvent['priority'][]
}

export type CalendarViewMode = 'month' | 'week' | 'day' | 'agenda'