import { Button } from '@/components/ui/button'
import { Plus, LayoutGrid } from 'lucide-react'
import { ProjectTaskKanban } from '@/components/projects/project-task-kanban'
import { useProjectDetails } from '../project-details-page'

export default function ProjectTasks() {
	const { project, onTaskMove, onTaskClick } = useProjectDetails()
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
			<ProjectTaskKanban project={project} onTaskMove={onTaskMove} onTaskClick={onTaskClick} />
		</div>
	)
}
