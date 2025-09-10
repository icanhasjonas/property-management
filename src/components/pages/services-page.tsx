

import { useState, useMemo, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
	Search, 
	Filter, 
	Download,
	CheckCircle,
	Clock,
	Zap,
	Droplets,
	Trash2,
	Wifi,
	Shield,
	Wrench,
	Sparkles,
	Bug,
	Waves,
	Trees,
	Home,
	Star,
	Calculator
} from 'lucide-react'
import { mockServices } from '@/data/mock-services'
import { ServicesAPI, ServiceSubscriptionRequest } from '@/lib/api/services-api'
import { ServiceSubscriptionDialog } from '@/components/services/service-subscription-dialog'
import { toast } from 'sonner'
import { useProperties } from '@/lib/stores/app-store'
// Mock property data for service calculations
const mockProperties = [
	{
		id: 'E9',
		displayName: 'Villa E9',
		type: 'HOUSE' as const,
		specifications: {
			bedrooms: 3,
			bathrooms: 2,
			maxOccupancy: 6,
			internalSqm: 180,
			plotSizeSqm: 400
		},
		pool: {
			size: 32,
			tileMaterial: 'ceramic' as const
		}
	},
	{
		id: 'A12',
		displayName: 'Apartment A12',
		type: 'APARTMENT' as const,
		specifications: {
			bedrooms: 2,
			bathrooms: 1,
			maxOccupancy: 4,
			internalSqm: 85,
			plotSizeSqm: 0
		}
	},
	{
		id: 'R5',
		displayName: 'Row House R5',
		type: 'ROW_HOUSE' as const,
		specifications: {
			bedrooms: 2,
			bathrooms: 2,
			maxOccupancy: 4,
			internalSqm: 120,
			plotSizeSqm: 80
		}
	}
]
import { Service, PropertyService, Property, ServiceConfiguration } from '@/types'
import { cn } from '@/lib/utils'

// Service category icons
const categoryIcons = {
	utilities: Zap,
	maintenance: Wrench,
	security: Shield,
	landscaping: Trees,
	pool: Waves,
	other: Home
} as const

// Service-specific icons for better visual distinction
const serviceIcons = {
	'electricity': Zap,
	'water-supply': Droplets,
	'waste-management': Trash2,
	'internet-wifi': Wifi,
	'security-monitoring': Shield,
	'general-maintenance': Wrench,
	'pest-control': Bug,
	'cleaning-service': Sparkles,
	'pool-maintenance': Waves,
	'garden-landscaping': Trees
} as const

interface ServiceCardProps {
	service: Service
	propertyService?: PropertyService
	property: { id: string; displayName: string; type: string; specifications?: Record<string, any>; [key: string]: any }
	onSubscribe: (serviceId: string, tierId?: string, options?: ServiceConfiguration & { startDate?: Date; notes?: string; customConfiguration?: ServiceConfiguration }) => void
	onUnsubscribe: (serviceId: string) => void
	onChangeTier: (serviceId: string, newTierId: string) => void
	onViewDetails: (service: Service) => void
}

