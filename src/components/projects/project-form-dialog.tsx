import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { Project, ProjectStatus } from '@/types'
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
import { Badge } from '@/components/ui/badge'
import { X } from 'lucide-react'

interface ProjectFormDialogProps {
	project?: Project | null
	open: boolean
	onClose: () => void
	onSave: (data: ProjectFormData) => void
}

export interface ProjectFormData {
	title: string
	description: string
	status: ProjectStatus
	priority: 'low' | 'medium' | 'high' | 'urgent'
	propertyId?: string
	startDate?: string
	targetDate?: string
	estimatedCost?: number
	currency: 'THB' | 'USD' | 'EUR'
	tags: string[]
}

const statusOptions: { value: ProjectStatus; label: string }[] = [
	{ value: 'todo', label: 'To Do' },
	{ value: 'in_progress', label: 'In Progress' },
	{ value: 'checking', label: 'Checking' },
	{ value: 'completed', label: 'Completed' },
]

const priorityOptions = [
	{ value: 'low', label: 'Low' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'high', label: 'High' },
	{ value: 'urgent', label: 'Urgent' },
] as const

const currencyOptions = [
	{ value: 'THB', label: '฿ Thai Baht (THB)' },
	{ value: 'USD', label: '$ US Dollar (USD)' },
	{ value: 'EUR', label: '€ Euro (EUR)' },
] as const

export function ProjectFormDialog({ project, open, onClose, onSave }: ProjectFormDialogProps) {
	const isEdit = !!project
	const [tagInput, setTagInput] = useState('')
	const [tags, setTags] = useState<string[]>([])

	const {
		register,
		handleSubmit,
		reset,
		setValue,
		watch,
		formState: { errors, isSubmitting },
	} = useForm<ProjectFormData>({
		defaultValues: {
			title: '',
			description: '',
			status: 'todo',
			priority: 'medium',
			currency: 'THB',
			tags: [],
		},
	})

	const status = watch('status')
	const priority = watch('priority')
	const currency = watch('currency')

	// Reset form when dialog opens/closes or project changes
	useEffect(() => {
		if (open) {
			if (project) {
				// Edit mode - populate with existing data
				reset({
					title: project.title,
					description: project.description,
					status: project.status,
					priority: project.priority,
					propertyId: project.propertyId || '',
					startDate: project.startDate ? new Date(project.startDate).toISOString().split('T')[0] : '',
					targetDate: project.targetDate ? new Date(project.targetDate).toISOString().split('T')[0] : '',
					estimatedCost: project.estimatedCost,
					currency: project.currency,
					tags: project.tags,
				})
				setTags(project.tags || [])
			} else {
				// Create mode - reset to defaults
				reset({
					title: '',
					description: '',
					status: 'todo',
					priority: 'medium',
					propertyId: '',
					startDate: '',
					targetDate: '',
					estimatedCost: undefined,
					currency: 'THB',
					tags: [],
				})
				setTags([])
			}
		}
	}, [open, project, reset])

	function handleAddTag() {
		const trimmed = tagInput.trim()
		if (trimmed && !tags.includes(trimmed)) {
			const newTags = [...tags, trimmed]
			setTags(newTags)
			setValue('tags', newTags)
			setTagInput('')
		}
	}

	function handleRemoveTag(tagToRemove: string) {
		const newTags = tags.filter((tag) => tag !== tagToRemove)
		setTags(newTags)
		setValue('tags', newTags)
	}

	function handleTagInputKeyDown(e: React.KeyboardEvent) {
		if (e.key === 'Enter') {
			e.preventDefault()
			handleAddTag()
		}
	}

	function onSubmit(data: ProjectFormData) {
		onSave({ ...data, tags })
		onClose()
	}

	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
				<DialogHeader>
					<DialogTitle>{isEdit ? 'Edit Project' : 'Create New Project'}</DialogTitle>
					<DialogDescription>
						{isEdit
							? 'Update project details and settings'
							: 'Create a new project to track work, tasks, and quotations'}
					</DialogDescription>
				</DialogHeader>

				<form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
					{/* Basic Information */}
					<div className="space-y-4">
						<div className="space-y-2">
							<Label htmlFor="title">
								Project Title <span className="text-red-500">*</span>
							</Label>
							<Input
								id="title"
								{...register('title', { required: 'Title is required' })}
								placeholder="e.g., Pool Renovation"
							/>
							{errors.title && <p className="text-sm text-red-600">{errors.title.message}</p>}
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								{...register('description')}
								placeholder="Describe the project scope and objectives"
								rows={3}
							/>
						</div>
					</div>

					{/* Status and Priority */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="status">Status</Label>
							<Select value={status} onValueChange={(value) => setValue('status', value as ProjectStatus)}>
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
							<Label htmlFor="priority">Priority</Label>
							<Select
								value={priority}
								onValueChange={(value) => setValue('priority', value as ProjectFormData['priority'])}
							>
								<SelectTrigger>
									<SelectValue />
								</SelectTrigger>
								<SelectContent>
									{priorityOptions.map((option) => (
										<SelectItem key={option.value} value={option.value}>
											{option.label}
										</SelectItem>
									))}
								</SelectContent>
							</Select>
						</div>
					</div>

					{/* Property Association */}
					<div className="space-y-2">
						<Label htmlFor="propertyId">Property (Optional)</Label>
						<Input id="propertyId" {...register('propertyId')} placeholder="e.g., PROP-123" />
						<p className="text-xs text-muted-foreground">Leave blank for standalone projects</p>
					</div>

					{/* Timeline */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="startDate">Start Date</Label>
							<Input id="startDate" type="date" {...register('startDate')} />
						</div>

						<div className="space-y-2">
							<Label htmlFor="targetDate">Target Completion Date</Label>
							<Input id="targetDate" type="date" {...register('targetDate')} />
						</div>
					</div>

					{/* Cost Tracking */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="estimatedCost">Estimated Cost</Label>
							<Input
								id="estimatedCost"
								type="number"
								step="0.01"
								{...register('estimatedCost', { valueAsNumber: true })}
								placeholder="0.00"
							/>
						</div>

						<div className="space-y-2">
							<Label htmlFor="currency">Currency</Label>
							<Select
								value={currency}
								onValueChange={(value) => setValue('currency', value as ProjectFormData['currency'])}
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

					{/* Tags */}
					<div className="space-y-2">
						<Label htmlFor="tags">Tags</Label>
						<div className="flex gap-2">
							<Input
								id="tags"
								value={tagInput}
								onChange={(e) => setTagInput(e.target.value)}
								onKeyDown={handleTagInputKeyDown}
								placeholder="Add tags (press Enter)"
							/>
							<Button type="button" variant="outline" onClick={handleAddTag}>
								Add
							</Button>
						</div>
						{tags.length > 0 && (
							<div className="flex flex-wrap gap-2 mt-2">
								{tags.map((tag) => (
									<Badge key={tag} variant="secondary" className="gap-1">
										{tag}
										<button
											type="button"
											onClick={() => handleRemoveTag(tag)}
											className="hover:bg-muted rounded-full"
										>
											<X className="h-3 w-3" />
										</button>
									</Badge>
								))}
							</div>
						)}
					</div>

					<DialogFooter>
						<Button type="button" variant="outline" onClick={onClose}>
							Cancel
						</Button>
						<Button type="submit" disabled={isSubmitting}>
							{isSubmitting ? 'Saving...' : isEdit ? 'Update Project' : 'Create Project'}
						</Button>
					</DialogFooter>
				</form>
			</DialogContent>
		</Dialog>
	)
}
