'use client'

import { Droplets, TrendingUp, Zap } from 'lucide-react'
import React from 'react'
import { CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from 'recharts'
import { Card, CardContent } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/line-charts-9'
import type { MeterType } from '../../lib/api/usage'

interface AdvancedUsageChartProps {
	data: Array<Record<string, any>>
	selectedMeterTypes: MeterType[]
	chartConfig: ChartConfig
	title?: string
	description?: string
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
			return 'units'
	}
}

// Helper function to get meter icon
function getMeterIcon(meterType: MeterType) {
	switch (meterType) {
		case 'water_main':
		case 'water_pool':
			return <Droplets className="w-4 h-4" />
		case 'electricity_main':
		case 'electricity_pool':
			return <Zap className="w-4 h-4" />
		default:
			return <Zap className="w-4 h-4" />
	}
}

// Helper function to get meter display name
function getMeterDisplayName(meterType: MeterType): string {
	switch (meterType) {
		case 'water_main':
			return 'Main Water'
		case 'water_pool':
			return 'Pool Water'
		case 'electricity_main':
			return 'Main Electricity'
		case 'electricity_pool':
			return 'Pool Electricity'
		default:
			return meterType.replace('_', ' ')
	}
}

// Calculate usage statistics from data
function calculateStats(data: Array<Record<string, any>>, selectedMeterTypes: MeterType[]) {
	if (data.length === 0) return null

	const stats: Record<string, { current: number; total: number; high: number; low: number; avg: number }> = {}

	selectedMeterTypes.forEach(meterType => {
		const values = data.map(d => d[meterType]).filter(v => typeof v === 'number' && !isNaN(v))
		if (values.length > 0) {
			stats[meterType] = {
				current: values[values.length - 1] || 0,
				total: values.reduce((sum, val) => sum + val, 0),
				high: Math.max(...values),
				low: Math.min(...values),
				avg: values.reduce((sum, val) => sum + val, 0) / values.length,
			}
		}
	})

	return stats
}

// Custom Tooltip
interface TooltipProps {
	active?: boolean
	payload?: Array<{
		payload: Record<string, any>
		dataKey: string
		value: number
		color: string
	}>
	label?: string
}

