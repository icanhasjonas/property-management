import { useState, useEffect, useCallback } from 'react'
import { Plus, Download, TrendingUp, TrendingDown, Activity, Droplets, Zap, AlertTriangle, Sun } from 'lucide-react'
import { CartesianGrid, Line, LineChart, XAxis } from 'recharts'
import { PageWrapper } from '../layout/page-wrapper'
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '../ui/card'
import { Button } from '../ui/button'
import { Badge } from '../ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog'
import { Input } from '../ui/input'
import { Label } from '../ui/label'
import { Textarea } from '../ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select'
import { toast } from 'sonner'
import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
} from '../ui/chart'
import { usageAPI, type MeterType, type UsageStatistics, type UsageChartData, type MeterInfo } from '../../lib/api/usage'
import { useProperties } from '../../lib/stores/app-store'
import AdvancedUsageChart from '../ui/advanced-usage-chart'
import MultiCardUsageChart from '../ui/multi-card-usage-chart'

interface AddReadingData {
	meterType: MeterType
	reading: number
	readingDate: Date
	notes?: string
	photoUrl?: string
}

// Helper function to get units for meter types
function getMeterUnit(meterType: MeterType): string {
	switch (meterType) {
		case 'water_main':
		case 'water_pool':
			return 'm³'
		case 'electricity_main':
		case 'electricity_pool':
			return 'kWh'
		default:
			return ''
	}
}

// Custom tooltip component with proper alignment
function CustomChartTooltip({ active, payload, label }: { 
	active?: boolean; 
	payload?: Array<{ dataKey: MeterType; value: number; color: string }>; 
	label?: string 
}) {
	if (active && payload && payload.length) {
		return (
			<div className="bg-popover border border-border rounded-lg shadow-md p-3 min-w-[200px]">
				<p className="text-sm font-medium text-popover-foreground mb-2">{label}</p>
				<div className="space-y-1">
					{payload.map((entry, index: number) => {
						const meterType = entry.dataKey
						const unit = getMeterUnit(meterType)
						const value = typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value
						
						return (
							<div key={index} className="flex items-center justify-between gap-8 text-sm">
								<div className="flex items-center gap-2">
									<div 
										className="w-3 h-3 rounded-full" 
										style={{ backgroundColor: entry.color }}
									/>
									<span className="text-popover-foreground">
										{chartConfig[meterType]?.label || meterType}
									</span>
								</div>
								<div className="flex items-center gap-1 font-mono">
									<span className="font-medium">{value}</span>
									<span className="text-muted-foreground text-xs">{unit}</span>
								</div>
							</div>
						)
					})}
				</div>
			</div>
		)
	}
	return null
}

const chartConfig = {
	water_main: {
		label: 'Main Water',
		color: '#3b82f6', // Blue for water
	},
	water_pool: {
		label: 'Pool Water', 
		color: '#06b6d4', // Cyan for pool water
	},
	electricity_main: {
		label: 'Main Electricity',
		color: '#f59e0b', // Yellow/orange for electricity
	},
	electricity_pool: {
		label: 'Pool Electricity',
		color: '#ea580c', // Orange for pool electricity
	},
	gas: {
		label: 'Gas',
		color: '#ef4444', // Red for gas
	},
	solar: {
		label: 'Solar',
		color: '#eab308', // Yellow for solar
	},
} satisfies ChartConfig

