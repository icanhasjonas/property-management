

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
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
	Eye,
	Loader2
} from 'lucide-react'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { getProperties } from '@/lib/api/client-properties'
import { Property } from '@/types'
// Using regular img tags for now, can enhance with lazy loading later
import PropertyDetailsPage from './property-details-page'

function PropertyCard({ property }: { property: Property }) {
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
								onClick={() => window.history.pushState(null, '', `/properties?id=${property.id}`)}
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
							<MapPin className="w-4 h-4 mr-1" />
							<span>{property.location.zone} Zone • Ko Lanta, Thailand</span>
						</div>
					</div>

					{/* Specifications */}
					<div className="grid grid-cols-3 gap-4 text-sm">
						<div className="flex items-center">
							<Bed className="w-4 h-4 mr-2 text-muted-foreground" />
							<span>{property.specifications.bedrooms} bed</span>
						</div>
						<div className="flex items-center">
							<Bath className="w-4 h-4 mr-2 text-muted-foreground" />
							<span>{property.specifications.bathrooms} bath</span>
						</div>
						<div className="flex items-center">
							<Users className="w-4 h-4 mr-2 text-muted-foreground" />
							<span>{property.specifications.maxOccupancy} max</span>
						</div>
					</div>

					{/* Amenities */}
					<div className="flex flex-wrap gap-2">
						{property.amenities.slice(0, 4).map((amenity: string) => {
							const Icon = amenityIcons[amenity] || TreePine
							return (
								<div key={amenity} className="flex items-center text-xs bg-gray-100 rounded-full px-2 py-1">
									<Icon className="w-3 h-3 mr-1" />
									<span>{amenity}</span>
								</div>
							)
						})}
						{property.amenities.length > 4 && (
							<Badge variant="outline" className="text-xs">
								+{property.amenities.length - 4} more
							</Badge>
						)}
					</div>

					{/* Area & Pool */}
					<div className="flex justify-between text-sm text-muted-foreground">
						<span>{property.specifications.internalSqm} m² internal</span>
						{property.pool && (
							<span>{property.pool.size} m² pool</span>
						)}
					</div>

					{/* Actions */}
					<div className="pt-2">
						<Button 
							className="w-full" 
							size="sm"
							onClick={() => window.history.pushState(null, '', `/properties?id=${property.id}`)}
						>
							View Property Details
						</Button>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

function PropertiesList() {
	const [properties, setProperties] = useState<Property[]>([])
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		const loadProperties = async () => {
			try {
				setLoading(true)
				const data = await getProperties()
				setProperties(data)
			} catch (error) {
				console.error('Failed to load properties:', error)
			} finally {
				setLoading(false)
			}
		}

		loadProperties()
	}, [])

	if (loading) {
		return (
			<div className="flex items-center justify-center py-12">
				<Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
			</div>
		)
	}

	if (!properties || properties.length === 0) {
		return (
			<div className="text-center py-12">
				<Building className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
				<h3 className="text-lg font-medium mb-2">No Properties Found</h3>
				<p className="text-muted-foreground">
					You don&apos;t have any properties yet. Contact the admin to add properties.
				</p>
			</div>
		)
	}

	return (
		<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
			{properties.map((property) => (
				<PropertyCard key={property.id} property={property} />
			))}
		</div>
	)
}

function PropertyStats() {
	return (
		<div className="grid gap-4 md:grid-cols-3 mb-6">
			<Card>
				<CardContent className="p-6">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-sm font-medium text-muted-foreground">Total Properties</p>
							<p className="text-2xl font-bold">3</p>
						</div>
						<Building className="w-8 h-8 text-muted-foreground" />
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="p-6">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-sm font-medium text-muted-foreground">Rental Properties</p>
							<p className="text-2xl font-bold">2</p>
						</div>
						<Waves className="w-8 h-8 text-muted-foreground" />
					</div>
				</CardContent>
			</Card>

			<Card>
				<CardContent className="p-6">
					<div className="flex items-center justify-between">
						<div>
							<p className="text-sm font-medium text-muted-foreground">Total Area</p>
							<p className="text-2xl font-bold">270 m²</p>
						</div>
						<MapPin className="w-8 h-8 text-muted-foreground" />
					</div>
				</CardContent>
			</Card>
		</div>
	)
}

function PropertiesContent() {
	const searchParams = useSearchParams()
	const propertyId = searchParams.get('id')
	
	// If property ID is provided, show property details instead of list
	if (propertyId) {
		return <PropertyDetailsPage propertyId={propertyId} />
	}

	return (
		<div className="p-6">
			<div className="mb-6">
				<h1 className="text-3xl font-bold tracking-tight mb-2">Properties</h1>
				<p className="text-muted-foreground">
					Manage and view details for all your properties at Malee Beach.
				</p>
			</div>

			{/* Stats */}
			<PropertyStats />

			{/* Tabs */}
			<Tabs defaultValue="all" className="space-y-6">
				<TabsList>
					<TabsTrigger value="all">All Properties</TabsTrigger>
					<TabsTrigger value="rental">Rental Properties</TabsTrigger>
					<TabsTrigger value="personal">Personal Use</TabsTrigger>
				</TabsList>

				<TabsContent value="all" className="space-y-6">
					<PropertiesList />
				</TabsContent>

				<TabsContent value="rental">
					<div className="text-center py-12">
						<p className="text-muted-foreground">Filtering for rental properties only...</p>
					</div>
				</TabsContent>

				<TabsContent value="personal">
					<div className="text-center py-12">
						<p className="text-muted-foreground">Filtering for personal use properties only...</p>
					</div>
				</TabsContent>
			</Tabs>
		</div>
	)
}

export default function PropertiesPage() {
	return (
		<Suspense fallback={<div className="p-6"><p>Loading...</p></div>}>
			<PropertiesContent />
		</Suspense>
	)
}