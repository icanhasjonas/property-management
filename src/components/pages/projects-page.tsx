import { useState, useEffect } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { Plus, LayoutGrid, Calendar, Table as TableIcon, List as ListIcon, FileText } from 'lucide-react'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Project, ProjectViewMode, ProjectStatus, ProjectQuotation } from '@/types'
import { mockProjects, mockQuotations } from '@/lib/api/mock-data'
import { ProjectKanbanView } from '@/components/projects/project-kanban-view'
import { ProjectGanttView } from '@/components/projects/project-gantt-view'
import { ProjectTableView } from '@/components/projects/project-table-view'
import { ProjectListView } from '@/components/projects/project-list-view'
import { QuotationsListView } from '@/components/projects/quotations-list-view'
import { ProjectFormDialog, ProjectFormData } from '@/components/projects/project-form-dialog'
import { QuotationFormDialog, QuotationFormData } from '@/components/projects/quotation-form-dialog'
import { cn } from '@/lib/utils'

export default function ProjectsPage() {
	const navigate = useNavigate()
	const [activeTab, setActiveTab] = useState('projects')
	const [viewMode, setViewMode] = useState<ProjectViewMode>('list')
	const [projects, setProjects] = useState<Project[]>([])
	const [quotations, setQuotations] = useState<ProjectQuotation[]>([])
	const [isLoading, setIsLoading] = useState(true)
	const [isProjectDialogOpen, setIsProjectDialogOpen] = useState(false)
	const [editingProject, setEditingProject] = useState<Project | null>(null)
	const [isQuotationDialogOpen, setIsQuotationDialogOpen] = useState(false)
	const [editingQuotation, setEditingQuotation] = useState<ProjectQuotation | null>(null)

	// Load projects and quotations on mount
	useEffect(function loadData() {
		setIsLoading(true)
		// Simulate API call
		setTimeout(() => {
			setProjects(mockProjects)
			setQuotations(mockQuotations)
			setIsLoading(false)
		}, 300)
	}, [])

	function handleProjectMove(projectId: string, newStatus: ProjectStatus) {
		setProjects((prev) =>
			prev.map((p) => (p.id === projectId ? { ...p, status: newStatus } : p))
		)
		console.log(`Project ${projectId} moved to ${newStatus}`)
	}

	function handleProjectClick(project: Project) {
		navigate(`/projects/${project.id}`)
	}

	function handleNewProject() {
		setEditingProject(null)
		setIsProjectDialogOpen(true)
	}

	function handleEditProject(project: Project) {
		setEditingProject(project)
		setIsProjectDialogOpen(true)
	}

	function handleSaveProject(data: ProjectFormData) {
		if (editingProject) {
			// Update existing project
			setProjects((prev) =>
				prev.map((p) =>
					p.id === editingProject.id
						? {
								...p,
								...data,
								startDate: data.startDate ? new Date(data.startDate) : undefined,
								targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
								updatedAt: new Date(),
						  }
						: p
				)
			)
			console.log('Project updated:', data)
		} else {
			// Create new project
			const newProject: Project = {
				id: `proj-${Date.now()}`,
				...data,
				participants: [],
				createdBy: 'current-user',
				quotationIds: [],
				workOrderIds: [],
				tasks: [],
				startDate: data.startDate ? new Date(data.startDate) : undefined,
				targetDate: data.targetDate ? new Date(data.targetDate) : undefined,
				createdAt: new Date(),
				updatedAt: new Date(),
			}
			setProjects((prev) => [newProject, ...prev])
			console.log('Project created:', newProject)
		}
		// TODO: Save to API
	}

	function handleQuotationClick(quotation: ProjectQuotation) {
		navigate(`/quotations/${quotation.id}`)
	}

	function handleNewQuotation() {
		setEditingQuotation(null)
		setIsQuotationDialogOpen(true)
	}

	function handleEditQuotation(quotation: ProjectQuotation) {
		setEditingQuotation(quotation)
		setIsQuotationDialogOpen(true)
	}

	function handleSaveQuotation(data: QuotationFormData) {
		if (editingQuotation) {
			// Update existing quotation
			setQuotations((prev) =>
				prev.map((q) =>
					q.id === editingQuotation.id
						? {
								...q,
								...data,
								contactInfo: {
									email: data.contactEmail,
									phone: data.contactPhone,
									company: data.contactCompany,
								},
								submittedAt: data.submittedAt ? new Date(data.submittedAt) : undefined,
								validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
								updatedAt: new Date(),
						  }
						: q
				)
			)
			console.log('Quotation updated:', data)
		} else {
			// Create new quotation
			const newQuotation: ProjectQuotation = {
				id: `quot-${Date.now()}`,
				quotationNumber: `Q-2025-${String(quotations.length + 1).padStart(3, '0')}`,
				...data,
				providerId: `provider-${Date.now()}`,
				contactInfo: {
					email: data.contactEmail,
					phone: data.contactPhone,
					company: data.contactCompany,
				},
				participants: [],
				lineItems: [],
				historyEntries: [],
				submittedAt: data.submittedAt ? new Date(data.submittedAt) : undefined,
				validUntil: data.validUntil ? new Date(data.validUntil) : undefined,
				createdAt: new Date(),
				updatedAt: new Date(),
			}
			setQuotations((prev) => [newQuotation, ...prev])
			console.log('Quotation created:', newQuotation)
		}
		// TODO: Save to API
	}

	return (
		<PageWrapper title="Projects">
			<div className="flex flex-col gap-6">
				{/* Header */}
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Projects</h1>
					<p className="text-muted-foreground mt-1">
						Manage projects, quotations, and track progress across all properties
					</p>
				</div>

				{/* Main tabs */}
				<Tabs value={activeTab} onValueChange={setActiveTab}>
					<TabsList>
						<TabsTrigger value="projects" className="flex items-center gap-2">
							<LayoutGrid className="h-4 w-4" />
							Projects ({projects.length})
						</TabsTrigger>
						<TabsTrigger value="quotations" className="flex items-center gap-2">
							<FileText className="h-4 w-4" />
							Quotations ({quotations.length})
						</TabsTrigger>
					</TabsList>

					{/* Projects tab */}
					<TabsContent value="projects" className="mt-6 space-y-6">
						{/* Toolbar */}
						<div className="flex items-center justify-between gap-4">
							<div className="flex items-center gap-2">
								{/* Filters section - placeholder for now */}
								<Button variant="outline" size="sm">
									All Properties
								</Button>
								<Button variant="outline" size="sm">
									All Statuses
								</Button>
								<Button variant="outline" size="sm">
									All Priorities
								</Button>
							</div>

							<div className="flex items-center gap-3">
								<ViewModeToggle value={viewMode} onChange={setViewMode} />
								<Button onClick={handleNewProject}>
									<Plus className="mr-2 h-4 w-4" />
									New Project
								</Button>
							</div>
						</div>

						{/* View content */}
						{isLoading ? (
							<div className="flex items-center justify-center h-64">
								<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
							</div>
						) : (
							<div className="flex-1 overflow-x-auto">
								{viewMode === 'kanban' && (
									<ProjectKanbanView
										projects={projects}
										onProjectMove={handleProjectMove}
										onProjectClick={handleProjectClick}
									/>
								)}
								{viewMode === 'gantt' && (
									<ProjectGanttView
										projects={projects}
										onProjectClick={handleProjectClick}
									/>
								)}
								{viewMode === 'table' && (
									<ProjectTableView
										projects={projects}
										onProjectClick={handleProjectClick}
									/>
								)}
								{viewMode === 'list' && (
									<ProjectListView
										projects={projects}
										onProjectClick={handleProjectClick}
										groupByStatus={true}
									/>
								)}
							</div>
						)}

						{/* Projects count */}
						<div className="text-sm text-muted-foreground">
							{projects.length} {projects.length === 1 ? 'project' : 'projects'}
						</div>
					</TabsContent>

					{/* Quotations tab */}
					<TabsContent value="quotations" className="mt-6 space-y-6">
						{/* Toolbar */}
						<div className="flex items-center justify-between gap-4">
							<div className="flex items-center gap-2">
								{/* Filters section - placeholder for now */}
								<Button variant="outline" size="sm">
									All Projects
								</Button>
								<Button variant="outline" size="sm">
									All Statuses
								</Button>
								<Button variant="outline" size="sm">
									All Providers
								</Button>
							</div>

							<Button onClick={handleNewQuotation}>
								<Plus className="mr-2 h-4 w-4" />
								New Quotation
							</Button>
						</div>

						{/* Quotations list */}
						{isLoading ? (
							<div className="flex items-center justify-center h-64">
								<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
							</div>
						) : (
							<QuotationsListView
								quotations={quotations}
								onQuotationClick={handleQuotationClick}
							/>
						)}

						{/* Quotations count */}
						<div className="text-sm text-muted-foreground">
							{quotations.length} {quotations.length === 1 ? 'quotation' : 'quotations'}
						</div>
					</TabsContent>
				</Tabs>
			</div>

			{/* Project Form Dialog */}
			<ProjectFormDialog
				project={editingProject}
				open={isProjectDialogOpen}
				onClose={() => setIsProjectDialogOpen(false)}
				onSave={handleSaveProject}
			/>

			{/* Quotation Form Dialog */}
			<QuotationFormDialog
				quotation={editingQuotation}
				open={isQuotationDialogOpen}
				onClose={() => setIsQuotationDialogOpen(false)}
				onSave={handleSaveQuotation}
			/>
		</PageWrapper>
	)
}

