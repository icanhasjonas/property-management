import React from 'react'
import { CartesianGrid, Line, LineChart, XAxis } from 'recharts'
import { PageWrapper } from '../../layout/page-wrapper'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../../ui/card'
import {
	ChartConfig,
	ChartContainer,
	ChartTooltip,
	ChartTooltipContent,
} from '../../ui/chart'
import { BarChart3 } from 'lucide-react'

// Simple test data
const testData1 = [
	{ month: "Jan", desktop: 186 },
	{ month: "Feb", desktop: 305 },
	{ month: "Mar", desktop: 237 },
	{ month: "Apr", desktop: 173 },
	{ month: "May", desktop: 209 },
	{ month: "Jun", desktop: 214 },
]

const testData2 = [
	{ date: "Jan", water_main: 15, electricity_main: 800 },
	{ date: "Feb", water_main: 18, electricity_main: 850 },
	{ date: "Mar", water_main: 20, electricity_main: 900 },
	{ date: "Apr", water_main: 16, electricity_main: 820 },
	{ date: "May", water_main: 22, electricity_main: 950 },
]

const basicConfig = {
	desktop: {
		label: "Desktop",
		color: "#2563eb",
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

export const displayName = 'Debug Charts Page'
export const description = 'A page to test and debug various chart components and configurations'
export const icon = BarChart3

export default function DebugChartsPage() {
	return (
		<PageWrapper title="Debug Charts">
			<div className="space-y-8">

				{/* Test 1: Basic shadcn example */}
				<Card>
					<CardHeader>
						<CardTitle>Test 1: Basic Shadcn Example</CardTitle>
						<CardDescription>Single line chart with simple data</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig}>
							<LineChart
								accessibilityLayer
								data={testData1}
								margin={{ left: 12, right: 12 }}
							>
								<CartesianGrid vertical={false} />
								<XAxis
									dataKey="month"
									tickLine={false}
									axisLine={false}
									tickMargin={8}
									tickFormatter={(value) => value.slice(0, 3)}
								/>
								<ChartTooltip
									cursor={false}
									content={<ChartTooltipContent hideLabel />}
								/>
								<Line
									dataKey="desktop"
									type="monotone"
									stroke="var(--color-desktop)"
									strokeWidth={2}
									dot={{
										fill: "var(--color-desktop)",
									}}
									activeDot={{
										r: 6,
									}}
								/>
							</LineChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* Test 2: Multiple lines with our data structure */}
				<Card>
					<CardHeader>
						<CardTitle>Test 2: Multiple Lines (Our Data Structure)</CardTitle>
						<CardDescription>Multiple meter types like our usage tracking</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={meterConfig}>
							<LineChart
								accessibilityLayer
								data={testData2}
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
								<ChartTooltip
									cursor={false}
									content={<ChartTooltipContent />}
								/>
								<Line
									dataKey="water_main"
									type="monotone"
									stroke="var(--color-water-main)"
									strokeWidth={2}
									dot={{
										fill: "var(--color-water-main)",
									}}
									activeDot={{ r: 6 }}
								/>
								<Line
									dataKey="electricity_main"
									type="monotone"
									stroke="var(--color-electricity-main)"
									strokeWidth={2}
									dot={{
										fill: "var(--color-electricity-main)",
									}}
									activeDot={{ r: 6 }}
								/>
							</LineChart>
						</ChartContainer>
					</CardContent>
				</Card>

				{/* Test 3: Raw recharts without ChartContainer */}
				<Card>
					<CardHeader>
						<CardTitle>Test 3: Raw Recharts (No ChartContainer)</CardTitle>
						<CardDescription>Direct recharts usage to isolate shadcn issues</CardDescription>
					</CardHeader>
					<CardContent>
						<div style={{ width: '100%', height: 300 }}>
							<LineChart
								width={600}
								height={300}
								data={testData1}
								margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
							>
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

				{/* Test 4: Minimal example */}
				<Card>
					<CardHeader>
						<CardTitle>Test 4: Absolute Minimal</CardTitle>
						<CardDescription>Simplest possible line chart</CardDescription>
					</CardHeader>
					<CardContent>
						<ChartContainer config={basicConfig} className="h-[200px]">
							<LineChart data={[{x: 1, y: 10}, {x: 2, y: 20}, {x: 3, y: 15}]}>
								<Line dataKey="y" stroke="#8884d8" />
							</LineChart>
						</ChartContainer>
					</CardContent>
				</Card>

			</div>
		</PageWrapper>
	)
}
