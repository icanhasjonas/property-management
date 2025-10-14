import { Project, ProjectTask, ProjectStatus } from '@/types'
import {
	KanbanProvider,
	KanbanBoard,
	KanbanHeader,
	KanbanCards,
	KanbanCard,
	type KanbanItem,
	type KanbanColumn,
} from '@/components/ui/shadcn-io/kanban'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Clock, Users, AlertCircle, ListTodo, Plus, Bell } from 'lucide-react'
import { cn } from '@/lib/utils'
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

interface ProjectTaskKanbanProps {
	project: Project
	onTaskMove?: (taskId: string, newStatus: ProjectStatus) => void
	onTaskClick?: (task: ProjectTask) => void
	onCreateTask?: () => void
}

const statusConfig: Array<{ id: ProjectStatus; label: string; color: string }> = [
	{ id: 'todo', label: 'To Do', color: 'bg-slate-500' },
	{ id: 'in_progress', label: 'In Progress', color: 'bg-blue-500' },
	{ id: 'checking', label: 'Checking', color: 'bg-yellow-500' },
	{ id: 'completed', label: 'Completed', color: 'bg-green-500' },
]

const priorityConfig = {
	low: { label: 'Low', color: 'bg-gray-500', dot: 'bg-gray-500' },
	medium: { label: 'Medium', color: 'bg-yellow-500', dot: 'bg-yellow-500' },
	high: { label: 'High', color: 'bg-orange-500', dot: 'bg-orange-500' },
	urgent: { label: 'Urgent', color: 'bg-red-500', dot: 'bg-red-500' },
}

export function ProjectTaskKanban({ project, onTaskMove, onTaskClick, onCreateTask }: ProjectTaskKanbanProps) {
	// Transform tasks to Kanban items
	const kanbanItems: KanbanItem[] = project.tasks
		.sort((a, b) => a.order - b.order)
		.map((task) => ({
			id: task.id,
			name: task.title,
			column: task.status,
			task, // Store task data for rendering
		}))

	// Create Kanban columns from status config
	const kanbanColumns: KanbanColumn[] = statusConfig.map((config) => ({
		id: config.id,
		name: config.label,
		config, // Store config for styling
	}))

	function handleDataChange(items: KanbanItem[]) {
		// Find tasks that changed status
		items.forEach((item) => {
			const originalTask = project.tasks.find((t) => t.id === item.id)
			if (originalTask && originalTask.status !== item.column) {
				onTaskMove?.(item.id, item.column as ProjectStatus)
			}
		})
	}

	return (
		<KanbanProvider columns={kanbanColumns} data={kanbanItems} onDataChange={handleDataChange}>
			{(column) => {
				const tasksInColumn = kanbanItems.filter((item) => item.column === column.id)
				const config = statusConfig.find((c) => c.id === column.id)!

				return (
					<KanbanBoard id={column.id}>
						<KanbanHeader>
							<div className="flex items-center gap-2 w-full">
								<div className={cn('h-2 w-2 rounded-full', config.color)} />
								<span className="font-semibold">{column.name}</span>
								<div className="ml-auto flex items-center gap-1">
									{column.id === 'todo' && onCreateTask && (
										<Button
											variant="ghost"
											size="icon"
											className="h-6 w-6 hover:bg-accent hover:text-accent-foreground transition-colors cursor-pointer"
											onClick={onCreateTask}
											title="Add new task"
										>
											<Plus className="h-4 w-4" />
										</Button>
									)}
									<Badge variant="secondary">
										{tasksInColumn.length}
									</Badge>
								</div>
							</div>
						</KanbanHeader>
						<KanbanCards id={column.id}>
							{(item) => {
								const task = (item as KanbanItem & { task: ProjectTask }).task
								return (
									<KanbanCard
										id={item.id}
										name={item.name}
										column={item.column}
										onClick={() => onTaskClick?.(task)}
									>
										<TaskKanbanCard task={task} />
									</KanbanCard>
								)
							}}
						</KanbanCards>
					</KanbanBoard>
				)
			}}
		</KanbanProvider>
	)
}

interface TaskKanbanCardProps {
	task: ProjectTask
}