interface ViewModeToggleProps {
	value: ProjectViewMode
	onChange: (mode: ProjectViewMode) => void
}

function ViewModeToggle({ value, onChange }: ViewModeToggleProps) {
	const views: Array<{ mode: ProjectViewMode; icon: typeof LayoutGrid; label: string }> = [
		{ mode: 'kanban', icon: LayoutGrid, label: 'Kanban' },
		{ mode: 'gantt', icon: Calendar, label: 'Gantt' },
		{ mode: 'table', icon: TableIcon, label: 'Table' },
		{ mode: 'list', icon: ListIcon, label: 'List' },
	]

	return (
		<div className="inline-flex items-center rounded-md border">
			{views.map((view) => {
				const Icon = view.icon
				const isActive = value === view.mode

				return (
					<button
						key={view.mode}
						onClick={() => onChange(view.mode)}
						className={cn(
							'inline-flex items-center gap-2 px-3 py-2 text-sm font-medium transition-colors',
							'hover:bg-accent hover:text-accent-foreground',
							'first:rounded-l-md last:rounded-r-md',
							isActive && 'bg-accent text-accent-foreground'
						)}
						title={view.label}
					>
						<Icon className="h-4 w-4" />
						<span className="hidden sm:inline">{view.label}</span>
					</button>
				)
			})}
		</div>
	)
}