function ServiceCard({ service, propertyService, property, onSubscribe, onUnsubscribe, onChangeTier, onViewDetails }: ServiceCardProps) {
	const IconComponent = serviceIcons[service.id as keyof typeof serviceIcons] || categoryIcons[service.category]
	const isSubscribed = !!propertyService
	
	// Calculate dynamic pricing
	const calculatePrice = () => {
		if (service.basePricing.type === 'fixed') {
			return service.basePricing.baseAmount || 0
		}
		
		if (service.basePricing.type === 'variable') {
			const baseAmount = service.basePricing.baseAmount || 0
			const method = service.basePricing.calculationMethod
			
			switch (method) {
				case 'per_bedroom':
					return baseAmount * property.specifications?.bedrooms
				case 'per_occupant':
					return baseAmount * property.specifications?.maxOccupancy
				case 'per_sqm':
					return baseAmount * property.specifications?.internalSqm
				case 'pool_size_and_material':
					// Example calculation for pool
					if (property.pool) {
						const basePoolPrice = service.tiers?.[0]?.price || 1200
						const materialMultiplier = property.pool.tileMaterial === 'ceramic' ? 1.2 : 1.0
						const sizeMultiplier = property.pool.size > 30 ? 1.5 : 1.0
						return Math.round(basePoolPrice * materialMultiplier * sizeMultiplier)
					}
					return service.tiers?.[0]?.price || 0
				case 'plot_size':
					return Math.round((property.specifications?.plotSizeSqm || 0) * 2)
				default:
					return baseAmount
			}
		}
		
		return service.tiers?.[0]?.price || 0
	}

	const dynamicPrice = calculatePrice()

	return (
		<Card className={cn(
			"relative transition-all duration-200 hover:shadow-lg",
			isSubscribed && "ring-2 ring-green-200 bg-green-50/30",
			service.isMandatory && "border-orange-300 bg-orange-50/30"
		)}>
			<CardHeader className="pb-4">
				<div className="flex items-start justify-between">
					<div className="flex items-start space-x-3">
						<div className={cn(
							"w-10 h-10 rounded-lg flex items-center justify-center",
							isSubscribed ? "bg-green-100" : "bg-gray-100"
						)}>
							<IconComponent className={cn(
								"w-5 h-5",
								isSubscribed ? "text-green-600" : "text-gray-600"
							)} />
						</div>
						<div className="flex-1">
							<div className="flex items-center space-x-2">
								<CardTitle className="text-lg">{service.name}</CardTitle>
								{service.isMandatory && (
									<Badge variant="secondary" className="text-xs">
										Mandatory
									</Badge>
								)}
								{isSubscribed && (
									<Badge variant="default" className="text-xs bg-green-600">
										Active
									</Badge>
								)}
							</div>
							<CardDescription className="mt-1">
								{service.description}
							</CardDescription>
						</div>
					</div>
					
					{isSubscribed && (
						<CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
					)}
				</div>
			</CardHeader>

			<CardContent className="space-y-4">
				{/* Pricing Information */}
				<div className="flex items-center justify-between p-3 bg-muted rounded-lg">
					<div>
						<div className="flex items-center space-x-2">
							<span className="text-lg font-semibold">
								₿{(isSubscribed ? propertyService.currentRate : dynamicPrice).toLocaleString()}
							</span>
							<span className="text-sm text-muted-foreground">
								/{service.billingFrequency === 'monthly' ? 'month' : service.billingFrequency}
							</span>
						</div>
						{service.basePricing.type === 'variable' && (
							<p className="text-xs text-muted-foreground">
								Calculated for your property
							</p>
						)}
					</div>
					{service.basePricing.type !== 'fixed' && (
						<Button
							variant="outline"
							size="sm"
							onClick={() => onViewDetails(service)}
							className="text-xs"
						>
							<Calculator className="w-3 h-3 mr-1" />
							Details
						</Button>
					)}
				</div>

				{/* Service Tiers */}
				{service.tiers && service.tiers.length > 0 && (
					<div className="space-y-2">
						<p className="text-sm font-medium">Available Plans:</p>
						<div className="grid gap-2">
							{service.tiers.map((tier, index) => {
								const isSelectedTier = propertyService?.tierId === tier.id
								return (
									<div
										key={tier.id}
										className={cn(
											"p-2 rounded border transition-colors",
											isSelectedTier ? "border-green-500/50 bg-green-500/10" : "border-border hover:border-muted-foreground/50"
										)}
									>
										<div className="flex items-center justify-between">
											<div>
												<p className="font-medium text-sm">{tier.name}</p>
												<p className="text-xs text-muted-foreground">{tier.description}</p>
											</div>
											<div className="text-right">
												<p className="font-medium text-sm">₿{tier.price.toLocaleString()}</p>
												{index === 1 && (
													<Badge variant="outline" className="text-xs mt-1">
														<Star className="w-3 h-3 mr-1" />
														Popular
													</Badge>
												)}
											</div>
										</div>
									</div>
								)
							})}
						</div>
					</div>
				)}

				{/* Action Buttons */}
				<div className="flex space-x-2">
					{isSubscribed ? (
						<>
							<ServiceSubscriptionDialog
								service={service}
								property={property}
								currentSubscription={propertyService}
								onSubscribe={onSubscribe}
								onUnsubscribe={onUnsubscribe}
								onChangeTier={onChangeTier}
							>
								<Button variant="outline" className="flex-1">
									Manage
								</Button>
							</ServiceSubscriptionDialog>
							<Button
								variant="outline"
								onClick={() => onViewDetails(service)}
							>
								Details
							</Button>
						</>
					) : (
						<>
							<ServiceSubscriptionDialog
								service={service}
								property={property}
								onSubscribe={onSubscribe}
								onUnsubscribe={onUnsubscribe}
								onChangeTier={onChangeTier}
							>
								<Button
									className="flex-1"
									disabled={service.isMandatory}
								>
									{service.isMandatory ? 'Pre-subscribed' : 'Subscribe'}
								</Button>
							</ServiceSubscriptionDialog>
							<Button
								variant="outline"
								onClick={() => onViewDetails(service)}
							>
								Details
							</Button>
						</>
					)}
				</div>

				{/* Prerequisites */}
				{service.prerequisites && service.prerequisites.length > 0 && (
					<div className="text-xs text-muted-foreground">
						<p className="font-medium">Prerequisites:</p>
						<p>Requires: {service.prerequisites.join(', ')}</p>
					</div>
				)}
			</CardContent>
		</Card>
	)
}

