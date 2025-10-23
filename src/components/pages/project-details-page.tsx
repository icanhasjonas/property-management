import { Link, Outlet, useLocation, useMatchRoute, useNavigate, useParams } from '@tanstack/react-router'
import { ArrowLeft, Building2, DollarSign, FileText, LayoutGrid, Pencil } from 'lucide-react'
import { createContext, useContext, useEffect, useState } from 'react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { TaskDetailsDialog } from '@/components/projects/task-details-dialog'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { mockProjects } from '@/lib/api/mock-data'
import { cn } from '@/lib/utils'
import type { Project, ProjectStatus, ProjectTask } from '@/types'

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

// Context to share project data and handlers with child routes
interface ProjectDetailsContextValue {
	project: Project
	onTaskMove: (taskId: string, newStatus: ProjectStatus) => void
	onTaskClick: (task: ProjectTask) => void
}

const ProjectDetailsContext = createContext<ProjectDetailsContextValue | null>(null)

export function useProjectDetails() {
	const context = useContext(ProjectDetailsContext)
	if (!context) {
		throw new Error('useProjectDetails must be used within ProjectDetailsPage')
	}
	return context
}

export default function ProjectDetailsPage() {
	const params = useParams({ strict: false })
	const projectId = params.projectId as string
	const navigate = useNavigate()
	const location = useLocation()
	const [project, setProject] = useState<Project | null>(null)
	const [isLoading, setIsLoading] = useState(true)
	const [selectedTask, setSelectedTask] = useState<ProjectTask | null>(null)
	const [isTaskDialogOpen, setIsTaskDialogOpen] = useState(false)

	useEffect(
		function loadProject() {
			setIsLoading(true)
			// Simulate API call
			setTimeout(() => {
				const foundProject = mockProjects.find(p => p.id === projectId)
				setProject(foundProject || null)
				setIsLoading(false)
			}, 200)
		},
		[projectId],
	)

	function handleTaskMove(taskId: string, newStatus: ProjectStatus) {
		if (!project) return

		// Update task status in state
		const updatedTasks = project.tasks.map(task =>
			task.id === taskId ? { ...task, status: newStatus, updatedAt: new Date() } : task,
		)

		setProject({
			...project,
			tasks: updatedTasks,
		})

		console.log(`Task ${taskId} moved to ${newStatus}`)
		// TODO: Save to API
	}

	function handleTaskClick(task: ProjectTask) {
		setSelectedTask(task)
		setIsTaskDialogOpen(true)
	}

	function handleTaskDialogClose() {
		setIsTaskDialogOpen(false)
		setSelectedTask(null)
	}

	function handleTaskUpdate(updatedTask: ProjectTask) {
		if (!project) return

		// Update task in state
		const updatedTasks = project.tasks.map(task => (task.id === updatedTask.id ? updatedTask : task))

		setProject({
			...project,
			tasks: updatedTasks,
		})

		// Also update the selected task so the dialog shows the updated data
		setSelectedTask(updatedTask)

		console.log('Task updated:', updatedTask)
		// TODO: Save to API
	}

	if (isLoading) {
		return (
			<PageWrapper title="Loading...">
				<div className="flex items-center justify-center h-64">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				</div>
			</PageWrapper>
		)
	}

	if (!project) {
		return (
			<PageWrapper title="Project Not Found">
				<div className="flex flex-col items-center justify-center h-64 gap-4">
					<p className="text-muted-foreground">Project not found</p>
					<Button onClick={() => navigate('/projects')}>
						<ArrowLeft className="h-4 w-4 mr-2" />
						Back to Projects
					</Button>
				</div>
			</PageWrapper>
		)
	}

	const contextValue: ProjectDetailsContextValue = {
		project,
		onTaskMove: handleTaskMove,
		onTaskClick: handleTaskClick,
	}

	return (
		<PageWrapper title={project.title}>
			<ProjectDetailsContext.Provider value={contextValue}>
				<div className="flex flex-col gap-6">
					{/* Header */}
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<div className="flex items-center gap-3 mb-2">
								<Button variant="ghost" size="sm" onClick={() => navigate('/projects')}>
									<ArrowLeft className="h-4 w-4 mr-2" />
									Back
								</Button>
							</div>
							<h1 className="text-3xl font-bold tracking-tight">{project.title}</h1>
							{project.description && <p className="text-muted-foreground mt-2">{project.description}</p>}
						</div>
						<Button variant="outline" size="icon">
							<Pencil className="h-4 w-4" />
						</Button>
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
						{project.tags.slice(0, 3).map(tag => (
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

					{/* Navigation tabs using Link with active state checking */}
					<div className="flex flex-col">
						<div className="inline-flex h-9 items-center justify-start rounded-lg bg-muted p-1 text-muted-foreground w-fit">
							<Link
								to={`/projects/${projectId}`}
								activeProps={{
									className: cn(
										'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
										'bg-background text-foreground shadow',
									),
								}}
								inactiveProps={{
									className:
										'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
								}}
							>
								<FileText className="h-4 w-4 mr-2" />
								Overview
							</Link>
							<Link
								to={`/projects/${projectId}/tasks`}
								activeProps={{
									className: cn(
										'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
										'bg-background text-foreground shadow',
									),
								}}
								inactiveProps={{
									className:
										'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
								}}
							>
								<LayoutGrid className="h-4 w-4 mr-2" />
								Tasks ({project.tasks.length})
							</Link>
							<Link
								to={`/projects/${projectId}/quotations`}
								activeProps={{
									className: cn(
										'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
										'bg-background text-foreground shadow',
									),
								}}
								inactiveProps={{
									className:
										'inline-flex items-center justify-center whitespace-nowrap rounded-md px-3 py-1 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50',
								}}
							>
								<DollarSign className="h-4 w-4 mr-2" />
								Quotations ({project.quotationIds.length})
							</Link>
						</div>

						<div className="mt-6">
							{/* Render child routes via Outlet with transition - key forces re-mount on route change */}
							<div key={location.pathname} className="animate-in fade-in slide-in-from-bottom-2 duration-300">
								<Outlet />
							</div>
						</div>
					</div>

					{/* Task Details Dialog */}
					<TaskDetailsDialog
						task={selectedTask}
						open={isTaskDialogOpen}
						onClose={handleTaskDialogClose}
						onUpdate={handleTaskUpdate}
					/>
				</div>
			</ProjectDetailsContext.Provider>
		</PageWrapper>
	)
}
