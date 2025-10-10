import { useState } from 'react'
import { ProjectTask, ProjectStatus } from '@/types'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import {
	Calendar,
	Clock,
	Users,
	AlertCircle,
	FileText,
	Pencil,
	CheckCircle2,
	Paperclip,
	Download,
	Eye,
	Edit3,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface TaskDetailsDialogProps {
	task: ProjectTask | null
	open: boolean
	onClose: () => void
	onUpdate?: (task: ProjectTask) => void
}

const statusConfig = {
	todo: { label: 'To Do', color: 'bg-slate-100 text-slate-800' },
	in_progress: { label: 'In Progress', color: 'bg-blue-100 text-blue-800' },
	checking: { label: 'Checking', color: 'bg-yellow-100 text-yellow-800' },
	completed: { label: 'Completed', color: 'bg-green-100 text-green-800' },
}

const priorityConfig = {
	low: { label: 'Low', color: 'bg-gray-100 text-gray-800' },
	medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
	high: { label: 'High', color: 'bg-orange-100 text-orange-800' },
	urgent: { label: 'Urgent', color: 'bg-red-100 text-red-800' },
}

export function TaskDetailsDialog({ task, open, onClose, onUpdate }: TaskDetailsDialogProps) {
	const [isEditingBody, setIsEditingBody] = useState(false)
	const [bodyContent, setBodyContent] = useState(task?.body || '')

	if (!task) return null

	const hasDeadline = task.dueDate || task.completedDate
	const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completedDate
	const isCompleted = task.status === 'completed'

	function handleSaveBody() {
		if (onUpdate && bodyContent !== task.body) {
			onUpdate({ ...task, body: bodyContent, updatedAt: new Date() })
		}
		setIsEditingBody(false)
	}

	function handleCancelEdit() {
		setBodyContent(task.body || '')
		setIsEditingBody(false)
	}

	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col">
				<DialogHeader className="space-y-3">
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<DialogTitle className="text-2xl">{task.title}</DialogTitle>
							{task.description && (
								<p className="text-sm text-muted-foreground mt-2">{task.description}</p>
							)}
						</div>
						<Button variant="outline" size="icon">
							<Pencil className="h-4 w-4" />
						</Button>
					</div>

					{/* Status and Priority Badges */}
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="outline" className={cn('font-medium', statusConfig[task.status].color)}>
							{statusConfig[task.status].label}
						</Badge>
						<Badge variant="outline" className={cn('font-medium', priorityConfig[task.priority].color)}>
							{priorityConfig[task.priority].label}
						</Badge>
						{isCompleted && (
							<Badge variant="outline" className="flex items-center gap-1 bg-green-50 text-green-700">
								<CheckCircle2 className="h-3 w-3" />
								Completed
							</Badge>
						)}
						{isOverdue && (
							<Badge variant="outline" className="flex items-center gap-1 bg-red-50 text-red-700">
								<AlertCircle className="h-3 w-3" />
								Overdue
							</Badge>
						)}
					</div>
				</DialogHeader>

				<Tabs defaultValue="details" className="flex-1 flex flex-col overflow-hidden">
					<TabsList className="w-full justify-start">
						<TabsTrigger value="details" className="flex items-center gap-2">
							<FileText className="h-4 w-4" />
							Details
						</TabsTrigger>
						<TabsTrigger value="description" className="flex items-center gap-2">
							<Edit3 className="h-4 w-4" />
							Description
						</TabsTrigger>
						{task.attachments && task.attachments.length > 0 && (
							<TabsTrigger value="attachments" className="flex items-center gap-2">
								<Paperclip className="h-4 w-4" />
								Attachments ({task.attachments.length})
							</TabsTrigger>
						)}
					</TabsList>

					<div className="flex-1 overflow-auto mt-4">
						<TabsContent value="details" className="mt-0">
							<TaskDetailsTab task={task} />
						</TabsContent>

						<TabsContent value="description" className="mt-0">
							<TaskDescriptionTab
								task={task}
								isEditing={isEditingBody}
								bodyContent={bodyContent}
								onBodyChange={setBodyContent}
								onEdit={() => setIsEditingBody(true)}
								onSave={handleSaveBody}
								onCancel={handleCancelEdit}
							/>
						</TabsContent>

						{task.attachments && task.attachments.length > 0 && (
							<TabsContent value="attachments" className="mt-0">
								<TaskAttachmentsTab task={task} />
							</TabsContent>
						)}
					</div>
				</Tabs>
			</DialogContent>
		</Dialog>
	)
}

