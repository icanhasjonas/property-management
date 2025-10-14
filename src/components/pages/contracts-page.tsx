import { useState } from 'react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ContractDetailsModal } from '@/components/contracts/contract-details-modal'
import { useAppStore } from '@/lib/stores/app-store'
import { loginDemoUser, isDemoMode } from '@/lib/demo-utils'
import { mockContracts, mockWarranties } from '@/lib/api/mock-data'
import { Contract, Warranty } from '@/types'
import {
	ScrollText,
	Calendar,
	AlertTriangle,
	Download,
	Eye,
	User,
	LogIn,
	Plus,
	Filter,
	Bell,
	ShieldCheck
} from 'lucide-react'
import { format } from 'date-fns'

export default function ContractsPage() {
	const { currentProperty, isAuthenticated, user } = useAppStore()
	const [selectedContract, setSelectedContract] = useState<Contract | null>(null)
	const [selectedWarranty, setSelectedWarranty] = useState<Warranty | null>(null)

	const handleDemoLogin = () => {
		try {
			loginDemoUser()
			// Force page refresh to update the authentication state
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
								You need to be logged in to access contracts.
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

	// Filter contracts based on current property
	const propertyContracts = currentProperty 
		? mockContracts.filter(contract => 
			contract.propertyId === currentProperty.id || contract.type === 'community'
		)
		: mockContracts.filter(contract => contract.type === 'community')

	// Separate active and expired contracts
	const now = new Date()
	const activeContracts = propertyContracts.filter(contract => 
		contract.endDate ? contract.endDate > now : true
	)
	const expiredContracts = propertyContracts.filter(contract => 
		contract.endDate ? contract.endDate <= now : false
	)

	// Get contracts expiring soon (within 60 days)
	const expiringContracts = activeContracts.filter(contract => {
		if (!contract.endDate) return false
		const daysUntilExpiry = Math.ceil((contract.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
		return daysUntilExpiry <= 60
	})

	// Filter warranties based on current property
	const propertyWarranties = currentProperty
		? mockWarranties.filter(warranty =>
			warranty.propertyId === currentProperty.id || !warranty.propertyId // Include community equipment
		)
		: mockWarranties.filter(warranty => !warranty.propertyId) // Only community equipment

	// Separate active and expired warranties
	const activeWarranties = propertyWarranties.filter(warranty =>
		warranty.endDate > now
	)
	const expiredWarranties = propertyWarranties.filter(warranty =>
		warranty.endDate <= now
	)

	// Get warranties expiring soon (within 60 days)
	const expiringWarranties = activeWarranties.filter(warranty => {
		const daysUntilExpiry = Math.ceil((warranty.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
		return daysUntilExpiry <= 60
	})

	const getWarrantyCategoryColor = (category: Warranty['itemCategory']) => {
		switch (category) {
			case 'appliance': return 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
			case 'hvac': return 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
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

	const getWarrantyExpiryStatus = (warranty: Warranty) => {
		const daysUntilExpiry = Math.ceil((warranty.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))

		if (daysUntilExpiry < 0) {
			return { label: 'Expired', color: 'bg-red-500/10 text-red-700 dark:text-red-400' }
		} else if (daysUntilExpiry <= 14) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-red-500/10 text-red-700 dark:text-red-400' }
		} else if (daysUntilExpiry <= 30) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400' }
		} else if (daysUntilExpiry <= 60) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-orange-500/10 text-orange-700 dark:text-orange-400' }
		}

		return null
	}

	const getContractTypeColor = (type: Contract['type']) => {
		switch (type) {
			case 'community': return 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
			case 'service': return 'bg-green-500/10 text-green-700 dark:text-green-300'
			case 'agent': return 'bg-purple-500/10 text-purple-700 dark:text-purple-300'
			case 'insurance': return 'bg-orange-500/10 text-orange-700 dark:text-orange-300'
			default: return 'bg-muted text-muted-foreground'
		}
	}

	const getExpiryStatus = (contract: Contract) => {
		if (!contract.endDate) return null
		
		const daysUntilExpiry = Math.ceil((contract.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
		
		if (daysUntilExpiry < 0) {
			return { label: 'Expired', color: 'bg-red-500/10 text-red-700 dark:text-red-400' }
		} else if (daysUntilExpiry <= 14) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-red-500/10 text-red-700 dark:text-red-400' }
		} else if (daysUntilExpiry <= 30) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-400' }
		} else if (daysUntilExpiry <= 60) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-orange-500/10 text-orange-700 dark:text-orange-400' }
		}
		
		return null
	}

	return (
		<PageWrapper>
			<div className="space-y-8">
				<div className="flex items-center justify-between">
					<div>
						<h1 className="text-3xl font-bold">Contracts</h1>
						<p className="text-muted-foreground mt-2">
							{currentProperty 
								? `Manage contracts and agreements for ${currentProperty.displayName}` 
								: 'Manage community contracts and agreements'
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
							Upload Contract
						</Button>
					</div>
				</div>

				{/* Alert for expiring contracts */}
				{expiringContracts.length > 0 && (
					<Card className="border-orange-500/50 bg-orange-500/10">
						<CardHeader>
							<CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
								<AlertTriangle className="h-5 w-5" />
								{expiringContracts.length} Contract{expiringContracts.length !== 1 ? 's' : ''} Expiring Soon
							</CardTitle>
							<CardDescription className="text-orange-600 dark:text-orange-500">
								The following contracts require your attention for renewal or termination.
							</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="space-y-2">
								{expiringContracts.map(contract => (
									<div key={contract.id} className="flex items-center justify-between text-sm">
										<span className="font-medium">{contract.title}</span>
										<Badge variant="secondary" className="bg-orange-500/10 text-orange-700 dark:text-orange-400">
											Expires {format(contract.endDate!, 'MMM d, yyyy')}
										</Badge>
									</div>
								))}
							</div>
						</CardContent>
					</Card>
				)}

				<Tabs defaultValue="active" className="space-y-6">
					<TabsList className="grid w-full grid-cols-4">
						<TabsTrigger value="active" className="flex items-center gap-2">
							<ScrollText className="h-4 w-4" />
							Active ({activeContracts.length})
						</TabsTrigger>
						<TabsTrigger value="expiring" className="flex items-center gap-2">
							<Bell className="h-4 w-4" />
							Expiring ({expiringContracts.length})
						</TabsTrigger>
						<TabsTrigger value="expired" className="flex items-center gap-2">
							<Calendar className="h-4 w-4" />
							Expired ({expiredContracts.length})
						</TabsTrigger>
						<TabsTrigger value="warranties" className="flex items-center gap-2">
							<ShieldCheck className="h-4 w-4" />
							Warranties ({activeWarranties.length})
						</TabsTrigger>
					</TabsList>

					<TabsContent value="active" className="space-y-4">
						<div className="grid gap-4">
							{activeContracts.map(contract => (
								<Card key={contract.id} className="hover:bg-muted/50 transition-colors">
									<CardHeader>
										<div className="flex items-start justify-between">
											<div className="space-y-1">
												<CardTitle className="text-lg">{contract.title}</CardTitle>
												{contract.description && (
													<CardDescription>{contract.description}</CardDescription>
												)}
											</div>
											<div className="flex gap-2">
												<Badge className={getContractTypeColor(contract.type)}>
													{contract.type}
												</Badge>
												{contract.contractNumber && (
													<Badge variant="outline">
														{contract.contractNumber}
													</Badge>
												)}
											</div>
										</div>
									</CardHeader>
									<CardContent>
										<div className="space-y-4">
											<div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
												<div>
													<span className="font-medium text-muted-foreground">Start Date</span>
													<p>{format(contract.startDate, 'MMM d, yyyy')}</p>
												</div>
												{contract.endDate && (
													<div>
														<span className="font-medium text-muted-foreground">End Date</span>
														<p>{format(contract.endDate, 'MMM d, yyyy')}</p>
													</div>
												)}
												<div>
													<span className="font-medium text-muted-foreground">Status</span>
													<p className="capitalize">{contract.status}</p>
												</div>
												{contract.value && (
													<div>
														<span className="font-medium text-muted-foreground">Value</span>
														<p>฿{contract.value.toLocaleString()}</p>
													</div>
												)}
											</div>

											{contract.parties && contract.parties.length > 0 && (
												<div>
													<span className="font-medium text-muted-foreground block mb-2">Parties</span>
													<div className="flex flex-wrap gap-2">
														{contract.parties.map((party, index) => (
															<Badge key={index} variant="secondary" className="text-xs">
																{party.name} ({party.role})
															</Badge>
														))}
													</div>
												</div>
											)}

											{getExpiryStatus(contract) && (
												<div>
													<Badge className={getExpiryStatus(contract)!.color}>
														{getExpiryStatus(contract)!.label}
													</Badge>
												</div>
											)}

											<div className="flex gap-2">
												<Button 
													variant="outline" 
													size="sm"
													onClick={() => setSelectedContract(contract)}
												>
													<Eye className="h-4 w-4 mr-2" />
													View Details
												</Button>
												{contract.documentUrl && (
													<Button 
														variant="outline" 
														size="sm"
														onClick={() => window.open(contract.documentUrl, '_blank')}
													>
														<Download className="h-4 w-4 mr-2" />
														Download
													</Button>
												)}
											</div>
										</div>
									</CardContent>
								</Card>
							))}
						</div>
					</TabsContent>

					<TabsContent value="expiring" className="space-y-4">
						{expiringContracts.length === 0 ? (
							<Card>
								<CardContent className="text-center py-8">
									<Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
									<p className="text-muted-foreground">No contracts expiring soon</p>
								</CardContent>
							</Card>
						) : (
							<div className="grid gap-4">
								{expiringContracts.map(contract => (
									<Card key={contract.id} className="border-orange-200">
										<CardContent className="pt-6">
											<div className="flex items-center justify-between">
												<div>
													<h3 className="font-medium">{contract.title}</h3>
													<p className="text-sm text-muted-foreground">
														{contract.description}
													</p>
												</div>
												<div className="text-right space-y-2">
													<Badge className="bg-orange-100 text-orange-800">
														{getExpiryStatus(contract)?.label}
													</Badge>
													<p className="text-sm text-muted-foreground">
														Ends {format(contract.endDate!, 'MMM d, yyyy')}
													</p>
												</div>
											</div>
										</CardContent>
									</Card>
								))}
							</div>
						)}
					</TabsContent>

					<TabsContent value="expired" className="space-y-4">
						{expiredContracts.length === 0 ? (
							<Card>
								<CardContent className="text-center py-8">
									<Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
									<p className="text-muted-foreground">No expired contracts</p>
								</CardContent>
							</Card>
						) : (
							<div className="grid gap-4">
								{expiredContracts.map(contract => (
									<Card key={contract.id} className="opacity-75">
										<CardContent className="pt-6">
											<div className="flex items-center justify-between">
												<div>
													<h3 className="font-medium">{contract.title}</h3>
													<p className="text-sm text-muted-foreground">
														{contract.description}
													</p>
												</div>
												<div className="text-right space-y-2">
													<Badge className="bg-red-100 text-red-800">
														Expired
													</Badge>
													<p className="text-sm text-muted-foreground">
														Ended {format(contract.endDate!, 'MMM d, yyyy')}
													</p>
												</div>
											</div>
										</CardContent>
									</Card>
								))}
							</div>
						)}
					</TabsContent>

					<TabsContent value="warranties" className="space-y-4">
						{activeWarranties.length === 0 ? (
							<Card>
								<CardContent className="text-center py-8">
									<ShieldCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
									<p className="text-muted-foreground">No active warranties</p>
								</CardContent>
							</Card>
						) : (
							<div className="space-y-6">
								{/* Active Warranties */}
								<div>
									<h3 className="text-lg font-semibold mb-3">Active Warranties ({activeWarranties.length - expiringWarranties.length})</h3>
									<div className="grid gap-4">
										{activeWarranties.filter(warranty => {
											const daysUntilExpiry = Math.ceil((warranty.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
											return daysUntilExpiry > 60
										}).map(warranty => (
											<Card key={warranty.id} className="hover:bg-muted/50 transition-colors">
												<CardHeader>
													<div className="flex items-start justify-between">
														<div className="space-y-1 flex-1">
															<CardTitle className="text-lg">{warranty.itemName}</CardTitle>
															<CardDescription className="flex items-center gap-2">
																<span>{warranty.manufacturer}</span>
																{warranty.model && <span>• {warranty.model}</span>}
																{warranty.location && <span>• {warranty.location}</span>}
															</CardDescription>
														</div>
														<div className="flex gap-2">
															<Badge className={getWarrantyCategoryColor(warranty.itemCategory)}>
																{warranty.itemCategory}
															</Badge>
															<Badge variant="outline" className="capitalize">
																{warranty.warrantyType.replace('_', ' ')}
															</Badge>
														</div>
													</div>
												</CardHeader>
												<CardContent>
													<div className="space-y-4">
														<div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
															<div>
																<span className="font-medium text-muted-foreground">Start Date</span>
																<p>{format(warranty.startDate, 'MMM d, yyyy')}</p>
															</div>
															<div>
																<span className="font-medium text-muted-foreground">End Date</span>
																<p>{format(warranty.endDate, 'MMM d, yyyy')}</p>
															</div>
															<div>
																<span className="font-medium text-muted-foreground">Coverage</span>
																<p className="capitalize">{warranty.coverageType.replace('_', ' ')}</p>
															</div>
															<div>
																<span className="font-medium text-muted-foreground">Provider</span>
																<p>{warranty.warrantyProvider}</p>
															</div>
														</div>

														{warranty.coverageDescription && (
															<p className="text-sm text-muted-foreground">
																{warranty.coverageDescription}
															</p>
														)}

														{warranty.claimHistory && warranty.claimHistory.length > 0 && (
															<div className="flex items-center gap-2">
																<Badge variant="secondary" className="text-xs">
																	{warranty.claimHistory.length} claim{warranty.claimHistory.length !== 1 ? 's' : ''} filed
																</Badge>
															</div>
														)}

														<div className="flex gap-2">
															<Button
																variant="outline"
																size="sm"
																onClick={() => setSelectedWarranty(warranty)}
															>
																<Eye className="h-4 w-4 mr-2" />
																View Details
															</Button>
															{warranty.documents && warranty.documents.length > 0 && (
																<Button
																	variant="outline"
																	size="sm"
																	onClick={() => window.open(warranty.documents[0].url, '_blank')}
																>
																	<Download className="h-4 w-4 mr-2" />
																	Documents ({warranty.documents.length})
																</Button>
															)}
														</div>
													</div>
												</CardContent>
											</Card>
										))}
									</div>
								</div>

								{/* Expiring Soon Warranties */}
								{expiringWarranties.length > 0 && (
									<div>
										<h3 className="text-lg font-semibold mb-3 text-orange-700 dark:text-orange-400">
											Expiring Soon ({expiringWarranties.length})
										</h3>
										<div className="grid gap-4">
											{expiringWarranties.map(warranty => (
												<Card key={warranty.id} className="border-orange-200 bg-orange-50/50 dark:bg-orange-950/20">
													<CardContent className="pt-6">
														<div className="flex items-start justify-between gap-4">
															<div className="flex-1 space-y-2">
																<div className="flex items-start justify-between">
																	<div>
																		<h4 className="font-medium">{warranty.itemName}</h4>
																		<p className="text-sm text-muted-foreground">
																			{warranty.manufacturer} • {warranty.location || 'No location'}
																		</p>
																	</div>
																	<Badge className={getWarrantyCategoryColor(warranty.itemCategory)}>
																		{warranty.itemCategory}
																	</Badge>
																</div>
																<div className="flex items-center gap-3">
																	<Badge className={getWarrantyExpiryStatus(warranty)?.color}>
																		{getWarrantyExpiryStatus(warranty)?.label}
																	</Badge>
																	<span className="text-sm text-muted-foreground">
																		Ends {format(warranty.endDate, 'MMM d, yyyy')}
																	</span>
																</div>
															</div>
															<Button
																variant="outline"
																size="sm"
																onClick={() => setSelectedWarranty(warranty)}
															>
																<Eye className="h-4 w-4 mr-2" />
																Details
															</Button>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
									</div>
								)}

								{/* Expired Warranties */}
								{expiredWarranties.length > 0 && (
									<div>
										<h3 className="text-lg font-semibold mb-3 text-red-700 dark:text-red-400">
											Expired ({expiredWarranties.length})
										</h3>
										<div className="grid gap-4">
											{expiredWarranties.map(warranty => (
												<Card key={warranty.id} className="opacity-75">
													<CardContent className="pt-6">
														<div className="flex items-center justify-between">
															<div>
																<h4 className="font-medium">{warranty.itemName}</h4>
																<p className="text-sm text-muted-foreground">
																	{warranty.manufacturer} • {warranty.location || 'No location'}
																</p>
															</div>
															<div className="text-right space-y-2">
																<Badge className="bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-300">
																	Expired
																</Badge>
																<p className="text-sm text-muted-foreground">
																	Ended {format(warranty.endDate, 'MMM d, yyyy')}
																</p>
															</div>
														</div>
													</CardContent>
												</Card>
											))}
										</div>
									</div>
								)}
							</div>
						)}
					</TabsContent>
				</Tabs>
			</div>

			{/* Contract Details Modal */}
			<ContractDetailsModal 
				contract={selectedContract}
				isOpen={!!selectedContract}
				onClose={() => setSelectedContract(null)}
			/>
		</PageWrapper>
	)
}