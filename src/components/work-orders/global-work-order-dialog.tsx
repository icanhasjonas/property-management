import { AlertTriangle, ArrowDown, Clock, Upload, X, Zap } from 'lucide-react'
import type React from 'react'
import { useEffect, useState } from 'react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Button } from '@/components/ui/button'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useProperties } from '@/lib/stores/app-store'
// import { cn } from '@/lib/utils' // Removed unused import
import type { WorkOrderPriority } from '@/types'

const priorityConfig = {
	LOW: { label: 'Low', color: 'bg-gray-500/10 text-gray-700 dark:text-gray-300', icon: ArrowDown },
	NORMAL: { label: 'Normal', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300', icon: Clock },
	URGENT: { label: 'Urgent', color: 'bg-orange-500/10 text-orange-700 dark:text-orange-300', icon: Zap },
	CRITICAL: { label: 'Critical', color: 'bg-red-500/10 text-red-700 dark:text-red-300', icon: AlertTriangle },
}

interface GlobalWorkOrderDialogProps {
	isOpen: boolean
	onClose: () => void
	defaultPropertyId?: string
}

export function GlobalWorkOrderDialog({ isOpen, onClose, defaultPropertyId }: GlobalWorkOrderDialogProps) {
	const { currentProperty } = useProperties()
	const [showCriticalConfirm, setShowCriticalConfirm] = useState(false)
	const [newWorkOrder, setNewWorkOrder] = useState({
		title: '',
		description: '',
		category: '',
		priority: 'NORMAL' as WorkOrderPriority,
		preferredDate: '',
		photos: [] as File[],
		propertyId: defaultPropertyId || currentProperty?.id || '',
	})

	// Load draft on open and sync propertyId
	useEffect(() => {
		if (isOpen) {
			// Update propertyId when dialog opens
			setNewWorkOrder(prev => ({
				...prev,
				propertyId: defaultPropertyId || currentProperty?.id || prev.propertyId,
			}))

			// Load draft if exists
			const savedDraft = localStorage.getItem('work_order_draft')
			if (savedDraft) {
				try {
					const draft = JSON.parse(savedDraft)
					const shouldLoad = confirm(
						'Found a saved draft from ' +
							new Date(draft.savedAt).toLocaleString() +
							'. Would you like to continue editing?',
					)
					if (shouldLoad) {
						setNewWorkOrder(prev => ({
							...prev,
							...draft,
							photos: [], // Photos aren't saved in drafts
							propertyId: defaultPropertyId || currentProperty?.id || draft.propertyId,
						}))
					} else {
						localStorage.removeItem('work_order_draft')
					}
				} catch (err) {
					console.error('Error loading draft:', err)
					localStorage.removeItem('work_order_draft')
				}
			}
		}
	}, [isOpen, defaultPropertyId, currentProperty?.id])

	const handlePhotoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
		const files = Array.from(event.target.files || [])
		const validFiles = files.filter(file => {
			if (!file.type.startsWith('image/')) {
				alert(`${file.name} is not an image file`)
				return false
			}
			if (file.size > 10 * 1024 * 1024) {
				alert(`${file.name} is too large. Maximum size is 10MB`)
				return false
			}
			return true
		})

		if (newWorkOrder.photos.length + validFiles.length > 5) {
			alert(`You can only upload up to 5 photos per work order`)
			return
		}

		setNewWorkOrder(prev => ({
			...prev,
			photos: [...prev.photos, ...validFiles],
		}))
	}

	const removePhoto = (index: number) => {
		setNewWorkOrder(prev => ({
			...prev,
			photos: prev.photos.filter((_, i) => i !== index),
		}))
	}

	const handleSubmitWorkOrder = () => {
		if (newWorkOrder.priority === 'CRITICAL') {
			setShowCriticalConfirm(true)
			return
		}

		submitWorkOrder()
	}

	const submitWorkOrder = () => {
		// In real app, this would submit to API
		console.log('Submitting work order:', {
			...newWorkOrder,
			photoCount: newWorkOrder.photos.length,
			referenceNumber: `WO-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`,
		})

		// Clear any existing draft
		localStorage.removeItem('work_order_draft')

		// Reset form
		setNewWorkOrder({
			title: '',
			description: '',
			category: '',
			priority: 'NORMAL',
			preferredDate: '',
			photos: [],
			propertyId: currentProperty?.id || '',
		})

		setShowCriticalConfirm(false)
		onClose()

		// Show success message
		alert('Work order submitted successfully! You will receive a confirmation email with the reference number.')
	}

	const handleSaveDraft = () => {
		const draft = {
			...newWorkOrder,
			photos: [], // Don't save photos in draft (too large for localStorage)
			savedAt: new Date().toISOString(),
		}
		localStorage.setItem('work_order_draft', JSON.stringify(draft))
		alert('Draft saved! You can continue editing later.')
	}

	const handleClose = () => {
		setShowCriticalConfirm(false)
		onClose()
	}

	return (
		<>
			{/* Main Dialog */}
			<Dialog open={isOpen && !showCriticalConfirm} onOpenChange={handleClose}>
				<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
					<DialogHeader>
						<DialogTitle>Submit New Work Order</DialogTitle>
						<DialogDescription>Describe the issue and we&apos;ll assign it to our maintenance team</DialogDescription>
					</DialogHeader>

					<div className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="title">Title</Label>
								<Input
									id="title"
									placeholder="Brief description of the issue"
									value={newWorkOrder.title}
									onChange={e => setNewWorkOrder({ ...newWorkOrder, title: e.target.value })}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="category">Category</Label>
								<Select
									value={newWorkOrder.category}
									onValueChange={value => setNewWorkOrder({ ...newWorkOrder, category: value })}
								>
									<SelectTrigger>
										<SelectValue placeholder="Select category" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="plumbing">Plumbing</SelectItem>
										<SelectItem value="electrical">Electrical</SelectItem>
										<SelectItem value="structural">Structural</SelectItem>
										<SelectItem value="appliance">Appliance</SelectItem>
										<SelectItem value="pool">Pool</SelectItem>
										<SelectItem value="garden">Garden</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								placeholder="Provide detailed information about the issue"
								value={newWorkOrder.description}
								onChange={e => setNewWorkOrder({ ...newWorkOrder, description: e.target.value })}
								rows={4}
							/>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="priority">Priority</Label>
								<Select
									value={newWorkOrder.priority}
									onValueChange={(value: WorkOrderPriority) => setNewWorkOrder({ ...newWorkOrder, priority: value })}
								>
									<SelectTrigger>
										<SelectValue placeholder="Select priority">
											{newWorkOrder.priority && (
												<div className="flex items-center gap-2">
													{(() => {
														const config = priorityConfig[newWorkOrder.priority]
														const IconComponent = config.icon
														return (
															<>
																<IconComponent className="h-4 w-4" />
																{config.label}
															</>
														)
													})()}
												</div>
											)}
										</SelectValue>
									</SelectTrigger>
									<SelectContent>
										{Object.entries(priorityConfig).map(([key, config]) => {
											const IconComponent = config.icon
											return (
												<SelectItem key={key} value={key}>
													<div className="flex items-center gap-2">
														<IconComponent className="h-4 w-4" />
														{config.label}
													</div>
												</SelectItem>
											)
										})}
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="preferred-date">Preferred Date</Label>
								<Input
									id="preferred-date"
									type="date"
									value={newWorkOrder.preferredDate}
									onChange={e => setNewWorkOrder({ ...newWorkOrder, preferredDate: e.target.value })}
								/>
							</div>
						</div>

						{/* Photo Upload Section */}
						<div className="space-y-2">
							<Label htmlFor="photos">Photos (up to 5)</Label>
							<div className="space-y-3">
								<div className="flex items-center gap-3">
									<div className="relative">
										<input
											id="photos"
											type="file"
											multiple
											accept="image/*"
											onChange={handlePhotoUpload}
											disabled={newWorkOrder.photos.length >= 5}
											className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
										/>
										<Button
											type="button"
											variant="outline"
											disabled={newWorkOrder.photos.length >= 5}
											className="flex items-center space-x-2"
										>
											<Upload className="w-4 h-4" />
											<span>Add Photos</span>
										</Button>
									</div>
									{newWorkOrder.photos.length > 0 && (
										<span className="text-sm text-muted-foreground">{newWorkOrder.photos.length}/5 photos</span>
									)}
								</div>

								{/* Photo Previews */}
								{newWorkOrder.photos.length > 0 && (
									<div className="grid grid-cols-2 md:grid-cols-3 gap-3">
										{newWorkOrder.photos.map((photo, index) => (
											<div key={index} className="relative group">
												<div className="aspect-square rounded-lg overflow-hidden bg-gray-100 border">
													<img
														src={URL.createObjectURL(photo)}
														alt={`Photo ${index + 1}`}
														className="w-full h-full object-cover"
													/>
												</div>
												<button
													type="button"
													onClick={() => removePhoto(index)}
													className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-600 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
												>
													<X className="w-3 h-3" />
												</button>
												<div className="absolute bottom-1 left-1 bg-black/60 text-white text-xs px-1.5 py-0.5 rounded">
													{(photo.size / 1024 / 1024).toFixed(1)}MB
												</div>
											</div>
										))}
									</div>
								)}

								{/* Upload Hints */}
								<div className="text-xs text-muted-foreground space-y-1">
									<p>• Supported formats: JPG, PNG, GIF, WebP</p>
									<p>• Maximum file size: 10MB per photo</p>
									<p>• You can upload up to 5 photos</p>
								</div>
							</div>
						</div>

						{newWorkOrder.priority === 'CRITICAL' && (
							<Alert>
								<AlertTriangle className="h-4 w-4" />
								<AlertDescription>
									Critical priority issues require immediate attention. Our team will contact you within 2 hours.
								</AlertDescription>
							</Alert>
						)}
					</div>

					<DialogFooter className="flex justify-between">
						<Button
							variant="ghost"
							onClick={handleSaveDraft}
							disabled={!newWorkOrder.title && !newWorkOrder.description}
						>
							Save Draft
						</Button>
						<div className="flex space-x-2">
							<Button variant="outline" onClick={handleClose}>
								Cancel
							</Button>
							<Button onClick={handleSubmitWorkOrder} disabled={!newWorkOrder.title || !newWorkOrder.category}>
								Submit Work Order
							</Button>
						</div>
					</DialogFooter>
				</DialogContent>
			</Dialog>

			{/* Critical Priority Confirmation Dialog */}
			<Dialog open={showCriticalConfirm} onOpenChange={setShowCriticalConfirm}>
				<DialogContent>
					<DialogHeader>
						<DialogTitle className="flex items-center space-x-2 text-red-600">
							<AlertTriangle className="w-5 h-5" />
							<span>Critical Priority Confirmation</span>
						</DialogTitle>
						<DialogDescription>
							You have selected &quot;Critical&quot; priority for this work order. This will trigger immediate
							notifications and require urgent response from our maintenance team.
						</DialogDescription>
					</DialogHeader>

					<div className="space-y-4">
						<Alert variant="destructive">
							<AlertTriangle className="h-4 w-4" />
							<AlertDescription>
								<div className="space-y-2">
									<p>
										<strong>
											Critical priority is reserved for situations that pose immediate safety risks, such as:
										</strong>
									</p>
									<ul className="list-disc list-inside space-y-1 text-sm">
										<li>Electrical hazards or exposed wiring</li>
										<li>Gas leaks or strong chemical odors</li>
										<li>Structural damage that could cause collapse</li>
										<li>Flooding that threatens electrical systems</li>
										<li>Any situation that could cause injury</li>
									</ul>
								</div>
							</AlertDescription>
						</Alert>

						<div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
							<h4 className="font-medium text-yellow-800 mb-2">What happens next:</h4>
							<ul className="list-disc list-inside space-y-1 text-sm text-yellow-700">
								<li>Our emergency response team will be notified immediately</li>
								<li>You will receive a phone call within 2 hours to confirm details</li>
								<li>A technician will be dispatched as soon as possible</li>
								<li>You may be asked to evacuate the area if necessary</li>
							</ul>
						</div>
					</div>

					<DialogFooter>
						<Button variant="outline" onClick={() => setShowCriticalConfirm(false)}>
							Cancel
						</Button>
						<Button variant="destructive" onClick={submitWorkOrder} className="bg-red-600 hover:bg-red-700">
							Confirm Critical Priority
						</Button>
					</DialogFooter>
				</DialogContent>
			</Dialog>
		</>
	)
}
