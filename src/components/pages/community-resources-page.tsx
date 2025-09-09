import { useState } from 'react'
import { Search, Download, Phone, MapPin, Clock, Star } from 'lucide-react'
import { PageWrapper } from '../layout/page-wrapper'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card'
import { Input } from '../ui/input'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Separator } from '../ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'

interface Contact {
	id: string
	name: string
	category: 'emergency' | 'maintenance' | 'medical' | 'transport' | 'government'
	phone: string
	altPhone?: string
	address?: string
	hours?: string
	description?: string
	rating?: number
}

interface Business {
	id: string
	name: string
	category: 'restaurant' | 'shop' | 'service' | 'attraction'
	phone?: string
	address?: string
	hours?: string
	description?: string
	rating?: number
	price?: string
}

interface Rule {
	id: string
	title: string
	category: 'community' | 'property' | 'rental' | 'maintenance'
	content: string
	lastUpdated: Date
}

const mockContacts: Contact[] = [
	{
		id: '1',
		name: 'Emergency Services (Thailand)',
		category: 'emergency',
		phone: '191',
		description: 'National emergency hotline',
	},
	{
		id: '2',
		name: 'Krabi Hospital',
		category: 'medical',
		phone: '+66 75 611 212',
		address: '325 Utarakit Road, Krabi Town',
		hours: '24 hours',
		description: 'Main hospital serving Ko Lanta area',
		rating: 4.2,
	},
	{
		id: '3',
		name: 'Malee Beach Maintenance',
		category: 'maintenance',
		phone: '+66 89 123 4567',
		altPhone: '+66 91 234 5678',
		hours: '8:00 AM - 5:00 PM',
		description: 'Community maintenance team',
	},
	{
		id: '4',
		name: 'Ko Lanta Ferry Terminal',
		category: 'transport',
		phone: '+66 75 684 109',
		address: 'Ban Saladan Pier, Ko Lanta',
		hours: '6:00 AM - 6:00 PM',
		description: 'Main ferry connection to mainland',
		rating: 4.0,
	},
]

const mockBusinesses: Business[] = [
	{
		id: '1',
		name: 'Time for Lime',
		category: 'restaurant',
		phone: '+66 75 684 590',
		address: 'Long Beach, Ko Lanta',
		hours: '11:00 AM - 10:00 PM',
		description: 'Cooking school and restaurant',
		rating: 4.5,
		price: '฿฿฿',
	},
	{
		id: '2',
		name: '7-Eleven Saladan',
		category: 'shop',
		phone: '+66 75 684 123',
		address: 'Ban Saladan, Ko Lanta',
		hours: '24 hours',
		description: 'Convenience store, ATM available',
		rating: 4.0,
		price: '฿',
	},
	{
		id: '3',
		name: 'Lanta Animal Welfare',
		category: 'service',
		phone: '+66 80 143 5557',
		address: 'Long Beach Road, Ko Lanta',
		hours: '9:00 AM - 5:00 PM',
		description: 'Veterinary services and animal shelter',
		rating: 4.8,
	},
]

const mockRules: Rule[] = [
	{
		id: '1',
		title: 'Community Quiet Hours',
		category: 'community',
		content: 'Quiet hours are from 10:00 PM to 7:00 AM daily. Please be considerate of neighbors during these times.',
		lastUpdated: new Date('2024-12-01'),
	},
	{
		id: '2',
		title: 'Pool Usage Guidelines',
		category: 'property',
		content: 'Pool hours are 6:00 AM to 10:00 PM. Children must be supervised at all times. No glass containers in pool area.',
		lastUpdated: new Date('2024-11-15'),
	},
	{
		id: '3',
		title: 'Rental Property Requirements',
		category: 'rental',
		content: 'All rental properties must be registered with community management. Maximum occupancy limits must be observed.',
		lastUpdated: new Date('2024-10-20'),
	},
]

