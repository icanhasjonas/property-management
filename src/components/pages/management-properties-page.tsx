import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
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
	Search,
	Filter,
	Grid,
	List
} from 'lucide-react'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { DataTable } from '@/components/ui/data-table'
import { PageWrapper, PageHeader } from '@/components/layout/page-wrapper'
import { getProperties } from '@/lib/api/client-properties'
import { Property, PropertyType } from '@/types'

function PropertyCard({ property }: { property: Property }) {
	const navigate = useNavigate()
	
	return (
		<Card className="overflow-hidden hover:shadow-lg transition-shadow">
			<div className="relative h-32 bg-gradient-to-br from-blue-100 to-indigo-100">
				<img
					src={`https://picsum.photos/400/200?random=${property.id}`}
					alt={property.displayName}
					className="absolute inset-0 w-full h-full object-cover"
					loading="lazy"
				/>
				<div className="absolute top-2 left-2">
					<Badge 
						variant={property.rental.enabled ? "default" : "secondary"}
						className="text-xs"
					>
						{property.rental.enabled ? 'Rental' : 'Personal'}
					</Badge>
				</div>
				<div className="absolute top-2 right-2">
					<Badge variant="outline" className="bg-white/90 text-xs font-mono">
						{property.id}
					</Badge>
				</div>
			</div>

			<CardContent className="p-4">
				<div className="space-y-2">
					<h3 className="font-semibold text-sm">{property.displayName}</h3>
					<div className="flex items-center text-xs text-muted-foreground">
						<MapPin className="w-3 h-3 mr-1" />
						<span>{property.location?.zone || 'Ko Lanta'}</span>
					</div>
					<div className="flex justify-between items-center text-xs">
						<span>{property.specifications.bedrooms}BR • {property.specifications.bathrooms}BA</span>
						<span className="font-semibold">{property.specifications.internalSqm} sqm</span>
					</div>
					<div className="flex space-x-1 pt-2">
						<Button 
							size="sm" 
							variant="outline" 
							className="h-7 px-2 text-xs flex-1"
							onClick={() => navigate(`/properties/${property.id}`)}
						>
							<Eye className="w-3 h-3 mr-1" />
							View
						</Button>
						<Button size="sm" variant="outline" className="h-7 px-2 text-xs flex-1">
							<Edit className="w-3 h-3 mr-1" />
							Edit
						</Button>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

export default function ManagementPropertiesPage() {
	const [properties, setProperties] = useState<Property[]>([])
	const [loading, setLoading] = useState(true)
	const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
	const [searchTerm, setSearchTerm] = useState('')
	const [areaFilter, setAreaFilter] = useState<string>('all')
	const [typeFilter, setTypeFilter] = useState<string>('all')

	useEffect(() => {
		async function loadProperties() {
			setLoading(true)
			try {
				const data = await getProperties()
				// For management view, we'll simulate having access to more properties
				// In real implementation, this would be a different API endpoint
				const mockAdditionalProperties = [
					{
						id: 'V1',
						displayName: 'Villa Sunset',
						type: 'VILLA' as PropertyType,
						status: 'active' as const,
						specifications: {
							bedrooms: 4,
							bathrooms: 3,
							maxOccupancy: 8,
							internalSqm: 200,
							plotSizeSqm: 600,
							yearBuilt: 2019
						},
						location: {
							geo: { lat: 7.5500, lng: 99.0400 },
							address: 'Klong Dao Beach, Ko Lanta',
							zone: 'North'
						},
						rental: { enabled: true, averageOccupancy: 85 },
						description: 'Luxury sunset villa',
						roomDescriptions: {},
						amenities: ['Pool', 'Garden', 'WiFi'],
						createdAt: new Date(),
						updatedAt: new Date()
					},
					{
						id: 'C3',
						displayName: 'Coconut Condo',
						type: 'APARTMENT' as PropertyType,
						status: 'active' as const,
						specifications: {
							bedrooms: 1,
							bathrooms: 1,
							maxOccupancy: 2,
							internalSqm: 45,
							plotSizeSqm: 0,
							yearBuilt: 2018
						},
						location: {
							geo: { lat: 7.5600, lng: 99.0500 },
							address: 'Long Beach, Ko Lanta',
							zone: 'South'
						},
						rental: { enabled: false },
						description: 'Cozy beachfront condo',
						roomDescriptions: {},
						amenities: ['WiFi', 'Security'],
						createdAt: new Date(),
						updatedAt: new Date()
					}
				]
				const allProperties = [...data, ...mockAdditionalProperties]
				setProperties(allProperties)
			} catch (error) {
				console.error('Error loading properties:', error)
			} finally {
				setLoading(false)
			}
		}
		loadProperties()
	}, [])

	// Get unique areas for filter
	const areas = Array.from(new Set(properties.map(p => p.location.zone || 'Unknown').filter(Boolean)))

	// Filter properties
	const filteredProperties = properties.filter(property => {
		const matchesSearch = property.displayName.toLowerCase().includes(searchTerm.toLowerCase()) ||
			property.id.toLowerCase().includes(searchTerm.toLowerCase())
		const propertyArea = property.location.zone || 'Unknown'
		const matchesArea = areaFilter === 'all' || propertyArea === areaFilter
		const matchesType = typeFilter === 'all' || 
			(typeFilter === 'rental' && property.rental.enabled) ||
			(typeFilter === 'personal' && !property.rental.enabled)
		
		return matchesSearch && matchesArea && matchesType
	})

	// Group properties by area
	const propertiesByArea = areas.reduce((acc, area) => {
		acc[area] = filteredProperties.filter(p => (p.location.zone || 'Unknown') === area)
		return acc
	}, {} as Record<string, Property[]>)

	if (loading) {
		return (
			<PageWrapper title="Property Management" className="p-6">
				<div className="flex items-center justify-center min-h-96">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				</div>
			</PageWrapper>
		)
	}

	const totalProperties = properties.length
	const rentalProperties = properties.filter(p => p.rental.enabled)
	const totalAreas = areas.length

	return (
		<PageWrapper title="Property Management" className="p-6">
			<PageHeader
				title="Property Management"
				description="Manage all properties across different areas in Ko Lanta."
			/>

			{/* Summary Cards */}
			<div className="grid gap-4 md:grid-cols-4 mb-6">
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Total Properties</CardTitle>
						<Building className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{totalProperties}</div>
					</CardContent>
				</Card>
				
				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Areas Covered</CardTitle>
						<MapPin className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{totalAreas}</div>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Rental Properties</CardTitle>
						<Building className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">{rentalProperties.length}</div>
						<p className="text-xs text-muted-foreground">
							{Math.round((rentalProperties.length / totalProperties) * 100)}% of total
						</p>
					</CardContent>
				</Card>

				<Card>
					<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
						<CardTitle className="text-sm font-medium">Occupancy Rate</CardTitle>
						<Users className="h-4 w-4 text-muted-foreground" />
					</CardHeader>
					<CardContent>
						<div className="text-2xl font-bold">78%</div>
						<p className="text-xs text-muted-foreground">
							Across all properties
						</p>
					</CardContent>
				</Card>
			</div>

			{/* Filters and Controls */}
			<div className="flex flex-wrap gap-4 mb-6 justify-between">
				<div className="flex flex-wrap gap-4">
					<div className="relative">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
						<Input
							placeholder="Search properties..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="pl-10 w-64"
						/>
					</div>
					
					<Select value={areaFilter} onValueChange={setAreaFilter}>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="All Areas" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Areas</SelectItem>
							{areas.map(area => (
								<SelectItem key={area} value={area}>{area}</SelectItem>
							))}
						</SelectContent>
					</Select>

					<Select value={typeFilter} onValueChange={setTypeFilter}>
						<SelectTrigger className="w-40">
							<SelectValue placeholder="All Types" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All Types</SelectItem>
							<SelectItem value="rental">Rental Only</SelectItem>
							<SelectItem value="personal">Personal Only</SelectItem>
						</SelectContent>
					</Select>
				</div>

				<div className="flex items-center space-x-2">
					<Button
						variant={viewMode === 'grid' ? 'default' : 'outline'}
						size="sm"
						onClick={() => setViewMode('grid')}
					>
						<Grid className="w-4 h-4" />
					</Button>
					<Button
						variant={viewMode === 'list' ? 'default' : 'outline'}
						size="sm"
						onClick={() => setViewMode('list')}
					>
						<List className="w-4 h-4" />
					</Button>
				</div>
			</div>

			{/* Properties by Area */}
			{viewMode === 'grid' ? (
				<div className="space-y-8">
					{Object.entries(propertiesByArea).map(([area, areaProperties]) => (
						areaProperties.length > 0 && (
							<div key={area}>
								<div className="flex items-center justify-between mb-4">
									<h3 className="text-lg font-semibold flex items-center">
										<MapPin className="w-5 h-5 mr-2" />
										{area}
										<Badge variant="secondary" className="ml-2">
											{areaProperties.length} properties
										</Badge>
									</h3>
								</div>
								<div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4">
									{areaProperties.map((property) => (
										<PropertyCard key={property.id} property={property} />
									))}
								</div>
							</div>
						)
					))}
				</div>
			) : (
				<Card>
					<CardContent className="p-6">
						<div className="space-y-4">
							{filteredProperties.map((property) => (
								<div key={property.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
									<div className="flex items-center space-x-4">
										<div className="w-16 h-16 rounded-lg overflow-hidden">
											<img
												src={`https://picsum.photos/100/100?random=${property.id}`}
												alt={property.displayName}
												className="w-full h-full object-cover"
											/>
										</div>
										<div>
											<h4 className="font-semibold">{property.displayName}</h4>
											<p className="text-sm text-muted-foreground">
												{property.location.zone} • {property.specifications.bedrooms}BR • {property.specifications.bathrooms}BA
											</p>
											<div className="flex items-center space-x-2 mt-1">
												<Badge 
													variant={property.rental.enabled ? "default" : "secondary"}
													className="text-xs"
												>
													{property.rental.enabled ? 'Rental' : 'Personal'}
												</Badge>
												<Badge variant="outline" className="text-xs font-mono">
													{property.id}
												</Badge>
											</div>
										</div>
									</div>
									<div className="text-right">
										<p className="font-semibold">{property.specifications.internalSqm} sqm</p>
										<div className="flex space-x-2 mt-2">
											<Button size="sm" variant="outline">
												<Eye className="w-4 h-4 mr-1" />
												View
											</Button>
											<Button size="sm" variant="outline">
												<Edit className="w-4 h-4 mr-1" />
												Edit
											</Button>
										</div>
									</div>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{filteredProperties.length === 0 && (
				<div className="text-center py-12">
					<Building className="mx-auto h-12 w-12 text-gray-400" />
					<h3 className="mt-2 text-sm font-semibold text-gray-900">No properties found</h3>
					<p className="mt-1 text-sm text-gray-500">
						Try adjusting your search or filter criteria.
					</p>
				</div>
			)}
		</PageWrapper>
	)
}