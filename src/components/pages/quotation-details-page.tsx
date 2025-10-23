import { useState, useEffect } from 'react'
import { useParams, useNavigate } from '@tanstack/react-router'
import { ProjectQuotation, Project, ProjectTask } from '@/types'
import { mockQuotations, mockProjects } from '@/lib/api/mock-data'
import { PageWrapper } from '@/components/layout/page-wrapper'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
	Building2,
	Calendar,
	DollarSign,
	Users,
	FileText,
	MessageSquare,
	Pencil,
	ArrowLeft,
	Mail,
	Phone,
	LayoutGrid,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const statusConfig = {
	draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
	submitted: { label: 'Submitted', color: 'bg-blue-100 text-blue-800' },
	under_review: { label: 'Under Review', color: 'bg-yellow-100 text-yellow-800' },
	accepted: { label: 'Accepted', color: 'bg-green-100 text-green-800' },
	rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800' },
	expired: { label: 'Expired', color: 'bg-gray-100 text-gray-800' },
}

export default function QuotationDetailsPage() {
	const params = useParams({ strict: false })
	const quotationId = params.quotationId as string
	const navigate = useNavigate()
	const [quotation, setQuotation] = useState<ProjectQuotation | null>(null)
	const [associatedProject, setAssociatedProject] = useState<Project | null>(null)
	const [associatedTasks, setAssociatedTasks] = useState<ProjectTask[]>([])
	const [activeTab, setActiveTab] = useState('details')
	const [isLoading, setIsLoading] = useState(true)

	useEffect(
		function loadQuotation() {
			setIsLoading(true)
			// Simulate API call
			setTimeout(() => {
				const foundQuotation = mockQuotations.find((q) => q.id === quotationId)
				setQuotation(foundQuotation || null)

				// Find associated project
				if (foundQuotation) {
					const project = mockProjects.find((p) => p.id === foundQuotation.projectId)
					setAssociatedProject(project || null)

					// Find tasks that link to this quotation
					if (project) {
						const tasks = project.tasks.filter((task) =>
							task.quotationIds && task.quotationIds.includes(foundQuotation.id)
						)
						setAssociatedTasks(tasks)
					}
				}

				setIsLoading(false)
			}, 200)
		},
		[quotationId]
	)

	if (isLoading) {
		return (
			<PageWrapper title="Loading...">
				<div className="flex items-center justify-center h-64">
					<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
				</div>
			</PageWrapper>
		)
	}

	if (!quotation) {
		return (
			<PageWrapper title="Quotation Not Found">
				<div className="flex flex-col items-center justify-center h-64 gap-4">
					<p className="text-muted-foreground">Quotation not found</p>
					<Button onClick={() => navigate('/projects')}>
						<ArrowLeft className="h-4 w-4 mr-2" />
						Back to Projects
					</Button>
				</div>
			</PageWrapper>
		)
	}

	const currencySymbol = quotation.currency === 'THB' ? '฿' : quotation.currency

	return (
		<PageWrapper title={quotation.title}>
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
						<h1 className="text-3xl font-bold tracking-tight">{quotation.title}</h1>
						{quotation.description && (
							<p className="text-muted-foreground mt-2">{quotation.description}</p>
						)}
					</div>
					<Button variant="outline" size="icon">
						<Pencil className="h-4 w-4" />
					</Button>
				</div>

				{/* Status and Info Badges */}
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="outline" className={cn('font-medium', statusConfig[quotation.status].color)}>
						{statusConfig[quotation.status].label}
					</Badge>
					<Badge variant="outline">{quotation.quotationNumber}</Badge>
					<Badge variant="outline" className="flex items-center gap-1">
						<Building2 className="h-3 w-3" />
						{quotation.providerName}
					</Badge>
				</div>

				{/* Tabs */}
				<Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col">
					<TabsList className="w-full justify-start">
						<TabsTrigger value="details" className="flex items-center gap-2">
							<FileText className="h-4 w-4" />
							Details
						</TabsTrigger>
						<TabsTrigger value="history" className="flex items-center gap-2">
							<MessageSquare className="h-4 w-4" />
							History ({quotation.historyEntries.length})
						</TabsTrigger>
						<TabsTrigger value="participants" className="flex items-center gap-2">
							<Users className="h-4 w-4" />
							Participants ({quotation.participants.length})
						</TabsTrigger>
					</TabsList>

					<div className="mt-6">
						<TabsContent value="details" className="mt-0">
							<QuotationDetailsTab
								quotation={quotation}
								currencySymbol={currencySymbol}
								associatedProject={associatedProject}
								associatedTasks={associatedTasks}
								onNavigate={navigate}
							/>
						</TabsContent>

						<TabsContent value="history" className="mt-0">
							<QuotationHistoryTab quotation={quotation} />
						</TabsContent>

						<TabsContent value="participants" className="mt-0">
							<QuotationParticipantsTab quotation={quotation} />
						</TabsContent>
					</div>
				</Tabs>
			</div>
		</PageWrapper>
	)
}