export default function CommunityResourcesPage() {
	const [searchTerm, setSearchTerm] = useState('')
	const [selectedCategory, setSelectedCategory] = useState<string>('all')

	const filteredContacts = mockContacts.filter(contact =>
		contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
		contact.description?.toLowerCase().includes(searchTerm.toLowerCase())
	)

	const filteredBusinesses = mockBusinesses.filter(business =>
		business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
		business.description?.toLowerCase().includes(searchTerm.toLowerCase())
	)

	const filteredRules = mockRules.filter(rule =>
		rule.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
		rule.content.toLowerCase().includes(searchTerm.toLowerCase())
	)

	function handleExportPDF() {
		// TODO: Implement PDF export functionality
		console.log('Exporting community resources to PDF...')
	}

	function ContactCard({ contact }: { contact: Contact }) {
		const categoryColors = {
			emergency: 'bg-red-100 text-red-800',
			maintenance: 'bg-blue-100 text-blue-800',
			medical: 'bg-green-100 text-green-800',
			transport: 'bg-purple-100 text-purple-800',
			government: 'bg-gray-100 text-gray-800',
		}

		return (
			<Card className="h-full">
				<CardHeader className="pb-3">
					<div className="flex items-start justify-between">
						<div className="space-y-1">
							<CardTitle className="text-lg">{contact.name}</CardTitle>
							<Badge className={categoryColors[contact.category]}>
								{contact.category}
							</Badge>
						</div>
						{contact.rating && (
							<div className="flex items-center gap-1">
								<Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
								<span className="text-sm font-medium">{contact.rating}</span>
							</div>
						)}
					</div>
				</CardHeader>
				<CardContent className="space-y-3">
					<div className="flex items-center gap-2">
						<Phone className="h-4 w-4 text-muted-foreground" />
						<a href={`tel:${contact.phone}`} className="text-sm font-medium hover:underline">
							{contact.phone}
						</a>
					</div>
					
					{contact.altPhone && (
						<div className="flex items-center gap-2">
							<Phone className="h-4 w-4 text-muted-foreground" />
							<a href={`tel:${contact.altPhone}`} className="text-sm text-muted-foreground hover:underline">
								{contact.altPhone}
							</a>
						</div>
					)}

					{contact.address && (
						<div className="flex items-start gap-2">
							<MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
							<span className="text-sm text-muted-foreground">{contact.address}</span>
						</div>
					)}

					{contact.hours && (
						<div className="flex items-center gap-2">
							<Clock className="h-4 w-4 text-muted-foreground" />
							<span className="text-sm text-muted-foreground">{contact.hours}</span>
						</div>
					)}

					{contact.description && (
						<p className="text-sm text-muted-foreground">{contact.description}</p>
					)}
				</CardContent>
			</Card>
		)
	}

	function BusinessCard({ business }: { business: Business }) {
		const categoryColors = {
			restaurant: 'bg-orange-100 text-orange-800',
			shop: 'bg-blue-100 text-blue-800',
			service: 'bg-green-100 text-green-800',
			attraction: 'bg-purple-100 text-purple-800',
		}

		return (
			<Card className="h-full">
				<CardHeader className="pb-3">
					<div className="flex items-start justify-between">
						<div className="space-y-1">
							<CardTitle className="text-lg">{business.name}</CardTitle>
							<div className="flex gap-2">
								<Badge className={categoryColors[business.category]}>
									{business.category}
								</Badge>
								{business.price && (
									<Badge variant="outline">{business.price}</Badge>
								)}
							</div>
						</div>
						{business.rating && (
							<div className="flex items-center gap-1">
								<Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
								<span className="text-sm font-medium">{business.rating}</span>
							</div>
						)}
					</div>
				</CardHeader>
				<CardContent className="space-y-3">
					{business.phone && (
						<div className="flex items-center gap-2">
							<Phone className="h-4 w-4 text-muted-foreground" />
							<a href={`tel:${business.phone}`} className="text-sm font-medium hover:underline">
								{business.phone}
							</a>
						</div>
					)}

					{business.address && (
						<div className="flex items-start gap-2">
							<MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
							<span className="text-sm text-muted-foreground">{business.address}</span>
						</div>
					)}

					{business.hours && (
						<div className="flex items-center gap-2">
							<Clock className="h-4 w-4 text-muted-foreground" />
							<span className="text-sm text-muted-foreground">{business.hours}</span>
						</div>
					)}

					{business.description && (
						<p className="text-sm text-muted-foreground">{business.description}</p>
					)}
				</CardContent>
			</Card>
		)
	}

	function RuleCard({ rule }: { rule: Rule }) {
		const categoryColors = {
			community: 'bg-blue-100 text-blue-800',
			property: 'bg-green-100 text-green-800',
			rental: 'bg-purple-100 text-purple-800',
			maintenance: 'bg-orange-100 text-orange-800',
		}

		return (
			<Card>
				<CardHeader>
					<div className="flex items-start justify-between">
						<div className="space-y-1">
							<CardTitle className="text-lg">{rule.title}</CardTitle>
							<Badge className={categoryColors[rule.category]}>
								{rule.category}
							</Badge>
						</div>
						<span className="text-xs text-muted-foreground">
							Updated {rule.lastUpdated.toLocaleDateString()}
						</span>
					</div>
				</CardHeader>
				<CardContent>
					<p className="text-sm">{rule.content}</p>
				</CardContent>
			</Card>
		)
	}

	return (
		<PageWrapper title="Community Resources">
			<div className="space-y-6">
				{/* Header with search and export */}
				<div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div className="relative flex-1 max-w-sm">
						<Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
						<Input
							placeholder="Search resources..."
							value={searchTerm}
							onChange={(e) => setSearchTerm(e.target.value)}
							className="pl-9"
						/>
					</div>
					<Button onClick={handleExportPDF} variant="outline">
						<Download className="h-4 w-4 mr-2" />
						Export PDF
					</Button>
				</div>

				{/* Content tabs */}
				<Tabs defaultValue="contacts" className="space-y-6">
					<TabsList className="grid w-full grid-cols-4">
						<TabsTrigger value="contacts">Emergency Contacts</TabsTrigger>
						<TabsTrigger value="businesses">Local Businesses</TabsTrigger>
						<TabsTrigger value="rules">Rules & Regulations</TabsTrigger>
						<TabsTrigger value="island">Island Guide</TabsTrigger>
					</TabsList>

					<TabsContent value="contacts" className="space-y-4">
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{filteredContacts.map((contact) => (
								<ContactCard key={contact.id} contact={contact} />
							))}
						</div>
					</TabsContent>

					<TabsContent value="businesses" className="space-y-4">
						<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
							{filteredBusinesses.map((business) => (
								<BusinessCard key={business.id} business={business} />
							))}
						</div>
					</TabsContent>

					<TabsContent value="rules" className="space-y-4">
						<div className="grid gap-4">
							{filteredRules.map((rule) => (
								<RuleCard key={rule.id} rule={rule} />
							))}
						</div>
					</TabsContent>

					<TabsContent value="island" className="space-y-4">
						<div className="grid gap-6 lg:grid-cols-2">
							<Card>
								<CardHeader>
									<CardTitle>Getting Around Ko Lanta</CardTitle>
									<CardDescription>Transportation options on the island</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									<div>
										<h4 className="font-semibold mb-2">Motorbike Rental</h4>
										<p className="text-sm text-muted-foreground">
											Most convenient way to explore the island. Available at many locations, 
											~300-400 THB per day. Remember to wear helmets and drive carefully.
										</p>
									</div>
									<Separator />
									<div>
										<h4 className="font-semibold mb-2">Songthaews (Local Trucks)</h4>
										<p className="text-sm text-muted-foreground">
											Shared transportation between beaches and towns. 
											Flag them down or ask at your accommodation.
										</p>
									</div>
									<Separator />
									<div>
										<h4 className="font-semibold mb-2">Ferry Schedule</h4>
										<p className="text-sm text-muted-foreground">
											Ferries to Krabi: 8:00 AM, 11:00 AM, 2:00 PM, 5:00 PM<br />
											Duration: ~2 hours to mainland
										</p>
									</div>
								</CardContent>
							</Card>

							<Card>
								<CardHeader>
									<CardTitle>Essential Services</CardTitle>
									<CardDescription>Important services and facilities</CardDescription>
								</CardHeader>
								<CardContent className="space-y-4">
									<div>
										<h4 className="font-semibold mb-2">Banking & ATMs</h4>
										<p className="text-sm text-muted-foreground">
											ATMs available in Saladan town and at larger beaches. 
											Some accept international cards, but fees may apply.
										</p>
									</div>
									<Separator />
									<div>
										<h4 className="font-semibold mb-2">Internet & Mobile</h4>
										<p className="text-sm text-muted-foreground">
											Good 4G coverage on most of the island. WiFi available 
											at most accommodations and restaurants.
										</p>
									</div>
									<Separator />
									<div>
										<h4 className="font-semibold mb-2">Grocery Shopping</h4>
										<p className="text-sm text-muted-foreground">
											7-Eleven stores in main areas. Fresh markets in Saladan 
											for local produce and seafood.
										</p>
									</div>
								</CardContent>
							</Card>
						</div>
					</TabsContent>
				</Tabs>
			</div>
		</PageWrapper>
	)
}