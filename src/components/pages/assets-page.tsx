import { useState } from 'react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { useAppStore } from '@/lib/stores/app-store'
import { loginDemoUser, isDemoMode } from '@/lib/demo-utils'
import { mockAssets, mockWarranties } from '@/lib/api/mock-data'
import { Asset } from '@/types'
import {
	Box,
	Wrench,
	AlertTriangle,
	Eye,
	User,
	LogIn,
	Plus,
	Filter,
	Shield,
	Calendar,
	DollarSign,
	ExternalLink
} from 'lucide-react'
import { format } from 'date-fns'

export default function AssetsPage() {
	const { currentProperty, isAuthenticated, user } = useAppStore()
	const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)

	const handleDemoLogin = () => {
		try {
			loginDemoUser()
			window.location.reload()
		} catch (error) {
			console.error('Demo login failed:', error)
		}
	}

	// Show demo login option if not authenticated and in demo mode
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
								You need to be logged in to access asset management.
							</CardDescription>
						</CardHeader>
						<CardContent className="space-y-4">
							{isDemoMode() && (
								<div className="space-y-3">
									<p className="text-sm text-muted-foreground">
										For demo purposes, you can login with demo credentials:
									</p>
									<Button
										onClick={handleDemoLogin}
										className="w-full"
									>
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

	// Filter assets based on current property
	const propertyAssets = currentProperty
		? mockAssets.filter(asset => asset.propertyId === currentProperty.id)
		: []

	// Categorize assets by operational status
	const operationalAssets = propertyAssets.filter(asset => asset.operationalStatus === 'operational')
	const maintenanceAssets = propertyAssets.filter(asset => asset.operationalStatus === 'maintenance')
	const brokenAssets = propertyAssets.filter(asset => asset.operationalStatus === 'broken')
	const retiredAssets = propertyAssets.filter(asset => asset.operationalStatus === 'retired')

	// Assets needing attention
	const assetsNeedingService = propertyAssets.filter(asset => {
		if (!asset.nextServiceDate) return false
		const now = new Date()
		const daysUntilService = Math.ceil((asset.nextServiceDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
		return daysUntilService <= 30 && daysUntilService >= 0
	})

	const overdueServiceAssets = propertyAssets.filter(asset => {
		if (!asset.nextServiceDate) return false
		return asset.nextServiceDate < new Date()
	})

	// Assets by warranty status
	const inWarrantyAssets = propertyAssets.filter(asset => asset.warrantyStatus === 'in_warranty')
	const expiredWarrantyAssets = propertyAssets.filter(asset => asset.warrantyStatus === 'expired')

	const getCategoryColor = (category: Asset['category']) => {
		switch (category) {
			case 'hvac': return 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
			case 'appliance': return 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
			case 'plumbing': return 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300'
			case 'electrical': return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300'
			case 'pool': return 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
			case 'structural': return 'bg-stone-500/10 text-stone-700 dark:text-stone-300'
			case 'security': return 'bg-red-500/10 text-red-700 dark:text-red-300'
			case 'furniture': return 'bg-amber-500/10 text-amber-700 dark:text-amber-300'
			case 'electronics': return 'bg-violet-500/10 text-violet-700 dark:text-violet-300'
			default: return 'bg-muted text-muted-foreground'
		}
	}

	const getOperationalStatusColor = (status: Asset['operationalStatus']) => {
		switch (status) {
			case 'operational': return 'bg-green-500/10 text-green-700 dark:text-green-300'
			case 'maintenance': return 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300'
			case 'broken': return 'bg-red-500/10 text-red-700 dark:text-red-300'
			case 'retired': return 'bg-gray-500/10 text-gray-700 dark:text-gray-300'
			default: return 'bg-muted text-muted-foreground'
		}
	}

	const getWarrantyStatusBadge = (asset: Asset) => {
		if (asset.warrantyStatus === 'in_warranty') {
			return (
				<Badge className="bg-green-500/10 text-green-700 dark:text-green-300">
					<Shield className="h-3 w-3 mr-1" />
					In Warranty
				</Badge>
			)
		} else if (asset.warrantyStatus === 'expired') {
			return (
				<Badge variant="outline" className="text-orange-700 dark:text-orange-300">
					<Shield className="h-3 w-3 mr-1" />
					Warranty Expired
				</Badge>
			)
		}
		return null
	}

	const getServiceStatusBadge = (asset: Asset) => {
		if (asset.hasServiceAgreement && asset.serviceStatus === 'active') {
			return (
				<Badge className="bg-blue-500/10 text-blue-700 dark:text-blue-300">
					<Wrench className="h-3 w-3 mr-1" />
					Service Agreement
				</Badge>
			)
		}
		return null
	}

	const getServiceDueBadge = (asset: Asset) => {
		if (!asset.nextServiceDate) return null

		const now = new Date()
		const daysUntilService = Math.ceil((asset.nextServiceDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

		if (daysUntilService < 0) {
			return (
				<Badge className="bg-red-500/10 text-red-700 dark:text-red-400">
					<AlertTriangle className="h-3 w-3 mr-1" />
					Service Overdue
				</Badge>
			)
		} else if (daysUntilService <= 7) {
			return (
				<Badge className="bg-red-500/10 text-red-700 dark:text-red-400">
					<Calendar className="h-3 w-3 mr-1" />
					Service Due in {daysUntilService} days
				</Badge>
			)
		} else if (daysUntilService <= 30) {
			return (
				<Badge className="bg-orange-500/10 text-orange-700 dark:text-orange-400">
					<Calendar className="h-3 w-3 mr-1" />
					Service Due in {daysUntilService} days
				</Badge>
			)
		}

		return null
	}

	const renderAssetCard = (asset: Asset) => (
		<Card key={asset.id} className="hover:bg-muted/50 transition-colors">
			<CardHeader>
				<div className="flex items-start justify-between">
					<div className="space-y-1 flex-1">
						<CardTitle className="text-lg">{asset.name}</CardTitle>
						<CardDescription className="flex items-center gap-2">
							<span>{asset.manufacturer}</span>
							{asset.model && <span>• {asset.model}</span>}
							{asset.location && <span>• {asset.location}</span>}
						</CardDescription>
					</div>
					<div className="flex gap-2">
						<Badge className={getCategoryColor(asset.category)}>
							{asset.category}
						</Badge>
						<Badge className={getOperationalStatusColor(asset.operationalStatus)}>
							{asset.operationalStatus}
						</Badge>
					</div>
				</div>
			</CardHeader>
			<CardContent>
				<div className="space-y-4">
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
						<div>
							<span className="font-medium text-muted-foreground">Install Date</span>
							<p>{format(asset.installDate, 'MMM d, yyyy')}</p>
						</div>
						{asset.lastServiceDate && (
							<div>
								<span className="font-medium text-muted-foreground">Last Service</span>
								<p>{format(asset.lastServiceDate, 'MMM d, yyyy')}</p>
							</div>
						)}
						{asset.warrantyExpiryDate && (
							<div>
								<span className="font-medium text-muted-foreground">Warranty Until</span>
								<p>{format(asset.warrantyExpiryDate, 'MMM d, yyyy')}</p>
							</div>
						)}
						{asset.costTracking && (
							<div>
								<span className="font-medium text-muted-foreground">Total Cost</span>
								<p>฿{asset.costTracking.totalCostOfOwnership.toLocaleString()}</p>
							</div>
						)}
					</div>

					<div className="flex flex-wrap gap-2">
						{getWarrantyStatusBadge(asset)}
						{getServiceStatusBadge(asset)}
						{getServiceDueBadge(asset)}
					</div>

					{asset.serviceHistory.length > 0 && (
						<div className="text-sm text-muted-foreground">
							{asset.serviceHistory.length} service record{asset.serviceHistory.length !== 1 ? 's' : ''}
						</div>
					)}

					<div className="flex gap-2">
						<Button
							variant="outline"
							size="sm"
							onClick={() => setSelectedAsset(asset)}
						>
							<Eye className="h-4 w-4 mr-2" />
							View Details
						</Button>
						{asset.warrantyId && (
							<Button
								variant="outline"
								size="sm"
								onClick={() => {
									// Navigate to warranties tab with this warranty selected
									// For now just show placeholder
								}}
							>
								<Shield className="h-4 w-4 mr-2" />
								View Warranty
							</Button>
						)}
						{asset.manufacturerLinks?.website && (
							<Button
								variant="outline"
								size="sm"
								onClick={() => window.open(asset.manufacturerLinks?.website, '_blank')}
							>
								<ExternalLink className="h-4 w-4 mr-2" />
								Manufacturer
							</Button>
						)}
					</div>
				</div>
			</CardContent>
		</Card>
	)

	return (
		<PageWrapper>
			<div className="space-y-8">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Asset Management</h1>
						<p className="text-muted-foreground mt-2">
							{currentProperty
								? `Track and manage assets for ${currentProperty.displayName}`
								: 'Select a property to view assets'
							}
						</p>
					</div>
					<div className="flex gap-2">
						<Button variant="outline" size="sm">
							<Filter className="h-4 w-4 mr-2" />
							Filter
						</Button>
						<Button size="sm">
							<Plus className="h-4 w-4 mr-2" />
							Add Asset
						</Button>
					</div>
				</div>

				{/* Alerts for assets needing attention */}
				{(overdueServiceAssets.length > 0 || assetsNeedingService.length > 0) && (
					<Card className="border-orange-500/50 bg-orange-500/10">
						<CardHeader>
							<CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
								<AlertTriangle className="h-5 w-5" />
								Assets Requiring Attention
							</CardTitle>
							<CardDescription className="text-orange-600 dark:text-orange-500">
								{overdueServiceAssets.length} overdue service{overdueServiceAssets.length !== 1 ? 's' : ''} • {assetsNeedingService.length} upcoming service{assetsNeedingService.length !== 1 ? 's' : ''}
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-2">
								{overdueServiceAssets.map(asset => (
									<div key={asset.id} className="flex items-center justify-between text-sm">
										<span className="font-medium">{asset.name}</span>
										<Badge variant="destructive">
											Service Overdue
										</Badge>
									</div>
								))}
								{assetsNeedingService.map(asset => (
									<div key={asset.id} className="flex items-center justify-between text-sm">
										<span className="font-medium">{asset.name}</span>
										<Badge className="bg-orange-500/10 text-orange-700 dark:text-orange-400">
											Service Due {format(asset.nextServiceDate!, 'MMM d')}
										</Badge>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				)}

				{/* Statistics Cards */}
				<div className="grid grid-cols-1 md:grid-cols-4 gap-4">
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>Total Assets</CardDescription>
							<CardTitle className="text-3xl">{propertyAssets.length}</CardTitle>
						</CardHeader>
					</Card>
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>Operational</CardDescription>
							<CardTitle className="text-3xl text-green-600">{operationalAssets.length}</CardTitle>
						</CardHeader>
					</Card>
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>In Warranty</CardDescription>
							<CardTitle className="text-3xl text-blue-600">{inWarrantyAssets.length}</CardTitle>
						</CardHeader>
					</Card>
					<Card>
						<CardHeader className="pb-2">
							<CardDescription>Need Attention</CardDescription>
							<CardTitle className="text-3xl text-orange-600">
								{maintenanceAssets.length + brokenAssets.length + overdueServiceAssets.length}
							</CardTitle>
						</CardHeader>
					</Card>
				</div>

				<Tabs defaultValue="all" className="space-y-6">
					<TabsList className="grid w-full grid-cols-5">
						<TabsTrigger value="all" className="flex items-center gap-2">
							<Box className="h-4 w-4" />
							All ({propertyAssets.length})
						</TabsTrigger>
						<TabsTrigger value="operational" className="flex items-center gap-2">
							<Box className="h-4 w-4" />
							Operational ({operationalAssets.length})
						</TabsTrigger>
						<TabsTrigger value="maintenance" className="flex items-center gap-2">
							<Wrench className="h-4 w-4" />
							Maintenance ({maintenanceAssets.length})
						</TabsTrigger>
						<TabsTrigger value="warranty" className="flex items-center gap-2">
							<Shield className="h-4 w-4" />
							In Warranty ({inWarrantyAssets.length})
						</TabsTrigger>
						<TabsTrigger value="service" className="flex items-center gap-2">
							<Calendar className="h-4 w-4" />
							Service Due ({assetsNeedingService.length})
						</TabsTrigger>
					</TabsList>

					<TabsContent value="all" className="space-y-4">
						{propertyAssets.length === 0 ? (
							<Card>
								<CardContent className="text-center py-8">
									<Box className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
									<p className="text-muted-foreground">No assets found for this property</p>
								</CardContent>
							</Card>
						) : (
							<div className="grid gap-4">
								{propertyAssets.map(renderAssetCard)}
							</div>
						)}
					</TabsContent>

					<TabsContent value="operational" className="space-y-4">
						<div className="grid gap-4">
							{operationalAssets.map(renderAssetCard)}
						</div>
					</TabsContent>

					<TabsContent value="maintenance" className="space-y-4">
						{maintenanceAssets.length === 0 && brokenAssets.length === 0 ? (
							<Card>
								<CardContent className="text-center py-8">
									<Wrench className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
									<p className="text-muted-foreground">No assets in maintenance or broken status</p>
								</CardContent>
							</Card>
						) : (
							<div className="space-y-6">
								{maintenanceAssets.length > 0 && (
									<div>
										<h3 className="text-lg font-semibold mb-3">Under Maintenance</h3>
										<div className="grid gap-4">
											{maintenanceAssets.map(renderAssetCard)}
										</div>
									</div>
								)}
								{brokenAssets.length > 0 && (
									<div>
										<h3 className="text-lg font-semibold mb-3 text-red-700 dark:text-red-400">Broken</h3>
										<div className="grid gap-4">
											{brokenAssets.map(renderAssetCard)}
										</div>
									</div>
								)}
							</div>
						)}
					</TabsContent>

					<TabsContent value="warranty" className="space-y-4">
						<div className="grid gap-4">
							{inWarrantyAssets.map(renderAssetCard)}
						</div>
					</TabsContent>

					<TabsContent value="service" className="space-y-4">
						{assetsNeedingService.length === 0 && overdueServiceAssets.length === 0 ? (
							<Card>
								<CardContent className="text-center py-8">
									<Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
									<p className="text-muted-foreground">No assets requiring service soon</p>
								</CardContent>
							</Card>
						) : (
							<div className="space-y-6">
								{overdueServiceAssets.length > 0 && (
									<div>
										<h3 className="text-lg font-semibold mb-3 text-red-700 dark:text-red-400">
											Overdue ({overdueServiceAssets.length})
										</h3>
										<div className="grid gap-4">
											{overdueServiceAssets.map(renderAssetCard)}
										</div>
									</div>
								)}
								{assetsNeedingService.length > 0 && (
									<div>
										<h3 className="text-lg font-semibold mb-3 text-orange-700 dark:text-orange-400">
											Due Soon ({assetsNeedingService.length})
										</h3>
										<div className="grid gap-4">
											{assetsNeedingService.map(renderAssetCard)}
										</div>
									</div>
								)}
							</div>
						)}
					</TabsContent>
				</Tabs>
			</div>

			{/* Asset Details Modal - TODO: Create component */}
			{selectedAsset && (
				<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
					<Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto m-4">
						<CardHeader>
							<CardTitle>{selectedAsset.name}</CardTitle>
							<CardDescription>Asset details and service history</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="text-sm">
								<p>Detailed view coming soon...</p>
								<Button
									className="mt-4"
									onClick={() => setSelectedAsset(null)}
								>
									Close
								</Button>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</PageWrapper>
	)
}
