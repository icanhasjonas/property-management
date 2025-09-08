'use client'

import { useState, useEffect } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
	Building, 
	MapPin, 
	Users, 
	Ruler, 
	Bath, 
	Car,
	Waves,
	Phone,
	Mail,
	User,
	AlertTriangle,
	Grid3X3,
	Camera,
	ExternalLink,
	ArrowLeft,
	Settings
} from 'lucide-react'
import { useNavigation } from '@/lib/navigation'
import { PropertyImageGallery } from '@/components/properties/property-image-gallery'
import { PropertyMap } from '@/components/properties/property-map'
import { PropertyOwnerInfo } from '@/components/properties/property-owner-info'
import { cn } from '@/lib/utils'

// Extended mock property data with all required fields from the user story
const mockPropertiesExtended = [
	{
		id: 'E9',
		code: 'E9',
		displayName: 'Villa E9',
		fullName: 'Villa E9 - Malee Beach Resort',
		type: 'HOUSE' as const,
		status: 'active' as const,
		coordinates: {
			lat: 7.9519,
			lng: 98.3381
		},
		specifications: {
			bedrooms: 3,
			bathrooms: 2,
			maxOccupancy: 6,
			internalSqm: 180,
			plotSizeSqm: 400,
			parking: 2,
			balconies: 2,
			airConditioning: true,
			wifi: true
		},
		pool: {
			size: 32,
			tileMaterial: 'ceramic' as const,
			heating: true,
			lighting: true
		},
		rental: {
			enabled: true,
			platforms: ['Airbnb', 'Booking.com']
		},
		owner: {
			id: 'owner_1',
			name: 'John & Sarah Mitchell',
			phone: '+66 (0) 76-123-4567',
			email: 'mitchell@example.com',
			emergencyContact: {
				name: 'Robert Mitchell',
				phone: '+1 555-123-4567',
				relationship: 'Brother'
			}
		},
		rooms: [
			{
				id: 'master_bedroom',
				name: 'Master Bedroom',
				type: 'bedroom',
				size: 25,
				description: 'Spacious master bedroom with king-size bed, walk-in closet, and en-suite bathroom. Ocean view from private balcony.',
				features: ['King bed', 'En-suite bathroom', 'Walk-in closet', 'Ocean view', 'Private balcony', 'Air conditioning']
			},
			{
				id: 'bedroom_2',
				name: 'Guest Bedroom 1',
				type: 'bedroom',
				size: 18,
				description: 'Comfortable guest bedroom with twin beds, built-in wardrobe, and garden view.',
				features: ['Twin beds', 'Built-in wardrobe', 'Garden view', 'Air conditioning']
			},
			{
				id: 'bedroom_3',
				name: 'Guest Bedroom 2',
				type: 'bedroom',
				size: 16,
				description: 'Cozy bedroom with double bed and pool view.',
				features: ['Double bed', 'Pool view', 'Air conditioning']
			},
			{
				id: 'living_room',
				name: 'Living Room',
				type: 'common',
				size: 35,
				description: 'Open-plan living area with comfortable seating, entertainment center, and direct pool access.',
				features: ['Open plan', 'Entertainment center', 'Pool access', 'Ceiling fan']
			},
			{
				id: 'kitchen',
				name: 'Kitchen',
				type: 'common',
				size: 15,
				description: 'Fully equipped modern kitchen with all appliances and dining area.',
				features: ['Full appliances', 'Dining area', 'Modern fixtures']
			}
		],
		images: [
			{
				id: 'hero_1',
				url: '/images/properties/E9/hero-1.jpg',
				category: 'exterior' as const,
				title: 'Villa Front View',
				isPrimary: true
			},
			{
				id: 'pool_1',
				url: '/images/properties/E9/pool-1.jpg',
				category: 'pool' as const,
				title: 'Private Pool Area'
			},
			{
				id: 'living_1',
				url: '/images/properties/E9/living-1.jpg',
				category: 'interior' as const,
				title: 'Living Room',
				roomId: 'living_room'
			},
			{
				id: 'master_1',
				url: '/images/properties/E9/master-1.jpg',
				category: 'interior' as const,
				title: 'Master Bedroom',
				roomId: 'master_bedroom'
			},
			{
				id: 'kitchen_1',
				url: '/images/properties/E9/kitchen-1.jpg',
				category: 'interior' as const,
				title: 'Kitchen',
				roomId: 'kitchen'
			}
		],
		monthlyCost: 8881,
		lastUpdated: '2024-01-15'
	},
	{
		id: 'A12',
		code: 'A12',
		displayName: 'Apartment A12',
		fullName: 'Apartment A12 - Malee Beach Resort',
		type: 'APARTMENT' as const,
		status: 'active' as const,
		coordinates: {
			lat: 7.9520,
			lng: 98.3385
		},
		specifications: {
			bedrooms: 2,
			bathrooms: 1,
			maxOccupancy: 4,
			internalSqm: 85,
			plotSizeSqm: 0,
			parking: 1,
			balconies: 1,
			airConditioning: true,
			wifi: true
		},
		rental: {
			enabled: false
		},
		owner: {
			id: 'owner_2',
			name: 'Emma Thompson',
			phone: '+44 20 7123 4567',
			email: 'emma.thompson@example.com',
			emergencyContact: {
				name: 'Michael Thompson',
				phone: '+44 20 7123 4568',
				relationship: 'Husband'
			}
		},
		rooms: [
			{
				id: 'master_a12',
				name: 'Master Bedroom',
				type: 'bedroom',
				size: 20,
				description: 'Master bedroom with queen bed and sea glimpse.',
				features: ['Queen bed', 'Sea glimpse', 'Built-in wardrobe', 'Air conditioning']
			},
			{
				id: 'bedroom2_a12',
				name: 'Second Bedroom',
				type: 'bedroom',
				size: 15,
				description: 'Second bedroom with twin beds.',
				features: ['Twin beds', 'Garden view', 'Air conditioning']
			},
			{
				id: 'living_a12',
				name: 'Living Area',
				type: 'common',
				size: 30,
				description: 'Open living and dining area with kitchen.',
				features: ['Open plan', 'Modern kitchen', 'Balcony access']
			}
		],
		images: [
			{
				id: 'a12_hero',
				url: '/images/properties/A12/hero-1.jpg',
				category: 'exterior' as const,
				title: 'Apartment Building',
				isPrimary: true
			},
			{
				id: 'a12_living',
				url: '/images/properties/A12/living-1.jpg',
				category: 'interior' as const,
				title: 'Living Area',
				roomId: 'living_a12'
			}
		],
		monthlyCost: 4700,
		lastUpdated: '2024-01-10'
	},
	{
		id: 'R5',
		code: 'R5',
		displayName: 'Row House R5',
		fullName: 'Row House R5 - Malee Beach Resort',
		type: 'ROW_HOUSE' as const,
		status: 'active' as const,
		coordinates: {
			lat: 7.9518,
			lng: 98.3378
		},
		specifications: {
			bedrooms: 2,
			bathrooms: 2,
			maxOccupancy: 4,
			internalSqm: 120,
			plotSizeSqm: 80,
			parking: 1,
			balconies: 1,
			airConditioning: true,
			wifi: true
		},
		rental: {
			enabled: true,
			platforms: ['Airbnb']
		},
		owner: {
			id: 'owner_3',
			name: 'David Lee',
			phone: '+1 415-555-0123',
			email: 'david.lee@example.com',
			emergencyContact: {
				name: 'Lisa Lee',
				phone: '+1 415-555-0124',
				relationship: 'Wife'
			}
		},
		rooms: [
			{
				id: 'master_r5',
				name: 'Master Bedroom',
				type: 'bedroom',
				size: 18,
				description: 'Master bedroom with double bed and en-suite.',
				features: ['Double bed', 'En-suite bathroom', 'Built-in storage', 'Air conditioning']
			},
			{
				id: 'bedroom2_r5',
				name: 'Guest Bedroom',
				type: 'bedroom',
				size: 12,
				description: 'Guest bedroom with single bed.',
				features: ['Single bed', 'Garden view', 'Air conditioning']
			},
			{
				id: 'living_r5',
				name: 'Living Room',
				type: 'common',
				size: 25,
				description: 'Compact living area with kitchenette.',
				features: ['Kitchenette', 'Dining space', 'Balcony access']
			}
		],
		images: [
			{
				id: 'r5_hero',
				url: '/images/properties/R5/hero-1.jpg',
				category: 'exterior' as const,
				title: 'Row House Front',
				isPrimary: true
			}
		],
		monthlyCost: 6200,
		lastUpdated: '2024-01-12'
	}
]

