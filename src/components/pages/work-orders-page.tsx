'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from '@/components/ui/select'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { 
	Plus,
	FileText,
	Clock,
	AlertTriangle,
	CheckCircle,
	Calendar,
	User,
	DollarSign
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { WorkOrder, WorkOrderPriority, WorkOrderStatus } from '@/types'

// Mock work orders data
const mockWorkOrders: WorkOrder[] = [
	{
		id: 'wo-1',
		referenceNumber: 'WO-2024-001',
		propertyId: 'E9',
		title: 'Pool pump making noise',
		description: 'The pool pump has been making a loud grinding noise for the past few days. It seems to be getting worse.',
		category: 'pool',
		priority: 'NORMAL',
		status: 'in_progress',
		statusHistory: [
			{
				status: 'submitted',
				changedBy: 'user-1',
				changedAt: new Date('2024-01-15'),
				notes: 'Initial submission'
			},
			{
				status: 'acknowledged',
				changedBy: 'admin-1',
				changedAt: new Date('2024-01-16'),
				notes: 'Assigned to maintenance team'
			},
			{
				status: 'in_progress',
				changedBy: 'tech-1',
				changedAt: new Date('2024-01-17'),
				notes: 'Started diagnosis'
			}
		],
		submittedBy: 'user-1',
		assignedTo: 'tech-1',
		preferredDate: new Date('2024-01-20'),
		scheduledDate: new Date('2024-01-18'),
		estimatedCost: 1200,
		createdAt: new Date('2024-01-15'),
		updatedAt: new Date('2024-01-17')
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
				notes: 'Replaced faucet gasket'
			}
		],
		submittedBy: 'user-1',
		assignedTo: 'tech-2',
		scheduledDate: new Date('2024-01-11'),
		completedDate: new Date('2024-01-12'),
		estimatedCost: 300,
		actualCost: 250,
		createdAt: new Date('2024-01-10'),
		updatedAt: new Date('2024-01-12')
	}
]

const priorityConfig = {
	LOW: { label: 'Low', color: 'bg-gray-100 text-gray-700', icon: Clock },
	NORMAL: { label: 'Normal', color: 'bg-blue-100 text-blue-700', icon: Clock },
	URGENT: { label: 'Urgent', color: 'bg-orange-100 text-orange-700', icon: AlertTriangle },
	DANGEROUS: { label: 'Dangerous', color: 'bg-red-100 text-red-700', icon: AlertTriangle }
}

const statusConfig = {
	draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700' },
	submitted: { label: 'Submitted', color: 'bg-blue-100 text-blue-700' },
	acknowledged: { label: 'Acknowledged', color: 'bg-yellow-100 text-yellow-700' },
	in_progress: { label: 'In Progress', color: 'bg-orange-100 text-orange-700' },
	completed: { label: 'Completed', color: 'bg-green-100 text-green-700' },
	cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700' }
}