interface QuotationDetailsTabProps {
	quotation: ProjectQuotation
	currencySymbol: string
	associatedProject: Project | null
	associatedTasks: ProjectTask[]
	onNavigate: (path: string) => void
}

function QuotationDetailsTab({ quotation, currencySymbol, associatedProject, associatedTasks, onNavigate }: QuotationDetailsTabProps) {
	return (
		<div className="space-y-6">
			{/* Associated Project and Tasks */}
			{associatedProject && (
				<div className="space-y-3">
					<h4 className="text-sm font-semibold flex items-center gap-2">
						<LayoutGrid className="h-4 w-4" />
						Associated With
					</h4>
					<div className="space-y-2">
						{/* Project */}
						<button
							onClick={() => onNavigate(`/projects/${associatedProject.id}`)}
							className="w-full p-3 border rounded-lg hover:bg-accent/50 transition-colors text-left"
						>
							<div className="flex items-center gap-2">
								<LayoutGrid className="h-4 w-4 text-muted-foreground" />
								<div className="flex-1">
									<div className="font-medium">{associatedProject.title}</div>
									<div className="text-xs text-muted-foreground">Project</div>
								</div>
								<ArrowLeft className="h-4 w-4 rotate-180 text-muted-foreground" />
							</div>
						</button>

						{/* Tasks */}
						{associatedTasks.length > 0 && (
							<div className="ml-4 space-y-2">
								{associatedTasks.map((task) => (
									<div
										key={task.id}
										className="p-2 border rounded-lg bg-muted/30"
									>
										<div className="flex items-center gap-2">
											<FileText className="h-3.5 w-3.5 text-muted-foreground" />
											<div className="flex-1">
												<div className="text-sm font-medium">{task.title}</div>
												<div className="text-xs text-muted-foreground">Task</div>
											</div>
											<Badge variant="outline" className="text-xs">{task.status}</Badge>
										</div>
									</div>
								))}
							</div>
						)}
					</div>
				</div>
			)}

			{/* Provider Info */}
			<div className="space-y-3">
				<h4 className="text-sm font-semibold flex items-center gap-2">
					<Building2 className="h-4 w-4" />
					Provider Information
				</h4>
				<div className="p-4 bg-muted/50 rounded-lg space-y-2">
					<div className="font-medium">{quotation.providerName}</div>
					<div className="flex flex-col gap-1 text-sm text-muted-foreground">
						{quotation.contactInfo.email && (
							<div className="flex items-center gap-2">
								<Mail className="h-3.5 w-3.5" />
								{quotation.contactInfo.email}
							</div>
						)}
						{quotation.contactInfo.phone && (
							<div className="flex items-center gap-2">
								<Phone className="h-3.5 w-3.5" />
								{quotation.contactInfo.phone}
							</div>
						)}
						{quotation.contactInfo.company && (
							<div className="text-xs">{quotation.contactInfo.company}</div>
						)}
					</div>
				</div>
			</div>

			{/* Timeline */}
			<div className="grid grid-cols-2 gap-4">
				{quotation.submittedAt && (
					<div className="space-y-1">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Calendar className="h-4 w-4" />
							<span>Submitted</span>
						</div>
						<p className="text-base font-medium">
							{new Date(quotation.submittedAt).toLocaleDateString()}
						</p>
					</div>
				)}
				{quotation.validUntil && (
					<div className="space-y-1">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Calendar className="h-4 w-4" />
							<span>Valid Until</span>
						</div>
						<p className={cn(
							"text-base font-medium",
							new Date(quotation.validUntil) < new Date() && "text-red-600"
						)}>
							{new Date(quotation.validUntil).toLocaleDateString()}
						</p>
					</div>
				)}
				{quotation.acceptedAt && (
					<div className="space-y-1">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Calendar className="h-4 w-4" />
							<span>Accepted</span>
						</div>
						<p className="text-base font-medium text-green-600">
							{new Date(quotation.acceptedAt).toLocaleDateString()}
						</p>
					</div>
				)}
				{quotation.rejectedAt && (
					<div className="space-y-1">
						<div className="flex items-center gap-2 text-sm text-muted-foreground">
							<Calendar className="h-4 w-4" />
							<span>Rejected</span>
						</div>
						<p className="text-base font-medium text-red-600">
							{new Date(quotation.rejectedAt).toLocaleDateString()}
						</p>
					</div>
				)}
			</div>

			{/* Line Items */}
			<div className="space-y-3">
				<h4 className="text-sm font-semibold flex items-center gap-2">
					<DollarSign className="h-4 w-4" />
					Line Items
				</h4>
				<div className="border rounded-lg overflow-hidden">
					<table className="w-full">
						<thead className="bg-muted/50">
							<tr>
								<th className="px-4 py-3 text-left text-sm font-medium">Description</th>
								<th className="px-4 py-3 text-right text-sm font-medium">Qty</th>
								<th className="px-4 py-3 text-right text-sm font-medium">Unit Price</th>
								<th className="px-4 py-3 text-right text-sm font-medium">Amount</th>
							</tr>
						</thead>
						<tbody>
							{quotation.lineItems.map((item) => (
								<tr key={item.id} className="border-t">
									<td className="px-4 py-3">
										<div>
											<div className="font-medium">{item.description}</div>
											{item.notes && (
												<div className="text-xs text-muted-foreground mt-1">{item.notes}</div>
											)}
										</div>
									</td>
									<td className="px-4 py-3 text-right">{item.quantity}</td>
									<td className="px-4 py-3 text-right">
										{currencySymbol}{item.unitPrice.toLocaleString()}
									</td>
									<td className="px-4 py-3 text-right font-medium">
										{currencySymbol}{item.amount.toLocaleString()}
									</td>
								</tr>
							))}
						</tbody>
						<tfoot className="bg-muted/50 border-t-2">
							<tr>
								<td colSpan={3} className="px-4 py-3 text-right font-medium">Subtotal</td>
								<td className="px-4 py-3 text-right font-medium">
									{currencySymbol}{quotation.subtotal.toLocaleString()}
								</td>
							</tr>
							{quotation.taxAmount && quotation.taxAmount > 0 && (
								<tr>
									<td colSpan={3} className="px-4 py-3 text-right">Tax</td>
									<td className="px-4 py-3 text-right">
										{currencySymbol}{quotation.taxAmount.toLocaleString()}
									</td>
								</tr>
							)}
							<tr className="text-lg">
								<td colSpan={3} className="px-4 py-3 text-right font-bold">Total</td>
								<td className="px-4 py-3 text-right font-bold">
									{currencySymbol}{quotation.totalAmount.toLocaleString()}
								</td>
							</tr>
						</tfoot>
					</table>
				</div>
			</div>
		</div>
	)
}

