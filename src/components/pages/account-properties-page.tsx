import React, { useState, useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
	Building, 
	MapPin, 
	Users, 
	Bed,
	Bath,
	Car,
	Waves,
	TreePine,
	Wifi,
	Shield,
	MoreVertical,
	Edit,
	Eye
} from 'lucide-react'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { PageWrapper, PageHeader } from '@/components/layout/page-wrapper'
import { getProperties } from '@/lib/api/client-properties'
import { Property } from '@/types'

function PropertyCard({ property }: { property: Property }) {
	const navigate = useNavigate()
	const amenityIcons: Record<string, React.ComponentType<{ className?: string }>> = {
		'Pool': Waves,
		'Garden': TreePine,
		'WiFi': Wifi,
		'Security': Shield,
		'Parking': Car,
	}

	return (
		<Card className="overflow-hidden hover:shadow-lg transition-shadow">
			<div className="relative h-48 bg-gradient-to-br from-blue-100 to-indigo-100">
				<img
					src={`https://picsum.photos/400/200?random=${property.id}`}
					alt={property.displayName}
					className="absolute inset-0 w-full h-full object-cover"
					loading="lazy"
				/>
				<div className="absolute top-4 left-4">
					<Badge 
						variant={property.rental.enabled ? "default" : "secondary"}
						className="text-xs"
					>
						{property.rental.enabled ? 'Rental' : 'Personal'}
					</Badge>
				</div>
				<div className="absolute top-4 right-4">
					<DropdownMenu>
						<DropdownMenuTrigger asChild>
							<Button variant="secondary" size="sm" className="h-8 w-8 p-0">
								<MoreVertical className="w-4 h-4" />
							</Button>
						</DropdownMenuTrigger>
						<DropdownMenuContent align="end">
							<DropdownMenuLabel>Actions</DropdownMenuLabel>
							<DropdownMenuSeparator />
							<DropdownMenuItem 
								onClick={() => navigate(`/properties/${property.id}`)}
							>
								<Eye className="w-4 h-4 mr-2" />
								View Details
							</DropdownMenuItem>
							<DropdownMenuItem>
								<Edit className="w-4 h-4 mr-2" />
								Edit Property
							</DropdownMenuItem>
						</DropdownMenuContent>
					</DropdownMenu>
				</div>
				<div className="absolute top-4 left-1/2 transform -translate-x-1/2">
					<Badge variant="outline" className="bg-white/90 text-xs font-mono">
						{property.id}
					</Badge>
				</div>
			</div>

			<CardContent className="p-6">
				<div className="space-y-4">
					{/* Title & Location */}
					<div>
						<h3 className="font-semibold text-lg mb-1">{property.displayName}</h3>
						<div className="flex items-center text-sm text-muted-foreground">
							<MapPin className="w-3 h-3 mr-1" />
							<span>{property.location.zone || property.location.address}</span>
						</div>
					</div>

					{/* Property Details */}
					<div className="grid grid-cols-3 gap-4 text-sm">
						<div className="flex items-center space-x-1">
							<Bed className="w-4 h-4 text-muted-foreground" />
							<span>{property.specifications.bedrooms} bed</span>
						</div>
						<div className="flex items-center space-x-1">
							<Bath className="w-4 h-4 text-muted-foreground" />
							<span>{property.specifications.bathrooms} bath</span>
						</div>
						<div className="flex items-center space-x-1">
							<Users className="w-4 h-4 text-muted-foreground" />
							<span>{property.specifications.maxOccupancy} guests</span>
						</div>
					</div>

					{/* Amenities */}
					<div className="flex flex-wrap gap-2">
						{property.amenities.slice(0, 4).map((amenity) => {
							const Icon = amenityIcons[amenity] || Shield
							return (
								<div key={amenity} className="flex items-center space-x-1 text-xs text-muted-foreground">
									<Icon className="w-3 h-3" />
									<span>{amenity}</span>
								</div>
							)
						})}
						{property.amenities.length > 4 && (
							<span className="text-xs text-muted-foreground">
								+{property.amenities.length - 4} more
							</span>
						)}
					</div>

					{/* Property Size */}
					<div className="pt-2 border-t">
						<div className="flex justify-between items-center">
							<span className="text-sm text-muted-foreground">Internal Size</span>
							<span className="font-semibold">
								{property.specifications.internalSqm} sqm
							</span>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

export default function AccountPropertiesPage() {
	const [properties, setProperties] = useState<Property[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		async function loadProperties() {
			setLoading(true)
			try {
				const data = await getProperties()
				setProperties(data)
			} catch (error) {
				console.error('Error loading properties:', error)
			} finally {
				setLoading(false)
			}
		}
		loadProperties()
	}, [])

	if (loading) {
		return (
			<PageWrapper title="My Properties" className="p-6">
				<div className="flex items-center justify-center min-h-96">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				</div>
			</PageWrapper>
		)
	}

	const rentalProperties = properties.filter(p => p.rental.enabled)
	const personalProperties = properties.filter(p => !p.rental.enabled)
	const totalSqm = properties.reduce((sum, p) => sum + p.specifications.internalSqm, 0)

	return (
		<PageWrapper title="My Properties" className="p-6">
			<PageHeader
				title="My Properties"
				description="Manage and view all your properties in one place."
			/>

			{/* Summary Cards */}
			<div className="grid gap-4 md:grid-cols-3 mb-8">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Properties</CardTitle>
						<Building className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{properties.length}</div>
						<p className="text-xs text-muted-foreground">
							{rentalProperties.length} rental, {personalProperties.length} personal
						</p>
					</CardContent>
				</Card>
				
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Floor Area</CardTitle>
						<Building className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{totalSqm.toLocaleString()} sqm</div>
						<p className="text-xs text-muted-foreground">
							Across all properties
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Average Occupancy</CardTitle>
						<Building className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">
							{rentalProperties.length > 0 
								? Math.round(rentalProperties.reduce((sum, p) => sum + (p.rental.averageOccupancy || 0), 0) / rentalProperties.length)
								: 0}%
						</div>
						<p className="text-xs text-muted-foreground">
							From {rentalProperties.length} rental properties
						</p>
					</CardContent>
				</Card>
			</div>

			{/* Properties Grid */}
			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{properties.map((property) => (
					<PropertyCard key={property.id} property={property} />
				))}
			</div>

			{properties.length === 0 && (
				<div className="text-center py-12">
					<Building className="mx-auto h-12 w-12 text-gray-400" />
					<h3 className="mt-2 text-sm font-semibold text-gray-900">No properties</h3>
					<p className="mt-1 text-sm text-gray-500">
						You don&rsquo;t have any properties associated with your account yet.
					</p>
				</div>
			)}
		</PageWrapper>
	)
}