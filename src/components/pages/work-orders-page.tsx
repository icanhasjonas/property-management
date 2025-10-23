import {
	AlertTriangle,
	ArrowDown,
	Calendar,
	CheckCircle,
	Clock,
	DollarSign,
	FileText,
	Plus,
	User,
	Zap,
} from 'lucide-react'
import React, { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useWorkOrderDialog } from '@/lib/stores/app-store'
import { cn } from '@/lib/utils'
import type { WorkOrder, WorkOrderStatus } from '@/types'

// Mock work orders data
const mockWorkOrders: WorkOrder[] = [
	{
		id: 'wo-1',
		referenceNumber: 'WO-2024-001',
		propertyId: 'E9',
		title: 'Pool pump making noise',
		description:
			'The pool pump has been making a loud grinding noise for the past few days. It seems to be getting worse.',
		category: 'pool',
		priority: 'NORMAL',
		status: 'in_progress',
		statusHistory: [
			{
				status: 'submitted',
				changedBy: 'user-1',
				changedAt: new Date('2024-01-15'),
				notes: 'Initial submission',
			},
			{
				status: 'acknowledged',
				changedBy: 'admin-1',
				changedAt: new Date('2024-01-16'),
				notes: 'Assigned to maintenance team',
			},
			{
				status: 'in_progress',
				changedBy: 'tech-1',
				changedAt: new Date('2024-01-17'),
				notes: 'Started diagnosis',
			},
		],
		submittedBy: 'user-1',
		assignedTo: 'tech-1',
		preferredDate: new Date('2024-01-20'),
		scheduledDate: new Date('2024-01-18'),
		estimatedCost: 1200,
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-01-17'),
	},
	{
		id: 'wo-2',
		referenceNumber: 'WO-2024-002',
		propertyId: 'E9',
		title: 'Kitchen faucet leak',
		description: 'Small leak under the kitchen sink. Water is dripping slowly.',
		category: 'plumbing',
		priority: 'URGENT',
		status: 'completed',
		statusHistory: [
			{
				status: 'submitted',
				changedBy: 'user-1',
				changedAt: new Date('2024-01-10'),
			},
			{
				status: 'completed',
				changedBy: 'tech-2',
				changedAt: new Date('2024-01-12'),
				notes: 'Replaced faucet gasket',
			},
		],
		submittedBy: 'user-1',
		assignedTo: 'tech-2',
		scheduledDate: new Date('2024-01-11'),
		completedDate: new Date('2024-01-12'),
		estimatedCost: 300,
		actualCost: 250,
		createdAt: new Date('2024-01-10'),
		updatedAt: new Date('2024-01-12'),
	},
]