export default function WorkOrdersPage() {
	const [showCreateForm, setShowCreateForm] = useState(false)
	const [workOrders] = useState(mockWorkOrders)
	const [newWorkOrder, setNewWorkOrder] = useState({
		title: '',
		description: '',
		category: '',
		priority: 'NORMAL' as WorkOrderPriority,
		preferredDate: ''
	})

	const handleSubmitWorkOrder = () => {
		// In real app, this would submit to API
		console.log('Submitting work order:', newWorkOrder)
		setShowCreateForm(false)
		setNewWorkOrder({
			title: '',
			description: '',
			category: '',
			priority: 'NORMAL',
			preferredDate: ''
		})
	}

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
					<p className="text-muted-foreground">
						Submit and track maintenance requests for your property
					</p>
				</div>
				<Button onClick={() => setShowCreateForm(true)}>
					<Plus className="w-4 h-4 mr-2" />
					New Work Order
				</Button>
			</div>

			{/* Create Form */}
			{showCreateForm && (
				<Card>
					<CardHeader>
						<CardTitle>Submit New Work Order</CardTitle>
						<CardDescription>
							Describe the issue and we'll assign it to our maintenance team
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="title">Title</Label>
								<Input
									id="title"
									placeholder="Brief description of the issue"
									value={newWorkOrder.title}
									onChange={(e) => setNewWorkOrder({ ...newWorkOrder, title: e.target.value })}
								/>
							</div>
							<div className="space-y-2">
								<Label htmlFor="category">Category</Label>
								<Select value={newWorkOrder.category} onValueChange={(value) => setNewWorkOrder({ ...newWorkOrder, category: value })}>
									<SelectTrigger>
										<SelectValue placeholder="Select category" />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="plumbing">Plumbing</SelectItem>
										<SelectItem value="electrical">Electrical</SelectItem>
										<SelectItem value="structural">Structural</SelectItem>
										<SelectItem value="appliance">Appliance</SelectItem>
										<SelectItem value="pool">Pool</SelectItem>
										<SelectItem value="garden">Garden</SelectItem>
										<SelectItem value="other">Other</SelectItem>
									</SelectContent>
								</Select>
							</div>
						</div>

						<div className="space-y-2">
							<Label htmlFor="description">Description</Label>
							<Textarea
								id="description"
								placeholder="Provide detailed information about the issue"
								value={newWorkOrder.description}
								onChange={(e) => setNewWorkOrder({ ...newWorkOrder, description: e.target.value })}
								rows={4}
							/>
						</div>

						<div className="grid grid-cols-2 gap-4">
							<div className="space-y-2">
								<Label htmlFor="priority">Priority</Label>
								<Select value={newWorkOrder.priority} onValueChange={(value: WorkOrderPriority) => setNewWorkOrder({ ...newWorkOrder, priority: value })}>
									<SelectTrigger>
										<SelectValue />
									</SelectTrigger>
									<SelectContent>
										<SelectItem value="LOW">Low</SelectItem>
										<SelectItem value="NORMAL">Normal</SelectItem>
										<SelectItem value="URGENT">Urgent</SelectItem>
										<SelectItem value="DANGEROUS">Dangerous</SelectItem>
									</SelectContent>
								</Select>
							</div>
							<div className="space-y-2">
								<Label htmlFor="preferred-date">Preferred Date</Label>
								<Input
									id="preferred-date"
									type="date"
									value={newWorkOrder.preferredDate}
									onChange={(e) => setNewWorkOrder({ ...newWorkOrder, preferredDate: e.target.value })}
								/>
							</div>
						</div>

						{newWorkOrder.priority === 'DANGEROUS' && (
							<Alert>
								<AlertTriangle className="h-4 w-4" />
								<AlertDescription>
									Dangerous priority issues require immediate attention. Our team will contact you within 2 hours.
								</AlertDescription>
							</Alert>
						)}

						<div className="flex justify-end space-x-2">
							<Button variant="outline" onClick={() => setShowCreateForm(false)}>
								Cancel
							</Button>
							<Button onClick={handleSubmitWorkOrder} disabled={!newWorkOrder.title || !newWorkOrder.category}>
								Submit Work Order
							</Button>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Work Orders List */}
			<div className="space-y-4">
				<h2 className="text-xl font-semibold">Your Work Orders</h2>
				{workOrders.map((workOrder) => {
					const PriorityIcon = priorityConfig[workOrder.priority].icon
					return (
						<Card key={workOrder.id} className="transition-all hover:shadow-md">
							<CardHeader>
								<div className="flex items-start justify-between">
									<div className="space-y-1">
										<div className="flex items-center space-x-3">
											<CardTitle className="text-lg">{workOrder.title}</CardTitle>
											<Badge className={cn("text-xs", statusConfig[workOrder.status].color)}>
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
												<span className={cn("px-2 py-1 rounded-full text-xs", priorityConfig[workOrder.priority].color)}>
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
									<p className="text-sm text-muted-foreground">
										{workOrder.description}
									</p>
									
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
												{workOrder.statusHistory.slice().reverse().map((status, idx) => (
													<div key={idx} className="flex items-center space-x-2 text-xs text-muted-foreground">
														<span>{status.changedAt.toLocaleDateString()}</span>
														<span>•</span>
														<span className={cn("px-2 py-1 rounded", statusConfig[status.status as WorkOrderStatus]?.color || 'bg-gray-100')}>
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