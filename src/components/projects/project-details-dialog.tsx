import { useState } from 'react'
import { Project, ProjectTask, ProjectStatus } from '@/types'
import {
	Dialog,
	DialogContent,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
	Building2,
	Calendar,
	DollarSign,
	Users,
	FileText,
	LayoutGrid,
	Pencil,
	X,
	Plus,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { ProjectTaskKanban } from './project-task-kanban'

interface ProjectDetailsDialogProps {
	project: Project | null
	open: boolean
	onClose: () => void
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

export function ProjectDetailsDialog({ project, open, onClose }: ProjectDetailsDialogProps) {
	const [activeTab, setActiveTab] = useState('overview')

	if (!project) return null

	return (
		<Dialog open={open} onOpenChange={onClose}>
			<DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden flex flex-col">
				<DialogHeader className="space-y-3">
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<DialogTitle className="text-2xl">{project.title}</DialogTitle>
							{project.description && (
								<p className="text-sm text-muted-foreground mt-2">{project.description}</p>
							)}
						</div>
						<div className="flex items-center gap-2">
							<Button variant="outline" size="icon">
								<Pencil className="h-4 w-4" />
							</Button>
							<Button variant="ghost" size="icon" onClick={onClose}>
								<X className="h-4 w-4" />
							</Button>
						</div>
					</div>

					{/* Status and Priority Badges */}
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant="outline" className={cn('font-medium', statusConfig[project.status].color)}>
							{statusConfig[project.status].label}
						</Badge>
						<Badge variant="outline" className={cn('font-medium', priorityConfig[project.priority].color)}>
							{priorityConfig[project.priority].label}
						</Badge>
						{project.propertyId && (
							<Badge variant="outline" className="flex items-center gap-1">
								<Building2 className="h-3 w-3" />
								{project.propertyId}
							</Badge>
						)}
						{project.tags.slice(0, 3).map((tag) => (
							<Badge key={tag} variant="secondary" className="text-xs">
								{tag}
							</Badge>
						))}
						{project.tags.length > 3 && (
							<Badge variant="secondary" className="text-xs">
								+{project.tags.length - 3}
							</Badge>
						)}
					</div>
				</DialogHeader>

				<Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col overflow-hidden">
					<TabsList className="w-full justify-start">
						<TabsTrigger value="overview" className="flex items-center gap-2">
							<FileText className="h-4 w-4" />
							Overview
						</TabsTrigger>
						<TabsTrigger value="tasks" className="flex items-center gap-2">
							<LayoutGrid className="h-4 w-4" />
							Tasks ({project.tasks.length})
						</TabsTrigger>
						<TabsTrigger value="quotations" className="flex items-center gap-2">
							<DollarSign className="h-4 w-4" />
							Quotations ({project.quotationIds.length})
						</TabsTrigger>
					</TabsList>

					<div className="flex-1 overflow-auto mt-4">
						<TabsContent value="overview" className="mt-0">
							<ProjectOverviewTab project={project} />
						</TabsContent>

						<TabsContent value="tasks" className="mt-0">
							<ProjectTasksTab project={project} />
						</TabsContent>

						<TabsContent value="quotations" className="mt-0">
							<ProjectQuotationsTab project={project} />
						</TabsContent>
					</div>
				</Tabs>
			</DialogContent>
		</Dialog>
	)
}

interface ProjectOverviewTabProps {
	project: Project
}

function ProjectOverviewTab({ project }: ProjectOverviewTabProps) {
	return (
		<div className="space-y-6">
			{/* Timeline */}
			<div className="grid grid-cols-2 gap-4">
				<div className="space-y-1">
					<div className="flex items-center gap-2 text-sm text-muted-foreground">
						<Calendar className="h-4 w-4" />
						<span>Start Date</span>
					</div>
					<p className="text-base font-medium">
						{project.startDate ? new Date(project.startDate).toLocaleDateString() : 'Not set'}
					</p>
				</div>
				<div className="space-y-1">
					<div className="flex items-center gap-2 text-sm text-muted-foreground">
						<Calendar className="h-4 w-4" />
						<span>Target Date</span>
					</div>
					<p className="text-base font-medium">
						{project.targetDate ? new Date(project.targetDate).toLocaleDateString() : 'Not set'}
					</p>
				</div>
				{project.completedDate && (
					<div className="space-y-1 col-span-2">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Calendar className="h-4 w-4" />
							<span>Completed Date</span>
						</div>
						<p className="text-base font-medium text-green-600">
							{new Date(project.completedDate).toLocaleDateString()}
						</p>
					</div>
				)}
			</div>

			{/* Cost Summary */}
			<div className="space-y-3">
				<h4 className="text-sm font-semibold flex items-center gap-2">
					<DollarSign className="h-4 w-4" />
					Cost Summary
				</h4>
				<div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
					<div className="space-y-1">
						<p className="text-sm text-muted-foreground">Estimated Cost</p>
						<p className="text-lg font-semibold">
							{project.currency === 'THB' ? '฿' : project.currency}
							{project.estimatedCost?.toLocaleString() || '0'}
						</p>
					</div>
					{project.actualCost && (
						<div className="space-y-1">
							<p className="text-sm text-muted-foreground">Actual Cost</p>
							<p className="text-lg font-semibold">
								{project.currency === 'THB' ? '฿' : project.currency}
								{project.actualCost.toLocaleString()}
								{project.actualCost !== project.estimatedCost && (
									<span
										className={cn(
											'text-sm ml-2',
											project.actualCost > (project.estimatedCost || 0) ? 'text-red-600' : 'text-green-600'
										)}
									>
										{project.actualCost > (project.estimatedCost || 0) ? '+' : ''}
										{(
											((project.actualCost - (project.estimatedCost || 0)) / (project.estimatedCost || 1)) *
											100
										).toFixed(1)}
										%
									</span>
								)}
							</p>
						</div>
					)}
				</div>
			</div>

			{/* Participants */}
			<div className="space-y-3">
				<h4 className="text-sm font-semibold flex items-center gap-2">
					<Users className="h-4 w-4" />
					Participants
				</h4>
				<div className="space-y-2">
					{project.participants.map((participant) => (
						<div key={participant.id} className="flex items-center justify-between p-3 border rounded-lg">
							<div className="space-y-1">
								<p className="font-medium">
									{participant.externalName || participant.userId || 'Unknown'}
								</p>
								<p className="text-sm text-muted-foreground">{participant.role}</p>
							</div>
							<Badge variant="outline">{participant.type}</Badge>
						</div>
					))}
				</div>
			</div>
		</div>
	)
}

interface ProjectTasksTabProps {
	project: Project
}

function ProjectTasksTab({ project }: ProjectTasksTabProps) {
	function handleTaskMove(taskId: string, newStatus: ProjectStatus) {
		console.log(`Task ${taskId} moved to ${newStatus}`)
		// TODO: Update task status via API
	}

	function handleTaskClick(task: ProjectTask) {
		console.log('Task clicked:', task)
		// TODO: Open task details dialog/drawer
	}

	if (project.tasks.length === 0) {
		return (
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h4 className="text-sm font-semibold">Task Board</h4>
					<Button size="sm">
						<Plus className="h-4 w-4 mr-1" />
						<span>New Task</span>
					</Button>
				</div>
				<div className="text-center py-12 text-muted-foreground">
					<LayoutGrid className="h-12 w-12 mx-auto mb-4 opacity-50" />
					<p>No tasks yet</p>
					<p className="text-sm mt-2">Create your first task to get started</p>
				</div>
			</div>
		)
	}

	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h4 className="text-sm font-semibold">Task Board</h4>
				<Button size="sm">
					<Plus className="h-4 w-4 mr-1" />
					<span>New Task</span>
				</Button>
			</div>
			<ProjectTaskKanban
				project={project}
				onTaskMove={handleTaskMove}
				onTaskClick={handleTaskClick}
			/>
		</div>
	)
}

interface ProjectQuotationsTabProps {
	project: Project
}

function ProjectQuotationsTab({ project }: ProjectQuotationsTabProps) {
	// TODO: Implement quotations list
	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h4 className="text-sm font-semibold">Quotations</h4>
				<Button size="sm">
					<span>Request Quotation</span>
				</Button>
			</div>
			<div className="text-center py-12 text-muted-foreground">
				<DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
				<p>Quotations for this project will be displayed here</p>
				<p className="text-sm mt-2">{project.quotationIds.length} quotations</p>
			</div>
		</div>
	)
}