export default function ServicesPage() {
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedCategory, setSelectedCategory] = useState<string>('all')
	const [propertyServices, setPropertyServices] = useState<PropertyService[]>([])
	const [isLoading, setIsLoading] = useState(true)
	const { currentProperty, properties } = useProperties()
	
	// Use global property context, fallback to mock data
	const availableProperties = properties.length > 0 ? properties : mockProperties
	const property = currentProperty || availableProperties[0]
	
	// Load property services on mount and when property changes
	useEffect(() => {
		loadPropertyServices()
	}, [currentProperty?.id, property?.id])

	const loadPropertyServices = async () => {
		try {
			setIsLoading(true)
			const services = await ServicesAPI.getPropertyServices(property.id)
			setPropertyServices(services)
		} catch (error) {
			console.error('Failed to load property services:', error)
		} finally {
			setIsLoading(false)
		}
	}
	
	// Filter services based on property type and visibility
	const availableServices = useMemo(() => {
		return mockServices.filter(service => 
			service.availableForTypes.includes(property?.type || 'HOUSE') &&
			service.isVisible && // Only show visible services to users
			!service.adminOnly // Don't show admin-only services to regular users
		)
	}, [property])

	// Filter and search services
	const filteredServices = useMemo(() => {
		return availableServices.filter(service => {
			const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
							   service.description.toLowerCase().includes(searchTerm.toLowerCase())
			const matchesCategory = selectedCategory === 'all' || service.category === selectedCategory
			
			return matchesSearch && matchesCategory
		})
	}, [availableServices, searchTerm, selectedCategory])

	// Group services by subscription status
	const { subscribedServices, availableToSubscribe } = useMemo(() => {
		const subscribedIds = new Set(propertyServices.map(ps => ps.serviceId))
		
		return {
			subscribedServices: filteredServices.filter(service => subscribedIds.has(service.id)),
			availableToSubscribe: filteredServices.filter(service => !subscribedIds.has(service.id))
		}
	}, [filteredServices, propertyServices])

	// Service categories for filtering
	const categories = [
		{ id: 'all', name: 'All Services', icon: Home },
		{ id: 'utilities', name: 'Utilities', icon: Zap },
		{ id: 'maintenance', name: 'Maintenance', icon: Wrench },
		{ id: 'security', name: 'Security', icon: Shield },
		{ id: 'landscaping', name: 'Landscaping', icon: Trees },
		{ id: 'pool', name: 'Pool', icon: Waves }
	]

	const handleSubscribe = async (serviceId: string, tierId?: string, options?: ServiceConfiguration & { startDate?: Date; notes?: string; customConfiguration?: ServiceConfiguration }) => {
		try {
			const request: ServiceSubscriptionRequest = {
				serviceId,
				tierId,
				startDate: options?.startDate || new Date(),
				notes: options?.notes,
				customConfiguration: options?.customConfiguration
			}
			
			const response = await ServicesAPI.subscribeToService(property.id, request)
			
			if (response.approvalRequired) {
				toast.warning(response.message)
			} else {
				toast.success(response.message)
			}
			
			// Reload services to reflect changes
			await loadPropertyServices()
			
		} catch (err: unknown) {
			console.error('Subscription failed:', err)
			const errorMessage = err instanceof Error ? err.message : 'Failed to subscribe to service'
			toast.error(errorMessage)
		}
	}

	const handleUnsubscribe = async (serviceId: string) => {
		try {
			const response = await ServicesAPI.unsubscribeFromService(property.id, serviceId)
			toast.success(response.message)
			
			// Reload services to reflect changes
			await loadPropertyServices()
			
		} catch (err: unknown) {
			console.error('Unsubscription failed:', err)
			const errorMessage = err instanceof Error ? err.message : 'Failed to unsubscribe from service'
			toast.error(errorMessage)
		}
	}

	const handleChangeTier = async (serviceId: string, newTierId: string) => {
		try {
			const response = await ServicesAPI.changeServiceTier(property.id, serviceId, newTierId)
			
			if (response.approvalRequired) {
				toast.warning(response.message)
			} else {
				toast.success(response.message)
			}
			
			// Reload services to reflect changes
			await loadPropertyServices()
			
		} catch (err: unknown) {
			console.error('Tier change failed:', err)
			const errorMessage = err instanceof Error ? err.message : 'Failed to change service tier'
			toast.error(errorMessage)
		}
	}

	const handleViewDetails = (service: Service) => {
		console.log('View service details:', service)
		// Implementation would open service details modal or navigate to detail page
	}

	const handleDownloadGuide = () => {
		console.log('Download service guide')
		// Implementation would generate and download PDF
	}

	if (!property) {
		return <div className="p-6">Property not found</div>
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-start justify-between">
				<div>
					<h1 className="text-2xl font-bold">Service Catalog</h1>
					<p className="text-muted-foreground mt-1">
						Available services for {property.displayName}
					</p>
				</div>
				<Button onClick={handleDownloadGuide} variant="outline">
					<Download className="w-4 h-4 mr-2" />
					Download Guide
				</Button>
			</div>

			{/* Search and Filters */}
			<div className="flex flex-col sm:flex-row gap-4">
				<div className="relative flex-1">
					<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
					<Input
						placeholder="Search services..."
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className="pl-10"
					/>
				</div>
				<Select value={selectedCategory} onValueChange={setSelectedCategory}>
					<SelectTrigger className="w-[200px]">
						<Filter className="w-4 h-4 mr-2" />
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{categories.map((category) => (
							<SelectItem key={category.id} value={category.id}>
								<div className="flex items-center space-x-2">
									<category.icon className="w-4 h-4" />
									<span>{category.name}</span>
								</div>
							</SelectItem>
						))}
					</SelectContent>
				</Select>
			</div>

			{/* Service Tabs */}
			<Tabs defaultValue="all" className="w-full">
				<TabsList className="grid w-full grid-cols-3">
					<TabsTrigger value="all">All Services ({filteredServices.length})</TabsTrigger>
					<TabsTrigger value="subscribed">My Services ({subscribedServices.length})</TabsTrigger>
					<TabsTrigger value="available">Available ({availableToSubscribe.length})</TabsTrigger>
				</TabsList>

				<TabsContent value="all" className="space-y-4">
					{filteredServices.length === 0 ? (
						<div className="text-center py-8">
							<p className="text-muted-foreground">No services found matching your criteria.</p>
						</div>
					) : (
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{filteredServices.map((service) => {
								const propertyService = propertyServices.find(ps => ps.serviceId === service.id)
								return (
									<ServiceCard
										key={service.id}
										service={service}
										propertyService={propertyService}
										property={property}
										onSubscribe={handleSubscribe}
										onUnsubscribe={handleUnsubscribe}
										onChangeTier={handleChangeTier}
										onViewDetails={handleViewDetails}
									/>
								)
							})}
						</div>
					)}
				</TabsContent>

				<TabsContent value="subscribed" className="space-y-4">
					{subscribedServices.length === 0 ? (
						<div className="text-center py-8">
							<CheckCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
							<p className="text-muted-foreground">No active service subscriptions.</p>
						</div>
					) : (
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{subscribedServices.map((service) => {
								const propertyService = propertyServices.find(ps => ps.serviceId === service.id)
								return (
									<ServiceCard
										key={service.id}
										service={service}
										propertyService={propertyService}
										property={property}
										onSubscribe={handleSubscribe}
										onUnsubscribe={handleUnsubscribe}
										onChangeTier={handleChangeTier}
										onViewDetails={handleViewDetails}
									/>
								)
							})}
						</div>
					)}
				</TabsContent>

				<TabsContent value="available" className="space-y-4">
					{availableToSubscribe.length === 0 ? (
						<div className="text-center py-8">
							<Clock className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
							<p className="text-muted-foreground">All available services are already subscribed.</p>
						</div>
					) : (
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{availableToSubscribe.map((service) => (
								<ServiceCard
									key={service.id}
									service={service}
									property={property}
									onSubscribe={handleSubscribe}
									onUnsubscribe={handleUnsubscribe}
									onChangeTier={handleChangeTier}
									onViewDetails={handleViewDetails}
								/>
							))}
						</div>
					)}
				</TabsContent>
			</Tabs>

			{/* Service Summary */}
			<Card>
				<CardHeader>
					<CardTitle className="text-lg">Service Summary</CardTitle>
					<CardDescription>
						Overview of your current service subscriptions
					</CardDescription>
				</CardHeader>
				<CardContent>
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
						<div className="text-center">
							<p className="text-2xl font-bold text-green-600">{subscribedServices.length}</p>
							<p className="text-sm text-muted-foreground">Active Services</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold">
								₿{propertyServices.reduce((sum, ps) => sum + ps.currentRate, 0).toLocaleString()}
							</p>
							<p className="text-sm text-muted-foreground">Monthly Total</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-orange-600">
								{subscribedServices.filter(s => s.isMandatory).length}
							</p>
							<p className="text-sm text-muted-foreground">Mandatory</p>
						</div>
						<div className="text-center">
							<p className="text-2xl font-bold text-blue-600">{availableToSubscribe.length}</p>
							<p className="text-sm text-muted-foreground">Available</p>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}