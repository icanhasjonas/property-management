import { LayoutGrid } from 'lucide-react'
import { useState } from 'react'
import { AddTaskDialog } from '@/components/projects/add-task-dialog'
import { ProjectTaskKanban } from '@/components/projects/project-task-kanban'
import type { ProjectTask } from '@/types'
import { useProjectDetails } from '../project-details-page'

export default function ProjectTasks() {
	const { project, onTaskMove, onTaskClick } = useProjectDetails()
	const [isAddTaskDialogOpen, setIsAddTaskDialogOpen] = useState(false)

	function handleCreateTask() {
		setIsAddTaskDialogOpen(true)
	}

	function handleAddTask(task: Partial<ProjectTask>) {
		// TODO: Implement actual task creation logic
		console.log('Creating task:', task)
		// For now, just close the dialog
	}

	if (project.tasks.length === 0) {
		return (
			<div className="space-y-4">
				<h4 className="text-sm font-semibold">Task Board</h4>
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
			<h4 className="text-sm font-semibold">Task Board</h4>
			<ProjectTaskKanban
				project={project}
				onTaskMove={onTaskMove}
				onTaskClick={onTaskClick}
				onCreateTask={handleCreateTask}
			/>
			<AddTaskDialog
				open={isAddTaskDialogOpen}
				onClose={() => setIsAddTaskDialogOpen(false)}
				projectId={project.id}
				onAddTask={handleAddTask}
			/>
		</div>
	)
}
