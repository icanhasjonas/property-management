import { Project, ProjectStatus, ProjectStatusConfig } from '@/types'
import {
	KanbanProvider,
	KanbanBoard,
	KanbanHeader,
	KanbanCards,
	KanbanCard,
	DragEndEvent,
} from '@/components/ui/shadcn-io/kanban'
import { Badge } from '@/components/ui/badge'
import { Building2, Users, FileText, Clock, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

// Default status configuration
const DEFAULT_STATUS_CONFIG: ProjectStatusConfig[] = [
	{ id: 'todo', label: 'To Do', color: 'bg-slate-500', order: 0 },
	{ id: 'in_progress', label: 'In Progress', color: 'bg-blue-500', order: 1 },
	{ id: 'checking', label: 'Checking', color: 'bg-yellow-500', order: 2 },
	{ id: 'completed', label: 'Completed', color: 'bg-green-500', order: 3 },
]

interface ProjectKanbanViewProps {
	projects: Project[]
	onProjectMove?: (projectId: string, newStatus: ProjectStatus) => void
	onProjectClick?: (project: Project) => void
	statusConfig?: ProjectStatusConfig[]
}

// Transform Project to KanbanItem format
type KanbanItem = {
	id: string
	name: string
	column: string
	project: Project
}

// Transform ProjectStatusConfig to KanbanColumn format
type KanbanColumn = {
	id: string
	name: string
	config: ProjectStatusConfig
}

export function ProjectKanbanView({
	projects,
	onProjectMove,
	onProjectClick,
	statusConfig = DEFAULT_STATUS_CONFIG,
}: ProjectKanbanViewProps) {
	// Transform projects to kanban items
	const kanbanItems: KanbanItem[] = projects.map((project) => ({
		id: project.id,
		name: project.title,
		column: project.status,
		project,
	}))

	// Transform status config to kanban columns
	const kanbanColumns: KanbanColumn[] = statusConfig
		.sort((a, b) => a.order - b.order)
		.map((config) => ({
			id: config.id,
			name: config.label,
			config,
		}))

	function handleDataChange(newData: KanbanItem[]) {
		if (!onProjectMove) return

		// Find the item that changed column
		newData.forEach((item) => {
			const originalItem = kanbanItems.find((i) => i.id === item.id)
			if (originalItem && originalItem.column !== item.column) {
				onProjectMove(item.id, item.column as ProjectStatus)
			}
		})
	}

	function handleDragEnd(event: DragEndEvent) {
		// Additional drag end handling if needed
		console.log('Drag ended:', event)
	}

	// Get count for each column
	function getColumnCount(columnId: string): number {
		return kanbanItems.filter((item) => item.column === columnId).length
	}

	return (
		<div className="h-[calc(100vh-16rem)] w-full">
			<KanbanProvider
				columns={kanbanColumns}
				data={kanbanItems}
				onDataChange={handleDataChange}
				onDragEnd={handleDragEnd}
			>
				{(column) => (
					<KanbanBoard id={column.id} key={column.id}>
						<KanbanHeader className="flex items-center justify-between bg-muted/50">
							<div className="flex items-center gap-2">
								<div
									className={cn('h-2 w-2 rounded-full', column.config.color)}
								/>
								<span className="font-semibold">{column.name}</span>
								<Badge variant="secondary" className="ml-auto">
									{getColumnCount(column.id)}
								</Badge>
							</div>
						</KanbanHeader>

						<KanbanCards id={column.id}>
							{(item: KanbanItem) => (
								<KanbanCard
									key={item.id}
									id={item.id}
									name={item.name}
									column={item.column}
								>
									<ProjectKanbanCard
										project={item.project}
										onClick={() => onProjectClick?.(item.project)}
									/>
								</KanbanCard>
							)}
						</KanbanCards>
					</KanbanBoard>
				)}
			</KanbanProvider>
		</div>
	)
}

interface ProjectKanbanCardProps {
	project: Project
	onClick?: () => void
}

function ProjectKanbanCard({ project, onClick }: ProjectKanbanCardProps) {
	const priorityColors = {
		low: 'bg-gray-500',
		medium: 'bg-yellow-500',
		high: 'bg-orange-500',
		urgent: 'bg-red-500',
	}

	return (
		<div
			className="flex flex-col gap-3 cursor-pointer hover:bg-accent/50 transition-colors rounded p-1 -m-1"
			onClick={onClick}
		>
			{/* Title */}
			<div className="flex items-start justify-between gap-2">
				<h4 className="font-semibold text-sm line-clamp-2 flex-1">
					{project.title}
				</h4>
				<div
					className={cn('h-2 w-2 rounded-full flex-shrink-0 mt-1', priorityColors[project.priority])}
					title={`Priority: ${project.priority}`}
				/>
			</div>

			{/* Description */}
			{project.description && (
				<p className="text-xs text-muted-foreground line-clamp-2">
					{project.description}
				</p>
			)}

			{/* Metadata */}
			<div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
				{/* Property */}
				{project.propertyId && (
					<div className="flex items-center gap-1">
						<Building2 className="h-3 w-3" />
						<span>{project.propertyId}</span>
					</div>
				)}

				{/* Participants */}
				{project.participants.length > 0 && (
					<div className="flex items-center gap-1">
						<Users className="h-3 w-3" />
						<span>{project.participants.length}</span>
					</div>
				)}

				{/* Quotations */}
				{project.quotationIds.length > 0 && (
					<div className="flex items-center gap-1">
						<FileText className="h-3 w-3" />
						<span>{project.quotationIds.length}</span>
					</div>
				)}

				{/* Target date */}
				{project.targetDate && (
					<div className="flex items-center gap-1">
						<Clock className="h-3 w-3" />
						<span>{new Date(project.targetDate).toLocaleDateString()}</span>
					</div>
				)}
			</div>

			{/* Tags */}
			{project.tags && project.tags.length > 0 && (
				<div className="flex flex-wrap gap-1">
					{project.tags.slice(0, 3).map((tag) => (
						<Badge
							key={tag}
							variant="outline"
							className="text-xs px-1.5 py-0 h-5"
						>
							{tag}
						</Badge>
					))}
					{project.tags.length > 3 && (
						<Badge variant="outline" className="text-xs px-1.5 py-0 h-5">
							+{project.tags.length - 3}
						</Badge>
					)}
				</div>
			)}

			{/* Cost */}
			{project.estimatedCost && (
				<div className="text-xs font-medium text-muted-foreground">
					฿{project.estimatedCost.toLocaleString()}
					{project.actualCost && project.actualCost !== project.estimatedCost && (
						<span className="ml-1 text-orange-600">
							(฿{project.actualCost.toLocaleString()})
						</span>
					)}
				</div>
			)}
		</div>
	)
}
