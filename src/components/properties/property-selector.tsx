

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { 
	Building, 
	ChevronDown,
	Search,
	MapPin,
	Users
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { usePropertyNavigation } from '@/lib/navigation'
import { useProperties } from '@/lib/stores/app-store'
import { useLocation } from 'react-router-dom'

// Mock property data matching PRD specifications
const mockProperties = [
	{
		id: 'E9',
		displayName: 'Villa E9',
		type: 'HOUSE' as const,
		status: 'active' as const,
		specifications: {
			bedrooms: 3,
			bathrooms: 2,
			maxOccupancy: 6,
			internalSqm: 180,
			plotSizeSqm: 400
		},
		rental: {
			enabled: true,
			platforms: ['Airbnb', 'Booking.com']
		},
		pool: {
			size: 32,
			tileMaterial: 'ceramic' as const
		},
		monthlyCost: 8881
	},
	{
		id: 'A12',
		displayName: 'Apartment A12',
		type: 'APARTMENT' as const,
		status: 'active' as const,
		specifications: {
			bedrooms: 2,
			bathrooms: 1,
			maxOccupancy: 4,
			internalSqm: 85,
			plotSizeSqm: 0
		},
		rental: {
			enabled: false
		},
		monthlyCost: 4700
	},
	{
		id: 'R5',
		displayName: 'Row House R5',
		type: 'ROW_HOUSE' as const,
		status: 'active' as const,
		specifications: {
			bedrooms: 2,
			bathrooms: 2,
			maxOccupancy: 4,
			internalSqm: 120,
			plotSizeSqm: 80
		},
		rental: {
			enabled: true,
			platforms: ['Airbnb']
		},
		monthlyCost: 6200
	}
]

export function PropertySelector() {
	const [selectedProperty, setSelectedProperty] = useState(mockProperties[0].id)
	const [isOpen, setIsOpen] = useState(false)
	const [searchTerm, setSearchTerm] = useState('')
	const { goToPropertyDashboard } = usePropertyNavigation()

	const currentProperty = mockProperties.find(p => p.id === selectedProperty) || mockProperties[0]
	
	const filteredProperties = mockProperties.filter(property =>
		property.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
		property.id.toLowerCase().includes(searchTerm.toLowerCase())
	)

	const handlePropertyChange = (propertyId: string) => {
		setSelectedProperty(propertyId)
		goToPropertyDashboard(propertyId)
	}

	// Only show selector if user has multiple properties
	if (mockProperties.length <= 1) {
		return null
	}

	return (
		<div className="relative">
			<Select value={selectedProperty} onValueChange={handlePropertyChange}>
				<SelectTrigger className="w-full min-w-[240px]">
					<div className="flex items-center space-x-3">
						<div className="w-8 h-8 rounded-lg flex items-center justify-center bg-muted">
							<Building className="w-4 h-4 text-muted-foreground" />
						</div>
						<div className="flex-1 text-left">
							<p className="font-medium text-sm">{currentProperty.displayName}</p>
							<div className="flex items-center space-x-2">
								<span className="text-xs text-muted-foreground">
									{currentProperty.specifications.bedrooms} bed • {currentProperty.specifications.internalSqm}m²
								</span>
								{currentProperty.rental.enabled && (
									<Badge variant="secondary" className="text-xs">
										Rental
									</Badge>
								)}
							</div>
						</div>
					</div>
				</SelectTrigger>
				
				<SelectContent className="w-[280px]">
					{filteredProperties.map((property) => (
						<SelectItem key={property.id} value={property.id}>
							<div className="flex items-center space-x-3 py-2">
								<div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 bg-muted">
									<Building className="w-4 h-4 text-muted-foreground" />
								</div>
								<div className="flex-1">
									<p className="font-medium text-sm">{property.displayName}</p>
									<div className="flex items-center justify-between">
										<div className="flex items-center space-x-2 text-xs text-muted-foreground">
											<span>{property.specifications.bedrooms} bed</span>
											<span>•</span>
											<span>{property.specifications.internalSqm}m²</span>
											{property.pool && (
												<>
													<span>•</span>
													<span>Pool</span>
												</>
											)}
										</div>
										<div className="flex items-center space-x-1">
											{property.rental.enabled ? (
												<Badge variant="secondary" className="text-xs">
													Rental
												</Badge>
											) : (
												<Badge variant="outline" className="text-xs">
													Personal
												</Badge>
											)}
										</div>
									</div>
									<div className="text-xs text-muted-foreground mt-1">
										₿{property.monthlyCost.toLocaleString()} monthly
									</div>
								</div>
							</div>
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</div>
	)
}

// Compact property selector for the header
export function PropertySelectorCompact() {
	const { currentProperty, properties, switchProperty } = useProperties()
	const { goToPropertyDashboard } = usePropertyNavigation()
	const location = useLocation()

	// Use the global properties from the store, fallback to mock data
	const availableProperties = properties.length > 0 ? properties : mockProperties

	const handlePropertyChange = (propertyId: string) => {
		// Switch the property context first
		switchProperty(propertyId)
		
		// Check if we're on a property-contextual page that should refresh in place
		const contextualPages = ['/services', '/work-orders', '/invoices', '/contracts']
		const isOnContextualPage = contextualPages.some(page => location.pathname.startsWith(page))
		
		if (isOnContextualPage) {
			// Stay on the same page but with new property context
			// The page components should reactively update based on currentProperty
			// Force a re-render by triggering a small navigation update
			window.dispatchEvent(new CustomEvent('property-context-changed', {
				detail: { propertyId, pathname: location.pathname }
			}))
		} else {
			// Navigate to property dashboard for non-contextual pages
			goToPropertyDashboard(propertyId)
		}
	}

	// Only show if multiple properties
	if (availableProperties.length <= 1) {
		return (
			<div className="flex items-center space-x-2 text-sm">
				<Building className="w-4 h-4 text-muted-foreground" />
				<span className="font-medium">{currentProperty?.displayName || availableProperties[0]?.displayName}</span>
			</div>
		)
	}

	return (
		<Select value={currentProperty?.id || ''} onValueChange={handlePropertyChange}>
			<SelectTrigger className="w-auto border-none bg-transparent h-auto p-0 hover:bg-muted rounded-md px-2 py-1">
				<div className="flex items-center space-x-2 text-sm">
					<Building className="w-4 h-4 text-muted-foreground" />
					<span className="font-medium">{currentProperty?.displayName}</span>
					<ChevronDown className="w-3 h-3 text-muted-foreground" />
				</div>
			</SelectTrigger>
			
			<SelectContent>
				{availableProperties.map((property) => (
					<SelectItem key={property.id} value={property.id}>
						<div className="flex items-center space-x-2">
							<Building className="w-4 h-4 text-muted-foreground" />
							<span>{property.displayName}</span>
							{property.rental?.enabled && (
								<Badge variant="secondary" className="text-xs">
									Rental
								</Badge>
							)}
						</div>
					</SelectItem>
				))}
			</SelectContent>
		</Select>
	)
}