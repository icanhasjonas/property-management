import { useState } from 'react'
import { ProjectTask, ProjectStatus } from '@/types'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
	DialogFooter,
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

interface AddTaskDialogProps {
	open: boolean
	onClose: () => void
	projectId: string
	onAddTask?: (task: Partial<ProjectTask>) => void
}

const priorityOptions = [
	{ value: 'low', label: 'Low' },
	{ value: 'medium', label: 'Medium' },
	{ value: 'high', label: 'High' },
	{ value: 'urgent', label: 'Urgent' },
]

export function AddTaskDialog({ open, onClose, projectId, onAddTask }: AddTaskDialogProps) {
	const [title, setTitle] = useState('')
	const [description, setDescription] = useState('')
	const [priority, setPriority] = useState<'low' | 'medium' | 'high' | 'urgent'>('medium')
	const [estimatedHours, setEstimatedHours] = useState('')
	const [dueDate, setDueDate] = useState('')

	function handleSubmit() {
		if (!title.trim()) return

		const newTask: Partial<ProjectTask> = {
			id: `task-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
			projectId,
			title: title.trim(),
			description: description.trim() || undefined,
			status: 'todo' as ProjectStatus,
			priority,
			estimatedHours: estimatedHours ? parseFloat(estimatedHours) : undefined,
			dueDate: dueDate ? new Date(dueDate) : undefined,
			tags: [],
			order: Date.now(),
			createdAt: new Date(),
			updatedAt: new Date(),
		}

		onAddTask?.(newTask)
		handleClose()
	}

	function handleClose() {
		setTitle('')
		setDescription('')
		setPriority('medium')
		setEstimatedHours('')
		setDueDate('')
		onClose()
	}

	return (
		<Dialog open={open} onOpenChange={handleClose}>
			<DialogContent className="max-w-2xl">
				<DialogHeader>
					<DialogTitle>Add New Task</DialogTitle>
				</DialogHeader>

				<div className="space-y-4 py-4">
					{/* Title */}
					<div className="space-y-2">
						<Label htmlFor="title">
							Title <span className="text-destructive">*</span>
						</Label>
						<Input
							id="title"
							value={title}
							onChange={(e) => setTitle(e.target.value)}
							placeholder="Enter task title..."
							autoFocus
						/>
					</div>

					{/* Description */}
					<div className="space-y-2">
						<Label htmlFor="description">Description</Label>
						<Textarea
							id="description"
							value={description}
							onChange={(e) => setDescription(e.target.value)}
							placeholder="Enter task description..."
							rows={3}
						/>
					</div>

					{/* Priority and Estimated Hours */}
					<div className="grid grid-cols-2 gap-4">
						<div className="space-y-2">
							<Label htmlFor="priority">Priority</Label>
							<Select value={priority} onValueChange={(value: any) => setPriority(value)}>
								<SelectTrigger id="priority">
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

						<div className="space-y-2">
							<Label htmlFor="estimatedHours">Estimated Hours</Label>
							<Input
								id="estimatedHours"
								type="number"
								min="0"
								step="0.5"
								value={estimatedHours}
								onChange={(e) => setEstimatedHours(e.target.value)}
								placeholder="8"
							/>
						</div>
					</div>

					{/* Due Date */}
					<div className="space-y-2">
						<Label htmlFor="dueDate">Due Date</Label>
						<Input
							id="dueDate"
							type="date"
							value={dueDate}
							onChange={(e) => setDueDate(e.target.value)}
						/>
					</div>
				</div>

				<DialogFooter>
					<Button variant="outline" onClick={handleClose}>
						Cancel
					</Button>
					<Button onClick={handleSubmit} disabled={!title.trim()}>
						Add Task
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	)
}