interface PropertyDetailsPageProps {
	propertyId: string
}

export default function PropertyDetailsPage({ propertyId }: PropertyDetailsPageProps) {
	const { navigateBack } = useNavigation()
	const [activeTab, setActiveTab] = useState('overview')
	const property = mockPropertiesExtended.find(p => p.id === propertyId)

	if (!property) {
		return (
			<div className="min-h-screen flex items-center justify-center">
				<div className="text-center">
					<AlertTriangle className="w-12 h-12 text-amber-500 mx-auto mb-4" />
					<h1 className="text-xl font-semibold mb-2">Property Not Found</h1>
					<p className="text-muted-foreground mb-4">
						The property with ID "{propertyId}" could not be found.
					</p>
					<Button onClick={navigateBack} variant="outline">
						<ArrowLeft className="w-4 h-4 mr-2" />
						Go Back
					</Button>
				</div>
			</div>
		)
	}

	return (
		<div className="min-h-screen bg-gray-50">
			{/* Header */}
			<div className="bg-white border-b">
				<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
					<div className="flex items-center justify-between py-6">
						<div className="flex items-center space-x-4">
							<Button variant="ghost" size="sm" onClick={navigateBack}>
								<ArrowLeft className="w-4 h-4 mr-2" />
								Back
							</Button>
							<div className="flex items-center space-x-3">
								<div className={cn(
									"w-10 h-10 rounded-lg flex items-center justify-center",
									property.type === 'HOUSE' && "bg-blue-100",
									property.type === 'APARTMENT' && "bg-green-100",
									property.type === 'ROW_HOUSE' && "bg-purple-100"
								)}>
									<Building className={cn(
										"w-5 h-5",
										property.type === 'HOUSE' && "text-blue-600",
										property.type === 'APARTMENT' && "text-green-600",
										property.type === 'ROW_HOUSE' && "text-purple-600"
									)} />
								</div>
								<div>
									<h1 className="text-2xl font-bold">{property.fullName}</h1>
									<div className="flex items-center space-x-2">
										<Badge variant="secondary">
											{property.code}
										</Badge>
										<Badge variant={property.rental.enabled ? "default" : "outline"}>
											{property.rental.enabled ? "Rental Property" : "Personal Use"}
										</Badge>
									</div>
								</div>
							</div>
						</div>
						<Button variant="outline">
							<Settings className="w-4 h-4 mr-2" />
							Manage
						</Button>
					</div>
				</div>
			</div>

			{/* Main Content */}
			<div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
				<Tabs value={activeTab} onValueChange={setActiveTab}>
					<TabsList className="mb-6">
						<TabsTrigger value="overview">Overview</TabsTrigger>
						<TabsTrigger value="rooms">Rooms & Layout</TabsTrigger>
						<TabsTrigger value="gallery">Photo Gallery</TabsTrigger>
						<TabsTrigger value="location">Location</TabsTrigger>
						<TabsTrigger value="owner">Owner Info</TabsTrigger>
					</TabsList>

					<TabsContent value="overview">
						<div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
							{/* Main Info */}
							<div className="lg:col-span-2 space-y-6">
								{/* Hero Image */}
								<Card>
									<CardContent className="p-0">
										<div className="relative aspect-video bg-gray-200 rounded-lg overflow-hidden">
											<div className="absolute inset-0 flex items-center justify-center">
												<Camera className="w-12 h-12 text-gray-400" />
											</div>
											<Badge className="absolute top-4 left-4">
												Primary Photo
											</Badge>
										</div>
									</CardContent>
								</Card>

								{/* Specifications */}
								<Card>
									<CardHeader>
										<CardTitle>Property Specifications</CardTitle>
									</CardHeader>
									<CardContent>
										<div className="grid grid-cols-2 md:grid-cols-4 gap-4">
											<div className="flex items-center space-x-2">
												<Ruler className="w-4 h-4 text-muted-foreground" />
												<div>
													<p className="text-sm font-medium">{property.specifications.internalSqm} m²</p>
													<p className="text-xs text-muted-foreground">Internal</p>
												</div>
											</div>
											<div className="flex items-center space-x-2">
												<Grid3X3 className="w-4 h-4 text-muted-foreground" />
												<div>
													<p className="text-sm font-medium">{property.specifications.plotSizeSqm} m²</p>
													<p className="text-xs text-muted-foreground">Plot Size</p>
												</div>
											</div>
											<div className="flex items-center space-x-2">
												<Building className="w-4 h-4 text-muted-foreground" />
												<div>
													<p className="text-sm font-medium">{property.specifications.bedrooms}</p>
													<p className="text-xs text-muted-foreground">Bedrooms</p>
												</div>
											</div>
											<div className="flex items-center space-x-2">
												<Bath className="w-4 h-4 text-muted-foreground" />
												<div>
													<p className="text-sm font-medium">{property.specifications.bathrooms}</p>
													<p className="text-xs text-muted-foreground">Bathrooms</p>
												</div>
											</div>
											<div className="flex items-center space-x-2">
												<Users className="w-4 h-4 text-muted-foreground" />
												<div>
													<p className="text-sm font-medium">{property.specifications.maxOccupancy}</p>
													<p className="text-xs text-muted-foreground">Max Guests</p>
												</div>
											</div>
											<div className="flex items-center space-x-2">
												<Car className="w-4 h-4 text-muted-foreground" />
												<div>
													<p className="text-sm font-medium">{property.specifications.parking}</p>
													<p className="text-xs text-muted-foreground">Parking</p>
												</div>
											</div>
										</div>
									</CardContent>
								</Card>

								{/* Pool Info (if applicable) */}
								{property.pool && (
									<Card>
										<CardHeader>
											<CardTitle className="flex items-center space-x-2">
												<Waves className="w-5 h-5" />
												<span>Pool Details</span>
											</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="grid grid-cols-2 gap-4">
												<div>
													<p className="text-sm font-medium">Size</p>
													<p className="text-muted-foreground">{property.pool.size} m²</p>
												</div>
												<div>
													<p className="text-sm font-medium">Tile Material</p>
													<p className="text-muted-foreground capitalize">{property.pool.tileMaterial}</p>
												</div>
												{property.pool.heating && (
													<div>
														<p className="text-sm font-medium">Features</p>
														<div className="flex flex-wrap gap-1">
															{property.pool.heating && <Badge variant="outline">Heated</Badge>}
															{property.pool.lighting && <Badge variant="outline">LED Lighting</Badge>}
														</div>
													</div>
												)}
											</div>
										</CardContent>
									</Card>
								)}
							</div>

							{/* Sidebar */}
							<div className="space-y-6">
								{/* Quick Stats */}
								<Card>
									<CardHeader>
										<CardTitle>Quick Info</CardTitle>
									</CardHeader>
									<CardContent className="space-y-4">
										<div className="flex justify-between">
											<span className="text-sm">Property Code</span>
											<Badge variant="secondary">{property.code}</Badge>
										</div>
										<div className="flex justify-between">
											<span className="text-sm">Type</span>
											<span className="text-sm font-medium capitalize">
												{property.type.toLowerCase().replace('_', ' ')}
											</span>
										</div>
										<div className="flex justify-between">
											<span className="text-sm">Status</span>
											<Badge variant="default">Active</Badge>
										</div>
										<div className="flex justify-between">
											<span className="text-sm">Last Updated</span>
											<span className="text-sm text-muted-foreground">
												{new Date(property.lastUpdated).toLocaleDateString()}
											</span>
										</div>
									</CardContent>
								</Card>

								{/* Rental Status */}
								{property.rental.enabled && (
									<Card>
										<CardHeader>
											<CardTitle>Rental Information</CardTitle>
										</CardHeader>
										<CardContent>
											<div className="space-y-3">
												<div>
													<p className="text-sm font-medium mb-1">Active Platforms</p>
													<div className="flex flex-wrap gap-1">
														{property.rental.platforms?.map(platform => (
															<Badge key={platform} variant="default">
																{platform}
															</Badge>
														))}
													</div>
												</div>
											</div>
										</CardContent>
									</Card>
								)}

								{/* Monthly Cost */}
								<Card>
									<CardHeader>
										<CardTitle>Monthly Cost</CardTitle>
									</CardHeader>
									<CardContent>
										<p className="text-2xl font-bold">₿{property.monthlyCost.toLocaleString()}</p>
										<p className="text-sm text-muted-foreground">
											Includes maintenance and association fees
										</p>
									</CardContent>
								</Card>
							</div>
						</div>
					</TabsContent>

					<TabsContent value="rooms">
						<Card>
							<CardHeader>
								<CardTitle>Room Details & Layout</CardTitle>
								<p className="text-sm text-muted-foreground">
									Detailed information about each room in the property
								</p>
							</CardHeader>
							<CardContent>
								<div className="grid gap-6">
									{property.rooms.map(room => (
										<div key={room.id} className="border rounded-lg p-4">
											<div className="flex justify-between items-start mb-3">
												<div>
													<h3 className="font-semibold">{room.name}</h3>
													<p className="text-sm text-muted-foreground capitalize">
														{room.type} • {room.size} m²
													</p>
												</div>
												<Badge variant="outline">{room.type}</Badge>
											</div>
											<p className="text-sm mb-3">{room.description}</p>
											<div>
												<p className="text-sm font-medium mb-2">Features:</p>
												<div className="flex flex-wrap gap-1">
													{room.features.map(feature => (
														<Badge key={feature} variant="secondary" className="text-xs">
															{feature}
														</Badge>
													))}
												</div>
											</div>
										</div>
									))}
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="gallery">
						<PropertyImageGallery images={property.images} />
					</TabsContent>

					<TabsContent value="location">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center space-x-2">
									<MapPin className="w-5 h-5" />
									<span>Property Location</span>
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									<div>
										<p className="text-sm font-medium">GPS Coordinates</p>
										<p className="text-muted-foreground">
											{property.coordinates.lat}, {property.coordinates.lng}
										</p>
									</div>
									<PropertyMap 
										coordinates={property.coordinates} 
										propertyName={property.fullName}
									/>
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="owner">
						<PropertyOwnerInfo owner={property.owner} propertyId={propertyId} />
					</TabsContent>
				</Tabs>
			</div>
		</div>
	)
}