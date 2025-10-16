/* eslint-disable */
export type Maybe<T> = T | null;
export type InputMaybe<T> = T | null | undefined;
export type Exact<T extends { [key: string]: unknown }> = {
  [K in keyof T]: T[K];
};
export type MakeOptional<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]?: Maybe<T[SubKey]>;
};
export type MakeMaybe<T, K extends keyof T> = Omit<T, K> & {
  [SubKey in K]: Maybe<T[SubKey]>;
};
export type MakeEmpty<
  T extends { [key: string]: unknown },
  K extends keyof T,
> = { [_ in K]?: never };
export type Incremental<T> =
  | T
  | {
      [P in keyof T]?: P extends " $fragmentName" | "__typename" ? T[P] : never;
    };
/** All built-in and custom scalars, mapped to their actual values */
export type Scalars = {
  ID: { input: string; output: string };
  String: { input: string; output: string };
  Boolean: { input: boolean; output: boolean };
  Int: { input: number; output: number };
  Float: { input: number; output: number };
  Date: { input: any; output: any };
  JSON: { input: any; output: any };
  Upload: { input: any; output: any };
};

export type Announcement = {
  __typename?: "Announcement";
  attachments?: Maybe<Array<Scalars["String"]["output"]>>;
  author: User;
  category: AnnouncementCategory;
  content: Scalars["String"]["output"];
  createdAt: Scalars["Date"]["output"];
  expiryDate?: Maybe<Scalars["Date"]["output"]>;
  id: Scalars["ID"]["output"];
  priority: AnnouncementPriority;
  publishedDate?: Maybe<Scalars["Date"]["output"]>;
  readBy: Array<Scalars["String"]["output"]>;
  scheduledDate?: Maybe<Scalars["Date"]["output"]>;
  targetAudience: Array<Scalars["String"]["output"]>;
  title: Scalars["String"]["output"];
  updatedAt: Scalars["Date"]["output"];
};

export enum AnnouncementCategory {
  Billing = "BILLING",
  Community = "COMMUNITY",
  Emergency = "EMERGENCY",
  Event = "EVENT",
  General = "GENERAL",
  Maintenance = "MAINTENANCE",
  Service = "SERVICE",
}

export type AnnouncementCreateInput = {
  attachments?: InputMaybe<Array<Scalars["Upload"]["input"]>>;
  category: AnnouncementCategory;
  content: Scalars["String"]["input"];
  expiryDate?: InputMaybe<Scalars["Date"]["input"]>;
  priority: AnnouncementPriority;
  scheduledDate?: InputMaybe<Scalars["Date"]["input"]>;
  targetAudience: Array<Scalars["String"]["input"]>;
  title: Scalars["String"]["input"];
};

export enum AnnouncementPriority {
  High = "HIGH",
  Low = "LOW",
  Normal = "NORMAL",
  Urgent = "URGENT",
}

export type Asset = {
  __typename?: "Asset";
  category: AssetCategory;
  commonIssues: Array<AssetCommonIssue>;
  createdAt: Scalars["Date"]["output"];
  id: Scalars["ID"]["output"];
  installDate?: Maybe<Scalars["Date"]["output"]>;
  lastServiceDate?: Maybe<Scalars["Date"]["output"]>;
  location?: Maybe<Scalars["String"]["output"]>;
  manuals: Array<AssetDocument>;
  manufacturer?: Maybe<Scalars["String"]["output"]>;
  model?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  nextServiceDate?: Maybe<Scalars["Date"]["output"]>;
  notes?: Maybe<Scalars["String"]["output"]>;
  operationalStatus: AssetOperationalStatus;
  photos: Array<Scalars["String"]["output"]>;
  property: Property;
  propertyId: Scalars["String"]["output"];
  purchaseDate?: Maybe<Scalars["Date"]["output"]>;
  purchasePrice?: Maybe<Scalars["Float"]["output"]>;
  serialNumber?: Maybe<Scalars["String"]["output"]>;
  serviceAgreements?: Maybe<Array<Scalars["String"]["output"]>>;
  serviceHistory: Array<AssetServiceRecord>;
  specifications?: Maybe<Scalars["JSON"]["output"]>;
  totalServiceCost: Scalars["Float"]["output"];
  updatedAt: Scalars["Date"]["output"];
  vendor?: Maybe<Vendor>;
  vendorId?: Maybe<Scalars["String"]["output"]>;
  warranty?: Maybe<Warranty>;
  warrantyId?: Maybe<Scalars["String"]["output"]>;
};

export enum AssetCategory {
  Appliance = "APPLIANCE",
  Electrical = "ELECTRICAL",
  Electronics = "ELECTRONICS",
  Furniture = "FURNITURE",
  Hvac = "HVAC",
  Landscaping = "LANDSCAPING",
  Other = "OTHER",
  Plumbing = "PLUMBING",
  PoolEquipment = "POOL_EQUIPMENT",
  Security = "SECURITY",
  Structural = "STRUCTURAL",
}

export type AssetCommonIssue = {
  __typename?: "AssetCommonIssue";
  addedAt: Scalars["Date"]["output"];
  assetId: Scalars["String"]["output"];
  causes: Array<Scalars["String"]["output"]>;
  estimatedCost?: Maybe<Scalars["Float"]["output"]>;
  id: Scalars["ID"]["output"];
  issue: Scalars["String"]["output"];
  preventiveMeasures?: Maybe<Array<Scalars["String"]["output"]>>;
  solutions: Array<Scalars["String"]["output"]>;
  symptoms: Array<Scalars["String"]["output"]>;
  urgency?: Maybe<Scalars["String"]["output"]>;
};

export type AssetCommonIssueInput = {
  assetId: Scalars["ID"]["input"];
  causes: Array<Scalars["String"]["input"]>;
  estimatedCost?: InputMaybe<Scalars["Float"]["input"]>;
  issue: Scalars["String"]["input"];
  preventiveMeasures?: InputMaybe<Array<Scalars["String"]["input"]>>;
  solutions: Array<Scalars["String"]["input"]>;
  symptoms: Array<Scalars["String"]["input"]>;
  urgency?: InputMaybe<Scalars["String"]["input"]>;
};

