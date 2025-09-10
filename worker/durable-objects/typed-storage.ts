import type { Property, WorkOrder, Invoice, Service, Contract, Announcement } from '../../src/types'

export interface OrganizationStorageData {
	properties: Property[]
	workOrders: WorkOrder[]
	invoices: Invoice[]
	services: Service[]
	contracts: Contract[]
	announcements: Announcement[]
	tenantInfo: TenantData
	initialized: boolean
}

export interface TenantData {
	id: string
	name: string
	domain: string
	settings: {
		timezone: string
		currency: 'THB' | 'USD' | 'EUR'
		language: 'en' | 'th'
	}
	createdAt: Date
	plan: 'free' | 'pro' | 'enterprise'
}

/**
 * Type-safe wrapper around DurableObjectStorage for Organization data
 * Eliminates all unsafe `any[]` type assertions
 */
export class TypedStorage {
	constructor(private storage: DurableObjectStorage) {}

	async getProperties(): Promise<Property[]> {
		const data = await this.storage.get('properties')
		return (data as Property[]) || []
	}

	async putProperties(properties: Property[]): Promise<void> {
		await this.storage.put('properties', properties)
	}

	async getWorkOrders(): Promise<WorkOrder[]> {
		const data = await this.storage.get('workOrders')
		return (data as WorkOrder[]) || []
	}

	async putWorkOrders(workOrders: WorkOrder[]): Promise<void> {
		await this.storage.put('workOrders', workOrders)
	}

	async getInvoices(): Promise<Invoice[]> {
		const data = await this.storage.get('invoices')
		return (data as Invoice[]) || []
	}

	async putInvoices(invoices: Invoice[]): Promise<void> {
		await this.storage.put('invoices', invoices)
	}

	async getServices(): Promise<Service[]> {
		const data = await this.storage.get('services')
		return (data as Service[]) || []
	}

	async putServices(services: Service[]): Promise<void> {
		await this.storage.put('services', services)
	}

	async getContracts(): Promise<Contract[]> {
		const data = await this.storage.get('contracts')
		return (data as Contract[]) || []
	}

	async putContracts(contracts: Contract[]): Promise<void> {
		await this.storage.put('contracts', contracts)
	}

	async getAnnouncements(): Promise<Announcement[]> {
		const data = await this.storage.get('announcements')
		return (data as Announcement[]) || []
	}

	async putAnnouncements(announcements: Announcement[]): Promise<void> {
		await this.storage.put('announcements', announcements)
	}

	async getTenantInfo(): Promise<TenantData | null> {
		const data = await this.storage.get('tenantInfo')
		return data as TenantData | null
	}

	async putTenantInfo(tenantInfo: TenantData): Promise<void> {
		await this.storage.put('tenantInfo', tenantInfo)
	}

	async isInitialized(): Promise<boolean> {
		const data = await this.storage.get('initialized')
		return Boolean(data)
	}

	async markInitialized(): Promise<void> {
		await this.storage.put('initialized', true)
	}

	/**
	 * Get multiple storage items efficiently in a single call
	 */
	async getMultiple<K extends keyof OrganizationStorageData>(
		keys: K[]
	): Promise<Pick<OrganizationStorageData, K>> {
		const result = await this.storage.get(keys)
		const typedResult = {} as Pick<OrganizationStorageData, K>
		
		for (const key of keys) {
			typedResult[key] = (result.get(key) || this.getDefaultValue(key)) as OrganizationStorageData[K]
		}
		
		return typedResult
	}

	/**
	 * Put multiple storage items efficiently in a single call
	 */
	async putMultiple<K extends keyof OrganizationStorageData>(
		data: Partial<Pick<OrganizationStorageData, K>>
	): Promise<void> {
		const entries = Object.entries(data).filter(([_, value]) => value !== undefined)
		if (entries.length > 0) {
			await this.storage.put(Object.fromEntries(entries))
		}
	}

	private getDefaultValue<K extends keyof OrganizationStorageData>(
		key: K
	): OrganizationStorageData[K] {
		switch (key) {
			case 'properties':
			case 'workOrders': 
			case 'invoices':
			case 'services':
			case 'contracts':
			case 'announcements':
				return [] as OrganizationStorageData[K]
			case 'initialized':
				return false as OrganizationStorageData[K]
			case 'tenantInfo':
				return null as OrganizationStorageData[K]
			default:
				return undefined as OrganizationStorageData[K]
		}
	}
}