const CustomTooltip = ({
	active,
	payload,
	label,
	chartConfig,
	selectedMeterTypes,
}: TooltipProps & { chartConfig: ChartConfig; selectedMeterTypes: MeterType[] }) => {
	if (active && payload && payload.length) {
		return (
			<div className="bg-popover border border-border rounded-lg p-3 shadow-lg min-w-[200px]">
				<div className="text-sm text-muted-foreground mb-2">{label}</div>
				<div className="space-y-1">
					{payload.map((entry, index) => {
						const meterType = entry.dataKey as MeterType
						const unit = getMeterUnit(meterType)
						const value = typeof entry.value === 'number' ? entry.value.toLocaleString() : entry.value

						return (
							<div key={index} className="flex items-center justify-between gap-8 text-sm">
								<div className="flex items-center gap-2">
									<div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
									<span className="text-popover-foreground">
										{chartConfig[meterType]?.label || getMeterDisplayName(meterType)}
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

export default function AdvancedUsageChart({
	data,
	selectedMeterTypes,
	chartConfig,
	title = 'Usage Analysis',
	description = 'Advanced utility usage tracking with detailed metrics',
}: AdvancedUsageChartProps) {
	const stats = calculateStats(data, selectedMeterTypes)

	// Get primary meter type for main display
	const primaryMeterType = selectedMeterTypes[0]
	const primaryStats = stats?.[primaryMeterType]
	const primaryUnit = primaryMeterType ? getMeterUnit(primaryMeterType) : ''
	const primaryIcon = primaryMeterType ? getMeterIcon(primaryMeterType) : <Zap className="w-4 h-4" />

	// Find peak usage point for reference line
	let peakPoint = null
	if (primaryStats && data.length > 0) {
		const peakValue = primaryStats.high
		peakPoint = data.find(d => d[primaryMeterType] === peakValue)
	}

	if (!stats || selectedMeterTypes.length === 0) {
		return (
			<Card className="w-full">
				<CardContent className="text-center py-8">
					<p className="text-muted-foreground">Select meter types to view usage analytics</p>
				</CardContent>
			</Card>
		)
	}

	return (
		<Card className="w-full">
			<CardContent className="flex flex-col items-stretch gap-5">
				{/* Header */}
				<div className="mb-5">
					<h1 className="text-base text-muted-foreground font-medium mb-1">{title}</h1>
					{primaryStats && (
						<div className="flex flex-wrap items-baseline gap-1.5 sm:gap-3.5">
							<span className="text-4xl font-bold">
								{primaryStats.total.toLocaleString()} {primaryUnit}
							</span>
							<div className="flex items-center gap-1 text-blue-600">
								{primaryIcon}
								<span className="font-medium">Total Usage</span>
								<span className="text-muted-foreground font-normal">Last {data.length} months</span>
							</div>
						</div>
					)}
				</div>

				<div className="grow">
					{/* Stats Row */}
					<div className="flex items-center justify-between flex-wrap gap-2.5 text-sm mb-2.5">
						{/* Current Usage */}
						{primaryStats && (
							<div className="flex items-center gap-6">
								<div className="flex items-center gap-2">
									<span className="text-muted-foreground">Latest Reading:</span>
									<span className="font-semibold">
										{primaryStats.current} {primaryUnit}
									</span>
									<div className="flex items-center gap-1 text-blue-600">
										<TrendingUp className="w-3 h-3" />
										<span>Current</span>
									</div>
								</div>
							</div>
						)}

						{/* Usage Stats */}
						{primaryStats && (
							<div className="flex items-center gap-6 text-muted-foreground">
								<span>
									Peak:{' '}
									<span className="text-orange-600 font-medium">
										{primaryStats.high.toFixed(1)} {primaryUnit}
									</span>
								</span>
								<span>
									Low:{' '}
									<span className="text-green-600 font-medium">
										{primaryStats.low.toFixed(1)} {primaryUnit}
									</span>
								</span>
								<span>
									Avg:{' '}
									<span className="text-blue-600 font-medium">
										{primaryStats.avg.toFixed(1)} {primaryUnit}
									</span>
								</span>
							</div>
						)}
					</div>

					{/* Chart */}
					<ChartContainer
						config={chartConfig}
						className="h-96 w-full [&_.recharts-curve.recharts-tooltip-cursor]:stroke-initial"
					>
						<ComposedChart
							data={data}
							margin={{
								top: 20,
								right: 10,
								left: 5,
								bottom: 20,
							}}
						>
							<defs>
								{selectedMeterTypes.map(meterType => (
									<linearGradient
										key={`gradient-${meterType}`}
										id={`gradient-${meterType}`}
										x1="0"
										y1="0"
										x2="0"
										y2="1"
									>
										<stop offset="0%" stopColor={chartConfig[meterType]?.color || '#3b82f6'} stopOpacity={0.1} />
										<stop offset="100%" stopColor={chartConfig[meterType]?.color || '#3b82f6'} stopOpacity={0} />
									</linearGradient>
								))}
								<pattern id="dotGrid" x="0" y="0" width="20" height="20" patternUnits="userSpaceOnUse">
									<circle cx="10" cy="10" r="1" fill="var(--input)" fillOpacity="0.3" />
								</pattern>
								<filter id="dotShadow" x="-50%" y="-50%" width="200%" height="200%">
									<feDropShadow dx="2" dy="3" stdDeviation="3" floodColor="rgba(0,0,0,0.8)" />
								</filter>
								<filter id="lineShadow" x="-100%" y="-100%" width="300%" height="300%">
									<feDropShadow dx="4" dy="6" stdDeviation="25" floodColor="rgba(59, 130, 246, 0.9)" />
								</filter>
							</defs>

							<rect x="0" y="0" width="100%" height="100%" fill="url(#dotGrid)" style={{ pointerEvents: 'none' }} />

							<CartesianGrid
								strokeDasharray="4 8"
								stroke="var(--input)"
								strokeOpacity={1}
								horizontal={true}
								vertical={false}
							/>

							{/* Highlight peak usage point */}
							{peakPoint && (
								<ReferenceLine
									x={peakPoint.date}
									stroke={chartConfig[primaryMeterType]?.color || '#3b82f6'}
									strokeDasharray="4 4"
									strokeWidth={1}
								/>
							)}

							<XAxis
								dataKey="date"
								axisLine={false}
								tickLine={false}
								tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
								tickMargin={15}
								interval="preserveStartEnd"
								tickCount={5}
								tickFormatter={value => value?.toString().slice(0, 3) || value}
							/>

							<YAxis
								axisLine={false}
								tickLine={false}
								tick={{ fontSize: 12, fill: 'var(--muted-foreground)' }}
								tickFormatter={value => `${Number(value).toFixed(0)}`}
								tickMargin={15}
							/>

							<ChartTooltip
								content={props => (
									<CustomTooltip {...props} chartConfig={chartConfig} selectedMeterTypes={selectedMeterTypes} />
								)}
								cursor={{ strokeDasharray: '3 3', stroke: 'var(--muted-foreground)', strokeOpacity: 0.5 }}
							/>

							{selectedMeterTypes.map((meterType, index) => (
								<Line
									key={meterType}
									type="monotone"
									dataKey={meterType}
									stroke={chartConfig[meterType]?.color || '#3b82f6'}
									strokeWidth={index === 0 ? 3 : 2}
									filter={index === 0 ? 'url(#lineShadow)' : undefined}
									strokeDasharray={index > 0 ? '5 5' : undefined}
									dot={props => {
										const { cx, cy, payload } = props
										const value = payload?.[meterType]
										const meterStats = stats[meterType]

										// Highlight peak, low, or unusual readings
										if (
											meterStats &&
											(value === meterStats.high ||
												value === meterStats.low ||
												Math.abs(value - meterStats.avg) > meterStats.avg * 0.3)
										) {
											return (
												<circle
													key={`dot-${meterType}-${payload?.date}`}
													cx={cx}
													cy={cy}
													r={6}
													fill={chartConfig[meterType]?.color || '#3b82f6'}
													stroke="white"
													strokeWidth={2}
													filter="url(#dotShadow)"
												/>
											)
										}

										return <g key={`dot-${meterType}-${payload?.date}`} /> // Return empty group for other points
									}}
									activeDot={{
										r: 6,
										fill: chartConfig[meterType]?.color || '#3b82f6',
										stroke: 'white',
										strokeWidth: 2,
										filter: 'url(#dotShadow)',
									}}
								/>
							))}
						</ComposedChart>
					</ChartContainer>
				</div>
			</CardContent>
		</Card>
	)
}