export type AssetCreateInput = {
  category: AssetCategory;
  installDate?: InputMaybe<Scalars["Date"]["input"]>;
  location?: InputMaybe<Scalars["String"]["input"]>;
  manufacturer?: InputMaybe<Scalars["String"]["input"]>;
  model?: InputMaybe<Scalars["String"]["input"]>;
  name: Scalars["String"]["input"];
  notes?: InputMaybe<Scalars["String"]["input"]>;
  operationalStatus: AssetOperationalStatus;
  propertyId: Scalars["ID"]["input"];
  purchaseDate?: InputMaybe<Scalars["Date"]["input"]>;
  purchasePrice?: InputMaybe<Scalars["Float"]["input"]>;
  serialNumber?: InputMaybe<Scalars["String"]["input"]>;
  specifications?: InputMaybe<Scalars["JSON"]["input"]>;
  vendorId?: InputMaybe<Scalars["ID"]["input"]>;
  warrantyId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type AssetDocument = {
  __typename?: "AssetDocument";
  id: Scalars["ID"]["output"];
  name: Scalars["String"]["output"];
  type: Scalars["String"]["output"];
  uploadedAt: Scalars["Date"]["output"];
  url: Scalars["String"]["output"];
};

export enum AssetOperationalStatus {
  Decommissioned = "DECOMMISSIONED",
  NeedsMaintenance = "NEEDS_MAINTENANCE",
  Operational = "OPERATIONAL",
  OutOfService = "OUT_OF_SERVICE",
}

export type AssetServiceRecord = {
  __typename?: "AssetServiceRecord";
  assetId: Scalars["String"]["output"];
  cost: Scalars["Float"]["output"];
  createdAt: Scalars["Date"]["output"];
  date: Scalars["Date"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  nextServiceDue?: Maybe<Scalars["Date"]["output"]>;
  notes?: Maybe<Scalars["String"]["output"]>;
  partsReplaced?: Maybe<Array<Scalars["String"]["output"]>>;
  technicianName?: Maybe<Scalars["String"]["output"]>;
  vendor?: Maybe<Vendor>;
  vendorId?: Maybe<Scalars["String"]["output"]>;
  wasWarrantyWork: Scalars["Boolean"]["output"];
};

export type AssetServiceRecordInput = {
  assetId: Scalars["ID"]["input"];
  cost: Scalars["Float"]["input"];
  date: Scalars["Date"]["input"];
  description: Scalars["String"]["input"];
  nextServiceDue?: InputMaybe<Scalars["Date"]["input"]>;
  notes?: InputMaybe<Scalars["String"]["input"]>;
  partsReplaced?: InputMaybe<Array<Scalars["String"]["input"]>>;
  technicianName?: InputMaybe<Scalars["String"]["input"]>;
  vendorId?: InputMaybe<Scalars["ID"]["input"]>;
  wasWarrantyWork?: InputMaybe<Scalars["Boolean"]["input"]>;
};

export enum AuthMethod {
  MagicLink = "MAGIC_LINK",
  OauthGoogle = "OAUTH_GOOGLE",
  OauthMicrosoft = "OAUTH_MICROSOFT",
  Passkey = "PASSKEY",
  Password = "PASSWORD",
}

export type AuthMethodRecord = {
  __typename?: "AuthMethodRecord";
  createdAt: Scalars["Date"]["output"];
  credentialId?: Maybe<Scalars["String"]["output"]>;
  deviceName?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  lastUsedAt?: Maybe<Scalars["Date"]["output"]>;
  method: AuthMethod;
  userId: Scalars["String"]["output"];
};

export type AuthResponse = {
  __typename?: "AuthResponse";
  session: Session;
  token: Scalars["String"]["output"];
  user: User;
};

export type BudgetRange = {
  __typename?: "BudgetRange";
  currency: Scalars["String"]["output"];
  max?: Maybe<Scalars["Float"]["output"]>;
  min?: Maybe<Scalars["Float"]["output"]>;
};

export type CalendarEvent = {
  __typename?: "CalendarEvent";
  color: Scalars["String"]["output"];
  date: Scalars["Date"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  endDate?: Maybe<Scalars["Date"]["output"]>;
  icon: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  propertyId?: Maybe<Scalars["String"]["output"]>;
  relatedId?: Maybe<Scalars["String"]["output"]>;
  title: Scalars["String"]["output"];
  type: Scalars["String"]["output"];
  urgency?: Maybe<Scalars["String"]["output"]>;
};

export type CalendarEventFilterInput = {
  dateFrom: Scalars["Date"]["input"];
  dateTo: Scalars["Date"]["input"];
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
  types?: InputMaybe<Array<Scalars["String"]["input"]>>;
};

export type ChecklistItem = {
  __typename?: "ChecklistItem";
  completed: Scalars["Boolean"]["output"];
  id: Scalars["ID"]["output"];
  order: Scalars["Int"]["output"];
  text: Scalars["String"]["output"];
};

export type ChecklistItemInput = {
  completed: Scalars["Boolean"]["input"];
  order: Scalars["Int"]["input"];
  text: Scalars["String"]["input"];
};

export type Contract = {
  __typename?: "Contract";
  autoRenew: Scalars["Boolean"]["output"];
  createdAt: Scalars["Date"]["output"];
  currency?: Maybe<Scalars["String"]["output"]>;
  description?: Maybe<Scalars["String"]["output"]>;
  documents: Array<ContractDocument>;
  endDate?: Maybe<Scalars["Date"]["output"]>;
  id: Scalars["ID"]["output"];
  notes?: Maybe<Scalars["String"]["output"]>;
  parties: Array<ContractParty>;
  property?: Maybe<Property>;
  propertyId?: Maybe<Scalars["String"]["output"]>;
  renewalDate?: Maybe<Scalars["Date"]["output"]>;
  startDate: Scalars["Date"]["output"];
  status: ContractStatus;
  terms?: Maybe<Scalars["String"]["output"]>;
  title: Scalars["String"]["output"];
  type: ContractType;
  updatedAt: Scalars["Date"]["output"];
  value?: Maybe<Scalars["Float"]["output"]>;
};

export type ContractCreateInput = {
  autoRenew?: InputMaybe<Scalars["Boolean"]["input"]>;
  currency?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  endDate?: InputMaybe<Scalars["Date"]["input"]>;
  notes?: InputMaybe<Scalars["String"]["input"]>;
  parties: Array<ContractPartyInput>;
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
  startDate: Scalars["Date"]["input"];
  terms?: InputMaybe<Scalars["String"]["input"]>;
  title: Scalars["String"]["input"];
  type: ContractType;
  value?: InputMaybe<Scalars["Float"]["input"]>;
};

export type ContractDocument = {
  __typename?: "ContractDocument";
  id: Scalars["ID"]["output"];
  name: Scalars["String"]["output"];
  uploadedAt: Scalars["Date"]["output"];
  url: Scalars["String"]["output"];
};

export type ContractParty = {
  __typename?: "ContractParty";
  email?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  phone?: Maybe<Scalars["String"]["output"]>;
  role: Scalars["String"]["output"];
};

export type ContractPartyInput = {
  email?: InputMaybe<Scalars["String"]["input"]>;
  name: Scalars["String"]["input"];
  phone?: InputMaybe<Scalars["String"]["input"]>;
  role: Scalars["String"]["input"];
};

export enum ContractStatus {
  Active = "ACTIVE",
  Draft = "DRAFT",
  Expired = "EXPIRED",
  Pending = "PENDING",
  Renewed = "RENEWED",
  Terminated = "TERMINATED",
}

export enum ContractType {
  MaintenanceAgreement = "MAINTENANCE_AGREEMENT",
  ManagementAgreement = "MANAGEMENT_AGREEMENT",
  Other = "OTHER",
  RentalAgreement = "RENTAL_AGREEMENT",
  ServiceContract = "SERVICE_CONTRACT",
  VendorContract = "VENDOR_CONTRACT",
}

export type GeoCoordinates = {
  __typename?: "GeoCoordinates";
  lat: Scalars["Float"]["output"];
  lng: Scalars["Float"]["output"];
};

export type Invoice = {
  __typename?: "Invoice";
  createdAt: Scalars["Date"]["output"];
  currency: Scalars["String"]["output"];
  dueDate: Scalars["Date"]["output"];
  id: Scalars["ID"]["output"];
  invoiceNumber: Scalars["String"]["output"];
  issuedDate: Scalars["Date"]["output"];
  lineItems: Array<InvoiceLineItem>;
  notes?: Maybe<Scalars["String"]["output"]>;
  paidDate?: Maybe<Scalars["Date"]["output"]>;
  pdfUrl?: Maybe<Scalars["String"]["output"]>;
  periodEnd: Scalars["Date"]["output"];
  periodStart: Scalars["Date"]["output"];
  property: Property;
  propertyId: Scalars["String"]["output"];
  status: InvoiceStatus;
  subtotal: Scalars["Float"]["output"];
  taxAmount: Scalars["Float"]["output"];
  totalAmount: Scalars["Float"]["output"];
  updatedAt: Scalars["Date"]["output"];
};

export type InvoiceFilterInput = {
  dateFrom?: InputMaybe<Scalars["Date"]["input"]>;
  dateTo?: InputMaybe<Scalars["Date"]["input"]>;
  status?: InputMaybe<InvoiceStatus>;
};

export type InvoiceLineItem = {
  __typename?: "InvoiceLineItem";
  amount: Scalars["Float"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  metadata?: Maybe<Scalars["JSON"]["output"]>;
  quantity: Scalars["Float"]["output"];
  serviceId?: Maybe<Scalars["String"]["output"]>;
  unitPrice: Scalars["Float"]["output"];
};

export enum InvoiceStatus {
  Cancelled = "CANCELLED",
  Draft = "DRAFT",
  Issued = "ISSUED",
  Overdue = "OVERDUE",
  Paid = "PAID",
  Refunded = "REFUNDED",
  Sent = "SENT",
}

export type LogoutResponse = {
  __typename?: "LogoutResponse";
  success: Scalars["Boolean"]["output"];
};

export type MagicLinkResponse = {
  __typename?: "MagicLinkResponse";
  cooldownSeconds?: Maybe<Scalars["Int"]["output"]>;
  message: Scalars["String"]["output"];
  success: Scalars["Boolean"]["output"];
};

export type Mutation = {
  __typename?: "Mutation";
  addAssetCommonIssue: AssetCommonIssue;
  addAssetServiceRecord: AssetServiceRecord;
  authenticateOAuth: AuthResponse;
  createAnnouncement: Announcement;
  createAsset: Asset;
  createContract: Contract;
  createProject: Project;
  createProjectTask: ProjectTask;
  createQuotation: Quotation;
  createRFQ: Rfq;
  createVendor: Vendor;
  createWarranty: Warranty;
  createWorkOrder: WorkOrder;
  fileWarrantyClaim: WarrantyClaim;
  generateInvoicePDF: Scalars["String"]["output"];
  grantPermission: Permission;
  logout: LogoutResponse;
  markAnnouncementRead: Announcement;
  markInvoicePaid: Invoice;
  rateServiceEvent: ServiceEvent;
  registerPasskey: AuthMethodRecord;
  requestMagicLink: MagicLinkResponse;
  revokePermission: Scalars["Boolean"]["output"];
  submitVendorReview: VendorReview;
  subscribeToService: PropertyService;
  unsubscribeFromService: PropertyService;
  updateContract: Contract;
  updateProjectTask: ProjectTask;
  updateProperty: Property;
  updateQuotationStatus: Quotation;
  updateTaskAlerts: ProjectTask;
  updateTaskChecklist: ProjectTask;
  updateWorkOrderStatus: WorkOrder;
  uploadPropertyImage: PropertyImage;
  uploadWorkOrderImage: Scalars["String"]["output"];
};

export type MutationAddAssetCommonIssueArgs = {
  input: AssetCommonIssueInput;
};

export type MutationAddAssetServiceRecordArgs = {
  input: AssetServiceRecordInput;
};

export type MutationAuthenticateOAuthArgs = {
  input: OAuthInput;
};

export type MutationCreateAnnouncementArgs = {
  input: AnnouncementCreateInput;
};

export type MutationCreateAssetArgs = {
  input: AssetCreateInput;
};

export type MutationCreateContractArgs = {
  input: ContractCreateInput;
};

export type MutationCreateProjectArgs = {
  input: ProjectCreateInput;
};

export type MutationCreateProjectTaskArgs = {
  input: ProjectTaskCreateInput;
};

export type MutationCreateQuotationArgs = {
  input: QuotationCreateInput;
};

export type MutationCreateRfqArgs = {
  input: RfqCreateInput;
};

export type MutationCreateVendorArgs = {
  input: VendorCreateInput;
};

export type MutationCreateWarrantyArgs = {
  input: WarrantyCreateInput;
};

export type MutationCreateWorkOrderArgs = {
  input: WorkOrderCreateInput;
};

export type MutationFileWarrantyClaimArgs = {
  input: WarrantyClaimInput;
};

export type MutationGenerateInvoicePdfArgs = {
  id: Scalars["ID"]["input"];
};

export type MutationGrantPermissionArgs = {
  input: PermissionGrantInput;
};

export type MutationMarkAnnouncementReadArgs = {
  id: Scalars["ID"]["input"];
};

export type MutationMarkInvoicePaidArgs = {
  id: Scalars["ID"]["input"];
  paidDate: Scalars["Date"]["input"];
};

export type MutationRateServiceEventArgs = {
  comment?: InputMaybe<Scalars["String"]["input"]>;
  id: Scalars["ID"]["input"];
  rating: Scalars["Float"]["input"];
};

export type MutationRegisterPasskeyArgs = {
  input: PasskeyRegistrationInput;
};

export type MutationRequestMagicLinkArgs = {
  email: Scalars["String"]["input"];
};

export type MutationRevokePermissionArgs = {
  id: Scalars["ID"]["input"];
};

export type MutationSubmitVendorReviewArgs = {
  input: VendorReviewInput;
};

export type MutationSubscribeToServiceArgs = {
  input: ServiceSubscriptionInput;
};

export type MutationUnsubscribeFromServiceArgs = {
  id: Scalars["ID"]["input"];
  reason?: InputMaybe<Scalars["String"]["input"]>;
};

export type MutationUpdateContractArgs = {
  id: Scalars["ID"]["input"];
  input: ContractCreateInput;
};

export type MutationUpdateProjectTaskArgs = {
  id: Scalars["ID"]["input"];
  input: ProjectTaskUpdateInput;
};

export type MutationUpdatePropertyArgs = {
  id: Scalars["ID"]["input"];
  input: PropertyUpdateInput;
};

export type MutationUpdateQuotationStatusArgs = {
  id: Scalars["ID"]["input"];
  status: QuotationStatus;
};

export type MutationUpdateTaskAlertsArgs = {
  alerts: Array<TaskAlertInput>;
  taskId: Scalars["ID"]["input"];
};

export type MutationUpdateTaskChecklistArgs = {
  checklist: Array<ChecklistItemInput>;
  taskId: Scalars["ID"]["input"];
};

export type MutationUpdateWorkOrderStatusArgs = {
  id: Scalars["ID"]["input"];
  status: WorkOrderStatus;
};

export type MutationUploadPropertyImageArgs = {
  input: PropertyImageUploadInput;
};

export type MutationUploadWorkOrderImageArgs = {
  file: Scalars["Upload"]["input"];
  workOrderId: Scalars["ID"]["input"];
};

export type OAuthInput = {
  code: Scalars["String"]["input"];
  provider: OAuthProvider;
  redirectUri: Scalars["String"]["input"];
};

export enum OAuthProvider {
  Google = "GOOGLE",
  Microsoft = "MICROSOFT",
}

export type PasskeyRegistrationInput = {
  credentialId: Scalars["String"]["input"];
  deviceName: Scalars["String"]["input"];
  publicKey: Scalars["String"]["input"];
  transports?: InputMaybe<Array<Scalars["String"]["input"]>>;
};

export type Permission = {
  __typename?: "Permission";
  expiresAt?: Maybe<Scalars["Date"]["output"]>;
  grantedAt: Scalars["Date"]["output"];
  grantedBy: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  permission: Scalars["String"]["output"];
  propertyId?: Maybe<Scalars["String"]["output"]>;
  userId: Scalars["String"]["output"];
};

export type PermissionCheck = {
  __typename?: "PermissionCheck";
  hasPermission: Scalars["Boolean"]["output"];
  reason?: Maybe<Scalars["String"]["output"]>;
};

export type PermissionGrantInput = {
  expiresAt?: InputMaybe<Scalars["Date"]["input"]>;
  permission: Scalars["String"]["input"];
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
  userId: Scalars["ID"]["input"];
};

export type Project = {
  __typename?: "Project";
  budget?: Maybe<Scalars["Float"]["output"]>;
  createdAt: Scalars["Date"]["output"];
  currency?: Maybe<Scalars["String"]["output"]>;
  description?: Maybe<Scalars["String"]["output"]>;
  endDate?: Maybe<Scalars["Date"]["output"]>;
  id: Scalars["ID"]["output"];
  name: Scalars["String"]["output"];
  notes?: Maybe<Scalars["String"]["output"]>;
  property: Property;
  propertyId: Scalars["String"]["output"];
  quotations: Array<Quotation>;
  startDate?: Maybe<Scalars["Date"]["output"]>;
  status: ProjectStatus;
  tasks: Array<ProjectTask>;
  updatedAt: Scalars["Date"]["output"];
};

export type ProjectCreateInput = {
  budget?: InputMaybe<Scalars["Float"]["input"]>;
  currency?: InputMaybe<Scalars["String"]["input"]>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  endDate?: InputMaybe<Scalars["Date"]["input"]>;
  name: Scalars["String"]["input"];
  notes?: InputMaybe<Scalars["String"]["input"]>;
  propertyId: Scalars["ID"]["input"];
  startDate?: InputMaybe<Scalars["Date"]["input"]>;
};

export enum ProjectStatus {
  Cancelled = "CANCELLED",
  Completed = "COMPLETED",
  InProgress = "IN_PROGRESS",
  OnHold = "ON_HOLD",
  Planning = "PLANNING",
}

export type ProjectTask = {
  __typename?: "ProjectTask";
  actualHours?: Maybe<Scalars["Float"]["output"]>;
  alerts: Array<TaskAlert>;
  assignees: Array<Scalars["String"]["output"]>;
  attachments: Array<Scalars["String"]["output"]>;
  body?: Maybe<Scalars["String"]["output"]>;
  checklist: Array<ChecklistItem>;
  createdAt: Scalars["Date"]["output"];
  dependencies: Array<Scalars["String"]["output"]>;
  dueDate?: Maybe<Scalars["Date"]["output"]>;
  estimatedHours?: Maybe<Scalars["Float"]["output"]>;
  id: Scalars["ID"]["output"];
  priority: ProjectTaskPriority;
  projectId: Scalars["String"]["output"];
  quotationId?: Maybe<Scalars["String"]["output"]>;
  status: ProjectTaskStatus;
  tags: Array<Scalars["String"]["output"]>;
  title: Scalars["String"]["output"];
  updatedAt: Scalars["Date"]["output"];
};

export type ProjectTaskCreateInput = {
  assignees?: InputMaybe<Array<Scalars["String"]["input"]>>;
  body?: InputMaybe<Scalars["String"]["input"]>;
  dependencies?: InputMaybe<Array<Scalars["String"]["input"]>>;
  dueDate?: InputMaybe<Scalars["Date"]["input"]>;
  estimatedHours?: InputMaybe<Scalars["Float"]["input"]>;
  priority?: InputMaybe<ProjectTaskPriority>;
  projectId: Scalars["ID"]["input"];
  quotationId?: InputMaybe<Scalars["ID"]["input"]>;
  status?: InputMaybe<ProjectTaskStatus>;
  tags?: InputMaybe<Array<Scalars["String"]["input"]>>;
  title: Scalars["String"]["input"];
};

export enum ProjectTaskPriority {
  High = "HIGH",
  Low = "LOW",
  Medium = "MEDIUM",
  Urgent = "URGENT",
}

export enum ProjectTaskStatus {
  Checking = "CHECKING",
  Completed = "COMPLETED",
  InProgress = "IN_PROGRESS",
  Todo = "TODO",
}

export type ProjectTaskUpdateInput = {
  actualHours?: InputMaybe<Scalars["Float"]["input"]>;
  assignees?: InputMaybe<Array<Scalars["String"]["input"]>>;
  body?: InputMaybe<Scalars["String"]["input"]>;
  dependencies?: InputMaybe<Array<Scalars["String"]["input"]>>;
  dueDate?: InputMaybe<Scalars["Date"]["input"]>;
  estimatedHours?: InputMaybe<Scalars["Float"]["input"]>;
  priority?: InputMaybe<ProjectTaskPriority>;
  quotationId?: InputMaybe<Scalars["ID"]["input"]>;
  status?: InputMaybe<ProjectTaskStatus>;
  tags?: InputMaybe<Array<Scalars["String"]["input"]>>;
  title?: InputMaybe<Scalars["String"]["input"]>;
};

export type Property = {
  __typename?: "Property";
  agents: Array<User>;
  amenities: Array<Scalars["String"]["output"]>;
  assets: Array<Asset>;
  contracts: Array<Contract>;
  createdAt: Scalars["Date"]["output"];
  description?: Maybe<Scalars["String"]["output"]>;
  displayName: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  images: Array<PropertyImage>;
  invoices: Array<Invoice>;
  location: PropertyLocation;
  owner?: Maybe<User>;
  pool?: Maybe<PropertyPool>;
  recentWorkOrders: Array<WorkOrder>;
  rental?: Maybe<PropertyRental>;
  roomDescriptions?: Maybe<Scalars["JSON"]["output"]>;
  services: Array<PropertyService>;
  specifications: PropertySpecifications;
  status: PropertyStatus;
  tenantId: Scalars["String"]["output"];
  type: PropertyType;
  updatedAt: Scalars["Date"]["output"];
  warranties: Array<Warranty>;
  workOrders: Array<WorkOrder>;
};

export type PropertyRecentWorkOrdersArgs = {
  limit?: InputMaybe<Scalars["Int"]["input"]>;
};

export type PropertyDashboard = {
  __typename?: "PropertyDashboard";
  overdueInvoices: Array<Invoice>;
  property: Property;
  recentAnnouncements: Array<Announcement>;
  recentWorkOrders: Array<WorkOrder>;
  stats: PropertyStats;
  upcomingServices: Array<ServiceEvent>;
  workOrdersCount: Scalars["Int"]["output"];
};

export type PropertyFilterInput = {
  hasPool?: InputMaybe<Scalars["Boolean"]["input"]>;
  rentalEnabled?: InputMaybe<Scalars["Boolean"]["input"]>;
  status?: InputMaybe<PropertyStatus>;
  type?: InputMaybe<PropertyType>;
};

export type PropertyImage = {
  __typename?: "PropertyImage";
  caption?: Maybe<Scalars["String"]["output"]>;
  category: PropertyImageCategory;
  displayOrder: Scalars["Int"]["output"];
  id: Scalars["ID"]["output"];
  roomName?: Maybe<Scalars["String"]["output"]>;
  uploadedAt: Scalars["Date"]["output"];
  url: Scalars["String"]["output"];
};

export enum PropertyImageCategory {
  Amenity = "AMENITY",
  Exterior = "EXTERIOR",
  Garden = "GARDEN",
  Hero = "HERO",
  Interior = "INTERIOR",
  Pool = "POOL",
  Room = "ROOM",
}

export type PropertyImageUploadInput = {
  caption?: InputMaybe<Scalars["String"]["input"]>;
  category: PropertyImageCategory;
  displayOrder?: InputMaybe<Scalars["Int"]["input"]>;
  file: Scalars["Upload"]["input"];
  propertyId: Scalars["ID"]["input"];
  roomName?: InputMaybe<Scalars["String"]["input"]>;
};

export type PropertyLocation = {
  __typename?: "PropertyLocation";
  address: Scalars["String"]["output"];
  geo: GeoCoordinates;
  zone?: Maybe<Scalars["String"]["output"]>;
};

export type PropertyPool = {
  __typename?: "PropertyPool";
  depth?: Maybe<Scalars["String"]["output"]>;
  size?: Maybe<Scalars["String"]["output"]>;
  tileMaterial?: Maybe<Scalars["String"]["output"]>;
  type?: Maybe<Scalars["String"]["output"]>;
};

export type PropertyRental = {
  __typename?: "PropertyRental";
  agentId?: Maybe<Scalars["String"]["output"]>;
  averageOccupancy?: Maybe<Scalars["Float"]["output"]>;
  conversionDate?: Maybe<Scalars["Date"]["output"]>;
  enabled: Scalars["Boolean"]["output"];
  platforms?: Maybe<Array<Scalars["String"]["output"]>>;
};

export type PropertyService = {
  __typename?: "PropertyService";
  approvedAt?: Maybe<Scalars["Date"]["output"]>;
  approvedBy?: Maybe<Scalars["String"]["output"]>;
  billingFrequency: ServiceBillingFrequency;
  createdAt: Scalars["Date"]["output"];
  currentRate: Scalars["Float"]["output"];
  customConfiguration?: Maybe<Scalars["JSON"]["output"]>;
  endDate?: Maybe<Scalars["Date"]["output"]>;
  id: Scalars["ID"]["output"];
  lastBilledAmount?: Maybe<Scalars["Float"]["output"]>;
  lastBilledDate?: Maybe<Scalars["Date"]["output"]>;
  nextBillingDate?: Maybe<Scalars["Date"]["output"]>;
  notes?: Maybe<Scalars["String"]["output"]>;
  propertyId: Scalars["String"]["output"];
  service: Service;
  startDate: Scalars["Date"]["output"];
  status: ServiceStatus;
  tier?: Maybe<ServiceTier>;
  updatedAt: Scalars["Date"]["output"];
};

export type PropertySpecifications = {
  __typename?: "PropertySpecifications";
  bathrooms: Scalars["Int"]["output"];
  bedrooms: Scalars["Int"]["output"];
  internalSqm: Scalars["Float"]["output"];
  lastRenovation?: Maybe<Scalars["Int"]["output"]>;
  maxOccupancy: Scalars["Int"]["output"];
  plotSizeSqm: Scalars["Float"]["output"];
  yearBuilt?: Maybe<Scalars["Int"]["output"]>;
};

export type PropertyStats = {
  __typename?: "PropertyStats";
  activeServices: Scalars["Int"]["output"];
  completedWorkOrders: Scalars["Int"]["output"];
  openWorkOrders: Scalars["Int"]["output"];
  overdueInvoices: Scalars["Int"]["output"];
  paidInvoices: Scalars["Int"]["output"];
  totalAssets: Scalars["Int"]["output"];
  totalInvoices: Scalars["Int"]["output"];
  totalWorkOrders: Scalars["Int"]["output"];
};

export enum PropertyStatus {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Maintenance = "MAINTENANCE",
}

export enum PropertyType {
  Apartment = "APARTMENT",
  House = "HOUSE",
  RowHouse = "ROW_HOUSE",
  Villa = "VILLA",
}

export type PropertyUpdateInput = {
  amenities?: InputMaybe<Array<Scalars["String"]["input"]>>;
  description?: InputMaybe<Scalars["String"]["input"]>;
  displayName?: InputMaybe<Scalars["String"]["input"]>;
  roomDescriptions?: InputMaybe<Scalars["JSON"]["input"]>;
};

export type Query = {
  __typename?: "Query";
  announcement?: Maybe<Announcement>;
  announcements: Array<Announcement>;
  asset?: Maybe<Asset>;
  assets: Array<Asset>;
  calendarEvents: Array<CalendarEvent>;
  checkPermission: PermissionCheck;
  contract?: Maybe<Contract>;
  contracts: Array<Contract>;
  invoice?: Maybe<Invoice>;
  invoices: Array<Invoice>;
  me?: Maybe<User>;
  myPermissions: Array<Permission>;
  project?: Maybe<Project>;
  projectTask?: Maybe<ProjectTask>;
  projects: Array<Project>;
  properties: Array<Property>;
  property?: Maybe<Property>;
  propertyDashboard: PropertyDashboard;
  propertyServices: Array<PropertyService>;
  quotation?: Maybe<Quotation>;
  rfq?: Maybe<Rfq>;
  rfqs: Array<Rfq>;
  service?: Maybe<Service>;
  serviceEvents: Array<ServiceEvent>;
  serviceSchedules: Array<ServiceSchedule>;
  services: Array<Service>;
  user?: Maybe<User>;
  users: Array<User>;
  vendor?: Maybe<Vendor>;
  vendors: Array<Vendor>;
  warranties: Array<Warranty>;
  warranty?: Maybe<Warranty>;
  workOrder?: Maybe<WorkOrder>;
  workOrders: Array<WorkOrder>;
};

export type QueryAnnouncementArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryAnnouncementsArgs = {
  category?: InputMaybe<AnnouncementCategory>;
};

export type QueryAssetArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryAssetsArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type QueryCalendarEventsArgs = {
  filter: CalendarEventFilterInput;
};

export type QueryCheckPermissionArgs = {
  permission: Scalars["String"]["input"];
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type QueryContractArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryContractsArgs = {
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type QueryInvoiceArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryInvoicesArgs = {
  filter?: InputMaybe<InvoiceFilterInput>;
  propertyId: Scalars["ID"]["input"];
};

export type QueryProjectArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryProjectTaskArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryProjectsArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type QueryPropertiesArgs = {
  filter?: InputMaybe<PropertyFilterInput>;
};

export type QueryPropertyArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryPropertyDashboardArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type QueryPropertyServicesArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type QueryQuotationArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryRfqArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryRfqsArgs = {
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type QueryServiceArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryServiceEventsArgs = {
  filter?: InputMaybe<ServiceEventFilterInput>;
  propertyId: Scalars["ID"]["input"];
};

export type QueryServiceSchedulesArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type QueryServicesArgs = {
  propertyType?: InputMaybe<PropertyType>;
};

export type QueryUserArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryVendorArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryVendorsArgs = {
  category?: InputMaybe<VendorCategory>;
  registrationType?: InputMaybe<VendorRegistrationType>;
};

export type QueryWarrantiesArgs = {
  assetId?: InputMaybe<Scalars["ID"]["input"]>;
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type QueryWarrantyArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryWorkOrderArgs = {
  id: Scalars["ID"]["input"];
};

export type QueryWorkOrdersArgs = {
  filter?: InputMaybe<WorkOrderFilterInput>;
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type Quotation = {
  __typename?: "Quotation";
  createdAt: Scalars["Date"]["output"];
  currency: Scalars["String"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  lineItems: Array<QuotationLineItem>;
  notes?: Maybe<Scalars["String"]["output"]>;
  projectId?: Maybe<Scalars["String"]["output"]>;
  quotationNumber: Scalars["String"]["output"];
  status: QuotationStatus;
  subtotal: Scalars["Float"]["output"];
  tax?: Maybe<Scalars["Float"]["output"]>;
  total: Scalars["Float"]["output"];
  updatedAt: Scalars["Date"]["output"];
  validUntil?: Maybe<Scalars["Date"]["output"]>;
  vendor: Vendor;
  vendorId: Scalars["String"]["output"];
};

export type QuotationCreateInput = {
  currency: Scalars["String"]["input"];
  description: Scalars["String"]["input"];
  lineItems: Array<QuotationLineItemInput>;
  notes?: InputMaybe<Scalars["String"]["input"]>;
  projectId?: InputMaybe<Scalars["ID"]["input"]>;
  tax?: InputMaybe<Scalars["Float"]["input"]>;
  validUntil?: InputMaybe<Scalars["Date"]["input"]>;
  vendorId: Scalars["ID"]["input"];
};

export type QuotationLineItem = {
  __typename?: "QuotationLineItem";
  amount: Scalars["Float"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  quantity: Scalars["Float"]["output"];
  unitPrice: Scalars["Float"]["output"];
};

export type QuotationLineItemInput = {
  description: Scalars["String"]["input"];
  quantity: Scalars["Float"]["input"];
  unitPrice: Scalars["Float"]["input"];
};

export enum QuotationStatus {
  Accepted = "ACCEPTED",
  Draft = "DRAFT",
  Expired = "EXPIRED",
  Rejected = "REJECTED",
  Submitted = "SUBMITTED",
  UnderReview = "UNDER_REVIEW",
}

export type Rfq = {
  __typename?: "RFQ";
  budgetRange?: Maybe<BudgetRange>;
  category: VendorCategory;
  contactEmail: Scalars["String"]["output"];
  contactName: Scalars["String"]["output"];
  contactPhone: Scalars["String"]["output"];
  createdAt: Scalars["Date"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  notes?: Maybe<Scalars["String"]["output"]>;
  preferredStartDate?: Maybe<Scalars["Date"]["output"]>;
  property: Property;
  propertyId: Scalars["String"]["output"];
  responses: Array<RfqResponse>;
  rfqNumber: Scalars["String"]["output"];
  selectedVendorId?: Maybe<Scalars["String"]["output"]>;
  serviceType: RfqServiceType;
  siteVisitRequired: Scalars["Boolean"]["output"];
  status: RfqStatus;
  title: Scalars["String"]["output"];
  updatedAt: Scalars["Date"]["output"];
  urgency: RfqUrgency;
};

export type RfqCreateInput = {
  budgetMax?: InputMaybe<Scalars["Float"]["input"]>;
  budgetMin?: InputMaybe<Scalars["Float"]["input"]>;
  category: VendorCategory;
  contactEmail: Scalars["String"]["input"];
  contactName: Scalars["String"]["input"];
  contactPhone: Scalars["String"]["input"];
  description: Scalars["String"]["input"];
  notes?: InputMaybe<Scalars["String"]["input"]>;
  preferredStartDate?: InputMaybe<Scalars["Date"]["input"]>;
  propertyId: Scalars["ID"]["input"];
  serviceType: RfqServiceType;
  siteVisitRequired: Scalars["Boolean"]["input"];
  title: Scalars["String"]["input"];
  urgency: RfqUrgency;
};

export type RfqResponse = {
  __typename?: "RFQResponse";
  attachments?: Maybe<Array<Scalars["String"]["output"]>>;
  currency: Scalars["String"]["output"];
  estimatedDuration?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  notes?: Maybe<Scalars["String"]["output"]>;
  proposedStartDate?: Maybe<Scalars["Date"]["output"]>;
  quotedAmount: Scalars["Float"]["output"];
  rfqId: Scalars["String"]["output"];
  status: Scalars["String"]["output"];
  submittedAt: Scalars["Date"]["output"];
  vendor: Vendor;
  vendorId: Scalars["String"]["output"];
};

export enum RfqServiceType {
  Contract = "CONTRACT",
  OneTime = "ONE_TIME",
  Project = "PROJECT",
  Recurring = "RECURRING",
}

export enum RfqStatus {
  Accepted = "ACCEPTED",
  Draft = "DRAFT",
  Expired = "EXPIRED",
  Quoted = "QUOTED",
  Rejected = "REJECTED",
  Submitted = "SUBMITTED",
  UnderReview = "UNDER_REVIEW",
}

export enum RfqUrgency {
  Emergency = "EMERGENCY",
  High = "HIGH",
  Low = "LOW",
  Medium = "MEDIUM",
}

export type RecurringPattern = {
  __typename?: "RecurringPattern";
  dayOfMonth?: Maybe<Scalars["Int"]["output"]>;
  daysOfWeek?: Maybe<Array<Scalars["Int"]["output"]>>;
  interval: Scalars["Int"]["output"];
  monthOfYear?: Maybe<Scalars["Int"]["output"]>;
};

export type Service = {
  __typename?: "Service";
  adminOnly: Scalars["Boolean"]["output"];
  approvalRequired: Scalars["Boolean"]["output"];
  availableForTypes: Array<PropertyType>;
  basePricing: ServicePricing;
  billingFrequency: ServiceBillingFrequency;
  category: ServiceCategory;
  createdAt: Scalars["Date"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  isMandatory: Scalars["Boolean"]["output"];
  isVisible: Scalars["Boolean"]["output"];
  name: Scalars["String"]["output"];
  tiers: Array<ServiceTier>;
  updatedAt: Scalars["Date"]["output"];
};

export enum ServiceBillingFrequency {
  Annually = "ANNUALLY",
  Monthly = "MONTHLY",
  OneTime = "ONE_TIME",
  OnDemand = "ON_DEMAND",
  Quarterly = "QUARTERLY",
}

export enum ServiceCategory {
  Cleaning = "CLEANING",
  GardenMaintenance = "GARDEN_MAINTENANCE",
  Insurance = "INSURANCE",
  Maintenance = "MAINTENANCE",
  PoolMaintenance = "POOL_MAINTENANCE",
  PropertyManagement = "PROPERTY_MANAGEMENT",
  Renovation = "RENOVATION",
  Repairs = "REPAIRS",
  Security = "SECURITY",
  Utilities = "UTILITIES",
}

export type ServiceEvent = {
  __typename?: "ServiceEvent";
  actualDate?: Maybe<Scalars["Date"]["output"]>;
  completionPhotos?: Maybe<Array<Scalars["String"]["output"]>>;
  createdAt: Scalars["Date"]["output"];
  duration?: Maybe<Scalars["Int"]["output"]>;
  id: Scalars["ID"]["output"];
  originalDate?: Maybe<Scalars["Date"]["output"]>;
  propertyServiceId: Scalars["String"]["output"];
  rescheduleReason?: Maybe<Scalars["String"]["output"]>;
  scheduledDate: Scalars["Date"]["output"];
  service: Service;
  status: ServiceEventStatus;
  technicianNotes?: Maybe<Scalars["String"]["output"]>;
  updatedAt: Scalars["Date"]["output"];
  userRating?: Maybe<Scalars["Float"]["output"]>;
};

export type ServiceEventFilterInput = {
  dateFrom?: InputMaybe<Scalars["Date"]["input"]>;
  dateTo?: InputMaybe<Scalars["Date"]["input"]>;
  status?: InputMaybe<ServiceEventStatus>;
};

export enum ServiceEventStatus {
  Cancelled = "CANCELLED",
  Completed = "COMPLETED",
  InProgress = "IN_PROGRESS",
  NoShow = "NO_SHOW",
  Rescheduled = "RESCHEDULED",
  Scheduled = "SCHEDULED",
}

export enum ServiceFrequency {
  Annually = "ANNUALLY",
  Biweekly = "BIWEEKLY",
  Daily = "DAILY",
  Monthly = "MONTHLY",
  OneTime = "ONE_TIME",
  OnDemand = "ON_DEMAND",
  Quarterly = "QUARTERLY",
  Weekly = "WEEKLY",
}

export type ServicePricing = {
  __typename?: "ServicePricing";
  baseAmount: Scalars["Float"]["output"];
  calculationMethod: Scalars["String"]["output"];
  type: Scalars["String"]["output"];
};

export type ServiceSchedule = {
  __typename?: "ServiceSchedule";
  createdAt: Scalars["Date"]["output"];
  frequency: ServiceFrequency;
  id: Scalars["ID"]["output"];
  isActive: Scalars["Boolean"]["output"];
  lastServiceDate?: Maybe<Scalars["Date"]["output"]>;
  nextServiceDate?: Maybe<Scalars["Date"]["output"]>;
  preferredTimeSlot?: Maybe<Scalars["String"]["output"]>;
  propertyServiceId: Scalars["String"]["output"];
  recurringPattern?: Maybe<RecurringPattern>;
  specialInstructions?: Maybe<Scalars["String"]["output"]>;
  updatedAt: Scalars["Date"]["output"];
};

export enum ServiceStatus {
  Active = "ACTIVE",
  Cancelled = "CANCELLED",
  PendingApproval = "PENDING_APPROVAL",
  PendingCancellation = "PENDING_CANCELLATION",
  Suspended = "SUSPENDED",
}

export type ServiceSubscriptionInput = {
  customConfiguration?: InputMaybe<Scalars["JSON"]["input"]>;
  notes?: InputMaybe<Scalars["String"]["input"]>;
  propertyId: Scalars["ID"]["input"];
  serviceId: Scalars["ID"]["input"];
  tierId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type ServiceTier = {
  __typename?: "ServiceTier";
  description: Scalars["String"]["output"];
  features: Array<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  name: Scalars["String"]["output"];
  price: Scalars["Float"]["output"];
};

export type Session = {
  __typename?: "Session";
  expiresAt: Scalars["Date"]["output"];
};

export type Subscription = {
  __typename?: "Subscription";
  newAnnouncement: Announcement;
  newInvoice: Invoice;
  propertyUpdated: Property;
  serviceAlert: ServiceEvent;
  workOrderStatusChanged: WorkOrder;
};

export type SubscriptionNewInvoiceArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type SubscriptionPropertyUpdatedArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type SubscriptionServiceAlertArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type SubscriptionWorkOrderStatusChangedArgs = {
  propertyId: Scalars["ID"]["input"];
};

export type TaskAlert = {
  __typename?: "TaskAlert";
  date: Scalars["Date"]["output"];
  id: Scalars["ID"]["output"];
  note: Scalars["String"]["output"];
};

export type TaskAlertInput = {
  date: Scalars["Date"]["input"];
  note: Scalars["String"]["input"];
};

export type Tenant = {
  __typename?: "Tenant";
  createdAt: Scalars["Date"]["output"];
  domain: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  name: Scalars["String"]["output"];
  organizationId?: Maybe<Scalars["String"]["output"]>;
  updatedAt: Scalars["Date"]["output"];
};

export type User = {
  __typename?: "User";
  alternatePhone?: Maybe<Scalars["String"]["output"]>;
  authMethods: Array<AuthMethod>;
  createdAt: Scalars["Date"]["output"];
  email: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  lastLoginAt?: Maybe<Scalars["Date"]["output"]>;
  name: Scalars["String"]["output"];
  phone?: Maybe<Scalars["String"]["output"]>;
  preferredLanguage: Scalars["String"]["output"];
  properties: Array<Property>;
  role: UserRole;
  status: UserStatus;
  tenantId: Scalars["String"]["output"];
  updatedAt: Scalars["Date"]["output"];
};

export enum UserRole {
  Admin = "ADMIN",
  Agent = "AGENT",
  Family = "FAMILY",
  Owner = "OWNER",
  Vendor = "VENDOR",
}

export enum UserStatus {
  Active = "ACTIVE",
  Inactive = "INACTIVE",
  Suspended = "SUSPENDED",
}

export type Vendor = {
  __typename?: "Vendor";
  acceptsRFQ: Scalars["Boolean"]["output"];
  address?: Maybe<Scalars["String"]["output"]>;
  averageResponseTime?: Maybe<Scalars["String"]["output"]>;
  categories: Array<VendorCategory>;
  contactName: Scalars["String"]["output"];
  createdAt: Scalars["Date"]["output"];
  credentials: Array<VendorCredential>;
  description?: Maybe<Scalars["String"]["output"]>;
  email: Scalars["String"]["output"];
  emergencyPhone?: Maybe<Scalars["String"]["output"]>;
  id: Scalars["ID"]["output"];
  insuranceExpiry?: Maybe<Scalars["Date"]["output"]>;
  insurancePolicyNumber?: Maybe<Scalars["String"]["output"]>;
  name: Scalars["String"]["output"];
  phone: Scalars["String"]["output"];
  rating?: Maybe<VendorRating>;
  registrationType: VendorRegistrationType;
  reviews: Array<VendorReview>;
  scopeNotes?: Maybe<Scalars["String"]["output"]>;
  serviceAreas?: Maybe<Array<Scalars["String"]["output"]>>;
  updatedAt: Scalars["Date"]["output"];
  website?: Maybe<Scalars["String"]["output"]>;
};

export enum VendorCategory {
  ApplianceRepair = "APPLIANCE_REPAIR",
  Architect = "ARCHITECT",
  Carpentry = "CARPENTRY",
  Cleaning = "CLEANING",
  Electrical = "ELECTRICAL",
  Engineer = "ENGINEER",
  GeneralContractor = "GENERAL_CONTRACTOR",
  Handyman = "HANDYMAN",
  Hvac = "HVAC",
  Inspector = "INSPECTOR",
  Landscaping = "LANDSCAPING",
  Locksmith = "LOCKSMITH",
  Other = "OTHER",
  Painting = "PAINTING",
  PestControl = "PEST_CONTROL",
  Plumbing = "PLUMBING",
  PoolMaintenance = "POOL_MAINTENANCE",
  Roofing = "ROOFING",
  Security = "SECURITY",
}

export type VendorCreateInput = {
  acceptsRFQ?: InputMaybe<Scalars["Boolean"]["input"]>;
  address?: InputMaybe<Scalars["String"]["input"]>;
  categories: Array<VendorCategory>;
  contactName: Scalars["String"]["input"];
  description?: InputMaybe<Scalars["String"]["input"]>;
  email: Scalars["String"]["input"];
  emergencyPhone?: InputMaybe<Scalars["String"]["input"]>;
  insuranceExpiry?: InputMaybe<Scalars["Date"]["input"]>;
  insurancePolicyNumber?: InputMaybe<Scalars["String"]["input"]>;
  name: Scalars["String"]["input"];
  phone: Scalars["String"]["input"];
  registrationType: VendorRegistrationType;
  scopeNotes?: InputMaybe<Scalars["String"]["input"]>;
  serviceAreas?: InputMaybe<Array<Scalars["String"]["input"]>>;
  website?: InputMaybe<Scalars["String"]["input"]>;
};

export type VendorCredential = {
  __typename?: "VendorCredential";
  expiryDate?: Maybe<Scalars["Date"]["output"]>;
  id: Scalars["ID"]["output"];
  issuedBy: Scalars["String"]["output"];
  issuedDate: Scalars["Date"]["output"];
  number: Scalars["String"]["output"];
  type: Scalars["String"]["output"];
  verified: Scalars["Boolean"]["output"];
};

export type VendorRating = {
  __typename?: "VendorRating";
  communication: Scalars["Float"]["output"];
  count: Scalars["Int"]["output"];
  overall: Scalars["Float"]["output"];
  quality: Scalars["Float"]["output"];
  timeliness: Scalars["Float"]["output"];
  value: Scalars["Float"]["output"];
};

export enum VendorRegistrationType {
  Registered = "REGISTERED",
  Unregistered = "UNREGISTERED",
}

export type VendorReview = {
  __typename?: "VendorReview";
  comment?: Maybe<Scalars["String"]["output"]>;
  communication: Scalars["Int"]["output"];
  createdAt: Scalars["Date"]["output"];
  id: Scalars["ID"]["output"];
  quality: Scalars["Int"]["output"];
  rating: Scalars["Int"]["output"];
  reviewer: User;
  reviewerId: Scalars["String"]["output"];
  timeliness: Scalars["Int"]["output"];
  value: Scalars["Int"]["output"];
  vendorId: Scalars["String"]["output"];
  workOrderId?: Maybe<Scalars["String"]["output"]>;
};

export type VendorReviewInput = {
  comment?: InputMaybe<Scalars["String"]["input"]>;
  communication: Scalars["Int"]["input"];
  quality: Scalars["Int"]["input"];
  rating: Scalars["Int"]["input"];
  timeliness: Scalars["Int"]["input"];
  value: Scalars["Int"]["input"];
  vendorId: Scalars["ID"]["input"];
  workOrderId?: InputMaybe<Scalars["ID"]["input"]>;
};

export type Warranty = {
  __typename?: "Warranty";
  asset?: Maybe<Asset>;
  assetId?: Maybe<Scalars["String"]["output"]>;
  category?: Maybe<Scalars["String"]["output"]>;
  claims: Array<WarrantyClaim>;
  contactEmail?: Maybe<Scalars["String"]["output"]>;
  contactName?: Maybe<Scalars["String"]["output"]>;
  contactPhone?: Maybe<Scalars["String"]["output"]>;
  coverageType: WarrantyCoverageType;
  createdAt: Scalars["Date"]["output"];
  currency?: Maybe<Scalars["String"]["output"]>;
  documents: Array<WarrantyDocument>;
  endDate: Scalars["Date"]["output"];
  id: Scalars["ID"]["output"];
  itemDescription: Scalars["String"]["output"];
  notes?: Maybe<Scalars["String"]["output"]>;
  policyNumber?: Maybe<Scalars["String"]["output"]>;
  property?: Maybe<Property>;
  propertyId?: Maybe<Scalars["String"]["output"]>;
  provider: Scalars["String"]["output"];
  startDate: Scalars["Date"]["output"];
  status: WarrantyStatus;
  type: WarrantyType;
  updatedAt: Scalars["Date"]["output"];
  value?: Maybe<Scalars["Float"]["output"]>;
};

export type WarrantyClaim = {
  __typename?: "WarrantyClaim";
  approvedAmount?: Maybe<Scalars["Float"]["output"]>;
  claimAmount?: Maybe<Scalars["Float"]["output"]>;
  claimDate: Scalars["Date"]["output"];
  claimNumber: Scalars["String"]["output"];
  createdAt: Scalars["Date"]["output"];
  description: Scalars["String"]["output"];
  id: Scalars["ID"]["output"];
  notes?: Maybe<Scalars["String"]["output"]>;
  resolvedDate?: Maybe<Scalars["Date"]["output"]>;
  status: WarrantyClaimStatus;
  updatedAt: Scalars["Date"]["output"];
  warrantyId: Scalars["String"]["output"];
};

export type WarrantyClaimInput = {
  claimAmount?: InputMaybe<Scalars["Float"]["input"]>;
  description: Scalars["String"]["input"];
  notes?: InputMaybe<Scalars["String"]["input"]>;
  warrantyId: Scalars["ID"]["input"];
};

export enum WarrantyClaimStatus {
  Approved = "APPROVED",
  Cancelled = "CANCELLED",
  Completed = "COMPLETED",
  Denied = "DENIED",
  InProgress = "IN_PROGRESS",
  Submitted = "SUBMITTED",
  UnderReview = "UNDER_REVIEW",
}

export enum WarrantyCoverageType {
  Full = "FULL",
  LaborOnly = "LABOR_ONLY",
  Limited = "LIMITED",
  PartsOnly = "PARTS_ONLY",
}

export type WarrantyCreateInput = {
  assetId?: InputMaybe<Scalars["ID"]["input"]>;
  category?: InputMaybe<Scalars["String"]["input"]>;
  contactEmail?: InputMaybe<Scalars["String"]["input"]>;
  contactName?: InputMaybe<Scalars["String"]["input"]>;
  contactPhone?: InputMaybe<Scalars["String"]["input"]>;
  coverageType: WarrantyCoverageType;
  currency?: InputMaybe<Scalars["String"]["input"]>;
  endDate: Scalars["Date"]["input"];
  itemDescription: Scalars["String"]["input"];
  notes?: InputMaybe<Scalars["String"]["input"]>;
  policyNumber?: InputMaybe<Scalars["String"]["input"]>;
  propertyId?: InputMaybe<Scalars["ID"]["input"]>;
  provider: Scalars["String"]["input"];
  startDate: Scalars["Date"]["input"];
  type: WarrantyType;
  value?: InputMaybe<Scalars["Float"]["input"]>;
};

export type WarrantyDocument = {
  __typename?: "WarrantyDocument";
  id: Scalars["ID"]["output"];
  name: Scalars["String"]["output"];
  uploadedAt: Scalars["Date"]["output"];
  url: Scalars["String"]["output"];
};

export enum WarrantyStatus {
  Active = "ACTIVE",
  Cancelled = "CANCELLED",
  Claimed = "CLAIMED",
  Expired = "EXPIRED",
}

export enum WarrantyType {
  Extended = "EXTENDED",
  Insurance = "INSURANCE",
  Manufacturer = "MANUFACTURER",
  Property = "PROPERTY",
  ServiceContract = "SERVICE_CONTRACT",
}

export type WorkOrder = {
  __typename?: "WorkOrder";
  actualCost?: Maybe<Scalars["Float"]["output"]>;
  assignedTo?: Maybe<User>;
  category: WorkOrderCategory;
  completedDate?: Maybe<Scalars["Date"]["output"]>;
  createdAt: Scalars["Date"]["output"];
  description: Scalars["String"]["output"];
  estimatedCost?: Maybe<Scalars["Float"]["output"]>;
  id: Scalars["ID"]["output"];
  images: Array<Scalars["String"]["output"]>;
  notes?: Maybe<Scalars["String"]["output"]>;
  preferredDate?: Maybe<Scalars["Date"]["output"]>;
  priority: WorkOrderPriority;
  property: Property;
  propertyId: Scalars["String"]["output"];
  referenceNumber: Scalars["String"]["output"];
  scheduledDate?: Maybe<Scalars["Date"]["output"]>;
  status: WorkOrderStatus;
  submittedBy: User;
  title: Scalars["String"]["output"];
  updatedAt: Scalars["Date"]["output"];
};

export enum WorkOrderCategory {
  Appliance = "APPLIANCE",
  Cleaning = "CLEANING",
  Electrical = "ELECTRICAL",
  Garden = "GARDEN",
  Hvac = "HVAC",
  Other = "OTHER",
  Painting = "PAINTING",
  PestControl = "PEST_CONTROL",
  Plumbing = "PLUMBING",
  Pool = "POOL",
  Security = "SECURITY",
  Structural = "STRUCTURAL",
}

export type WorkOrderCreateInput = {
  category: WorkOrderCategory;
  description: Scalars["String"]["input"];
  images?: InputMaybe<Array<Scalars["Upload"]["input"]>>;
  preferredDate?: InputMaybe<Scalars["Date"]["input"]>;
  priority: WorkOrderPriority;
  propertyId: Scalars["ID"]["input"];
  title: Scalars["String"]["input"];
};

export type WorkOrderFilterInput = {
  category?: InputMaybe<WorkOrderCategory>;
  priority?: InputMaybe<WorkOrderPriority>;
  status?: InputMaybe<WorkOrderStatus>;
};

export enum WorkOrderPriority {
  Critical = "CRITICAL",
  Dangerous = "DANGEROUS",
  Low = "LOW",
  Normal = "NORMAL",
  Urgent = "URGENT",
}

export enum WorkOrderStatus {
  Acknowledged = "ACKNOWLEDGED",
  Cancelled = "CANCELLED",
  Completed = "COMPLETED",
  Draft = "DRAFT",
  InProgress = "IN_PROGRESS",
  OnHold = "ON_HOLD",
  Submitted = "SUBMITTED",
}
