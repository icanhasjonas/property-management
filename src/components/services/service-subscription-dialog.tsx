

import React, { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { 
	CheckCircle,
	Clock,
	Calculator
} from 'lucide-react'
import { Service, PropertyService } from '@/types'
import { cn } from '@/lib/utils'

interface PropertyInfo {
	displayName: string
	specifications: {
		bedrooms: number
		maxOccupancy: number
		internalSqm: number
		plotSizeSqm?: number
	}
	pool?: {
		tileMaterial: string
		size: number
	}
}

interface SubscriptionOptions {
	startDate: Date
	notes?: string
	customConfiguration?: Record<string, unknown>
}

interface ServiceSubscriptionDialogProps {
	service: Service
	property: PropertyInfo
	currentSubscription?: PropertyService
	onSubscribe: (serviceId: string, tierId?: string, options?: SubscriptionOptions) => void
	onUnsubscribe: (serviceId: string) => void
	onChangeTier: (serviceId: string, newTierId: string) => void
	children: React.ReactNode
}

interface SubscriptionData {
	tierId?: string
	startDate: string
	notes?: string
	customConfiguration?: Record<string, unknown>
}

export function ServiceSubscriptionDialog({ 
	service, 
	property, 
	currentSubscription, 
	onSubscribe, 
	onUnsubscribe, 
	onChangeTier, 
	children 
}: ServiceSubscriptionDialogProps) {
	const [open, setOpen] = useState(false)
	const [subscriptionData, setSubscriptionData] = useState<SubscriptionData>({
		startDate: new Date().toISOString().split('T')[0],
		tierId: service.tiers?.[0]?.id
	})
	const [showCalculation, setShowCalculation] = useState(false)
	const [isLoading, setIsLoading] = useState(false)

	const isSubscribed = !!currentSubscription
	const requiresApproval = service.approvalRequired || service.category === 'security'
	
	// Calculate pricing based on property and tier
	const calculatePrice = (tierId?: string) => {
		if (service.basePricing.type === 'tiered' && tierId) {
			const tier = service.tiers?.find(t => t.id === tierId)
			return tier?.price || 0
		}
		
		if (service.basePricing.type === 'fixed') {
			return service.basePricing.baseAmount || 0
		}
		
		if (service.basePricing.type === 'variable') {
			const baseAmount = service.basePricing.baseAmount || 0
			const method = service.basePricing.calculationMethod
			
			switch (method) {
				case 'per_bedroom':
					return baseAmount * property.specifications.bedrooms
				case 'per_occupant':
					return baseAmount * property.specifications.maxOccupancy
				case 'per_sqm':
					return baseAmount * property.specifications.internalSqm
				case 'pool_size_and_material':
					if (property.pool && tierId) {
						const tier = service.tiers?.find(t => t.id === tierId)
						const basePrice = tier?.price || 1200
						const materialMultiplier = property.pool.tileMaterial === 'ceramic' ? 1.2 : 1.0
						const sizeMultiplier = property.pool.size > 30 ? 1.5 : 1.0
						return Math.round(basePrice * materialMultiplier * sizeMultiplier)
					}
					return service.tiers?.[0]?.price || 0
				case 'plot_size':
					return Math.round((property.specifications.plotSizeSqm || 0) * 2)
				default:
					return baseAmount
			}
		}
		
		return 0
	}

	const currentPrice = calculatePrice(subscriptionData.tierId)
	const currentTierPrice = currentSubscription ? calculatePrice(currentSubscription.tierId) : 0
	const priceDifference = currentPrice - currentTierPrice

	// Calculate pro-rated amount if changing mid-billing cycle
	const calculateProRatedAmount = () => {
		if (!isSubscribed) return currentPrice
		
		const today = new Date()
		const billingDate = currentSubscription?.nextBillingDate || new Date()
		const daysInMonth = 30 // Simplified
		const daysRemaining = Math.max(0, Math.ceil((billingDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)))
		
		return Math.round((priceDifference * daysRemaining) / daysInMonth)
	}

	const proRatedAmount = calculateProRatedAmount()

	const handleSubmit = async () => {
		setIsLoading(true)
		
		try {
			if (isSubscribed && subscriptionData.tierId !== currentSubscription?.tierId) {
				// Change tier
				await onChangeTier(service.id, subscriptionData.tierId!)
			} else if (!isSubscribed) {
				// New subscription
				await onSubscribe(service.id, subscriptionData.tierId, {
					startDate: new Date(subscriptionData.startDate),
					notes: subscriptionData.notes,
					customConfiguration: subscriptionData.customConfiguration
				})
			}
			
			setOpen(false)
		} catch (error) {
			console.error('Subscription operation failed:', error)
		} finally {
			setIsLoading(false)
		}
	}

	const handleUnsubscribe = async () => {
		if (!currentSubscription) return
		
		setIsLoading(true)
		try {
			await onUnsubscribe(service.id)
			setOpen(false)
		} catch (error) {
			console.error('Unsubscription failed:', error)
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<Dialog open={open} onOpenChange={setOpen}>
			<DialogTrigger asChild>
				{children}
			</DialogTrigger>
			<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle className="flex items-center space-x-2">
						<span>{isSubscribed ? 'Manage Service' : 'Subscribe to Service'}</span>
						{requiresApproval && (
							<Badge variant="outline" className="text-xs">
								Requires Approval
							</Badge>
						)}
					</DialogTitle>
					<DialogDescription>
						{service.name} for {property.displayName}
					</DialogDescription>
				</DialogHeader>

				<div className="space-y-6">
					{/* Service Information */}
					<Card>
						<CardHeader className="pb-3">
							<CardTitle className="text-lg">{service.name}</CardTitle>
							<CardDescription>{service.description}</CardDescription>
						</CardHeader>
						<CardContent>
							<div className="grid grid-cols-2 gap-4 text-sm">
								<div>
									<p className="font-medium">Category</p>
									<p className="capitalize">{service.category.replace('_', ' ')}</p>
								</div>
								<div>
									<p className="font-medium">Billing Frequency</p>
									<p className="capitalize">{service.billingFrequency}</p>
								</div>
								{service.isMandatory && (
									<div className="col-span-2">
										<Badge variant="secondary">Mandatory Service</Badge>
									</div>
								)}
							</div>
						</CardContent>
					</Card>

					{/* Current Subscription Status */}
					{isSubscribed && (
						<Card className="border-green-200 bg-green-50/30">
							<CardHeader className="pb-3">
								<CardTitle className="text-lg flex items-center space-x-2">
									<CheckCircle className="w-5 h-5 text-green-600" />
									<span>Current Subscription</span>
								</CardTitle>
							</CardHeader>
							<CardContent>
								<div className="grid grid-cols-2 gap-4 text-sm">
									<div>
										<p className="font-medium">Status</p>
										<Badge className="bg-green-600 text-white">
											{currentSubscription?.status}
										</Badge>
									</div>
									<div>
										<p className="font-medium">Current Rate</p>
										<p className="text-lg font-bold">₿{currentSubscription?.currentRate.toLocaleString()}</p>
									</div>
									<div>
										<p className="font-medium">Start Date</p>
										<p>{currentSubscription?.startDate.toLocaleDateString()}</p>
									</div>
									<div>
										<p className="font-medium">Next Billing</p>
										<p>{currentSubscription?.nextBillingDate?.toLocaleDateString()}</p>
									</div>
								</div>
							</CardContent>
						</Card>
					)}

					{/* Service Tiers Selection */}
					{service.tiers && service.tiers.length > 0 && (
						<div className="space-y-3">
							<Label className="text-base font-medium">Select Plan</Label>
							<div className="grid gap-3">
								{service.tiers.map((tier) => {
									const tierPrice = calculatePrice(tier.id)
									const isSelected = subscriptionData.tierId === tier.id
									const isCurrentTier = currentSubscription?.tierId === tier.id
									
									return (
										<Card
											key={tier.id}
											className={cn(
												"cursor-pointer transition-all",
												isSelected && "ring-2 ring-blue-500 border-blue-300",
												isCurrentTier && "border-green-300 bg-green-50"
											)}
											onClick={() => setSubscriptionData(prev => ({ ...prev, tierId: tier.id }))}
										>
											<CardContent className="p-4">
												<div className="flex items-start justify-between">
													<div className="flex-1">
														<div className="flex items-center space-x-2">
															<h4 className="font-medium">{tier.name}</h4>
															{isCurrentTier && (
																<Badge variant="outline" className="text-xs">
																	Current
																</Badge>
															)}
														</div>
														<p className="text-sm text-muted-foreground mt-1">{tier.description}</p>
														<div className="mt-2">
															<p className="text-sm font-medium">Features:</p>
															<ul className="text-xs text-muted-foreground mt-1 space-y-1">
																{tier.features.slice(0, 3).map((feature, idx) => (
																	<li key={idx}>• {feature}</li>
																))}
																{tier.features.length > 3 && (
																	<li>• +{tier.features.length - 3} more features</li>
																)}
															</ul>
														</div>
													</div>
													<div className="text-right">
														<p className="text-lg font-bold">₿{tierPrice.toLocaleString()}</p>
														<p className="text-xs text-muted-foreground">per {service.billingFrequency}</p>
													</div>
												</div>
											</CardContent>
										</Card>
									)
								})}
							</div>
						</div>
					)}

					{/* Pricing Calculation */}
					<Card>
						<CardHeader>
							<div className="flex items-center justify-between">
								<CardTitle className="text-lg">Pricing Calculation</CardTitle>
								<Button 
									variant="outline" 
									size="sm"
									onClick={() => setShowCalculation(!showCalculation)}
								>
									<Calculator className="w-4 h-4 mr-1" />
									{showCalculation ? 'Hide' : 'Show'} Details
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-3">
								<div className="flex justify-between items-center">
									<span className="font-medium">Base Price:</span>
									<span className="text-lg font-bold">₿{currentPrice.toLocaleString()}</span>
								</div>
								
								{isSubscribed && priceDifference !== 0 && (
									<>
										<div className="flex justify-between items-center text-sm">
											<span>Current Plan:</span>
											<span>₿{currentTierPrice.toLocaleString()}</span>
										</div>
										<div className="flex justify-between items-center text-sm">
											<span>Difference:</span>
											<span className={priceDifference > 0 ? 'text-red-600' : 'text-green-600'}>
												{priceDifference > 0 ? '+' : ''}₿{priceDifference.toLocaleString()}
											</span>
										</div>
										<div className="flex justify-between items-center font-medium">
											<span>Pro-rated Amount:</span>
											<span>₿{proRatedAmount.toLocaleString()}</span>
										</div>
									</>
								)}
								
								{showCalculation && service.basePricing.type === 'variable' && (
									<div className="border-t pt-3 space-y-2 text-sm text-muted-foreground">
										<p className="font-medium">Calculation Breakdown:</p>
										{service.basePricing.calculationMethod === 'per_bedroom' && (
											<p>Base Rate: ₿{service.basePricing.baseAmount} × {property.specifications.bedrooms} bedrooms</p>
										)}
										{service.basePricing.calculationMethod === 'per_occupant' && (
											<p>Base Rate: ₿{service.basePricing.baseAmount} × {property.specifications.maxOccupancy} max occupancy</p>
										)}
										{service.basePricing.calculationMethod === 'per_sqm' && (
											<p>Base Rate: ₿{service.basePricing.baseAmount} × {property.specifications.internalSqm} sqm</p>
										)}
										{service.basePricing.calculationMethod === 'plot_size' && (
											<p>Plot size: {property.specifications.plotSizeSqm} sqm × ₿2</p>
										)}
									</div>
								)}
							</div>
						</CardContent>
					</Card>

					{/* Additional Options */}
					<div className="grid gap-4">
						{!isSubscribed && (
							<div className="space-y-2">
								<Label htmlFor="start-date">Start Date</Label>
								<Input
									id="start-date"
									type="date"
									value={subscriptionData.startDate}
									onChange={(e) => setSubscriptionData(prev => ({ ...prev, startDate: e.target.value }))}
									min={new Date().toISOString().split('T')[0]}
								/>
							</div>
						)}
						
						<div className="space-y-2">
							<Label htmlFor="notes">Notes (Optional)</Label>
							<Textarea
								id="notes"
								placeholder="Any special requirements or notes..."
								value={subscriptionData.notes || ''}
								onChange={(e) => setSubscriptionData(prev => ({ ...prev, notes: e.target.value }))}
								rows={3}
							/>
						</div>
					</div>

					{/* Approval Notice */}
					{requiresApproval && (
						<Card className="border-orange-200 bg-orange-50/30">
							<CardContent className="p-4">
								<div className="flex items-start space-x-3">
									<Clock className="w-5 h-5 text-orange-600 mt-0.5" />
									<div>
										<p className="font-medium text-orange-900">Approval Required</p>
										<p className="text-sm text-orange-700">
											This service requires administrative approval. You&apos;ll receive a notification once your request is reviewed.
										</p>
									</div>
								</div>
							</CardContent>
						</Card>
					)}
				</div>

				<DialogFooter>
					<div className="flex justify-between w-full">
						{isSubscribed && !service.isMandatory && (
							<Button 
								variant="destructive" 
								onClick={handleUnsubscribe}
								disabled={isLoading}
							>
								{isLoading ? 'Processing...' : 'Unsubscribe'}
							</Button>
						)}
						<div className="flex space-x-2 ml-auto">
							<Button variant="outline" onClick={() => setOpen(false)}>
								Cancel
							</Button>
							<Button 
								onClick={handleSubmit}
								disabled={isLoading || (service.tiers && !subscriptionData.tierId)}
							>
								{isLoading ? 'Processing...' : isSubscribed ? 'Update Subscription' : 'Subscribe'}
							</Button>
						</div>
					</div>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}