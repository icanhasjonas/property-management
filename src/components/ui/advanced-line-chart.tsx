'use client'

import { Activity, TrendingUp } from 'lucide-react'
import React from 'react'
import { CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from 'recharts'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { type ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/line-charts-9'

// Generic data point interface
export interface ChartDataPoint {
	[key: string]: any
	date?: string
	name?: string
	time?: string
}

// Extended chart configuration interface
export interface AdvancedChartConfig extends ChartConfig {
	[key: string]: {
		label: string
		color: string
		unit?: string
		icon?: React.ComponentType<any>
	}
}

// Main props interface
export interface AdvancedLineChartProps {
	data: ChartDataPoint[]
	config: AdvancedChartConfig
	selectedKeys: string[]
	title?: string
	description?: string
	showCard?: boolean
	showHeader?: boolean
	showStats?: boolean
	height?: number
	dateKey?: string
	primaryKey?: string
	formatValue?: (value: number, key: string) => string
	formatTooltipValue?: (value: number, key: string) => string
	onDataPointClick?: (data: ChartDataPoint, key: string) => void
	className?: string
	enableInteractions?: boolean
	highlightThreshold?: number
}

// Default value formatter
const defaultFormatValue = (value: number, key: string, config: AdvancedChartConfig): string => {
	const unit = config[key]?.unit || ''
	return `${value.toLocaleString()} ${unit}`.trim()
}

// Calculate statistics from data
function calculateStats(data: ChartDataPoint[], selectedKeys: string[]) {
	if (data.length === 0) return null

	const stats: Record<
		string,
		{
			current: number
			total: number
			high: number
			low: number
			avg: number
			trend: 'up' | 'down' | 'stable'
			change: number
		}
	> = {}

	selectedKeys.forEach(key => {
		const values = data.map(d => Number(d[key])).filter(v => !isNaN(v) && v !== null)
		if (values.length > 0) {
			const current = values[values.length - 1] || 0
			const previous = values[values.length - 2] || current
			const trend = current > previous ? 'up' : current < previous ? 'down' : 'stable'
			const change = previous !== 0 ? ((current - previous) / previous) * 100 : 0

			stats[key] = {
				current,
				total: values.reduce((sum, val) => sum + val, 0),
				high: Math.max(...values),
				low: Math.min(...values),
				avg: values.reduce((sum, val) => sum + val, 0) / values.length,
				trend,
				change,
			}
		}
	})

	return stats
}

// Custom Tooltip Component
interface TooltipProps {
	active?: boolean
	payload?: Array<{
		payload: ChartDataPoint
		dataKey: string
		value: number
		color: string
	}>
	label?: string
	config: AdvancedChartConfig
	formatTooltipValue?: (value: number, key: string) => string
}

const CustomTooltip = ({ active, payload, label, config, formatTooltipValue }: TooltipProps) => {
	if (active && payload && payload.length) {
		const dataPoint = payload[0]?.payload
		const timeInfo = dataPoint?.time ? ` at ${dataPoint.time}` : ''

		return (
			<div className="bg-popover border border-border rounded-lg p-3 shadow-lg min-w-[200px]">
				<div className="text-sm text-muted-foreground mb-2">
					{label}
					{timeInfo}
				</div>
				<div className="space-y-1">
					{payload.map((entry, index) => {
						const key = entry.dataKey
						const value = entry.value
						const formattedValue = formatTooltipValue
							? formatTooltipValue(value, key)
							: defaultFormatValue(value, key, config)

						return (
							<div key={index} className="flex items-center justify-between gap-8 text-sm">
								<div className="flex items-center gap-2">
									<div className="w-3 h-3 rounded-full" style={{ backgroundColor: entry.color }} />
									<span className="text-popover-foreground">{config[key]?.label || key}</span>
								</div>
								<div className="flex items-center gap-1 font-mono">
									<span className="font-medium">{formattedValue}</span>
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

// Main AdvancedLineChart Component
export default function AdvancedLineChart({
	data,
	config,
	selectedKeys,
	title = 'Data Analysis',
	description = 'Advanced data visualization with detailed metrics',
	showCard = true,
	showHeader = true,
	showStats = true,
	height = 96, // h-96 = 384px
	dateKey = 'date',
	primaryKey,
	formatValue,
	formatTooltipValue,
	onDataPointClick,
	className = '',
	enableInteractions = true,
	highlightThreshold = 0.3,
}: AdvancedLineChartProps) {
	const stats = calculateStats(data, selectedKeys)
	const actualPrimaryKey = primaryKey || selectedKeys[0]
	const primaryStats = stats?.[actualPrimaryKey]

	// Find peak value point for reference line
	let peakPoint = null
	if (primaryStats && data.length > 0 && enableInteractions) {
		const peakValue = primaryStats.high
		peakPoint = data.find(d => Number(d[actualPrimaryKey]) === peakValue)
	}

	// Empty state
	if (!data.length || !selectedKeys.length) {
		const content = (
			<div className="text-center py-8 text-muted-foreground">
				<Activity className="w-8 h-8 mx-auto mb-2 opacity-50" />
				<p>No data available for visualization</p>
			</div>
		)

		return showCard ? (
			<Card className="w-full">
				<CardContent>{content}</CardContent>
			</Card>
		) : (
			content
		)
	}

	// Chart content
	const chartContent = (
		<div className="flex flex-col items-stretch gap-5">
			{/* Header with stats */}
			{showHeader && showStats && primaryStats && (
				<div className="mb-5">
					<h1 className="text-base text-muted-foreground font-medium mb-1">{title}</h1>
					<div className="flex flex-wrap items-baseline gap-1.5 sm:gap-3.5">
						<span className="text-4xl font-bold">
							{formatValue
								? formatValue(primaryStats.total, actualPrimaryKey)
								: defaultFormatValue(primaryStats.total, actualPrimaryKey, config)}
						</span>
						<div className="flex items-center gap-1">
							{config[actualPrimaryKey]?.icon ? (
								React.createElement(config[actualPrimaryKey].icon, {
									className: `w-4 h-4 ${
										primaryStats.trend === 'up'
											? 'text-green-600'
											: primaryStats.trend === 'down'
												? 'text-red-600'
												: 'text-blue-600'
									}`,
								})
							) : (
								<Activity
									className={`w-4 h-4 ${
										primaryStats.trend === 'up'
											? 'text-green-600'
											: primaryStats.trend === 'down'
												? 'text-red-600'
												: 'text-blue-600'
									}`}
								/>
							)}
							<span
								className={`font-medium ${
									primaryStats.trend === 'up'
										? 'text-green-600'
										: primaryStats.trend === 'down'
											? 'text-red-600'
											: 'text-blue-600'
								}`}
							>
								{primaryStats.change !== 0 && (
									<>
										{primaryStats.change > 0 ? '+' : ''}
										{primaryStats.change.toFixed(1)}%
									</>
								)}
								{primaryStats.change === 0 && 'Stable'}
							</span>
							<span className="text-muted-foreground font-normal">
								{primaryStats.trend === 'stable' ? 'No change' : 'Total trend'}
							</span>
						</div>
					</div>
				</div>
			)}

			<div className="grow">
				{/* Quick Stats Row */}
				{showStats && primaryStats && (
					<div className="flex items-center justify-between flex-wrap gap-2.5 text-sm mb-2.5">
						{/* Current Value */}
						<div className="flex items-center gap-6">
							<div className="flex items-center gap-2">
								<span className="text-muted-foreground">Latest:</span>
								<span className="font-semibold">
									{formatValue
										? formatValue(primaryStats.current, actualPrimaryKey)
										: defaultFormatValue(primaryStats.current, actualPrimaryKey, config)}
								</span>
								<div className="flex items-center gap-1">
									<TrendingUp
										className={`w-3 h-3 ${
											primaryStats.trend === 'up'
												? 'text-green-500'
												: primaryStats.trend === 'down'
													? 'text-red-500 rotate-180'
													: 'text-gray-500'
										}`}
									/>
									<span
										className={`text-xs ${
											primaryStats.trend === 'up'
												? 'text-green-500'
												: primaryStats.trend === 'down'
													? 'text-red-500'
													: 'text-gray-500'
										}`}
									>
										{primaryStats.trend}
									</span>
								</div>
							</div>
						</div>

						{/* Peak/Low/Average Stats */}
						<div className="flex items-center gap-6 text-muted-foreground">
							<span>
								Peak:{' '}
								<span className="text-orange-600 font-medium">
									{formatValue
										? formatValue(primaryStats.high, actualPrimaryKey)
										: defaultFormatValue(primaryStats.high, actualPrimaryKey, config)}
								</span>
							</span>
							<span>
								Low:{' '}
								<span className="text-green-600 font-medium">
									{formatValue
										? formatValue(primaryStats.low, actualPrimaryKey)
										: defaultFormatValue(primaryStats.low, actualPrimaryKey, config)}
								</span>
							</span>
							<span>
								Avg:{' '}
								<span className="text-blue-600 font-medium">
									{formatValue
										? formatValue(primaryStats.avg, actualPrimaryKey)
										: defaultFormatValue(primaryStats.avg, actualPrimaryKey, config)}
								</span>
							</span>
						</div>
					</div>
				)}

				{/* Chart */}
				<ChartContainer
					config={config}
					className={`h-${height} w-full [&_.recharts-curve.recharts-tooltip-cursor]:stroke-initial ${className}`}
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
							{selectedKeys.map(key => (
								<linearGradient key={`gradient-${key}`} id={`gradient-${key}`} x1="0" y1="0" x2="0" y2="1">
									<stop offset="0%" stopColor={config[key]?.color || '#3b82f6'} stopOpacity={0.1} />
									<stop offset="100%" stopColor={config[key]?.color || '#3b82f6'} stopOpacity={0} />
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

						{/* Highlight peak point */}
						{peakPoint && (
							<ReferenceLine
								x={peakPoint[dateKey]}
								stroke={config[actualPrimaryKey]?.color || '#3b82f6'}
								strokeDasharray="4 4"
								strokeWidth={1}
							/>
						)}

						<XAxis
							dataKey={dateKey}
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
							tickFormatter={value => Number(value).toFixed(0)}
							tickMargin={15}
						/>

						<ChartTooltip
							content={props => <CustomTooltip {...props} config={config} formatTooltipValue={formatTooltipValue} />}
							cursor={{ strokeDasharray: '3 3', stroke: 'var(--muted-foreground)', strokeOpacity: 0.5 }}
						/>

						{selectedKeys.map((key, index) => (
							<Line
								key={key}
								type="monotone"
								dataKey={key}
								stroke={config[key]?.color || '#3b82f6'}
								strokeWidth={index === 0 ? 3 : 2}
								filter={index === 0 ? 'url(#lineShadow)' : undefined}
								strokeDasharray={index > 0 ? '5 5' : undefined}
								dot={props => {
									if (!enableInteractions) return <g key={`dot-${key}-${props.payload?.[dateKey]}`} />

									const { cx, cy, payload } = props
									const value = payload?.[key]
									const keyStats = stats?.[key]

									// Highlight peak, low, or unusual readings
									if (
										keyStats &&
										(value === keyStats.high ||
											value === keyStats.low ||
											Math.abs(value - keyStats.avg) > keyStats.avg * highlightThreshold)
									) {
										return (
											<circle
												key={`dot-${key}-${payload?.[dateKey]}`}
												cx={cx}
												cy={cy}
												r={6}
												fill={config[key]?.color || '#3b82f6'}
												stroke="white"
												strokeWidth={2}
												filter="url(#dotShadow)"
												style={{ cursor: onDataPointClick ? 'pointer' : 'default' }}
												onClick={onDataPointClick ? () => onDataPointClick(payload, key) : undefined}
											/>
										)
									}

									return <g key={`dot-${key}-${payload?.[dateKey]}`} /> // Return empty group for other points
								}}
								activeDot={{
									r: 6,
									fill: config[key]?.color || '#3b82f6',
									stroke: 'white',
									strokeWidth: 2,
									filter: 'url(#dotShadow)',
								}}
							/>
						))}
					</ComposedChart>
				</ChartContainer>
			</div>
		</div>
	)

	// Return with or without card wrapper
	if (showCard) {
		return (
			<Card className="w-full">
				{showHeader && !showStats && (
					<CardHeader>
						<CardTitle>{title}</CardTitle>
						{description && <CardDescription>{description}</CardDescription>}
					</CardHeader>
				)}
				<CardContent className={showHeader && showStats ? 'flex flex-col items-stretch gap-5' : ''}>
					{chartContent}
				</CardContent>
			</Card>
		)
	}

	return <div className="w-full">{chartContent}</div>
}

// Export additional types and utilities
export { calculateStats, defaultFormatValue }
export type { TooltipProps, ChartDataPoint, AdvancedChartConfig }
