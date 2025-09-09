export const typeDefs = `
	scalar Date

	# Enums
	enum PropertyType {
		HOUSE
		APARTMENT
		ROW_HOUSE
	}

	enum PropertyStatus {
		ACTIVE
		INACTIVE
		MAINTENANCE
	}

	enum UserRole {
		OWNER
		AGENT
		ADMIN
		FAMILY
	}

	enum WorkOrderPriority {
		LOW
		NORMAL
		URGENT
		DANGEROUS
	}

	enum WorkOrderStatus {
		DRAFT
		SUBMITTED
		ACKNOWLEDGED
		IN_PROGRESS
		COMPLETED
		CANCELLED
	}

	# Core Types
	type Tenant {
		id: ID!
		domain: String!
		name: String!
		createdAt: Date!
	}

	type User {
		id: ID!
		email: String!
		name: String!
		role: UserRole!
		tenantId: String!
		properties: [Property!]!
		createdAt: Date!
		updatedAt: Date!
	}

	type PropertySpecifications {
		bedrooms: Int!
		bathrooms: Int!
		maxOccupancy: Int!
		internalSqm: Float!
		plotSizeSqm: Float!
	}

	type Property {
		id: ID!
		displayName: String!
		type: PropertyType!
		status: PropertyStatus!
		specifications: PropertySpecifications!
		description: String
		tenantId: String!
		owner: User
		agents: [User!]!
		workOrders: [WorkOrder!]!
		recentWorkOrders(limit: Int = 5): [WorkOrder!]!
		createdAt: Date!
		updatedAt: Date!
	}

	type WorkOrder {
		id: ID!
		referenceNumber: String!
		propertyId: String!
		title: String!
		description: String!
		priority: WorkOrderPriority!
		status: WorkOrderStatus!
		submittedBy: User!
		property: Property!
		createdAt: Date!
		updatedAt: Date!
	}

	# Dashboard Types
	type PropertyDashboard {
		property: Property!
		recentWorkOrders: [WorkOrder!]!
		workOrdersCount: Int!
		stats: PropertyStats!
	}

	type PropertyStats {
		totalWorkOrders: Int!
		openWorkOrders: Int!
		completedWorkOrders: Int!
	}

	# Input Types
	input WorkOrderInput {
		propertyId: String!
		title: String!
		description: String!
		priority: WorkOrderPriority!
	}

	# Root Types
	type Query {
		# Current user
		me: User

		# Properties
		property(id: ID!): Property
		properties: [Property!]!
		
		# Dashboard
		propertyDashboard(propertyId: ID!): PropertyDashboard!
		
		# Work Orders
		workOrder(id: ID!): WorkOrder
		workOrders(propertyId: String): [WorkOrder!]!
	}

	type Mutation {
		# Work Orders
		submitWorkOrder(input: WorkOrderInput!): WorkOrder!
		updateWorkOrderStatus(id: ID!, status: WorkOrderStatus!): WorkOrder!
	}

	type Subscription {
		# Real-time property updates
		propertyUpdated(propertyId: ID!): PropertyUpdateNotification!
		workOrderStatusChanged(propertyId: ID!): WorkOrder!
	}

	type PropertyUpdateNotification {
		propertyId: ID!
		type: String!
		message: String!
		timestamp: Date!
	}
`