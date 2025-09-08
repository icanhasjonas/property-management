

import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { 
	Building, 
	Wrench, 
	ClipboardList, 
	FileText, 
	TrendingUp,
	Calendar,
	AlertTriangle,
	CheckCircle 
} from 'lucide-react'
import { useMainNavigation, useNavigation } from '@/lib/navigation'
import { NavigationButton } from '@/components/navigation/smooth-link'
import { PageWrapper, PageHeader } from '@/components/layout/page-wrapper'
import { useProperties } from '@/lib/stores/app-store'

function MetricCard({ 
	title, 
	value, 
	description, 
	icon: Icon, 
	trend 
}: {
	title: string
	value: string | number
	description: string
	icon: React.ComponentType<{ className?: string }>
	trend?: 'up' | 'down' | 'neutral'
}) {
	return (
		<Card>
			<CardContent className="p-6">
				<div className="flex items-center justify-between">
					<div>
						<p className="text-sm font-medium text-muted-foreground">{title}</p>
						<p className="text-2xl font-bold">{value}</p>
						<p className="text-xs text-muted-foreground">{description}</p>
					</div>
					<div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
						<Icon className="w-6 h-6 text-primary" />
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

function PropertySummary() {
	return (
		<Card className="col-span-2">
			<CardContent className="p-6">
				<div className="flex items-center mb-4">
					<Building className="w-5 h-5 mr-2" />
					<h3 className="text-lg font-semibold">Property Overview</h3>
				</div>
				<p className="text-sm text-muted-foreground mb-4">Your properties at a glance</p>
				
				<div className="space-y-4">
					{/* Villa E9 */}
					<div className="flex items-center justify-between p-4 border rounded-lg">
						<div className="flex items-center space-x-3">
							<div className="w-10 h-10 bg-blue-500/10 rounded-lg flex items-center justify-center">
								<Building className="w-5 h-5 text-blue-600 dark:text-blue-400" />
							</div>
							<div>
								<p className="font-medium">Villa E9</p>
								<div className="flex items-center space-x-2 text-sm text-muted-foreground">
									<span>3 bed • Private pool</span>
									<Badge variant="secondary" className="text-xs">Rental</Badge>
								</div>
							</div>
						</div>
						<div className="text-right">
							<p className="font-medium">₿8,881</p>
							<p className="text-sm text-muted-foreground">Monthly cost</p>
						</div>
					</div>

					{/* Apartment A12 */}
					<div className="flex items-center justify-between p-4 border rounded-lg">
						<div className="flex items-center space-x-3">
							<div className="w-10 h-10 bg-green-500/10 rounded-lg flex items-center justify-center">
								<Building className="w-5 h-5 text-green-600 dark:text-green-400" />
							</div>
							<div>
								<p className="font-medium">Apartment A12</p>
								<div className="flex items-center space-x-2 text-sm text-muted-foreground">
									<span>2 bed • Sea view</span>
									<Badge variant="outline" className="text-xs">Personal</Badge>
								</div>
							</div>
						</div>
						<div className="text-right">
							<p className="font-medium">₿4,700</p>
							<p className="text-sm text-muted-foreground">Monthly cost</p>
						</div>
					</div>

					{/* Row House R5 */}
					<div className="flex items-center justify-between p-4 border rounded-lg">
						<div className="flex items-center space-x-3">
							<div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center">
								<Building className="w-5 h-5 text-purple-600 dark:text-purple-400" />
							</div>
							<div>
								<p className="font-medium">Row House R5</p>
								<div className="flex items-center space-x-2 text-sm text-muted-foreground">
									<span>2 bed • Rooftop terrace</span>
									<Badge variant="secondary" className="text-xs">Rental</Badge>
								</div>
							</div>
						</div>
						<div className="text-right">
							<p className="font-medium">₿6,200</p>
							<p className="text-sm text-muted-foreground">Monthly cost</p>
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	)
}

function RecentActivity() {
	const activities = [
		{
			id: 1,
			title: 'Work Order Completed',
			description: 'Pool maintenance for Villa E9',
			time: '2 hours ago',
			type: 'completed',
			icon: CheckCircle,
		},
		{
			id: 2,
			title: 'Invoice Generated',
			description: 'Monthly invoice for September',
			time: '1 day ago',
			type: 'invoice',
			icon: FileText,
		},
		{
			id: 3,
			title: 'Service Subscription',
			description: 'Garden maintenance activated',
			time: '2 days ago',
			type: 'service',
			icon: Wrench,
		},
		{
			id: 4,
			title: 'Urgent Work Order',
			description: 'AC repair needed in Apartment A12',
			time: '3 days ago',
			type: 'urgent',
			icon: AlertTriangle,
		},
	]

	return (
		<Card>
			<CardContent className="p-6">
				<div className="flex items-center mb-4">
					<Calendar className="w-5 h-5 mr-2" />
					<h3 className="text-lg font-semibold">Recent Activity</h3>
				</div>
				<p className="text-sm text-muted-foreground mb-4">Latest updates across your properties</p>
				
				<div className="space-y-3">
					{activities.map((activity) => {
						const Icon = activity.icon
						return (
							<div key={activity.id} className="flex items-center space-x-3">
								<div className={`w-8 h-8 rounded-full flex items-center justify-center ${
									activity.type === 'completed' ? 'bg-green-500/10' :
									activity.type === 'urgent' ? 'bg-red-500/10' :
									activity.type === 'invoice' ? 'bg-blue-500/10' :
									'bg-gray-500/10'
								}`}>
									<Icon className={`w-4 h-4 ${
										activity.type === 'completed' ? 'text-green-600 dark:text-green-400' :
										activity.type === 'urgent' ? 'text-red-600 dark:text-red-400' :
										activity.type === 'invoice' ? 'text-blue-600 dark:text-blue-400' :
										'text-gray-600 dark:text-gray-400'
									}`} />
								</div>
								<div className="flex-1">
									<p className="text-sm font-medium">{activity.title}</p>
									<p className="text-xs text-muted-foreground">{activity.description}</p>
								</div>
								<p className="text-xs text-muted-foreground">{activity.time}</p>
							</div>
						)
					})}
				</div>
			</CardContent>
		</Card>
	)
}

function QuickActions() {
	const { goToInvoices, goToServices, goToWorkOrders } = useMainNavigation()
	const { currentProperty } = useProperties()
	const { navigate } = useNavigation()

	const handleSubmitWorkOrder = () => {
		// Navigate to work orders page first
		goToWorkOrders()
		// Then trigger the work order modal by dispatching custom event with a delay
		setTimeout(() => {
			window.dispatchEvent(new CustomEvent('open-work-order-modal', { 
				detail: { propertyId: currentProperty?.id } 
			}))
		}, 100)
	}

	const handleViewLatestInvoice = () => {
		// Navigate to invoices page which will show the latest invoice first
		goToInvoices()
	}

	const handleManageServices = () => {
		goToServices()
	}

	const handlePropertyDetails = () => {
		if (currentProperty) {
			// Navigate to the specific current property details using React Router
			navigate(`/properties/${currentProperty.id}`)
		}
	}

	return (
		<Card>
			<CardContent className="p-6">
				<h3 className="text-lg font-semibold mb-2">Quick Actions</h3>
				<p className="text-sm text-muted-foreground mb-4">Common tasks and shortcuts</p>
				
				<div className="space-y-3">
					<Button 
						variant="outline" 
						className="w-full justify-start"
						onClick={handleSubmitWorkOrder}
					>
						<ClipboardList className="w-4 h-4 mr-2" />
						Submit Work Order
					</Button>
					<Button 
						variant="outline" 
						className="w-full justify-start"
						onClick={handleViewLatestInvoice}
					>
						<FileText className="w-4 h-4 mr-2" />
						View Latest Invoice
					</Button>
					<Button 
						variant="outline" 
						className="w-full justify-start"
						onClick={handleManageServices}
					>
						<Wrench className="w-4 h-4 mr-2" />
						Manage Services
					</Button>
					<Button 
						variant="outline" 
						className="w-full justify-start"
						onClick={handlePropertyDetails}
						disabled={!currentProperty}
					>
						<Building className="w-4 h-4 mr-2" />
						Property Details
						{currentProperty && (
							<span className="ml-auto text-xs text-muted-foreground">
								{currentProperty.id}
							</span>
						)}
					</Button>
				</div>
			</CardContent>
		</Card>
	)
}

export default function DashboardPage() {
	return (
		<PageWrapper title="Dashboard" className="p-6">
			<PageHeader
				title="Dashboard"
				description="Welcome back! Here's what's happening with your properties."
			/>

			{/* Metrics */}
			<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-6">
				<MetricCard
					title="Total Properties"
					value="3"
					description="2 rentals, 1 personal"
					icon={Building}
				/>
				<MetricCard
					title="Monthly Costs"
					value="₿19,781"
					description="+2.5% from last month"
					icon={TrendingUp}
				/>
				<MetricCard
					title="Active Services"
					value="12"
					description="Across all properties"
					icon={Wrench}
				/>
				<MetricCard
					title="Open Work Orders"
					value="2"
					description="1 urgent, 1 normal"
					icon={ClipboardList}
				/>
			</div>

			{/* Main Content */}
			<div className="grid gap-6 lg:grid-cols-3">
				{/* Property Summary */}
				<PropertySummary />

				{/* Recent Activity */}
				<div className="space-y-6">
					<RecentActivity />
					<QuickActions />
				</div>
			</div>
		</PageWrapper>
	)
}