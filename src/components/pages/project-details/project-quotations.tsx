import { DollarSign, Plus } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { useProjectDetails } from '../project-details-page'

export default function ProjectQuotations() {
	const { project } = useProjectDetails()
	// TODO: Implement quotations list
	return (
		<div className="space-y-4">
			<div className="flex items-center justify-between">
				<h4 className="text-sm font-semibold">Quotations</h4>
				<Button size="sm">
					<Plus className="h-4 w-4 mr-1" />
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
