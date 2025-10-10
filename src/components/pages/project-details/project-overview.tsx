import { Badge } from '@/components/ui/badge'
import { Calendar, DollarSign, Users } from 'lucide-react'
import { cn } from '@/lib/utils'
import { useProjectDetails } from '../project-details-page'

export default function ProjectOverview() {
	const { project } = useProjectDetails()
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