interface TaskDetailsTabProps {
	task: ProjectTask
}

function TaskDetailsTab({ task }: TaskDetailsTabProps) {
	return (
		<div className="space-y-6">
			{/* Timeline */}
			<div className="grid grid-cols-2 gap-4">
				{task.dueDate && (
					<div className="space-y-1">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Calendar className="h-4 w-4" />
							<span>Due Date</span>
						</div>
						<p className={cn(
							"text-base font-medium",
							task.dueDate && new Date(task.dueDate) < new Date() && !task.completedDate && "text-red-600"
						)}>
							{new Date(task.dueDate).toLocaleDateString()}
						</p>
					</div>
				)}
				{task.completedDate && (
					<div className="space-y-1">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Calendar className="h-4 w-4" />
							<span>Completed Date</span>
						</div>
						<p className="text-base font-medium text-green-600">
							{new Date(task.completedDate).toLocaleDateString()}
						</p>
					</div>
				)}
			</div>

			{/* Hours tracking */}
			{(task.estimatedHours || task.actualHours) && (
				<div className="space-y-3">
					<h4 className="text-sm font-semibold flex items-center gap-2">
						<Clock className="h-4 w-4" />
						Time Tracking
					</h4>
					<div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
						{task.estimatedHours && (
							<div className="space-y-1">
								<p className="text-sm text-muted-foreground">Estimated Hours</p>
								<p className="text-lg font-semibold">{task.estimatedHours}h</p>
							</div>
						)}
						{task.actualHours !== undefined && (
							<div className="space-y-1">
								<p className="text-sm text-muted-foreground">Actual Hours</p>
								<p className="text-lg font-semibold">
									{task.actualHours}h
									{task.estimatedHours && task.actualHours !== task.estimatedHours && (
										<span
											className={cn(
												'text-sm ml-2',
												task.actualHours > task.estimatedHours ? 'text-red-600' : 'text-green-600'
											)}
										>
											{task.actualHours > task.estimatedHours ? '+' : ''}
											{((task.actualHours - task.estimatedHours) / task.estimatedHours * 100).toFixed(0)}%
										</span>
									)}
								</p>
							</div>
						)}
					</div>
				</div>
			)}

			{/* Assigned to */}
			{task.assignedTo && task.assignedTo.length > 0 && (
				<div className="space-y-3">
					<h4 className="text-sm font-semibold flex items-center gap-2">
						<Users className="h-4 w-4" />
						Assigned To
					</h4>
					<div className="flex flex-wrap gap-2">
						{task.assignedTo.map((userId) => (
							<Badge key={userId} variant="outline">
								{userId}
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Dependencies */}
			{task.dependencies && task.dependencies.length > 0 && (
				<div className="space-y-3">
					<h4 className="text-sm font-semibold flex items-center gap-2">
						<AlertCircle className="h-4 w-4" />
						Dependencies
					</h4>
					<div className="space-y-2">
						<p className="text-sm text-muted-foreground">
							This task depends on {task.dependencies.length} other task(s)
						</p>
						<div className="flex flex-wrap gap-2">
							{task.dependencies.map((depId) => (
								<Badge key={depId} variant="outline">
									{depId}
								</Badge>
							))}
						</div>
					</div>
				</div>
			)}

			{/* Quotations */}
			{task.quotationIds && task.quotationIds.length > 0 && (
				<div className="space-y-3">
					<h4 className="text-sm font-semibold flex items-center gap-2">
						<FileText className="h-4 w-4" />
						Linked Quotations
					</h4>
					<div className="flex flex-wrap gap-2">
						{task.quotationIds.map((quotId) => (
							<Badge key={quotId} variant="outline" className="cursor-pointer hover:bg-accent">
								{quotId}
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Tags */}
			{task.tags.length > 0 && (
				<div className="space-y-3">
					<h4 className="text-sm font-semibold">Tags</h4>
					<div className="flex flex-wrap gap-2">
						{task.tags.map((tag) => (
							<Badge key={tag} variant="secondary">
								{tag}
							</Badge>
						))}
					</div>
				</div>
			)}

			{/* Metadata */}
			<div className="space-y-2 pt-4 border-t text-xs text-muted-foreground">
				<div>Created: {new Date(task.createdAt).toLocaleString()}</div>
				<div>Last updated: {new Date(task.updatedAt).toLocaleString()}</div>
			</div>
		</div>
	)
}

interface TaskDescriptionTabProps {
	task: ProjectTask
	isEditing: boolean
	bodyContent: string
	onBodyChange: (content: string) => void
	onEdit: () => void
	onSave: () => void
	onCancel: () => void
}

function TaskDescriptionTab({
	task,
	isEditing,
	bodyContent,
	onBodyChange,
	onEdit,
	onSave,
	onCancel,
}: TaskDescriptionTabProps) {
	const hasBody = task.body && task.body.trim().length > 0

	if (isEditing) {
		return (
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h4 className="text-sm font-semibold">Edit Description (Markdown)</h4>
					<div className="flex items-center gap-2">
						<Button variant="outline" size="sm" onClick={onCancel}>
							Cancel
						</Button>
						<Button size="sm" onClick={onSave}>
							Save
						</Button>
					</div>
				</div>
				<Textarea
					value={bodyContent}
					onChange={(e) => onBodyChange(e.target.value)}
					placeholder="Write task description using markdown...

**Bold text**
*Italic text*
- Bullet points
1. Numbered lists
[Links](https://example.com)
```code blocks```"
					className="min-h-[400px] font-mono text-sm"
				/>
				<p className="text-xs text-muted-foreground">
					Supports GitHub Flavored Markdown (GFM) including tables, task lists, and strikethrough
				</p>
			</div>
		)
	}

	if (!hasBody) {
		return (
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h4 className="text-sm font-semibold">Task Description</h4>
					<Button variant="outline" size="sm" onClick={onEdit}>
						<Pencil className="h-4 w-4 mr-2" />
						Add Description
					</Button>
				</div>
				<div className="text-center py-12 text-muted-foreground">
					<Edit3 className="h-12 w-12 mx-auto mb-4 opacity-50" />
					<p>No detailed description yet</p>
					<p className="text-sm mt-2">Click "Add Description" to write markdown content</p>
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h4 className="text-sm font-semibold">Task Description</h4>
				<Button variant="outline" size="sm" onClick={onEdit}>
					<Pencil className="h-4 w-4 mr-2" />
					Edit
				</Button>
			</div>
			<div className="prose prose-sm max-w-none dark:prose-invert">
				<ReactMarkdown remarkPlugins={[remarkGfm]}>{task.body}</ReactMarkdown>
			</div>
		</div>
	)
}

interface TaskAttachmentsTabProps {
	task: ProjectTask
}

function TaskAttachmentsTab({ task }: TaskAttachmentsTabProps) {
	if (!task.attachments || task.attachments.length === 0) {
		return (
			<div className="text-center py-12 text-muted-foreground">
				<Paperclip className="h-12 w-12 mx-auto mb-4 opacity-50" />
				<p>No attachments</p>
			</div>
		)
	}

	function getFileName(url: string) {
		return url.split('/').pop() || url
	}

	function getFileExtension(url: string) {
		const fileName = getFileName(url)
		const parts = fileName.split('.')
		return parts.length > 1 ? parts.pop()?.toUpperCase() : 'FILE'
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h4 className="text-sm font-semibold">File Attachments</h4>
				<Button variant="outline" size="sm">
					<Paperclip className="h-4 w-4 mr-2" />
					Add Files
				</Button>
			</div>

			<div className="grid gap-3">
				{task.attachments.map((attachment, index) => (
					<div
						key={index}
						className="flex items-center justify-between p-3 border rounded-lg hover:bg-accent transition-colors"
					>
						<div className="flex items-center gap-3">
							<div className="flex items-center justify-center h-10 w-10 rounded bg-muted">
								<FileText className="h-5 w-5 text-muted-foreground" />
							</div>
							<div className="flex flex-col">
								<p className="text-sm font-medium">{getFileName(attachment)}</p>
								<p className="text-xs text-muted-foreground">{getFileExtension(attachment)}</p>
							</div>
						</div>
						<div className="flex items-center gap-2">
							<Button variant="ghost" size="icon" onClick={() => window.open(attachment, '_blank')}>
								<Eye className="h-4 w-4" />
							</Button>
							<Button variant="ghost" size="icon">
								<Download className="h-4 w-4" />
							</Button>
						</div>
					</div>
				))}
			</div>
		</div>
	)
}
