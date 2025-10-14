import { useState } from 'react'
import { ProjectTask, ProjectStatus, ChecklistItem } from '@/types'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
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
	ListTodo,
	Plus,
	Trash2,
	X,
	Check,
	GripVertical,
	Bell,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import {
	DndContext,
	closestCenter,
	KeyboardSensor,
	PointerSensor,
	useSensor,
	useSensors,
	DragEndEvent,
} from '@dnd-kit/core'
import {
	arrayMove,
	SortableContext,
	sortableKeyboardCoordinates,
	useSortable,
	verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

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
	const [newChecklistItem, setNewChecklistItem] = useState('')
	const [editingChecklistItemId, setEditingChecklistItemId] = useState<string | null>(null)
	const [editingChecklistItemText, setEditingChecklistItemText] = useState('')

	// Initialize sensors before any early returns (React Rules of Hooks)
	const sensors = useSensors(
		useSensor(PointerSensor),
		useSensor(KeyboardSensor, {
			coordinateGetter: sortableKeyboardCoordinates,
		})
	)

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

	function handleToggleChecklistItem(itemId: string) {
		if (!onUpdate || !task.checklist) return

		const updatedChecklist = task.checklist.map(item =>
			item.id === itemId ? { ...item, completed: !item.completed } : item
		)

		onUpdate({ ...task, checklist: updatedChecklist, updatedAt: new Date() })
	}

	function handleAddChecklistItem() {
		if (!onUpdate || !newChecklistItem.trim()) return

		const newItem: ChecklistItem = {
			id: `checklist-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
			text: newChecklistItem.trim(),
			completed: false,
			createdAt: new Date(),
		}

		const updatedChecklist = [...(task.checklist || []), newItem]
		onUpdate({ ...task, checklist: updatedChecklist, updatedAt: new Date() })
		setNewChecklistItem('')
	}

	function handleDeleteChecklistItem(itemId: string) {
		if (!onUpdate || !task.checklist) return

		const updatedChecklist = task.checklist.filter(item => item.id !== itemId)
		onUpdate({ ...task, checklist: updatedChecklist, updatedAt: new Date() })
	}

	function handleEditChecklistItem(itemId: string, currentText: string) {
		setEditingChecklistItemId(itemId)
		setEditingChecklistItemText(currentText)
	}

	function handleSaveChecklistItem() {
		if (!onUpdate || !task.checklist || !editingChecklistItemId) return

		const updatedChecklist = task.checklist.map(item =>
			item.id === editingChecklistItemId
				? { ...item, text: editingChecklistItemText.trim() }
				: item
		)

		onUpdate({ ...task, checklist: updatedChecklist, updatedAt: new Date() })
		setEditingChecklistItemId(null)
		setEditingChecklistItemText('')
	}

	function handleCancelEditChecklistItem() {
		setEditingChecklistItemId(null)
		setEditingChecklistItemText('')
	}

	function handleDragEnd(event: DragEndEvent) {
		const { active, over } = event

		if (!over || !task.checklist || !onUpdate) return

		if (active.id !== over.id) {
			const oldIndex = task.checklist.findIndex(item => item.id === active.id)
			const newIndex = task.checklist.findIndex(item => item.id === over.id)

			const reorderedChecklist = arrayMove(task.checklist, oldIndex, newIndex)
			onUpdate({ ...task, checklist: reorderedChecklist, updatedAt: new Date() })
		}
	}

	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="!max-w-7xl max-h-[90vh] overflow-hidden flex flex-col sm:!max-w-7xl">
				<DialogHeader className="space-y-3">
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<DialogTitle className="text-2xl">{task.title}</DialogTitle>
							{task.description && (
								<div className="text-sm text-muted-foreground mt-2 prose prose-sm max-w-none prose-headings:text-foreground prose-strong:text-foreground">
									<ReactMarkdown remarkPlugins={[remarkGfm]}>{task.description}</ReactMarkdown>
								</div>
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
						{task.attachments && task.attachments.length > 0 && (
							<TabsTrigger value="attachments" className="flex items-center gap-2">
								<Paperclip className="h-4 w-4" />
								Attachments ({task.attachments.length})
							</TabsTrigger>
						)}
					</TabsList>

					<div className="flex-1 overflow-auto mt-4">
						<TabsContent value="details" className="mt-0">
							<TaskDetailsTab
								task={task}
								isEditingBody={isEditingBody}
								bodyContent={bodyContent}
								onBodyChange={setBodyContent}
								onEditBody={() => setIsEditingBody(true)}
								onSaveBody={handleSaveBody}
								onCancelEdit={handleCancelEdit}
								newChecklistItem={newChecklistItem}
								onNewChecklistItemChange={setNewChecklistItem}
								onToggleChecklistItem={handleToggleChecklistItem}
								onAddChecklistItem={handleAddChecklistItem}
								onDeleteChecklistItem={handleDeleteChecklistItem}
								editingChecklistItemId={editingChecklistItemId}
								editingChecklistItemText={editingChecklistItemText}
								onEditChecklistItem={handleEditChecklistItem}
								onSaveChecklistItem={handleSaveChecklistItem}
								onCancelEditChecklistItem={handleCancelEditChecklistItem}
								onEditingChecklistItemTextChange={setEditingChecklistItemText}
								sensors={sensors}
								onDragEnd={handleDragEnd}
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
	isEditingBody: boolean
	bodyContent: string
	onBodyChange: (content: string) => void
	onEditBody: () => void
	onSaveBody: () => void
	onCancelEdit: () => void
	newChecklistItem: string
	onNewChecklistItemChange: (value: string) => void
	onToggleChecklistItem: (itemId: string) => void
	onAddChecklistItem: () => void
	onDeleteChecklistItem: (itemId: string) => void
	editingChecklistItemId: string | null
	editingChecklistItemText: string
	onEditChecklistItem: (itemId: string, currentText: string) => void
	onSaveChecklistItem: () => void
	onCancelEditChecklistItem: () => void
	onEditingChecklistItemTextChange: (value: string) => void
	sensors: ReturnType<typeof useSensors>
	onDragEnd: (event: DragEndEvent) => void
}

function TaskDetailsTab({
	task,
	isEditingBody,
	bodyContent,
	onBodyChange,
	onEditBody,
	onSaveBody,
	onCancelEdit,
	newChecklistItem,
	onNewChecklistItemChange,
	onToggleChecklistItem,
	onAddChecklistItem,
	onDeleteChecklistItem,
	editingChecklistItemId,
	editingChecklistItemText,
	onEditChecklistItem,
	onSaveChecklistItem,
	onCancelEditChecklistItem,
	onEditingChecklistItemTextChange,
	sensors,
	onDragEnd,
}: TaskDetailsTabProps) {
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

			{/* Description */}
			<div className="space-y-3">
				<div className="flex items-center justify-between">
					<h4 className="text-sm font-semibold flex items-center gap-2">
						<Edit3 className="h-4 w-4" />
						Description
					</h4>
					{isEditingBody ? (
						<div className="flex items-center gap-2">
							<Button variant="outline" size="sm" onClick={onCancelEdit}>
								Cancel
							</Button>
							<Button size="sm" onClick={onSaveBody}>
								Save
							</Button>
						</div>
					) : (
						<Button variant="outline" size="sm" onClick={onEditBody}>
							<Pencil className="h-4 w-4 mr-2" />
							{task.body && task.body.trim().length > 0 ? 'Edit' : 'Add'}
						</Button>
					)}
				</div>

				{isEditingBody ? (
					<div className="space-y-2">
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
							className="min-h-[300px] font-mono text-sm"
						/>
						<p className="text-xs text-muted-foreground">
							Supports GitHub Flavored Markdown (GFM) including tables, task lists, and strikethrough
						</p>
					</div>
				) : task.body && task.body.trim().length > 0 ? (
					<div className="p-4 bg-muted/30 rounded-lg prose prose-sm max-w-none dark:prose-invert">
						<ReactMarkdown remarkPlugins={[remarkGfm]}>{task.body}</ReactMarkdown>
					</div>
				) : (
					<div className="p-8 text-center text-muted-foreground bg-muted/20 rounded-lg border-2 border-dashed">
						<Edit3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
						<p className="text-sm">No detailed description yet</p>
					</div>
				)}
			</div>

			{/* Checklist */}
			<div className="space-y-3">
				<h4 className="text-sm font-semibold flex items-center gap-2">
					<ListTodo className="h-4 w-4" />
					Checklist
					{task.checklist && task.checklist.length > 0 && (
						<Badge variant="secondary" className="ml-1">
							{task.checklist.filter(item => item.completed).length} / {task.checklist.length}
						</Badge>
					)}
				</h4>

				<DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
					<div className="space-y-2">
						{task.checklist && task.checklist.length > 0 ? (
							<SortableContext
								items={task.checklist.map(item => item.id)}
								strategy={verticalListSortingStrategy}
							>
								{task.checklist.map((item) => (
									<SortableChecklistItem
										key={item.id}
										item={item}
										isEditing={editingChecklistItemId === item.id}
										editingText={editingChecklistItemText}
										onToggle={() => onToggleChecklistItem(item.id)}
										onEdit={() => onEditChecklistItem(item.id, item.text)}
										onSave={onSaveChecklistItem}
										onCancel={onCancelEditChecklistItem}
										onDelete={() => onDeleteChecklistItem(item.id)}
										onTextChange={onEditingChecklistItemTextChange}
									/>
								))}
							</SortableContext>
						) : (
							<div className="text-center py-6 text-muted-foreground bg-muted/20 rounded-lg border-2 border-dashed">
								<ListTodo className="h-6 w-6 mx-auto mb-2 opacity-50" />
								<p className="text-sm">No checklist items yet</p>
							</div>
						)}
					</div>
				</DndContext>

					{/* Add new checklist item */}
					<div className="flex gap-2 pt-2">
						<Input
							value={newChecklistItem}
							onChange={(e) => onNewChecklistItemChange(e.target.value)}
							placeholder="Add new checklist item..."
							className="flex-1"
							onKeyDown={(e) => {
								if (e.key === 'Enter' && !e.shiftKey) {
									e.preventDefault()
									onAddChecklistItem()
								}
							}}
						/>
						<Button
							size="icon"
							onClick={onAddChecklistItem}
							disabled={!newChecklistItem.trim()}
						>
							<Plus className="h-4 w-4" />
						</Button>
					</div>
			</div>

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

			{/* Alerts */}
			{task.alerts && task.alerts.length > 0 && (
				<div className="space-y-3">
					<h4 className="text-sm font-semibold flex items-center gap-2">
						<Bell className="h-4 w-4" />
						Alerts
					</h4>
					<div className="space-y-2">
						{task.alerts.map((alert) => {
							const alertDate = new Date(alert.date)
							const isUpcoming = alertDate > new Date()
							const isPast = alertDate <= new Date()
							const daysUntil = Math.ceil((alertDate.getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))

							return (
								<div
									key={alert.id}
									className={cn(
										"p-3 rounded-lg border text-sm",
										isUpcoming && daysUntil <= 7 ? "bg-yellow-50 border-yellow-200" :
										isPast ? "bg-gray-50 border-gray-200 opacity-60" :
										"bg-blue-50 border-blue-200"
									)}
								>
									<div className="flex items-start gap-2">
										<Bell className={cn(
											"h-4 w-4 mt-0.5 flex-shrink-0",
											isUpcoming && daysUntil <= 7 ? "text-yellow-600" :
											isPast ? "text-gray-400" :
											"text-blue-600"
										)} />
										<div className="flex-1 space-y-1">
											<div className={cn(
												"font-medium",
												isUpcoming && daysUntil <= 7 ? "text-yellow-900" :
												isPast ? "text-gray-600" :
												"text-blue-900"
											)}>
												{alertDate.toLocaleDateString()}
												{isUpcoming && daysUntil <= 7 && (
													<span className="ml-2 text-xs">({daysUntil} {daysUntil === 1 ? 'day' : 'days'} away)</span>
												)}
												{isPast && (
													<span className="ml-2 text-xs">(Past)</span>
												)}
											</div>
											<p className={cn(
												"text-xs",
												isUpcoming && daysUntil <= 7 ? "text-yellow-800" :
												isPast ? "text-gray-500" :
												"text-blue-800"
											)}>
												{alert.note}
											</p>
										</div>
									</div>
								</div>
							)
						})}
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

interface SortableChecklistItemProps {
	item: ChecklistItem
	isEditing: boolean
	editingText: string
	onToggle: () => void
	onEdit: () => void
	onSave: () => void
	onCancel: () => void
	onDelete: () => void
	onTextChange: (value: string) => void
}

function SortableChecklistItem({
	item,
	isEditing,
	editingText,
	onToggle,
	onEdit,
	onSave,
	onCancel,
	onDelete,
	onTextChange,
}: SortableChecklistItemProps) {
	const {
		attributes,
		listeners,
		setNodeRef,
		transform,
		transition,
		isDragging,
	} = useSortable({ id: item.id })

	const style = {
		transform: CSS.Transform.toString(transform),
		transition,
		opacity: isDragging ? 0.5 : 1,
	}

	if (isEditing) {
		return (
			<div
				ref={setNodeRef}
				style={style}
				className="flex items-center gap-2 p-3 rounded-lg border bg-accent/20"
			>
				<Input
					value={editingText}
					onChange={(e) => onTextChange(e.target.value)}
					className="flex-1"
					autoFocus
					onKeyDown={(e) => {
						if (e.key === 'Enter') {
							e.preventDefault()
							onSave()
						} else if (e.key === 'Escape') {
							onCancel()
						}
					}}
				/>
				<Button
					size="icon"
					variant="ghost"
					className="h-8 w-8"
					onClick={onSave}
					disabled={!editingText.trim()}
				>
					<Check className="h-4 w-4 text-green-600" />
				</Button>
				<Button size="icon" variant="ghost" className="h-8 w-8" onClick={onCancel}>
					<X className="h-4 w-4 text-red-600" />
				</Button>
			</div>
		)
	}

	return (
		<div
			ref={setNodeRef}
			style={style}
			className="flex items-start gap-3 p-3 rounded-lg border bg-card hover:bg-accent/50 transition-colors group"
		>
			<div
				{...attributes}
				{...listeners}
				className="opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing mt-0.5"
			>
				<GripVertical className="h-4 w-4 text-muted-foreground" />
			</div>
			<Checkbox checked={item.completed} onCheckedChange={onToggle} className="mt-0.5" />
			<div className="flex-1 min-w-0">
				<p
					className={cn(
						'text-sm break-words',
						item.completed && 'line-through text-muted-foreground'
					)}
				>
					{item.text}
				</p>
			</div>
			<div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
				<Button variant="ghost" size="icon" className="h-6 w-6" onClick={onEdit}>
					<Pencil className="h-3 w-3" />
				</Button>
				<Button variant="ghost" size="icon" className="h-6 w-6" onClick={onDelete}>
					<Trash2 className="h-3 w-3 text-destructive" />
				</Button>
			</div>
		</div>
	)
}
