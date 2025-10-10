import { Project, ProjectStatus } from '@/types'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
	Building2,
	Users,
	FileText,
	Clock,
	Calendar,
	MoreVertical,
	AlertCircle,
} from 'lucide-react'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/utils'

interface ProjectListViewProps {
	projects: Project[]
	onProjectClick?: (project: Project) => void
	onProjectEdit?: (project: Project) => void
	onProjectDelete?: (project: Project) => void
	groupByStatus?: boolean
}

const statusConfig = {
	todo: { label: 'To Do', color: 'bg-slate-100 text-slate-800 border-slate-300' },
	in_progress: {
		label: 'In Progress',
		color: 'bg-blue-100 text-blue-800 border-blue-300',
	},
	checking: { label: 'Checking', color: 'bg-yellow-100 text-yellow-800 border-yellow-300' },
	completed: { label: 'Completed', color: 'bg-green-100 text-green-800 border-green-300' },
}

const priorityConfig = {
	low: { label: 'Low', color: 'bg-gray-100 text-gray-800', dot: 'bg-gray-500' },
	medium: { label: 'Medium', color: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-500' },
	high: { label: 'High', color: 'bg-orange-100 text-orange-800', dot: 'bg-orange-500' },
	urgent: { label: 'Urgent', color: 'bg-red-100 text-red-800', dot: 'bg-red-500' },
}

export function ProjectListView({
	projects,
	onProjectClick,
	onProjectEdit,
	onProjectDelete,
	groupByStatus = true,
}: ProjectListViewProps) {
	if (groupByStatus) {
		const groupedProjects: Record<ProjectStatus, Project[]> = {
			todo: [],
			in_progress: [],
			checking: [],
			completed: [],
		}

		projects.forEach((project) => {
			groupedProjects[project.status].push(project)
		})

		return (
			<div className="flex flex-col gap-8">
				{(Object.keys(groupedProjects) as ProjectStatus[]).map((status) => {
					const statusProjects = groupedProjects[status]
					if (statusProjects.length === 0) return null

					return (
						<div key={status} className="flex flex-col gap-3">
							<div className="flex items-center gap-2">
								<h3 className="text-lg font-semibold">{statusConfig[status].label}</h3>
								<Badge variant="secondary">{statusProjects.length}</Badge>
							</div>
							<div className="flex flex-col gap-2">
								{statusProjects.map((project) => (
									<ProjectListItem
										key={project.id}
										project={project}
										onProjectClick={onProjectClick}
										onProjectEdit={onProjectEdit}
										onProjectDelete={onProjectDelete}
									/>
								))}
							</div>
						</div>
					)
				})}
			</div>
		)
	}

	return (
		<div className="flex flex-col gap-2">
			{projects.map((project) => (
				<ProjectListItem
					key={project.id}
					project={project}
					onProjectClick={onProjectClick}
					onProjectEdit={onProjectEdit}
					onProjectDelete={onProjectDelete}
				/>
			))}
		</div>
	)
}

interface ProjectListItemProps {
	project: Project
	onProjectClick?: (project: Project) => void
	onProjectEdit?: (project: Project) => void
	onProjectDelete?: (project: Project) => void
}

function ProjectListItem({
	project,
	onProjectClick,
	onProjectEdit,
	onProjectDelete,
}: ProjectListItemProps) {
	return (
		<Card
			className="p-4 hover:bg-accent/50 transition-colors cursor-pointer"
			onClick={() => onProjectClick?.(project)}
		>
			<div className="flex items-start justify-between gap-4">
				{/* Main content */}
				<div className="flex-1 flex flex-col gap-3">
					{/* Title and priority */}
					<div className="flex items-start gap-2">
						<div
							className={cn('h-2 w-2 rounded-full mt-1.5 flex-shrink-0', priorityConfig[project.priority].dot)}
							title={`Priority: ${project.priority}`}
						/>
						<div className="flex-1">
							<h4 className="font-semibold text-base">{project.title}</h4>
							{project.description && (
								<p className="text-sm text-muted-foreground mt-1 line-clamp-2">
									{project.description}
								</p>
							)}
						</div>
					</div>

					{/* Metadata grid */}
					<div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
						{/* Property */}
						<div className="flex items-center gap-2">
							<Building2 className="h-4 w-4 text-muted-foreground" />
							<span className="text-muted-foreground">
								{project.propertyId || 'Standalone'}
							</span>
						</div>

						{/* Participants */}
						<div className="flex items-center gap-2">
							<Users className="h-4 w-4 text-muted-foreground" />
							<span className="text-muted-foreground">
								{project.participants.length}{' '}
								{project.participants.length === 1 ? 'person' : 'people'}
							</span>
						</div>

						{/* Quotations */}
						<div className="flex items-center gap-2">
							<FileText className="h-4 w-4 text-muted-foreground" />
							<span className="text-muted-foreground">
								{project.quotationIds.length}{' '}
								{project.quotationIds.length === 1 ? 'quotation' : 'quotations'}
							</span>
						</div>

						{/* Timeline */}
						<div className="flex items-center gap-2">
							{project.completedDate ? (
								<>
									<Calendar className="h-4 w-4 text-green-600" />
									<span className="text-green-600 font-medium">
										Completed {new Date(project.completedDate).toLocaleDateString()}
									</span>
								</>
							) : project.targetDate ? (
								<>
									<Clock className="h-4 w-4 text-muted-foreground" />
									<span className="text-muted-foreground">
										Due {new Date(project.targetDate).toLocaleDateString()}
									</span>
								</>
							) : (
								<span className="text-muted-foreground">No deadline</span>
							)}
						</div>
					</div>

					{/* Status, Priority, Tags, and Cost */}
					<div className="flex flex-wrap items-center gap-2">
						{/* Status */}
						<Badge variant="outline" className={cn('font-medium', statusConfig[project.status].color)}>
							{statusConfig[project.status].label}
						</Badge>

						{/* Priority */}
						<Badge variant="outline" className={cn('font-medium', priorityConfig[project.priority].color)}>
							{priorityConfig[project.priority].label}
						</Badge>

						{/* Tags */}
						{project.tags.slice(0, 3).map((tag) => (
							<Badge key={tag} variant="outline" className="text-xs">
								{tag}
							</Badge>
						))}
						{project.tags.length > 3 && (
							<Badge variant="outline" className="text-xs">
								+{project.tags.length - 3}
							</Badge>
						)}

						{/* Cost */}
						{project.estimatedCost && (
							<div className="ml-auto flex items-center gap-1 text-sm font-medium">
								<span>
									฿{project.estimatedCost.toLocaleString()}
								</span>
								{project.actualCost && project.actualCost !== project.estimatedCost && (
									<span className="text-orange-600">
										(฿{project.actualCost.toLocaleString()})
									</span>
								)}
							</div>
						)}
					</div>
				</div>

				{/* Actions */}
				<DropdownMenu>
					<DropdownMenuTrigger asChild onClick={(e) => e.stopPropagation()}>
						<Button variant="ghost" size="icon" className="h-8 w-8 flex-shrink-0">
							<MoreVertical className="h-4 w-4" />
						</Button>
					</DropdownMenuTrigger>
					<DropdownMenuContent align="end">
						<DropdownMenuItem
							onClick={(e) => {
								e.stopPropagation()
								onProjectClick?.(project)
							}}
						>
							View Details
						</DropdownMenuItem>
						<DropdownMenuItem
							onClick={(e) => {
								e.stopPropagation()
								onProjectEdit?.(project)
							}}
						>
							Edit
						</DropdownMenuItem>
						<DropdownMenuItem
							onClick={(e) => {
								e.stopPropagation()
								onProjectDelete?.(project)
							}}
							className="text-destructive"
						>
							Delete
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</div>
		</Card>
	)
}
