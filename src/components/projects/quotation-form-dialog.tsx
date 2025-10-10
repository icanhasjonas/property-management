import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { ProjectQuotation } from '@/types'
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'

interface QuotationFormDialogProps {
	quotation?: ProjectQuotation | null
	open: boolean
	onClose: () => void
	onSave: (data: QuotationFormData) => void
}

export interface QuotationFormData {
	projectId: string
	title: string
	description: string
	providerType: 'contractor' | 'vendor' | 'internal'
	providerName: string
	contactEmail?: string
	contactPhone?: string
	contactCompany?: string
	subtotal: number
	taxAmount?: number
	totalAmount: number
	currency: 'THB' | 'USD' | 'EUR'
	status: 'draft' | 'submitted' | 'under_review' | 'accepted' | 'rejected' | 'expired'
	submittedAt?: string
	validUntil?: string
}

const statusOptions = [
	{ value: 'draft', label: 'Draft' },
	{ value: 'submitted', label: 'Submitted' },
	{ value: 'under_review', label: 'Under Review' },
	{ value: 'accepted', label: 'Accepted' },
	{ value: 'rejected', label: 'Rejected' },
	{ value: 'expired', label: 'Expired' },
] as const

const providerTypeOptions = [
	{ value: 'contractor', label: 'Contractor' },
	{ value: 'vendor', label: 'Vendor' },
	{ value: 'internal', label: 'Internal' },
] as const

const currencyOptions = [
	{ value: 'THB', label: '฿ Thai Baht (THB)' },
	{ value: 'USD', label: '$ US Dollar (USD)' },
	{ value: 'EUR', label: '€ Euro (EUR)' },
] as const