interface QuotationHistoryTabProps {
	quotation: ProjectQuotation
}

function QuotationHistoryTab({ quotation }: QuotationHistoryTabProps) {
	if (quotation.historyEntries.length === 0) {
		return (
			<div className="text-center py-12 text-muted-foreground">
				<MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
				<p>No history yet</p>
			</div>
		)
	}

	return (
		<div className="space-y-4">
			{quotation.historyEntries.map((entry) => (
				<div key={entry.id} className="p-4 border rounded-lg">
					<div className="flex items-start justify-between gap-4">
						<div className="flex-1">
							<div className="font-medium">{entry.userName}</div>
							<div className="text-sm text-muted-foreground mt-1">
								{entry.type === 'status_change' && (
									<span>
										Changed status from <Badge variant="outline">{entry.oldStatus}</Badge> to{' '}
										<Badge variant="outline">{entry.newStatus}</Badge>
									</span>
								)}
								{entry.type === 'price_change' && (
									<span>
										Changed {entry.field} from {entry.oldValue} to {entry.newValue}
									</span>
								)}
								{entry.type === 'comment' && entry.message}
								{entry.type === 'message' && entry.message}
								{entry.type === 'file_added' && (
									<span>Added file: {entry.message}</span>
								)}
							</div>
							{entry.message && entry.type !== 'comment' && entry.type !== 'message' && (
								<div className="text-sm mt-2">{entry.message}</div>
							)}
						</div>
						<div className="text-xs text-muted-foreground">
							{new Date(entry.timestamp).toLocaleString()}
						</div>
					</div>
				</div>
			))}
		</div>
	)
}

interface QuotationParticipantsTabProps {
	quotation: ProjectQuotation
}

function QuotationParticipantsTab({ quotation }: QuotationParticipantsTabProps) {
	return (
		<div className="space-y-2">
			{quotation.participants.map((participant) => (
				<div key={participant.id} className="flex items-center justify-between p-3 border rounded-lg">
					<div className="space-y-1">
						<p className="font-medium">
							{participant.externalName || participant.userId || 'Unknown'}
						</p>
						<p className="text-sm text-muted-foreground">{participant.role}</p>
						{participant.contactInfo && (
							<div className="text-xs text-muted-foreground flex flex-col gap-1">
								{participant.contactInfo.email && (
									<div className="flex items-center gap-1">
										<Mail className="h-3 w-3" />
										{participant.contactInfo.email}
									</div>
								)}
								{participant.contactInfo.phone && (
									<div className="flex items-center gap-1">
										<Phone className="h-3 w-3" />
										{participant.contactInfo.phone}
									</div>
								)}
							</div>
						)}
					</div>
					<Badge variant="outline">{participant.type}</Badge>
				</div>
			))}
		</div>
	)
}