function TaskKanbanCard({ task }: TaskKanbanCardProps) {
	const hasDeadline = task.dueDate || task.completedDate
	const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && !task.completedDate

	return (
		<div className="space-y-3">
			{/* Title with priority indicator */}
			<div className="flex items-start gap-2">
				<div
					className={cn('h-2 w-2 rounded-full mt-1.5 flex-shrink-0', priorityConfig[task.priority].dot)}
					title={`Priority: ${task.priority}`}
				/>
				<h4 className="font-medium text-sm flex-1 leading-snug">{task.title}</h4>
			</div>

			{/* Description */}
			{task.description && (
				<div className="text-xs text-muted-foreground line-clamp-2 prose prose-sm max-w-none prose-headings:text-foreground prose-strong:text-foreground">
					<ReactMarkdown remarkPlugins={[remarkGfm]}>{task.description}</ReactMarkdown>
				</div>
			)}

			{/* Metadata */}
			<div className="flex items-center gap-3 text-xs text-muted-foreground flex-wrap">
				{/* Assigned to */}
				{task.assignedTo && task.assignedTo.length > 0 && (
					<div className="flex items-center gap-1">
						<Users className="h-3 w-3" />
						<span>{task.assignedTo.length}</span>
					</div>
				)}

				{/* Hours estimate */}
				{task.estimatedHours && (
					<div className="flex items-center gap-1">
						<Clock className="h-3 w-3" />
						<span>
							{task.actualHours || 0}/{task.estimatedHours}h
						</span>
					</div>
				)}

				{/* Deadline */}
				{hasDeadline && (
					<div
						className={cn(
							'flex items-center gap-1',
							isOverdue && 'text-red-600 font-medium'
						)}
					>
						{isOverdue && <AlertCircle className="h-3 w-3" />}
						<span>
							{task.completedDate
								? `Done ${new Date(task.completedDate).toLocaleDateString()}`
								: task.dueDate
								? new Date(task.dueDate).toLocaleDateString()
								: ''}
						</span>
					</div>
				)}

				{/* Alerts */}
				{task.alerts && task.alerts.length > 0 && (() => {
					const now = new Date()
					const upcomingAlerts = task.alerts.filter(alert => new Date(alert.date) > now)
					const urgentAlerts = upcomingAlerts.filter(alert => {
						const daysUntil = Math.ceil((new Date(alert.date).getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
						return daysUntil <= 7
					})

					if (upcomingAlerts.length === 0) return null

					return (
						<div
							className={cn(
								'flex items-center gap-1',
								urgentAlerts.length > 0 ? 'text-yellow-600 font-medium' : 'text-blue-600'
							)}
							title={upcomingAlerts.length === 1
								? `Alert: ${upcomingAlerts[0].note}`
								: `${upcomingAlerts.length} upcoming alerts`}
						>
							<Bell className="h-3 w-3" />
							<span>{upcomingAlerts.length}</span>
						</div>
					)
				})()}

				{/* Checklist progress */}
				{task.checklist && task.checklist.length > 0 && (
					<div className="flex items-center gap-1">
						<ListTodo className="h-3 w-3" />
						<span>
							{task.checklist.filter(item => item.completed).length}/{task.checklist.length}
						</span>
					</div>
				)}
			</div>

			{/* Tags */}
			{task.tags.length > 0 && (
				<div className="flex flex-wrap gap-1">
					{task.tags.slice(0, 3).map((tag) => (
						<Badge key={tag} variant="outline" className="text-xs px-1.5 py-0 h-5">
							{tag}
						</Badge>
					))}
					{task.tags.length > 3 && (
						<Badge variant="outline" className="text-xs px-1.5 py-0 h-5">
							+{task.tags.length - 3}
						</Badge>
					)}
				</div>
			)}

			{/* Dependencies indicator */}
			{task.dependencies && task.dependencies.length > 0 && (
				<div className="text-xs text-muted-foreground flex items-center gap-1">
					<AlertCircle className="h-3 w-3" />
					<span>Depends on {task.dependencies.length} task(s)</span>
				</div>
			)}
		</div>
	)
}
