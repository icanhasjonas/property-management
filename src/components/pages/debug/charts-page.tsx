import {
	Activity,
	AlertTriangle,
	BarChart3,
	Database,
	LineChart as LineChartIcon,
	PieChart as PieChartIcon,
	Shield,
	TrendingUp,
	Zap,
} from 'lucide-react'
import {
	Area,
	AreaChart,
	Bar,
	BarChart,
	CartesianGrid,
	Cell,
	Legend,
	Line,
	LineChart,
	Pie,
	PieChart,
	PolarAngleAxis,
	PolarGrid,
	PolarRadiusAxis,
	Radar,
	RadarChart,
	RadialBar,
	RadialBarChart,
	ResponsiveContainer,
	XAxis,
	YAxis,
} from 'recharts'
import { PageWrapper } from '../../layout/page-wrapper'
import IncidentReportCard from '../../ui/area-chart-1'
import DetailedStackedIncidentChart from '../../ui/area-chart-2'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from '../../ui/chart'
import GlowingLineChart from '../../ui/glowing-line-chart'
import IncidentBarReportCard from '../../ui/incident-bar-chart'
import PortfolioChart from '../../ui/portfolio-chart'
import RainbowGradientLineChart from '../../ui/rainbow-gradient-line-chart'
import IncreaseSizePieChart from '../../ui/sized-pie-chart'
import UsageChart from '../../ui/usage-chart'

// biome-ignore lint/correctness/useUniqueElementIds: Debug page - hardcoded IDs acceptable for development tools
// biome-ignore lint/suspicious/noArrayIndexKey: Debug page - static demo data doesn't need stable keys
// Simple test data
const testData1 = [
	{ month: 'Jan', desktop: 186 },
	{ month: 'Feb', desktop: 305 },
	{ month: 'Mar', desktop: 237 },
	{ month: 'Apr', desktop: 173 },
	{ month: 'May', desktop: 209 },
	{ month: 'Jun', desktop: 214 },
]

const testData2 = [
	{ date: 'Jan', water_main: 15, electricity_main: 800 },
	{ date: 'Feb', water_main: 18, electricity_main: 850 },
	{ date: 'Mar', water_main: 20, electricity_main: 900 },
	{ date: 'Apr', water_main: 16, electricity_main: 820 },
	{ date: 'May', water_main: 22, electricity_main: 950 },
]

const basicConfig = {
	desktop: {
		label: 'Desktop',
		color: '#2563eb',
	},
} satisfies ChartConfig

const meterConfig = {
	water_main: {
		label: 'Main Water',
		color: 'hsl(210, 100%, 60%)',
	},
	electricity_main: {
		label: 'Main Electricity',
		color: 'hsl(45, 100%, 60%)',
	},
} satisfies ChartConfig

// Extended data for different chart types
const pieData = [
	{ name: 'Water', value: 85, fill: 'hsl(210, 100%, 60%)' },
	{ name: 'Electricity', value: 4200, fill: 'hsl(45, 100%, 60%)' },
	{ name: 'Gas', value: 300, fill: 'hsl(120, 70%, 50%)' },
	{ name: 'Internet', value: 50, fill: 'hsl(280, 80%, 60%)' },
]

const radarData = [
	{ subject: 'Water', A: 120, B: 110, fullMark: 150 },
	{ subject: 'Electric', A: 98, B: 130, fullMark: 150 },
	{ subject: 'Gas', A: 86, B: 130, fullMark: 150 },
	{ subject: 'Internet', A: 99, B: 100, fullMark: 150 },
	{ subject: 'Waste', A: 85, B: 90, fullMark: 150 },
	{ subject: 'Maint', A: 65, B: 85, fullMark: 150 },
]

const gradientData = [
	{ name: 'Jan', usage: 400, target: 300 },
	{ name: 'Feb', usage: 300, target: 350 },
	{ name: 'Mar', usage: 500, target: 400 },
	{ name: 'Apr', usage: 280, target: 380 },
	{ name: 'May', usage: 590, target: 420 },
	{ name: 'Jun', usage: 320, target: 400 },
]

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d']

export const displayName = 'Debug Charts Page'
export const description = 'A page to test and debug various chart components and configurations'
export const icon = BarChart3

