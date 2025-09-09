import { useState, useEffect } from 'react'
import { Plus, Download, Camera, TrendingUp, TrendingDown, Activity, Droplets, Zap, AlertTriangle } from 'lucide-react'
import { CartesianGrid, Line, LineChart, XAxis, YAxis, ResponsiveContainer, Tooltip } from 'recharts'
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
	ChartTooltipContent,
} from '../ui/chart'
import { usageAPI, type MeterType, type UsageStatistics, type UsageChartData, type MeterInfo } from '../../lib/api/usage'
import { useProperties } from '../../lib/stores/app-store'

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
function CustomChartTooltip({ active, payload, label }: any) {
	if (active && payload && payload.length) {
		return (
			<div className="bg-popover border border-border rounded-lg shadow-md p-3 min-w-[200px]">
				<p className="text-sm font-medium text-popover-foreground mb-2">{label}</p>
				<div className="space-y-1">
					{payload.map((entry: any, index: number) => {
						const meterType = entry.dataKey as MeterType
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
} satisfies ChartConfig

export default function UsageTrackingPage() {
	const [meters, setMeters] = useState<MeterInfo[]>([])
	const [statistics, setStatistics] = useState<Record<string, UsageStatistics>>({})
	const [chartData, setChartData] = useState<UsageChartData[]>([])
	const [selectedMeterTypes, setSelectedMeterTypes] = useState<MeterType[]>(['water_main', 'electricity_main'])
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

	useEffect(() => {
		if (currentProperty) {
			loadUsageData()
		}
	}, [currentProperty])

	useEffect(() => {
		if (currentProperty && selectedMeterTypes.length > 0) {
			loadChartData()
		}
	}, [currentProperty, selectedMeterTypes])

	async function loadUsageData() {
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
		} catch (error) {
			toast({
				title: 'Error loading usage data',
				description: 'Please try again later.',
				variant: 'destructive',
			})
		} finally {
			setLoading(false)
		}
	}

	async function loadChartData() {
		if (!currentProperty) return

		try {
			const data = await usageAPI.getUsageChartData(
				currentProperty.id, 
				selectedMeterTypes, 
				12
			)
			setChartData(data)
		} catch (error) {
			console.error('Failed to load chart data:', error)
		}
	}

	async function handleAddReading() {
		if (!currentProperty) return
		
		if (formData.reading <= 0) {
			toast({
				title: 'Invalid reading',
				description: 'Please enter a positive meter reading.',
				variant: 'destructive',
			})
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

			toast({
				title: 'Reading added successfully',
				description: 'The meter reading has been recorded.',
			})

			setShowAddReadingDialog(false)
			setFormData({
				meterType: 'water_main',
				reading: 0,
				readingDate: new Date(),
			})

			// Reload data
			loadUsageData()
			loadChartData()
		} catch (error) {
			toast({
				title: 'Error adding reading',
				description: 'Please try again later.',
				variant: 'destructive',
			})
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
			
			toast({
				title: 'Export ready',
				description: 'Your usage data export is being prepared.',
			})
			
			// In a real implementation, would trigger download or email
			console.log('Export URL:', exportUrl)
		} catch (error) {
			toast({
				title: 'Export failed',
				description: 'Please try again later.',
				variant: 'destructive',
			})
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
	}, [] as any[])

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
						{(['water_main', 'water_pool', 'electricity_main', 'electricity_pool'] as MeterType[]).map((meterType) => {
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

							{/* Quick Chart Preview */}
							{chartDataByMonth.length > 0 && (
								<Card>
									<CardHeader>
										<CardTitle>Usage Trends (Last 12 Months)</CardTitle>
										<CardDescription>
											Monthly consumption patterns for selected meters
										</CardDescription>
									</CardHeader>
									<CardContent>
										<ChartContainer config={chartConfig}>
											<LineChart
												accessibilityLayer
												data={chartDataByMonth}
												margin={{ left: 12, right: 12 }}
												height={300}
											>
												<CartesianGrid vertical={false} />
												<XAxis
													dataKey="date"
													tickLine={false}
													axisLine={false}
													tickMargin={8}
													tickFormatter={(value) => value.slice(0, 3)}
												/>
												<ChartTooltip cursor={false} content={<CustomChartTooltip />} />
												{selectedMeterTypes.map((meterType) => (
													<Line
														key={meterType}
														dataKey={meterType}
														type="monotone"
														stroke={chartConfig[meterType]?.color}
														strokeWidth={2}
														dot={{
															fill: chartConfig[meterType]?.color,
														}}
														activeDot={{
															r: 6,
														}}
													/>
												))}
											</LineChart>
										</ChartContainer>
									</CardContent>
								</Card>
							)}
						</TabsContent>

						<TabsContent value="charts" className="space-y-6">
							<Card>
								<CardHeader>
									<CardTitle>Detailed Usage Charts</CardTitle>
									<CardDescription>
										Interactive visualization of your property's utility usage
									</CardDescription>
								</CardHeader>
								<CardContent>
									{chartDataByMonth.length > 0 ? (
										<ChartContainer config={chartConfig} className="min-h-[400px]">
											<LineChart
												accessibilityLayer
												data={chartDataByMonth}
												margin={{ left: 12, right: 12 }}
											>
												<CartesianGrid vertical={false} />
												<XAxis
													dataKey="date"
													tickLine={false}
													axisLine={false}
													tickMargin={8}
													tickFormatter={(value) => value.slice(0, 3)}
												/>
												<ChartTooltip cursor={false} content={<CustomChartTooltip />} />
												{selectedMeterTypes.map((meterType) => (
													<Line
														key={meterType}
														dataKey={meterType}
														type="monotone"
														stroke={chartConfig[meterType]?.color}
														strokeWidth={2}
														dot={{
															fill: chartConfig[meterType]?.color,
														}}
														activeDot={{
															r: 6,
														}}
													/>
												))}
											</LineChart>
										</ChartContainer>
									) : (
										<div className="text-center py-8 text-muted-foreground">
											No chart data available. Select meter types above to view usage trends.
										</div>
									)}
								</CardContent>
							</Card>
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