import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Vendor, VendorCategory } from '@/types'
import { CheckCircle, FileText, Send } from 'lucide-react'

interface RFQDialogProps {
	vendor: Vendor | null
	isOpen: boolean
	onClose: () => void
}

export function RFQDialog({ vendor, isOpen, onClose }: RFQDialogProps) {
	const [showConfirmation, setShowConfirmation] = useState(false)
	const [formData, setFormData] = useState({
		title: '',
		category: '' as VendorCategory | '',
		serviceType: 'one_time' as 'one_time' | 'recurring' | 'project' | 'contract',
		urgency: 'medium' as 'low' | 'medium' | 'high' | 'emergency',
		description: '',
		budgetMin: '',
		budgetMax: '',
		startDate: '',
		siteVisitRequired: false,
		contactName: '',
		contactPhone: '',
		contactEmail: '',
	})

	const [rfqNumber, setRfqNumber] = useState('')

	const handleSubmit = (e: React.FormEvent) => {
		e.preventDefault()

		// Generate RFQ number
		const generated = `RFQ-${Date.now().toString().slice(-6)}`
		setRfqNumber(generated)

		// Show confirmation
		setShowConfirmation(true)
	}

	const handleClose = () => {
		setShowConfirmation(false)
		setFormData({
			title: '',
			category: '',
			serviceType: 'one_time',
			urgency: 'medium',
			description: '',
			budgetMin: '',
			budgetMax: '',
			startDate: '',
			siteVisitRequired: false,
			contactName: '',
			contactPhone: '',
			contactEmail: '',
		})
		onClose()
	}

	if (!vendor) return null

	return (
		<Dialog open={isOpen} onOpenChange={handleClose}>
			<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
				{showConfirmation ? (
					// Confirmation Page
					<div className="py-8">
						<div className="text-center space-y-6">
							<div className="flex justify-center">
								<div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
									<CheckCircle className="h-10 w-10 text-green-600" />
								</div>
							</div>

							<div className="space-y-2">
								<h2 className="text-2xl font-bold">Request for Quote Sent!</h2>
								<p className="text-muted-foreground">
									Your quote request has been successfully submitted to {vendor.name}
								</p>
							</div>

							<Card>
								<CardHeader>
									<CardTitle className="text-lg">RFQ Details</CardTitle>
								</CardHeader>
								<CardContent className="space-y-3 text-left">
									<div className="grid grid-cols-2 gap-4">
										<div>
											<p className="text-sm font-medium text-muted-foreground">RFQ Number</p>
											<p className="font-mono font-semibold">{rfqNumber}</p>
										</div>
										<div>
											<p className="text-sm font-medium text-muted-foreground">Vendor</p>
											<p className="font-semibold">{vendor.name}</p>
										</div>
										<div>
											<p className="text-sm font-medium text-muted-foreground">Service</p>
											<p>{formData.title}</p>
										</div>
										<div>
											<p className="text-sm font-medium text-muted-foreground">Urgency</p>
											<p className="capitalize">{formData.urgency}</p>
										</div>
									</div>

									{vendor.rfqResponseTime && (
										<div className="pt-3 border-t">
											<p className="text-sm text-muted-foreground">
												Expected response time: <span className="font-semibold">{vendor.rfqResponseTime} hours</span>
											</p>
										</div>
									)}
								</CardContent>
							</Card>

							<div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4 text-sm">
								<p className="font-medium mb-2">What happens next?</p>
								<ul className="text-left space-y-1 text-muted-foreground">
									<li>• The vendor will review your request</li>
									<li>• You'll receive their quote via email</li>
									<li>• You can compare quotes and select the best option</li>
									<li>• Track your RFQs in the "My Requests" section</li>
								</ul>
							</div>

							<div className="flex gap-3">
								<Button variant="outline" className="flex-1" onClick={handleClose}>
									Close
								</Button>
								<Button className="flex-1" onClick={handleClose}>
									<FileText className="h-4 w-4 mr-2" />
									View My RFQs
								</Button>
							</div>
						</div>
					</div>
				) : (
					// RFQ Form
					<>
						<DialogHeader>
							<DialogTitle>Request Quote from {vendor.name}</DialogTitle>
							<DialogDescription>
								Fill out the form below to send a quote request to this vendor
							</DialogDescription>
						</DialogHeader>

						<form onSubmit={handleSubmit} className="space-y-6">
							{/* Basic Information */}
							<div className="space-y-4">
								<div>
									<Label htmlFor="title">Project Title *</Label>
									<Input
										id="title"
										placeholder="e.g., AC Installation for Villa"
										value={formData.title}
										onChange={(e) => setFormData({ ...formData, title: e.target.value })}
										required
									/>
								</div>

								<div className="grid grid-cols-2 gap-4">
									<div>
										<Label htmlFor="category">Category *</Label>
										<Select
											value={formData.category}
											onValueChange={(value) => setFormData({ ...formData, category: value as VendorCategory })}
											required
										>
											<SelectTrigger>
												<SelectValue placeholder="Select category" />
											</SelectTrigger>
											<SelectContent>
												{vendor.categories.map((cat) => (
													<SelectItem key={cat} value={cat}>
														{cat.replace('_', ' ')}
													</SelectItem>
												))}
											</SelectContent>
										</Select>
									</div>

									<div>
										<Label htmlFor="serviceType">Service Type *</Label>
										<Select
											value={formData.serviceType}
											onValueChange={(value) => setFormData({ ...formData, serviceType: value as any })}
										>
											<SelectTrigger>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="one_time">One-Time Service</SelectItem>
												<SelectItem value="recurring">Recurring Service</SelectItem>
												<SelectItem value="project">Project</SelectItem>
												<SelectItem value="contract">Contract</SelectItem>
											</SelectContent>
										</Select>
									</div>
								</div>

								<div>
									<Label htmlFor="description">Description *</Label>
									<Textarea
										id="description"
										placeholder="Describe what you need done..."
										value={formData.description}
										onChange={(e) => setFormData({ ...formData, description: e.target.value })}
										rows={4}
										required
									/>
								</div>

								<div className="grid grid-cols-2 gap-4">
									<div>
										<Label htmlFor="urgency">Urgency *</Label>
										<Select
											value={formData.urgency}
											onValueChange={(value) => setFormData({ ...formData, urgency: value as any })}
										>
											<SelectTrigger>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="low">Low - Flexible timing</SelectItem>
												<SelectItem value="medium">Medium - Within 2 weeks</SelectItem>
												<SelectItem value="high">High - Within 1 week</SelectItem>
												<SelectItem value="emergency">Emergency - ASAP</SelectItem>
											</SelectContent>
										</Select>
									</div>

									<div>
										<Label htmlFor="startDate">Preferred Start Date</Label>
										<Input
											id="startDate"
											type="date"
											value={formData.startDate}
											onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
										/>
									</div>
								</div>
							</div>

							{/* Budget */}
							<div className="space-y-4">
								<h3 className="font-semibold">Budget Range (THB)</h3>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Label htmlFor="budgetMin">Minimum</Label>
										<Input
											id="budgetMin"
											type="number"
											placeholder="0"
											value={formData.budgetMin}
											onChange={(e) => setFormData({ ...formData, budgetMin: e.target.value })}
										/>
									</div>
									<div>
										<Label htmlFor="budgetMax">Maximum</Label>
										<Input
											id="budgetMax"
											type="number"
											placeholder="50000"
											value={formData.budgetMax}
											onChange={(e) => setFormData({ ...formData, budgetMax: e.target.value })}
										/>
									</div>
								</div>
							</div>

							{/* Contact Information */}
							<div className="space-y-4">
								<h3 className="font-semibold">Your Contact Information</h3>
								<div>
									<Label htmlFor="contactName">Name *</Label>
									<Input
										id="contactName"
										placeholder="John Smith"
										value={formData.contactName}
										onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
										required
									/>
								</div>
								<div className="grid grid-cols-2 gap-4">
									<div>
										<Label htmlFor="contactPhone">Phone *</Label>
										<Input
											id="contactPhone"
											type="tel"
											placeholder="+66-XX-XXX-XXXX"
											value={formData.contactPhone}
											onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
											required
										/>
									</div>
									<div>
										<Label htmlFor="contactEmail">Email *</Label>
										<Input
											id="contactEmail"
											type="email"
											placeholder="email@example.com"
											value={formData.contactEmail}
											onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
											required
										/>
									</div>
								</div>
							</div>

							{/* Site Visit */}
							<div className="flex items-center gap-2">
								<input
									id="siteVisit"
									type="checkbox"
									checked={formData.siteVisitRequired}
									onChange={(e) => setFormData({ ...formData, siteVisitRequired: e.target.checked })}
									className="h-4 w-4"
								/>
								<Label htmlFor="siteVisit" className="cursor-pointer">
									Site visit required for accurate quote
								</Label>
							</div>

							{/* Submit Buttons */}
							<div className="flex gap-3 pt-4 border-t">
								<Button type="button" variant="outline" className="flex-1" onClick={handleClose}>
									Cancel
								</Button>
								<Button type="submit" className="flex-1">
									<Send className="h-4 w-4 mr-2" />
									Send Request
								</Button>
							</div>
						</form>
					</>
				)}
			</DialogContent>
		</Dialog>
	)
}
