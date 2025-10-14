import { useState, useMemo } from 'react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import { useAppStore } from '@/lib/stores/app-store'
import { loginDemoUser, isDemoMode } from '@/lib/demo-utils'
import { mockVendors } from '@/lib/api/mock-data'
import { Vendor, VendorCategory } from '@/types'
import { RFQDialog } from '@/components/vendors/rfq-dialog'
import {
	Store,
	Search,
	Filter,
	Star,
	MapPin,
	Phone,
	Mail,
	Globe,
	FileText,
	Shield,
	Grid3x3,
	List,
	User,
	LogIn,
	Plus,
	CheckCircle,
	AlertCircle,
	Building,
	Award
} from 'lucide-react'

export default function VendorsPage() {
	const { isAuthenticated, user } = useAppStore()
	const [searchQuery, setSearchQuery] = useState('')
	const [selectedCategory, setSelectedCategory] = useState<VendorCategory | 'all'>('all')
	const [filterRegistered, setFilterRegistered] = useState<'all' | 'registered' | 'unregistered'>('all')
	const [minRating, setMinRating] = useState<number>(0)
	const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
	const [selectedVendor, setSelectedVendor] = useState<Vendor | null>(null)
	const [showRFQModal, setShowRFQModal] = useState(false)

	const handleDemoLogin = () => {
		try {
			loginDemoUser()
			window.location.reload()
		} catch (error) {
			console.error('Demo login failed:', error)
		}
	}

	// Show demo login option if not authenticated
	if (!isAuthenticated || !user) {
		return (
			<PageWrapper>
				<div className="flex items-center justify-center min-h-[400px]">
					<Card className="w-full max-w-md">
						<CardHeader>
							<CardTitle className="flex items-center gap-2">
								<User className="h-6 w-6" />
								Authentication Required
							</CardTitle>
							<CardDescription>
								You need to be logged in to access the vendor directory.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{isDemoMode() && (
								<div className="space-y-3">
									<p className="text-sm text-muted-foreground">
										For demo purposes, you can login with demo credentials:
									</p>
									<Button onClick={handleDemoLogin} className="w-full">
										<LogIn className="h-4 w-4 mr-2" />
										Demo Login (John Smith)
									</Button>
								</div>
							)}
							<div className="pt-3 border-t">
								<p className="text-sm text-muted-foreground">
									In production, use the login page to authenticate with your account.
								</p>
							</div>
						</CardContent>
					</Card>
				</div>
			</PageWrapper>
		)
	}

	// Filter vendors based on search and filters
	const filteredVendors = useMemo(() => {
		return mockVendors.filter(vendor => {
			// Search filter
			if (searchQuery) {
				const query = searchQuery.toLowerCase()
				const matchesSearch =
					vendor.name.toLowerCase().includes(query) ||
					vendor.description?.toLowerCase().includes(query) ||
					vendor.servicesOffered.some(service => service.toLowerCase().includes(query)) ||
					vendor.categories.some(cat => cat.toLowerCase().includes(query))

				if (!matchesSearch) return false
			}

			// Category filter
			if (selectedCategory !== 'all' && !vendor.categories.includes(selectedCategory)) {
				return false
			}

			// Registration filter
			if (filterRegistered === 'registered' && !vendor.registered) return false
			if (filterRegistered === 'unregistered' && vendor.registered) return false

			// Rating filter
			if (vendor.rating && vendor.rating.average < minRating) return false

			return true
		})
	}, [searchQuery, selectedCategory, filterRegistered, minRating])

	// Stats
	const totalVendors = mockVendors.length
	const registeredCount = mockVendors.filter(v => v.registered).length
	const unregisteredCount = mockVendors.filter(v => !v.registered).length
	const featuredCount = mockVendors.filter(v => v.featured).length

	const renderStars = (rating: number) => {
		return Array.from({ length: 5 }, (_, i) => (
			<Star
				key={i}
				className={`h-4 w-4 ${
					i < Math.floor(rating)
						? 'fill-yellow-400 text-yellow-400'
						: 'text-gray-300'
				}`}
			/>
		))
	}

	const getCategoryColor = (category: VendorCategory) => {
		const colors: Record<VendorCategory, string> = {
			hvac: 'bg-cyan-500/10 text-cyan-700',
			plumbing: 'bg-indigo-500/10 text-indigo-700',
			electrical: 'bg-yellow-500/10 text-yellow-700',
			pool_maintenance: 'bg-blue-500/10 text-blue-700',
			landscaping: 'bg-green-500/10 text-green-700',
			cleaning: 'bg-purple-500/10 text-purple-700',
			pest_control: 'bg-red-500/10 text-red-700',
			security: 'bg-orange-500/10 text-orange-700',
			appliance_repair: 'bg-blue-500/10 text-blue-700',
			carpentry: 'bg-amber-500/10 text-amber-700',
			painting: 'bg-pink-500/10 text-pink-700',
			roofing: 'bg-stone-500/10 text-stone-700',
			general_contractor: 'bg-slate-500/10 text-slate-700',
			property_management: 'bg-teal-500/10 text-teal-700',
			legal: 'bg-violet-500/10 text-violet-700',
			accounting: 'bg-emerald-500/10 text-emerald-700',
			insurance: 'bg-rose-500/10 text-rose-700',
			supplies: 'bg-lime-500/10 text-lime-700',
			other: 'bg-gray-500/10 text-gray-700'
		}
		return colors[category] || 'bg-gray-500/10 text-gray-700'
	}

	const renderVendorCard = (vendor: Vendor) => (
		<Card key={vendor.id} className="hover:shadow-lg transition-shadow">
			<CardHeader>
				<div className="flex items-start justify-between gap-4">
					<div className="flex items-start gap-3 flex-1">
						{vendor.logo && (
							<div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
								<Store className="h-6 w-6 text-gray-400" />
							</div>
						)}
						<div className="flex-1">
							<div className="flex items-center gap-2">
								<CardTitle className="text-lg">{vendor.name}</CardTitle>
								{vendor.verified && (
									<CheckCircle className="h-4 w-4 text-green-600" title="Verified Vendor" />
								)}
								{vendor.featured && (
									<Award className="h-4 w-4 text-yellow-600" title="Featured Vendor" />
								)}
							</div>
							{vendor.rating && (
								<div className="flex items-center gap-2 mt-1">
									<div className="flex">{renderStars(vendor.rating.average)}</div>
									<span className="text-sm text-muted-foreground">
										{vendor.rating.average.toFixed(1)} ({vendor.rating.totalReviews} reviews)
									</span>
								</div>
							)}
						</div>
					</div>
					<div className="flex gap-1">
						<Badge variant={vendor.registered ? 'default' : 'outline'}>
							{vendor.registered ? 'Registered' : 'Unregistered'}
						</Badge>
					</div>
				</div>
				{vendor.description && (
					<CardDescription className="mt-2">{vendor.description}</CardDescription>
				)}
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					{/* Categories */}
					<div className="flex flex-wrap gap-1">
						{vendor.categories.map((category) => (
							<Badge key={category} className={getCategoryColor(category)} variant="secondary">
								{category.replace('_', ' ')}
							</Badge>
						))}
					</div>

					{/* Contact Info */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
						{vendor.contactInfo.phone && (
							<div className="flex items-center gap-2">
								<Phone className="h-4 w-4 text-muted-foreground" />
								<span>{vendor.contactInfo.phone}</span>
							</div>
						)}
						{vendor.contactInfo.email && (
							<div className="flex items-center gap-2">
								<Mail className="h-4 w-4 text-muted-foreground" />
								<span className="truncate">{vendor.contactInfo.email}</span>
							</div>
						)}
						{vendor.contactInfo.address?.city && (
							<div className="flex items-center gap-2">
								<MapPin className="h-4 w-4 text-muted-foreground" />
								<span>{vendor.contactInfo.address.city}</span>
							</div>
						)}
						{vendor.contactInfo.website && (
							<div className="flex items-center gap-2">
								<Globe className="h-4 w-4 text-muted-foreground" />
								<a
									href={vendor.contactInfo.website}
									target="_blank"
									rel="noopener noreferrer"
									className="text-blue-600 hover:underline truncate"
								>
									Website
								</a>
							</div>
						)}
					</div>

					{/* Services */}
					{vendor.servicesOffered.length > 0 && (
						<div>
							<p className="text-sm font-medium mb-1">Services:</p>
							<p className="text-sm text-muted-foreground">
								{vendor.servicesOffered.slice(0, 3).join(', ')}
								{vendor.servicesOffered.length > 3 && ` +${vendor.servicesOffered.length - 3} more`}
							</p>
						</div>
					)}

					{/* Stats for registered vendors */}
					{vendor.registered && (
						<div className="grid grid-cols-3 gap-2 pt-2 border-t">
							{vendor.totalJobsCompleted !== undefined && (
								<div className="text-center">
									<div className="text-lg font-semibold">{vendor.totalJobsCompleted}</div>
									<div className="text-xs text-muted-foreground">Jobs</div>
								</div>
							)}
							{vendor.totalPropertiesServed !== undefined && (
								<div className="text-center">
									<div className="text-lg font-semibold">{vendor.totalPropertiesServed}</div>
									<div className="text-xs text-muted-foreground">Properties</div>
								</div>
							)}
							{vendor.businessDetails?.yearEstablished && (
								<div className="text-center">
									<div className="text-lg font-semibold">
										{new Date().getFullYear() - vendor.businessDetails.yearEstablished}
									</div>
									<div className="text-xs text-muted-foreground">Years</div>
								</div>
							)}
						</div>
					)}

					{/* Actions */}
					<div className="flex gap-2 pt-2">
						<Button
							variant="outline"
							size="sm"
							className="flex-1"
							onClick={() => setSelectedVendor(vendor)}
						>
							<Building className="h-4 w-4 mr-2" />
							View Details
						</Button>
						{vendor.acceptsRFQ && (
							<Button
								size="sm"
								className="flex-1"
								onClick={() => {
									setSelectedVendor(vendor)
									setShowRFQModal(true)
								}}
							>
								<FileText className="h-4 w-4 mr-2" />
								Request Quote
							</Button>
						)}
					</div>
				</div>
			</CardContent>
		</Card>
	)

	return (
		<PageWrapper>
			<div className="space-y-6">
				{/* Header */}
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Vendor Directory</h1>
						<p className="text-muted-foreground mt-2">
							Browse and connect with verified service providers
						</p>
					</div>
					<Button>
						<Plus className="h-4 w-4 mr-2" />
						Add Vendor
					</Button>
				</div>

				{/* Stats */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>Total Vendors</CardDescription>
							<CardTitle className="text-3xl">{totalVendors}</CardTitle>
						</CardHeader>
					</Card>
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>Registered</CardDescription>
							<CardTitle className="text-3xl text-blue-600">{registeredCount}</CardTitle>
						</CardHeader>
					</Card>
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>Unregistered</CardDescription>
							<CardTitle className="text-3xl text-gray-600">{unregisteredCount}</CardTitle>
						</CardHeader>
					</Card>
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>Featured</CardDescription>
							<CardTitle className="text-3xl text-yellow-600">{featuredCount}</CardTitle>
						</CardHeader>
					</Card>
				</div>

				{/* Search and Filters */}
				<Card>
					<CardContent className="pt-6">
						<div className="grid grid-cols-1 md:grid-cols-12 gap-4">
							{/* Search */}
							<div className="md:col-span-4">
								<div className="relative">
									<Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
									<Input
										placeholder="Search vendors, services..."
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										className="pl-9"
									/>
								</div>
							</div>

							{/* Category Filter */}
							<div className="md:col-span-3">
								<Select value={selectedCategory} onValueChange={(value) => setSelectedCategory(value as VendorCategory | 'all')}>
									<SelectTrigger>
										<SelectValue placeholder="All Categories" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Categories</SelectItem>
										<SelectItem value="hvac">HVAC</SelectItem>
										<SelectItem value="plumbing">Plumbing</SelectItem>
										<SelectItem value="electrical">Electrical</SelectItem>
										<SelectItem value="pool_maintenance">Pool Maintenance</SelectItem>
										<SelectItem value="landscaping">Landscaping</SelectItem>
										<SelectItem value="cleaning">Cleaning</SelectItem>
										<SelectItem value="pest_control">Pest Control</SelectItem>
										<SelectItem value="security">Security</SelectItem>
										<SelectItem value="appliance_repair">Appliance Repair</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Registration Filter */}
							<div className="md:col-span-2">
								<Select value={filterRegistered} onValueChange={(value) => setFilterRegistered(value as 'all' | 'registered' | 'unregistered')}>
									<SelectTrigger>
										<SelectValue placeholder="All Vendors" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="all">All Vendors</SelectItem>
										<SelectItem value="registered">Registered Only</SelectItem>
										<SelectItem value="unregistered">Unregistered Only</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* Rating Filter */}
							<div className="md:col-span-2">
								<Select value={minRating.toString()} onValueChange={(value) => setMinRating(Number(value))}>
									<SelectTrigger>
										<SelectValue placeholder="Min Rating" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="0">All Ratings</SelectItem>
										<SelectItem value="3">3+ Stars</SelectItem>
										<SelectItem value="4">4+ Stars</SelectItem>
										<SelectItem value="4.5">4.5+ Stars</SelectItem>
									</SelectContent>
								</Select>
							</div>

							{/* View Toggle */}
							<div className="md:col-span-1 flex gap-1">
								<Button
									variant={viewMode === 'grid' ? 'default' : 'outline'}
									size="icon"
									onClick={() => setViewMode('grid')}
								>
									<Grid3x3 className="h-4 w-4" />
								</Button>
								<Button
									variant={viewMode === 'list' ? 'default' : 'outline'}
									size="icon"
									onClick={() => setViewMode('list')}
								>
									<List className="h-4 w-4" />
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Results */}
				<div>
					<p className="text-sm text-muted-foreground mb-4">
						{filteredVendors.length} vendor{filteredVendors.length !== 1 ? 's' : ''} found
					</p>
					{filteredVendors.length === 0 ? (
						<Card>
							<CardContent className="text-center py-12">
								<Store className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
								<p className="text-lg font-medium">No vendors found</p>
								<p className="text-sm text-muted-foreground mt-2">
									Try adjusting your search or filters
								</p>
							</CardContent>
						</Card>
					) : (
						<div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
							{filteredVendors.map(renderVendorCard)}
						</div>
					)}
				</div>
			</div>

			{/* Vendor Detail Modal - Placeholder */}
			{selectedVendor && !showRFQModal && (
				<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
					<Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<CardTitle>{selectedVendor.name}</CardTitle>
							<CardDescription>Vendor details</CardDescription>
						</CardHeader>
						<CardContent>
							<p className="text-sm">Detailed vendor view coming soon...</p>
							<Button
								className="mt-4"
								onClick={() => setSelectedVendor(null)}
							>
								Close
							</Button>
						</CardContent>
					</Card>
				</div>
			)}

			{/* RFQ Dialog */}
			<RFQDialog
				vendor={showRFQModal ? selectedVendor : null}
				isOpen={showRFQModal}
				onClose={() => {
					setShowRFQModal(false)
					setSelectedVendor(null)
				}}
			/>
		</PageWrapper>
	)
}