export default function DebugChartsPage() {
	return (
		<PageWrapper title="Debug Charts">
			<div className="space-y-8">
				{/* 1. Basic Line Chart - Shadcn Implementation */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<TrendingUp className="h-5 w-5" />
							Basic Line Chart (Shadcn)
						</CardTitle>
						<CardDescription>Simple single-line chart using standard shadcn/ui components</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig}>
							<LineChart accessibilityLayer data={testData1} margin={{ left: 12, right: 12 }}>
								<CartesianGrid vertical={false} />
								<XAxis
									dataKey="month"
									tickLine={false}
									axisLine={false}
									tickMargin={8}
									tickFormatter={value => value.slice(0, 3)}
								/>
								<ChartTooltip cursor={false} content={<ChartTooltipContent hideLabel />} />
								<Line
									dataKey="desktop"
									type="monotone"
									stroke="var(--color-desktop)"
									strokeWidth={2}
									dot={{
										fill: 'var(--color-desktop)',
									}}
									activeDot={{
										r: 6,
									}}
								/>
							</LineChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 3. Raw Recharts Implementation */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<LineChartIcon className="h-5 w-5" />
							Raw Recharts (No ChartContainer)
						</CardTitle>
						<CardDescription>Direct recharts usage without shadcn wrapper for performance comparison</CardDescription>
					</CardHeader>
					<CardContent>
						<div style={{ width: '100%', height: 300 }}>
							<LineChart width={600} height={300} data={testData1} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
								<CartesianGrid strokeDasharray="3 3" />
								<XAxis dataKey="month" />
								<Line
									type="monotone"
									dataKey="desktop"
									stroke="#8884d8"
									strokeWidth={2}
									dot={{ fill: '#8884d8', r: 4 }}
								/>
							</LineChart>
						</div>
					</CardContent>
				</Card>

				{/* 4. Gradient Area Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<TrendingUp className="h-5 w-5" />
							Gradient Area Chart (Dual Fill)
						</CardTitle>
						<CardDescription>Gradient-filled area chart with dual data series and smooth transitions</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig} className="h-[300px]">
							<AreaChart data={gradientData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
								<defs>
									<linearGradient id="colorUsage" x1="0" y1="0" x2="0" y2="1">
										<stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
										<stop offset="95%" stopColor="#8884d8" stopOpacity={0.1} />
									</linearGradient>
									<linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
										<stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8} />
										<stop offset="95%" stopColor="#82ca9d" stopOpacity={0.1} />
									</linearGradient>
								</defs>
								<XAxis dataKey="name" axisLine={false} tickLine={false} />
								<YAxis axisLine={false} tickLine={false} />
								<CartesianGrid strokeDasharray="3 3" opacity={0.3} />
								<ChartTooltip content={<ChartTooltipContent />} />
								<Area type="monotone" dataKey="usage" stroke="#8884d8" fillOpacity={1} fill="url(#colorUsage)" />
								<Area type="monotone" dataKey="target" stroke="#82ca9d" fillOpacity={1} fill="url(#colorTarget)" />
							</AreaChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 5. Modern Bar Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<BarChart3 className="h-5 w-5" />
							Modern Bar Chart (Vertical)
						</CardTitle>
						<CardDescription>Sleek vertical bars with rounded corners and hover effects</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig} className="h-[300px]">
							<BarChart data={testData1} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
								<CartesianGrid strokeDasharray="3 3" opacity={0.3} />
								<XAxis dataKey="month" axisLine={false} tickLine={false} />
								<YAxis axisLine={false} tickLine={false} />
								<ChartTooltip content={<ChartTooltipContent />} />
								<Bar dataKey="desktop" fill="var(--color-desktop)" radius={[4, 4, 0, 0]} />
							</BarChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 6. Pie Chart with Labels */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Activity className="h-5 w-5" />
							Pie Chart (Service Distribution)
						</CardTitle>
						<CardDescription>Interactive pie chart with percentage labels and service breakdown</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig} className="h-[300px]">
							<PieChart>
								<Pie
									data={pieData}
									cx="50%"
									cy="50%"
									labelLine={false}
									label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
									outerRadius={80}
									fill="#8884d8"
									dataKey="value"
								>
									{/* biome-ignore lint/suspicious/noArrayIndexKey: Debug page - static chart cells for demonstration */}
									{pieData.map((_entry, index) => (
										<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
									))}
								</Pie>
								<ChartTooltip content={<ChartTooltipContent />} />
							</PieChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 7. Stacked Bar Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<BarChart3 className="h-5 w-5" />
							Stacked Bar Chart (Utility Usage)
						</CardTitle>
						<CardDescription>Stacked bars comparing water and electricity usage over time</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={meterConfig} className="h-[300px]">
							<BarChart data={testData2} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
								<CartesianGrid strokeDasharray="3 3" opacity={0.3} />
								<XAxis dataKey="date" axisLine={false} tickLine={false} />
								<YAxis axisLine={false} tickLine={false} />
								<ChartTooltip content={<ChartTooltipContent />} />
								<Legend />
								<Bar dataKey="water_main" stackId="a" fill="var(--color-water-main)" radius={[0, 0, 4, 4]} />
								<Bar
									dataKey="electricity_main"
									stackId="a"
									fill="var(--color-electricity-main)"
									radius={[4, 4, 0, 0]}
								/>
							</BarChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 8. Radar Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Zap className="h-5 w-5" />
							Radar Chart (Performance Analysis)
						</CardTitle>
						<CardDescription>Multi-dimensional radar chart for performance metrics comparison</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig} className="h-[400px]">
							<RadarChart data={radarData}>
								<PolarGrid />
								<PolarAngleAxis dataKey="subject" />
								<PolarRadiusAxis />
								<Radar name="Current" dataKey="A" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
								<Radar name="Target" dataKey="B" stroke="#82ca9d" fill="#82ca9d" fillOpacity={0.6} />
								<ChartTooltip content={<ChartTooltipContent />} />
								<Legend />
							</RadarChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 9. Radial Bar Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Activity className="h-5 w-5" />
							Radial Bar Chart (Service Efficiency)
						</CardTitle>
						<CardDescription>Circular progress bars showing service efficiency metrics</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig} className="h-[300px]">
							<RadialBarChart cx="50%" cy="50%" innerRadius="10%" outerRadius="80%" data={pieData}>
								<RadialBar label={{ position: 'insideStart', fill: '#fff' }} background dataKey="value">
									{/* biome-ignore lint/suspicious/noArrayIndexKey: Debug page - static chart cells for demonstration */}
									{pieData.map((_entry, index) => (
										<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
									))}
								</RadialBar>
								<ChartTooltip content={<ChartTooltipContent />} />
							</RadialBarChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 10. Enhanced Line Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<TrendingUp className="h-5 w-5" />
							Enhanced Line Chart (Smooth Trends)
						</CardTitle>
						<CardDescription>Smooth curved lines with animated dots and dashed patterns</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={meterConfig} className="h-[300px]">
							<LineChart data={testData2} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
								<CartesianGrid strokeDasharray="3 3" opacity={0.3} />
								<XAxis dataKey="date" axisLine={false} tickLine={false} />
								<YAxis axisLine={false} tickLine={false} />
								<ChartTooltip content={<ChartTooltipContent />} />
								<Line
									type="monotone"
									dataKey="water_main"
									stroke="var(--color-water-main)"
									strokeWidth={3}
									dot={{ r: 6, fill: 'var(--color-water-main)' }}
									activeDot={{ r: 8, stroke: 'var(--color-water-main)', strokeWidth: 2, fill: '#fff' }}
								/>
								<Line
									type="monotone"
									dataKey="electricity_main"
									stroke="var(--color-electricity-main)"
									strokeWidth={3}
									strokeDasharray="5 5"
									dot={{ r: 6, fill: 'var(--color-electricity-main)' }}
									activeDot={{ r: 8, stroke: 'var(--color-electricity-main)', strokeWidth: 2, fill: '#fff' }}
								/>
							</LineChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* 11. Combined Area Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<LineChartIcon className="h-5 w-5" />
							Combined Area Chart (Dual Gradients)
						</CardTitle>
						<CardDescription>Dual area chart with custom gradient fills using ResponsiveContainer</CardDescription>
					</CardHeader>
					<CardContent>
						<div className="h-[400px]">
							<ResponsiveContainer width="100%" height="100%">
								<AreaChart data={testData2}>
									<defs>
										<linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
											<stop offset="5%" stopColor="hsl(210, 100%, 60%)" stopOpacity={0.8} />
											<stop offset="95%" stopColor="hsl(210, 100%, 60%)" stopOpacity={0.1} />
										</linearGradient>
										<linearGradient id="colorElec" x1="0" y1="0" x2="0" y2="1">
											<stop offset="5%" stopColor="hsl(45, 100%, 60%)" stopOpacity={0.8} />
											<stop offset="95%" stopColor="hsl(45, 100%, 60%)" stopOpacity={0.1} />
										</linearGradient>
									</defs>
									<CartesianGrid strokeDasharray="3 3" opacity={0.2} />
									<XAxis dataKey="date" axisLine={false} tickLine={false} />
									<YAxis axisLine={false} tickLine={false} />
									<Area
										type="monotone"
										dataKey="water_main"
										stroke="hsl(210, 100%, 60%)"
										fillOpacity={1}
										fill="url(#colorWater)"
										strokeWidth={2}
									/>
									<Area
										type="monotone"
										dataKey="electricity_main"
										stroke="hsl(45, 100%, 60%)"
										fillOpacity={1}
										fill="url(#colorElec)"
										strokeWidth={2}
									/>
								</AreaChart>
							</ResponsiveContainer>
						</div>
					</CardContent>
				</Card>

				{/* 12. Advanced Financial Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<TrendingUp className="h-5 w-5" />
							Advanced Financial Chart (Portfolio)
						</CardTitle>
						<CardDescription>
							Professional portfolio tracking with SVG filters, shadows, and financial metrics
						</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<PortfolioChart />
					</CardContent>
				</Card>

				{/* 12b. Advanced Usage Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Zap className="h-5 w-5" />
							Advanced Usage Chart (Utility Tracking)
						</CardTitle>
						<CardDescription>
							Professional utility usage tracking with SVG filters, shadows, and usage metrics
						</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<UsageChart />
					</CardContent>
				</Card>

				{/* 13. Glowing Line Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Activity className="h-5 w-5" />
							Glowing Line Chart (SVG Effects)
						</CardTitle>
						<CardDescription>Dual-line chart with SVG glow filters and smooth bump interpolation</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<GlowingLineChart />
					</CardContent>
				</Card>

				{/* 14. Incident Report Area Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<AlertTriangle className="h-5 w-5" />
							Incident Report Area Chart (Reaviz)
						</CardTitle>
						<CardDescription>
							Time-based incident tracking with animated metrics and Reaviz area visualization
						</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<IncidentReportCard />
					</CardContent>
				</Card>

				{/* 15. Detailed Stacked Incident Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Shield className="h-5 w-5" />
							Detailed Stacked Incident Chart (Advanced Reaviz)
						</CardTitle>
						<CardDescription>
							Multi-layered incident analysis with stacked area charts and framer-motion animations
						</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<DetailedStackedIncidentChart />
					</CardContent>
				</Card>

				{/* 16. Rainbow Gradient Line Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Activity className="h-5 w-5" />
							Rainbow Gradient Line Chart (Magical)
						</CardTitle>
						<CardDescription>
							Stunning rainbow gradient line with glow effects and smooth bump interpolation
						</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<RainbowGradientLineChart />
					</CardContent>
				</Card>

				{/* 17. Incident Bar Report Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<Database className="h-5 w-5" />
							Incident Bar Report (Dark Theme)
						</CardTitle>
						<CardDescription>
							Professional incident report with Reaviz bar chart, animations, and metrics dashboard
						</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<IncidentBarReportCard />
					</CardContent>
				</Card>

				{/* 18. Progressive Size Pie Chart */}
				<Card>
					<CardHeader>
						<CardTitle className="flex items-center gap-2">
							<PieChartIcon className="h-5 w-5" />
							Progressive Size Pie Chart (Advanced)
						</CardTitle>
						<CardDescription>
							Multi-layered pie chart with progressive sizing rings and calculated positioning
						</CardDescription>
					</CardHeader>
					<CardContent className="p-0">
						<IncreaseSizePieChart />
					</CardContent>
				</Card>
			</div>
		</PageWrapper>
	)
}
