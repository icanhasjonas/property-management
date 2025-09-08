import React, { useState } from 'react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { PDFViewer } from '@/components/contracts/pdf-viewer'
import { Contract } from '@/types'
import { 
	ScrollText,
	Calendar, 
	Download, 
	Users,
	DollarSign,
	AlertCircle,
	FileText,
	Repeat,
	Clock
} from 'lucide-react'
import { format } from 'date-fns'

interface ContractDetailsModalProps {
	contract: Contract | null
	isOpen: boolean
	onClose: () => void
}

export function ContractDetailsModal({ contract, isOpen, onClose }: ContractDetailsModalProps) {
	const [activeTab, setActiveTab] = useState('details')

	if (!contract) return null

	const getContractTypeColor = (type: Contract['type']) => {
		switch (type) {
			case 'community': return 'bg-blue-100 text-blue-800'
			case 'service': return 'bg-green-100 text-green-800'
			case 'agent': return 'bg-purple-100 text-purple-800'
			case 'insurance': return 'bg-orange-100 text-orange-800'
			default: return 'bg-gray-100 text-gray-800'
		}
	}

	const getStatusColor = (status: Contract['status']) => {
		switch (status) {
			case 'active': return 'bg-green-100 text-green-800'
			case 'expired': return 'bg-red-100 text-red-800'
			case 'cancelled': return 'bg-gray-100 text-gray-800'
			case 'pending': return 'bg-yellow-100 text-yellow-800'
			default: return 'bg-gray-100 text-gray-800'
		}
	}

	const getExpiryStatus = (contract: Contract) => {
		if (!contract.endDate) return null
		
		const now = new Date()
		const daysUntilExpiry = Math.ceil((contract.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
		
		if (daysUntilExpiry < 0) {
			return { label: 'Expired', color: 'bg-red-100 text-red-800', urgent: true }
		} else if (daysUntilExpiry <= 14) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-red-100 text-red-800', urgent: true }
		} else if (daysUntilExpiry <= 30) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-yellow-100 text-yellow-800', urgent: true }
		} else if (daysUntilExpiry <= 60) {
			return { label: `Expires in ${daysUntilExpiry} days`, color: 'bg-orange-100 text-orange-800', urgent: false }
		}
		
		return null
	}

	const expiryStatus = getExpiryStatus(contract)

	const downloadContract = () => {
		// In a real app, this would trigger a secure download
		window.open(contract.documentUrl, '_blank')
	}

	return (
		<Dialog open={isOpen} onOpenChange={onClose}>
			<DialogContent className="!max-w-none !w-[95vw] max-h-[95vh] overflow-hidden contract-modal" style={{ width: '95vw !important', maxWidth: 'none !important', minWidth: '95vw' }}>
				<DialogHeader>
					<div className="flex items-start justify-between">
						<div className="space-y-1">
							<DialogTitle className="text-xl font-semibold">{contract.title}</DialogTitle>
							<DialogDescription>{contract.description}</DialogDescription>
						</div>
						<div className="flex gap-2">
							<Badge className={getContractTypeColor(contract.type)}>
								{contract.type}
							</Badge>
							{contract.status && (
								<Badge className={getStatusColor(contract.status)}>
									{contract.status}
								</Badge>
							)}
						</div>
					</div>
				</DialogHeader>

				{expiryStatus && expiryStatus.urgent && (
					<div className={`p-3 rounded-md border ${
						expiryStatus.color === 'bg-red-100 text-red-800' ? 'border-red-200 bg-red-50' : 'border-yellow-200 bg-yellow-50'
					}`}>
						<div className="flex items-center gap-2">
							<AlertCircle className="h-4 w-4 text-red-600" />
							<span className="font-medium text-sm">Contract Attention Required</span>
						</div>
						<p className="text-sm mt-1">{expiryStatus.label}</p>
					</div>
				)}

				<Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col min-h-0">
					<TabsList className="grid w-full grid-cols-3">
						<TabsTrigger value="details" className="flex items-center gap-2">
							<FileText className="h-4 w-4" />
							Details
						</TabsTrigger>
						<TabsTrigger value="document" className="flex items-center gap-2">
							<ScrollText className="h-4 w-4" />
							Document
						</TabsTrigger>
						<TabsTrigger value="history" className="flex items-center gap-2">
							<Clock className="h-4 w-4" />
							History
						</TabsTrigger>
					</TabsList>

					<TabsContent value="details" className="flex-1 overflow-auto space-y-6">
						<div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
							{/* Basic Information */}
							<Card>
								<CardHeader>
									<CardTitle className="text-lg flex items-center gap-2">
										<FileText className="h-5 w-5" />
										Contract Information
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div>
										<span className="font-medium text-sm text-muted-foreground">Contract Number</span>
										<p className="font-mono text-sm">{contract.contractNumber || 'N/A'}</p>
									</div>
									<div>
										<span className="font-medium text-sm text-muted-foreground">Property</span>
										<p>{contract.propertyId || 'Community Contract'}</p>
									</div>
									{contract.value && (
										<div>
											<span className="font-medium text-sm text-muted-foreground">Contract Value</span>
											<p className="flex items-center gap-1">
												<DollarSign className="h-4 w-4" />
												฿{contract.value.toLocaleString()}
											</p>
										</div>
									)}
									<div>
										<span className="font-medium text-sm text-muted-foreground">Signed Date</span>
										<p>{contract.signedDate ? format(contract.signedDate, 'MMM d, yyyy') : 'Not signed'}</p>
									</div>
								</CardContent>
							</Card>

							{/* Dates & Renewal */}
							<Card>
								<CardHeader>
									<CardTitle className="text-lg flex items-center gap-2">
										<Calendar className="h-5 w-5" />
										Dates & Renewal
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div>
										<span className="font-medium text-sm text-muted-foreground">Start Date</span>
										<p>{format(contract.startDate, 'MMM d, yyyy')}</p>
									</div>
									{contract.endDate && (
										<div>
											<span className="font-medium text-sm text-muted-foreground">End Date</span>
											<p>{format(contract.endDate, 'MMM d, yyyy')}</p>
										</div>
									)}
									<div>
										<span className="font-medium text-sm text-muted-foreground">Auto Renewal</span>
										<div className="flex items-center gap-2">
											<Repeat className="h-4 w-4" />
											<span>{contract.autoRenew ? 'Enabled' : 'Disabled'}</span>
										</div>
									</div>
									{contract.renewalNoticeDays && (
										<div>
											<span className="font-medium text-sm text-muted-foreground">Renewal Notice</span>
											<p>{contract.renewalNoticeDays} days before expiry</p>
										</div>
									)}
								</CardContent>
							</Card>

							{/* Status & Financial */}
							<Card>
								<CardHeader>
									<CardTitle className="text-lg flex items-center gap-2">
										<DollarSign className="h-5 w-5" />
										Status & Financial
									</CardTitle>
								</CardHeader>
								<CardContent className="space-y-4">
									<div>
										<span className="font-medium text-sm text-muted-foreground">Current Status</span>
										<div className="flex items-center gap-2">
											<Badge className={getStatusColor(contract.status)}>
												{contract.status || 'active'}
											</Badge>
										</div>
									</div>
									{contract.value && (
										<div>
											<span className="font-medium text-sm text-muted-foreground">Annual Value</span>
											<p className="text-lg font-medium">฿{contract.value.toLocaleString()}</p>
										</div>
									)}
									{expiryStatus && (
										<div>
											<span className="font-medium text-sm text-muted-foreground">Expiry Status</span>
											<Badge className={expiryStatus.color}>
												{expiryStatus.label}
											</Badge>
										</div>
									)}
									<div>
										<span className="font-medium text-sm text-muted-foreground">Document Version</span>
										<p>Version {contract.documentVersion}</p>
									</div>
								</CardContent>
							</Card>
						</div>

						{/* Contract Parties */}
						<div className="lg:col-span-2 xl:col-span-3">
							<Card>
								<CardHeader>
									<CardTitle className="text-lg flex items-center gap-2">
										<Users className="h-5 w-5" />
										Contract Parties
									</CardTitle>
								</CardHeader>
								<CardContent>
									<div className="grid grid-cols-1 md:grid-cols-2 gap-4">
										{contract.parties.map((party, index) => (
											<div key={index} className="flex items-center justify-between p-4 border rounded-lg">
												<div>
													<p className="font-medium">{party.name}</p>
													<p className="text-sm text-muted-foreground capitalize">{party.role}</p>
												</div>
												{party.contactInfo && (
													<p className="text-sm text-muted-foreground">{party.contactInfo}</p>
												)}
											</div>
										))}
									</div>
								</CardContent>
							</Card>
						</div>

						{/* Alerts & Notifications */}
						{contract.alertBeforeExpiry && contract.alertBeforeExpiry.length > 0 && (
							<div className="lg:col-span-2 xl:col-span-3">
								<Card>
								<CardHeader>
									<CardTitle className="text-lg flex items-center gap-2">
										<AlertCircle className="h-5 w-5" />
										Alert Schedule
									</CardTitle>
								</CardHeader>
								<CardContent>
									<p className="text-sm text-muted-foreground mb-3">
										Automatic alerts will be sent at the following intervals before contract expiry:
									</p>
									<div className="flex flex-wrap gap-2">
										{contract.alertBeforeExpiry.map((days, index) => (
											<Badge key={index} variant="outline">
												{days} days before
											</Badge>
										))}
									</div>
								</CardContent>
								</Card>
							</div>
						)}
					</TabsContent>

					<TabsContent value="document" className="flex-1 overflow-auto">
						<Card className="h-full">
							<CardHeader>
								<div className="flex items-center justify-between">
									<CardTitle className="flex items-center gap-2">
										<ScrollText className="h-5 w-5" />
										Contract Document
									</CardTitle>
									<Button variant="outline" size="sm" onClick={downloadContract}>
										<Download className="h-4 w-4 mr-2" />
										Download
									</Button>
								</div>
								<CardDescription>
									Version {contract.documentVersion} • PDF Document
								</CardDescription>
							</CardHeader>
							<CardContent className="flex-1 min-h-0">
								<div className="border rounded-lg p-2 h-[700px]">
									<PDFViewer fileUrl={contract.documentUrl} />
								</div>
							</CardContent>
						</Card>
					</TabsContent>

					<TabsContent value="history" className="flex-1 overflow-auto">
						<Card>
							<CardHeader>
								<CardTitle className="flex items-center gap-2">
									<Clock className="h-5 w-5" />
									Contract History
								</CardTitle>
								<CardDescription>Key events and modifications</CardDescription>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									<div className="flex items-center gap-3 p-3 border rounded-lg">
										<div className="w-2 h-2 bg-blue-600 rounded-full"></div>
										<div className="flex-1">
											<p className="font-medium">Contract Created</p>
											<p className="text-sm text-muted-foreground">
												{format(contract.createdAt, 'MMM d, yyyy h:mm a')}
											</p>
										</div>
									</div>
									{contract.signedDate && (
										<div className="flex items-center gap-3 p-3 border rounded-lg">
											<div className="w-2 h-2 bg-green-600 rounded-full"></div>
											<div className="flex-1">
												<p className="font-medium">Contract Signed</p>
												<p className="text-sm text-muted-foreground">
													{format(contract.signedDate, 'MMM d, yyyy h:mm a')}
												</p>
											</div>
										</div>
									)}
									<div className="flex items-center gap-3 p-3 border rounded-lg">
										<div className="w-2 h-2 bg-purple-600 rounded-full"></div>
										<div className="flex-1">
											<p className="font-medium">Contract Activated</p>
											<p className="text-sm text-muted-foreground">
												{format(contract.startDate, 'MMM d, yyyy h:mm a')}
											</p>
										</div>
									</div>
									{contract.endDate && new Date() > contract.endDate && (
										<div className="flex items-center gap-3 p-3 border rounded-lg">
											<div className="w-2 h-2 bg-red-600 rounded-full"></div>
											<div className="flex-1">
												<p className="font-medium">Contract Expired</p>
												<p className="text-sm text-muted-foreground">
													{format(contract.endDate, 'MMM d, yyyy h:mm a')}
												</p>
											</div>
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					</TabsContent>
				</Tabs>

				<div className="flex justify-end gap-2 pt-4 border-t">
					<Button variant="outline" onClick={onClose}>
						Close
					</Button>
					<Button onClick={downloadContract}>
						<Download className="h-4 w-4 mr-2" />
						Download Contract
					</Button>
				</div>
			</DialogContent>
		</Dialog>
	)
}