export default function UsageTrackingPage() {
	const [, setMeters] = useState<MeterInfo[]>([])
	const [statistics, setStatistics] = useState<Record<string, UsageStatistics>>({})
	const [chartData, setChartData] = useState<UsageChartData[]>([])
	const [selectedMeterTypes, setSelectedMeterTypes] = useState<MeterType[]>(['water_main', 'water_pool', 'electricity_main', 'electricity_pool', 'solar'])
	const [loading, setLoading] = useState(true)
	const [showAddReadingDialog, setShowAddReadingDialog] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)

	const { currentProperty } = useProperties()

	// Form state for adding readings
	const [formData, setFormData] = useState<AddReadingData>({
		meterType: 'water_main',
		reading: 0,
		readingDate: new Date(),
	})

	const loadUsageData = useCallback(async () => {
		if (!currentProperty) return
		
		try {
			setLoading(true)
			const [metersData, statsData] = await Promise.all([
				usageAPI.getPropertyMeters(currentProperty.id),
				Promise.all([
					usageAPI.getUsageStatistics(currentProperty.id, 'water_main'),
					usageAPI.getUsageStatistics(currentProperty.id, 'electricity_main'),
					usageAPI.getUsageStatistics(currentProperty.id, 'water_pool'),
				])
			])

			setMeters(metersData)
			
			const statsRecord: Record<string, UsageStatistics> = {}
			statsData.forEach(stat => {
				statsRecord[stat.meterType] = stat
			})
			setStatistics(statsRecord)
		} catch {
			toast.error('Error loading usage data. Please try again later.')
		} finally {
			setLoading(false)
		}
	}, [currentProperty])

	const loadChartData = useCallback(async () => {
		if (!currentProperty) return

		try {
			const data = await usageAPI.getUsageChartData(
				currentProperty.id, 
				selectedMeterTypes, 
				12
			)
			setChartData(data)
		} catch (err) {
			console.error('Failed to load chart data:', err)
		}
	}, [currentProperty, selectedMeterTypes])

	useEffect(() => {
		if (currentProperty) {
			loadUsageData()
		}
	}, [currentProperty, loadUsageData])

	useEffect(() => {
		if (currentProperty && selectedMeterTypes.length > 0) {
			loadChartData()
		}
	}, [currentProperty, selectedMeterTypes, loadChartData])

	async function handleAddReading() {
		if (!currentProperty) return
		
		if (formData.reading <= 0) {
			toast.error('Please enter a positive meter reading.')
			return
		}

		try {
			setIsSubmitting(true)
			
			await usageAPI.addMeterReading(
				currentProperty.id,
				formData.meterType,
				formData.reading,
				formData.readingDate,
				formData.notes,
				formData.photoUrl
			)

			toast.success('The meter reading has been recorded.')

			setShowAddReadingDialog(false)
			setFormData({
				meterType: 'water_main',
				reading: 0,
				readingDate: new Date(),
			})

			// Reload data
			loadUsageData()
			loadChartData()
		} catch {
			toast.error('Error adding reading. Please try again later.')
		} finally {
			setIsSubmitting(false)
		}
	}

	async function handleExportData() {
		if (!currentProperty) return

		try {
			const exportUrl = await usageAPI.exportUsageData(
				currentProperty.id,
				selectedMeterTypes,
				new Date(Date.now() - 365 * 24 * 60 * 60 * 1000), // 1 year ago
				new Date()
			)
			
			toast.success('Your usage data export is being prepared.')
			
			// In a real implementation, would trigger download or email
			console.log('Export URL:', exportUrl)
		} catch {
			toast.error('Export failed. Please try again later.')
		}
	}

	function getMeterIcon(meterType: MeterType) {
		switch (meterType) {
			case 'water_main':
			case 'water_pool':
				return <Droplets className="h-4 w-4" />
			case 'electricity_main':
			case 'electricity_pool':
				return <Zap className="h-4 w-4" />
			case 'solar':
				return <Sun className="h-4 w-4" />
			default:
				return <Activity className="h-4 w-4" />
		}
	}

	function getMeterUnit(meterType: MeterType) {
		switch (meterType) {
			case 'water_main':
			case 'water_pool':
				return 'm³'
			case 'electricity_main':
			case 'electricity_pool':
			case 'solar':
				return 'kWh'
			default:
				return 'units'
		}
	}

	function getMeterColor(meterType: MeterType) {
		switch (meterType) {
			case 'water_main':
				return 'text-blue-600'
			case 'water_pool':
				return 'text-cyan-600'
			case 'electricity_main':
				return 'text-yellow-600'
			case 'electricity_pool':
				return 'text-orange-600'
			case 'solar':
				return 'text-yellow-500'
			default:
				return 'text-gray-600'
		}
	}

	function StatCard({ meterType, stats }: { meterType: MeterType; stats: UsageStatistics }) {
		const TrendIcon = stats.trend.direction === 'up' ? TrendingUp : 
						  stats.trend.direction === 'down' ? TrendingDown : Activity

		return (
			<Card>
				<CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
					<CardTitle className="text-sm font-medium flex items-center gap-2">
						<span className={getMeterIcon(meterType).props.className + ' ' + getMeterColor(meterType)}>
							{getMeterIcon(meterType)}
						</span>
						{stats.meterType.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
					</CardTitle>
					<TrendIcon className={`h-4 w-4 ${
						stats.trend.direction === 'up' ? 'text-red-500' : 
						stats.trend.direction === 'down' ? 'text-green-500' : 'text-gray-500'
					}`} />
				</CardHeader>
				<CardContent>
					<div className="text-2xl font-bold">
						{stats.currentMonth.consumption} {getMeterUnit(meterType)}
					</div>
					<p className="text-xs text-muted-foreground">
						{stats.trend.description}
					</p>
					<div className="mt-4 grid grid-cols-2 gap-4 text-sm">
						<div>
							<p className="text-muted-foreground">Daily Avg</p>
							<p className="font-medium">{stats.currentMonth.averageDaily} {getMeterUnit(meterType)}</p>
						</div>
						<div>
							<p className="text-muted-foreground">YTD Total</p>
							<p className="font-medium">{stats.yearToDate.consumption} {getMeterUnit(meterType)}</p>
						</div>
					</div>
				</CardContent>
				{stats.currentMonth.consumption > stats.highestUsage.consumption * 0.8 && (
					<CardFooter className="pt-2">
						<div className="flex items-center gap-2 text-sm text-orange-600">
							<AlertTriangle className="h-4 w-4" />
							<span>Higher than usual usage</span>
						</div>
					</CardFooter>
				)}
			</Card>
		)
	}

	// Transform chart data for recharts
	const chartDataByMonth = chartData.reduce((acc, item) => {
		const existing = acc.find(d => d.date === item.date)
		if (existing) {
			existing[item.meterType] = item.consumption
		} else {
			acc.push({
				date: item.date,
				[item.meterType]: item.consumption
			})
		}
		return acc
	}, [] as Record<string, unknown>[])

	// Debug logging
	console.log('Chart data:', chartDataByMonth)
	console.log('Selected meter types:', selectedMeterTypes)

	if (!currentProperty) {
		return (
			<PageWrapper title="Usage Tracking">
				<Card>
					<CardContent className="text-center py-8">
						<p className="text-muted-foreground">Please select a property to view usage data.</p>
					</CardContent>
				</Card>
			</PageWrapper>
		)
	}

	return (
		<PageWrapper title={`Usage Tracking - ${currentProperty.displayName}`}>
			<div className="space-y-6">
				{/* Header with actions */}
				<div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
					<div className="flex flex-wrap gap-2">
						{(['water_main', 'water_pool', 'electricity_main', 'electricity_pool', 'solar'] as MeterType[]).map((meterType) => {
							const isSelected = selectedMeterTypes.includes(meterType)
							return (
								<Badge
									key={meterType}
									variant={isSelected ? 'default' : 'outline'}
									className="cursor-pointer"
									onClick={() => {
										if (isSelected) {
											setSelectedMeterTypes(prev => prev.filter(t => t !== meterType))
										} else {
											setSelectedMeterTypes(prev => [...prev, meterType])
										}
									}}
								>
									{getMeterIcon(meterType)}
									<span className="ml-1">{meterType.replace('_', ' ')}</span>
								</Badge>
							)
						})}
					</div>

					<div className="flex gap-2">
						<Button onClick={handleExportData} variant="outline" size="sm">
							<Download className="h-4 w-4 mr-2" />
							Export CSV
						</Button>
						
						<Dialog open={showAddReadingDialog} onOpenChange={setShowAddReadingDialog}>
							<DialogTrigger asChild>
								<Button size="sm">
									<Plus className="h-4 w-4 mr-2" />
									Add Reading
								</Button>
							</DialogTrigger>
							<DialogContent>
								<DialogHeader>
									<DialogTitle>Add Meter Reading</DialogTitle>
									<DialogDescription>
										Record a new meter reading for your property.
									</DialogDescription>
								</DialogHeader>
								<div className="space-y-4">
									<div className="space-y-2">
										<Label htmlFor="meterType">Meter Type</Label>
										<Select 
											value={formData.meterType}
											onValueChange={(value: MeterType) => 
												setFormData(prev => ({ ...prev, meterType: value }))
											}
										>
											<SelectTrigger>
												<SelectValue />
											</SelectTrigger>
											<SelectContent>
												<SelectItem value="water_main">Main Water</SelectItem>
												<SelectItem value="water_pool">Pool Water</SelectItem>
												<SelectItem value="electricity_main">Main Electricity</SelectItem>
												<SelectItem value="electricity_pool">Pool Electricity</SelectItem>
												<SelectItem value="solar">Solar Electricity Generated</SelectItem>
											</SelectContent>
										</Select>
									</div>

									<div className="space-y-2">
										<Label htmlFor="reading">Meter Reading</Label>
										<Input
											id="reading"
											type="number"
											step="0.01"
											value={formData.reading || ''}
											onChange={(e) => setFormData(prev => ({ 
												...prev, 
												reading: parseFloat(e.target.value) || 0 
											}))}
											placeholder={`Enter reading in ${getMeterUnit(formData.meterType)}`}
										/>
									</div>

									<div className="space-y-2">
										<Label htmlFor="readingDate">Reading Date</Label>
										<Input
											id="readingDate"
											type="date"
											value={formData.readingDate.toISOString().split('T')[0]}
											onChange={(e) => setFormData(prev => ({ 
												...prev, 
												readingDate: new Date(e.target.value) 
											}))}
										/>
									</div>

									<div className="space-y-2">
										<Label htmlFor="notes">Notes (Optional)</Label>
										<Textarea
											id="notes"
											value={formData.notes || ''}
											onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
											placeholder="Any observations or issues..."
											rows={2}
										/>
									</div>

									<div className="flex justify-end gap-3">
										<Button 
											variant="outline" 
											onClick={() => setShowAddReadingDialog(false)}
											disabled={isSubmitting}
										>
											Cancel
										</Button>
										<Button onClick={handleAddReading} disabled={isSubmitting}>
											{isSubmitting ? 'Adding...' : 'Add Reading'}
										</Button>
									</div>
								</div>
							</DialogContent>
						</Dialog>
					</div>
				</div>

				{loading ? (
					<div className="text-center py-8">Loading usage data...</div>
				) : (
					<Tabs defaultValue="overview" className="space-y-6">
						<TabsList>
							<TabsTrigger value="overview">Overview</TabsTrigger>
							<TabsTrigger value="charts">Charts</TabsTrigger>
							<TabsTrigger value="history">History</TabsTrigger>
						</TabsList>

						<TabsContent value="overview" className="space-y-6">
							{/* Statistics Cards */}
							<div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
								{Object.entries(statistics).map(([meterType, stats]) => (
									<StatCard 
										key={meterType} 
										meterType={meterType as MeterType} 
										stats={stats} 
									/>
								))}
							</div>

							{/* Multi-Card Usage Trends */}
							{chartDataByMonth.length > 0 && (
								<MultiCardUsageChart
									data={chartDataByMonth}
									config={chartConfig}
									selectedMeterTypes={selectedMeterTypes}
									title="Usage Trends (Last 12 Months)"
									description="Monthly consumption patterns for each utility meter"
								/>
							)}
						</TabsContent>

						<TabsContent value="charts" className="space-y-6">
							{chartDataByMonth.length > 0 ? (
								<MultiCardUsageChart
									data={chartDataByMonth}
									config={chartConfig}
									selectedMeterTypes={selectedMeterTypes}
									title="Detailed Usage Analysis"
									description="Comprehensive utility usage tracking with individual meter breakdowns"
								/>
							) : (
								<Card>
									<CardContent className="text-center py-8">
										<p className="text-muted-foreground">No chart data available. Select meter types above to view usage trends.</p>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="history" className="space-y-6">
							<Card>
								<CardHeader>
									<CardTitle>Reading History</CardTitle>
									<CardDescription>
										Recent meter readings and consumption data
									</CardDescription>
								</CardHeader>
								<CardContent>
									<div className="text-center py-8 text-muted-foreground">
										Reading history table will be implemented here.
									</div>
								</CardContent>
							</Card>
						</TabsContent>
					</Tabs>
				)}
			</div>
		</PageWrapper>
	)
}