export function QuotationFormDialog({ quotation, open, onClose, onSave }: QuotationFormDialogProps) {
	const isEdit = !!quotation

	const {
		register,
		handleSubmit,
		reset,
		setValue,
		watch,
		formState: { errors, isSubmitting },
	} = useForm<QuotationFormData>({
		defaultValues: {
			projectId: '',
			title: '',
			description: '',
			providerType: 'contractor',
			providerName: '',
			contactEmail: '',
			contactPhone: '',
			contactCompany: '',
			subtotal: 0,
			taxAmount: 0,
			totalAmount: 0,
			currency: 'THB',
			status: 'draft',
		},
	})

	const status = watch('status')
	const providerType = watch('providerType')
	const currency = watch('currency')
	const subtotal = watch('subtotal') || 0
	const taxAmount = watch('taxAmount') || 0

	// Auto-calculate total when subtotal or tax changes
	useEffect(() => {
		const total = subtotal + taxAmount
		setValue('totalAmount', total)
	}, [subtotal, taxAmount, setValue])

	// Reset form when dialog opens/closes or quotation changes
	useEffect(() => {
		if (open) {
			if (quotation) {
				// Edit mode
				reset({
					projectId: quotation.projectId,
					title: quotation.title,
					description: quotation.description,
					providerType: quotation.providerType,
					providerName: quotation.providerName,
					contactEmail: quotation.contactInfo.email || '',
					contactPhone: quotation.contactInfo.phone || '',
					contactCompany: quotation.contactInfo.company || '',
					subtotal: quotation.subtotal,
					taxAmount: quotation.taxAmount || 0,
					totalAmount: quotation.totalAmount,
					currency: quotation.currency,
					status: quotation.status,
					submittedAt: quotation.submittedAt
						? new Date(quotation.submittedAt).toISOString().split('T')[0]
						: '',
					validUntil: quotation.validUntil
						? new Date(quotation.validUntil).toISOString().split('T')[0]
						: '',
				})
			} else {
				// Create mode
				reset({
					projectId: '',
					title: '',
					description: '',
					providerType: 'contractor',
					providerName: '',
					contactEmail: '',
					contactPhone: '',
					contactCompany: '',
					subtotal: 0,
					taxAmount: 0,
					totalAmount: 0,
					currency: 'THB',
					status: 'draft',
					submittedAt: '',
					validUntil: '',
				})
			}
		}
	}, [open, quotation, reset])

	function onSubmit(data: QuotationFormData) {
		onSave(data)
		onClose()
	}

	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>{isEdit ? 'Edit Quotation' : 'Request New Quotation'}</DialogTitle>
					<DialogDescription>
						{isEdit ? 'Update quotation details' : 'Create a new quotation request for project work'}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
					{/* Basic Information */}
					<div className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="projectId">
								Project ID <span className="text-red-500">*</span>
							</Label>
							<Input
								id="projectId"
								{...register('projectId', { required: 'Project ID is required' })}
								placeholder="e.g., proj-1"
							/>
							{errors.projectId && <p className="text-sm text-red-600">{errors.projectId.message}</p>}
							<p className="text-xs text-muted-foreground">The project this quotation is for</p>
						</div>

						<div className="space-y-2">
							<Label htmlFor="title">
								Quotation Title <span className="text-red-500">*</span>
							</Label>
							<Input
								id="title"
								{...register('title', { required: 'Title is required' })}
								placeholder="e.g., Pool Renovation - Phase 1"
							/>
							{errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								{...register('description')}
								placeholder="Describe the work to be quoted"
								rows={3}
							/>
						</div>
					</div>

					{/* Provider Information */}
					<div className="space-y-4">
						<h3 className="text-sm font-semibold">Provider Details</h3>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="providerType">Provider Type</Label>
								<Select
									value={providerType}
									onValueChange={(value) => setValue('providerType', value as QuotationFormData['providerType'])}
								>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										{providerTypeOptions.map((option) => (
											<SelectItem key={option.value} value={option.value}>
												{option.label}
											</SelectItem>
										))}
									</SelectContent>
								</Select>
							</div>

							<div className="space-y-2">
								<Label htmlFor="providerName">
									Provider Name <span className="text-red-500">*</span>
								</Label>
								<Input
									id="providerName"
									{...register('providerName', { required: 'Provider name is required' })}
									placeholder="Company or individual name"
								/>
								{errors.providerName && <p className="text-sm text-red-600">{errors.providerName.message}</p>}
							</div>
						</div>

						<div className="grid grid-cols-3 gap-4">
							<div className="space-y-2">
								<Label htmlFor="contactEmail">Email</Label>
								<Input id="contactEmail" type="email" {...register('contactEmail')} placeholder="email@example.com" />
							</div>

							<div className="space-y-2">
								<Label htmlFor="contactPhone">Phone</Label>
								<Input id="contactPhone" type="tel" {...register('contactPhone')} placeholder="+66 XX XXX XXXX" />
							</div>

							<div className="space-y-2">
								<Label htmlFor="contactCompany">Company</Label>
								<Input id="contactCompany" {...register('contactCompany')} placeholder="Company name" />
							</div>
						</div>
					</div>

					{/* Cost Information */}
					<div className="space-y-4">
						<h3 className="text-sm font-semibold">Cost Breakdown</h3>

						<div className="grid grid-cols-3 gap-4">
							<div className="space-y-2">
								<Label htmlFor="subtotal">
									Subtotal <span className="text-red-500">*</span>
								</Label>
								<Input
									id="subtotal"
									type="number"
									step="0.01"
									{...register('subtotal', {
										required: 'Subtotal is required',
										valueAsNumber: true,
										min: { value: 0, message: 'Must be positive' },
									})}
									placeholder="0.00"
								/>
								{errors.subtotal && <p className="text-sm text-red-600">{errors.subtotal.message}</p>}
							</div>

							<div className="space-y-2">
								<Label htmlFor="taxAmount">Tax Amount</Label>
								<Input
									id="taxAmount"
									type="number"
									step="0.01"
									{...register('taxAmount', { valueAsNumber: true })}
									placeholder="0.00"
								/>
							</div>

							<div className="space-y-2">
								<Label htmlFor="totalAmount">Total Amount</Label>
								<Input
									id="totalAmount"
									type="number"
									step="0.01"
									{...register('totalAmount', { valueAsNumber: true })}
									placeholder="0.00"
									disabled
									className="bg-muted"
								/>
								<p className="text-xs text-muted-foreground">Auto-calculated</p>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="currency">Currency</Label>
							<Select
								value={currency}
								onValueChange={(value) => setValue('currency', value as QuotationFormData['currency'])}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{currencyOptions.map((option) => (
										<SelectItem key={option.value} value={option.value}>
											{option.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					{/* Status & Dates */}
					<div className="grid grid-cols-3 gap-4">
						<div className="space-y-2">
							<Label htmlFor="status">Status</Label>
							<Select
								value={status}
								onValueChange={(value) => setValue('status', value as QuotationFormData['status'])}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{statusOptions.map((option) => (
										<SelectItem key={option.value} value={option.value}>
											{option.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>

						<div className="space-y-2">
							<Label htmlFor="submittedAt">Submitted Date</Label>
							<Input id="submittedAt" type="date" {...register('submittedAt')} />
						</div>

						<div className="space-y-2">
							<Label htmlFor="validUntil">Valid Until</Label>
							<Input id="validUntil" type="date" {...register('validUntil')} />
						</div>
					</div>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={onClose}>
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? 'Saving...' : isEdit ? 'Update Quotation' : 'Create Quotation'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}
