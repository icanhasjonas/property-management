import { useState } from 'react'
import { Project, ProjectStatus } from '@/types'
import {
	GanttProvider,
	GanttSidebar,
	GanttSidebarHeader,
	GanttSidebarItem,
	GanttTimeline,
	GanttHeader,
	GanttFeatureList,
	GanttFeatureItem,
	type GanttFeature,
	type GanttStatus,
	type Range,
} from '@/components/ui/shadcn-io/gantt'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Building2, Users, FileText, ZoomIn, ZoomOut } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProjectGanttViewProps {
	projects: Project[]
	onProjectClick?: (project: Project) => void
}

// Map ProjectStatus to GanttStatus
const statusToGanttStatus: Record<ProjectStatus, GanttStatus> = {
	todo: { id: 'todo', name: 'To Do', color: 'bg-slate-500' },
	in_progress: { id: 'in_progress', name: 'In Progress', color: 'bg-blue-500' },
	checking: { id: 'checking', name: 'Checking', color: 'bg-yellow-500' },
	completed: { id: 'completed', name: 'Completed', color: 'bg-green-500' },
}

// Transform Project to GanttFeature
function projectToGanttFeature(project: Project): GanttFeature {
	// Use startDate or createdAt as start
	const startAt = project.startDate ? new Date(project.startDate) : new Date(project.createdAt)

	// Use targetDate, completedDate, or calculate default end date
	let endAt: Date
	if (project.completedDate) {
		endAt = new Date(project.completedDate)
	} else if (project.targetDate) {
		endAt = new Date(project.targetDate)
	} else {
		// Default to 30 days from start
		endAt = new Date(startAt)
		endAt.setDate(endAt.getDate() + 30)
	}

	return {
		id: project.id,
		name: project.title,
		startAt,
		endAt,
		status: statusToGanttStatus[project.status],
	}
}

export function ProjectGanttView({ projects, onProjectClick }: ProjectGanttViewProps) {
	const [range, setRange] = useState<Range>('monthly')
	const [zoom, setZoom] = useState(100)

	// Transform projects to gantt features
	const ganttFeatures = projects.map(projectToGanttFeature)

	// Group by property for lane-based display (optional)
	// For now, we'll keep them all in separate rows

	function handleZoomIn() {
		setZoom((prev) => Math.min(prev + 20, 200))
	}

	function handleZoomOut() {
		setZoom((prev) => Math.max(prev - 20, 50))
	}

	return (
		<div className="flex flex-col gap-4">
			{/* Controls */}
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => setRange('daily')}
						className={cn(range === 'daily' && 'bg-accent')}
					>
						Daily
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setRange('monthly')}
						className={cn(range === 'monthly' && 'bg-accent')}
					>
						Monthly
					</Button>
					<Button
						variant="outline"
						size="sm"
						onClick={() => setRange('quarterly')}
						className={cn(range === 'quarterly' && 'bg-accent')}
					>
						Quarterly
					</Button>
				</div>

				<div className="flex items-center gap-2">
					<span className="text-sm text-muted-foreground">Zoom: {zoom}%</span>
					<Button variant="outline" size="icon" onClick={handleZoomOut}>
						<ZoomOut className="h-4 w-4" />
					</Button>
					<Button variant="outline" size="icon" onClick={handleZoomIn}>
						<ZoomIn className="h-4 w-4" />
					</Button>
				</div>
			</div>

			{/* Gantt Chart */}
			<div className="h-[calc(100vh-20rem)] w-full rounded-md border overflow-x-auto">
				<GanttProvider range={range} zoom={zoom}>
					<GanttSidebar>
						<GanttSidebarHeader />
						{ganttFeatures.map((feature) => {
							const project = projects.find((p) => p.id === feature.id)!
							return (
								<GanttSidebarItem
									key={feature.id}
									feature={feature}
									onSelectItem={() => onProjectClick?.(project)}
								>
									<ProjectGanttSidebarItem project={project} />
								</GanttSidebarItem>
							)
						})}
					</GanttSidebar>

					<GanttTimeline>
						<GanttHeader />
						<GanttFeatureList>
							{ganttFeatures.map((feature) => {
								const project = projects.find((p) => p.id === feature.id)!
								return (
									<GanttFeatureItem
										key={feature.id}
										{...feature}
										onMove={(id, startDate, endDate) => {
											console.log('Move project:', id, startDate, endDate)
											// TODO: Update project dates
										}}
									/>
								)
							})}
						</GanttFeatureList>
					</GanttTimeline>
				</GanttProvider>
			</div>
		</div>
	)
}

interface ProjectGanttSidebarItemProps {
	project: Project
}

function ProjectGanttSidebarItem({ project }: ProjectGanttSidebarItemProps) {
	const priorityColors = {
		low: 'bg-gray-500',
		medium: 'bg-yellow-500',
		high: 'bg-orange-500',
		urgent: 'bg-red-500',
	}

	return (
		<div className="flex flex-col gap-1.5 py-1">
			{/* Title with priority indicator */}
			<div className="flex items-center gap-2">
				<div
					className={cn('h-2 w-2 rounded-full flex-shrink-0', priorityColors[project.priority])}
					title={`Priority: ${project.priority}`}
				/>
				<span className="font-medium text-sm truncate flex-1">{project.title}</span>
			</div>

			{/* Metadata */}
			<div className="flex items-center gap-3 text-xs text-muted-foreground ml-4">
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
			</div>

			{/* Status badge */}
			<div className="ml-4">
				<Badge
					variant="outline"
					className={cn('text-xs px-1.5 py-0 h-5', statusToGanttStatus[project.status].color)}
				>
					{statusToGanttStatus[project.status].name}
				</Badge>
			</div>
		</div>
	)
}