const priorityConfig = {
	LOW: { label: 'Low', color: 'bg-gray-500/10 text-gray-700 dark:text-gray-300', icon: ArrowDown },
	NORMAL: { label: 'Normal', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300', icon: Clock },
	URGENT: { label: 'Urgent', color: 'bg-orange-500/10 text-orange-700 dark:text-orange-300', icon: Zap },
	CRITICAL: { label: 'Critical', color: 'bg-red-500/10 text-red-700 dark:text-red-300', icon: AlertTriangle },
}

const statusConfig = {
	draft: { label: 'Draft', color: 'bg-gray-500/10 text-gray-700 dark:text-gray-300' },
	submitted: { label: 'Submitted', color: 'bg-blue-500/10 text-blue-700 dark:text-blue-300' },
	acknowledged: { label: 'Acknowledged', color: 'bg-yellow-500/10 text-yellow-700 dark:text-yellow-300' },
	in_progress: { label: 'In Progress', color: 'bg-orange-500/10 text-orange-700 dark:text-orange-300' },
	completed: { label: 'Completed', color: 'bg-green-500/10 text-green-700 dark:text-green-300' },
	cancelled: { label: 'Cancelled', color: 'bg-red-500/10 text-red-700 dark:text-red-300' },
}

export default function WorkOrdersPage() {
	// const { currentProperty } = useProperties() // Removed unused variable
	const { openDialog } = useWorkOrderDialog()
	const [workOrders] = useState(mockWorkOrders)

	const getStatusIcon = (status: WorkOrderStatus) => {
		switch (status) {
			case 'completed':
				return <CheckCircle className="w-4 h-4 text-green-600" />
			case 'in_progress':
				return <Clock className="w-4 h-4 text-orange-600" />
			case 'submitted':
				return <FileText className="w-4 h-4 text-blue-600" />
			case 'acknowledged':
				return <Clock className="w-4 h-4 text-yellow-600" />
			default:
				return <FileText className="w-4 h-4 text-gray-600" />
		}
	}

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Work Orders</h1>
					<p className="text-muted-foreground">Submit and track maintenance requests for your property</p>
				</div>
				<Button onClick={() => openDialog()}>
					<Plus className="w-4 h-4 mr-2" />
					New Work Order
				</Button>
			</div>

			{/* Work Orders List */}
			<div className="space-y-4">
				<h2 className="text-xl font-semibold">Your Work Orders</h2>
				{workOrders.map(workOrder => {
					const PriorityIcon = priorityConfig[workOrder.priority].icon
					return (
						<Card key={workOrder.id} className="transition-all hover:shadow-md">
							<CardHeader>
								<div className="flex items-start justify-between">
									<div className="space-y-1">
										<div className="flex items-center space-x-3">
											<CardTitle className="text-lg">{workOrder.title}</CardTitle>
											<Badge className={cn('text-xs', statusConfig[workOrder.status].color)}>
												{statusConfig[workOrder.status].label}
											</Badge>
										</div>
										<div className="flex items-center space-x-4 text-sm text-muted-foreground">
											<span>{workOrder.referenceNumber}</span>
											<div className="flex items-center space-x-1">
												<Calendar className="w-3 h-3" />
												<span>{workOrder.createdAt.toLocaleDateString()}</span>
											</div>
											<div className="flex items-center space-x-1">
												<PriorityIcon className="w-3 h-3" />
												<span
													className={cn('px-2 py-1 rounded-full text-xs', priorityConfig[workOrder.priority].color)}
												>
													{priorityConfig[workOrder.priority].label}
												</span>
											</div>
										</div>
									</div>
									{getStatusIcon(workOrder.status)}
								</div>
							</CardHeader>
							<CardContent>
								<div className="space-y-3">
									<p className="text-sm text-muted-foreground">{workOrder.description}</p>

									<div className="grid grid-cols-2 gap-4 text-sm">
										{workOrder.scheduledDate && (
											<div className="flex items-center space-x-2">
												<Calendar className="w-4 h-4 text-muted-foreground" />
												<span>Scheduled: {workOrder.scheduledDate.toLocaleDateString()}</span>
											</div>
										)}

										{workOrder.assignedTo && (
											<div className="flex items-center space-x-2">
												<User className="w-4 h-4 text-muted-foreground" />
												<span>Assigned to: {workOrder.assignedTo}</span>
											</div>
										)}

										{workOrder.estimatedCost && (
											<div className="flex items-center space-x-2">
												<DollarSign className="w-4 h-4 text-muted-foreground" />
												<span>
													Estimated: ₿{workOrder.estimatedCost.toLocaleString()}
													{workOrder.actualCost && ` (Actual: ₿${workOrder.actualCost.toLocaleString()})`}
												</span>
											</div>
										)}
									</div>

									{workOrder.statusHistory.length > 1 && (
										<div className="mt-4">
											<h4 className="font-medium text-sm mb-2">Status History</h4>
											<div className="space-y-1">
												{workOrder.statusHistory
													.slice()
													.reverse()
													.map((status, idx) => (
														<div key={idx} className="flex items-center space-x-2 text-xs text-muted-foreground">
															<span>{status.changedAt.toLocaleDateString()}</span>
															<span>•</span>
															<span
																className={cn(
																	'px-2 py-1 rounded',
																	statusConfig[status.status as WorkOrderStatus]?.color || 'bg-gray-100',
																)}
															>
																{statusConfig[status.status as WorkOrderStatus]?.label || status.status}
															</span>
															{status.notes && (
																<>
																	<span>•</span>
																	<span>{status.notes}</span>
																</>
															)}
														</div>
													))}
											</div>
										</div>
									)}
								</div>
							</CardContent>
						</Card>
					)
				})}
			</div>
		</div>
	)
}
