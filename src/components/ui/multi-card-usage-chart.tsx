'use client';

import React from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/line-charts-9';
import { TrendingUp, Activity, Droplets, Zap, Sun } from 'lucide-react';
import { CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from 'recharts';
import type { MeterType } from '../../lib/api/usage';

// Generic data point interface
export interface ChartDataPoint {
	[key: string]: any;
	date?: string;
	name?: string;
	time?: string;
}

// Extended chart configuration interface with meter-specific properties
export interface MeterChartConfig extends ChartConfig {
	[key: string]: {
		label: string;
		color: string;
		unit?: string;
		icon?: React.ComponentType<any>;
	};
}

// Main props interface
export interface MultiCardUsageChartProps {
	data: ChartDataPoint[];
	config: MeterChartConfig;
	selectedMeterTypes: MeterType[];
	title?: string;
	description?: string;
	dateKey?: string;
	formatValue?: (value: number, key: string) => string;
	formatTooltipValue?: (value: number, key: string) => string;
	onDataPointClick?: (data: ChartDataPoint, key: string) => void;
	className?: string;
}

// Helper function to get units for meter types
function getMeterUnit(meterType: MeterType): string {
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

// Helper function to get meter icon
function getMeterIcon(meterType: MeterType) {
	switch (meterType) {
		case 'water_main':
		case 'water_pool':
			return <Droplets className="w-5 h-5" />
		case 'electricity_main':
		case 'electricity_pool':
			return <Zap className="w-5 h-5" />
		case 'solar':
			return <Sun className="w-5 h-5" />
		default:
			return <Activity className="w-5 h-5" />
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
		case 'solar':
			return 'Solar Generation'
		default:
			return meterType.replace('_', ' ')
	}
}

// Calculate statistics for a specific meter type
function calculateMeterStats(data: ChartDataPoint[], meterType: string) {
	const values = data.map(d => Number(d[meterType])).filter(v => !isNaN(v) && v !== null);
	
	if (values.length === 0) return null;

	const current = values[values.length - 1] || 0;
	const previous = values[values.length - 2] || current;
	const trend = current > previous ? 'up' : current < previous ? 'down' : 'stable';
	const change = previous !== 0 ? ((current - previous) / previous) * 100 : 0;
	
	return {
		current,
		total: values.reduce((sum, val) => sum + val, 0),
		high: Math.max(...values),
		low: Math.min(...values),
		avg: values.reduce((sum, val) => sum + val, 0) / values.length,
		trend,
		change
	};
}

// Custom Tooltip Component
interface TooltipProps {
	active?: boolean;
	payload?: Array<{
		payload: ChartDataPoint;
		dataKey: string;
		value: number;
		color: string;
	}>;
	label?: string;
	meterType: MeterType;
	config: MeterChartConfig;
	formatTooltipValue?: (value: number, key: string) => string;
}

const CustomTooltip = ({ active, payload, label, meterType, config, formatTooltipValue }: TooltipProps) => {
	if (active && payload && payload.length) {
		const entry = payload[0];
		const value = entry.value;
		const unit = getMeterUnit(meterType);
		const formattedValue = formatTooltipValue 
			? formatTooltipValue(value, meterType) 
			: `${value.toLocaleString()} ${unit}`;
		
		return (
			<div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
				<div className="text-sm text-muted-foreground mb-1">{label}</div>
				<div className="flex items-center justify-between gap-4 text-sm">
					<div className="flex items-center gap-2">
						<div 
							className="w-3 h-3 rounded-full" 
							style={{ backgroundColor: entry.color }}
						/>
						<span className="text-popover-foreground">
							{config[meterType]?.label || getMeterDisplayName(meterType)}
						</span>
					</div>
					<div className="font-mono font-medium">{formattedValue}</div>
				</div>
			</div>
		);
	}
	return null;
};

// Individual Meter Card Component
interface MeterCardProps {
	data: ChartDataPoint[];
	meterType: MeterType;
	config: MeterChartConfig;
	dateKey: string;
	formatValue?: (value: number, key: string) => string;
	formatTooltipValue?: (value: number, key: string) => string;
	onDataPointClick?: (data: ChartDataPoint, key: string) => void;
}

const MeterCard = ({ 
	data, 
	meterType, 
	config, 
	dateKey, 
	formatValue, 
	formatTooltipValue, 
	onDataPointClick 
}: MeterCardProps) => {
	const stats = calculateMeterStats(data, meterType);
	const unit = getMeterUnit(meterType);
	const icon = getMeterIcon(meterType);
	const displayName = getMeterDisplayName(meterType);
	const color = config[meterType]?.color || '#3b82f6';

	if (!stats) {
		return (
			<Card className="w-full">
				<CardContent className="text-center py-8">
					<div className="flex flex-col items-center gap-2">
						{icon}
						<p className="text-muted-foreground">No data available for {displayName}</p>
					</div>
				</CardContent>
			</Card>
		);
	}

	// Find peak point for reference line
	const peakPoint = data.find(d => Number(d[meterType]) === stats.high);
	
	// Format values
	const formatStat = (value: number) => formatValue ? formatValue(value, meterType) : `${value.toFixed(1)} ${unit}`;

	return (
		<Card className="w-full">
			<CardHeader className="pb-3">
				<CardTitle className="flex items-center gap-2 text-lg">
					<span style={{ color }}>{icon}</span>
					{displayName}
				</CardTitle>
				<CardDescription>Usage tracking and trends</CardDescription>
			</CardHeader>
			<CardContent>
				{/* Header Stats */}
				<div className="mb-4">
					<div className="flex flex-wrap items-baseline gap-1.5 sm:gap-2">
						<span className="text-3xl font-bold">{formatStat(stats.total)}</span>
						<div className="flex items-center gap-1">
							<TrendingUp className={`w-4 h-4 ${
								stats.trend === 'up' ? 'text-green-600' : 
								stats.trend === 'down' ? 'text-red-600 rotate-180' : 'text-gray-600'
							}`} />
							<span className={`font-medium text-sm ${
								stats.trend === 'up' ? 'text-green-600' : 
								stats.trend === 'down' ? 'text-red-600' : 'text-gray-600'
							}`}>
								{stats.change !== 0 && (
									<>{stats.change > 0 ? '+' : ''}{stats.change.toFixed(1)}%</>
								)}
								{stats.change === 0 && 'Stable'}
							</span>
						</div>
					</div>
					<p className="text-sm text-muted-foreground mt-1">Total consumption</p>
				</div>

				{/* Quick Stats */}
				<div className="grid grid-cols-3 gap-4 text-sm mb-4">
					<div>
						<p className="text-muted-foreground">Current</p>
						<p className="font-medium" style={{ color }}>{formatStat(stats.current)}</p>
					</div>
					<div>
						<p className="text-muted-foreground">Peak</p>
						<p className="font-medium text-orange-600">{formatStat(stats.high)}</p>
					</div>
					<div>
						<p className="text-muted-foreground">Avg</p>
						<p className="font-medium text-blue-600">{formatStat(stats.avg)}</p>
					</div>
				</div>

				{/* Chart */}
				<ChartContainer
					config={config}
					className="h-48 w-full [&_.recharts-curve.recharts-tooltip-cursor]:stroke-initial"
				>
					<ComposedChart
						data={data}
						margin={{
							top: 10,
							right: 5,
							left: 5,
							bottom: 10,
						}}
					>
						<defs>
							<linearGradient id={`gradient-${meterType}`} x1="0" y1="0" x2="0" y2="1">
								<stop offset="0%" stopColor={color} stopOpacity={0.2} />
								<stop offset="100%" stopColor={color} stopOpacity={0} />
							</linearGradient>
							<pattern id="dotGridSmall" x="0" y="0" width="15" height="15" patternUnits="userSpaceOnUse">
								<circle cx="7.5" cy="7.5" r="0.5" fill="var(--input)" fillOpacity="0.2" />
							</pattern>
							<filter id="dotShadowSmall" x="-50%" y="-50%" width="200%" height="200%">
								<feDropShadow dx="1" dy="2" stdDeviation="2" floodColor="rgba(0,0,0,0.6)" />
							</filter>
							<filter id="lineShadowSmall" x="-100%" y="-100%" width="300%" height="300%">
								<feDropShadow dx="2" dy="3" stdDeviation="15" floodColor={color} floodOpacity="0.6" />
							</filter>
						</defs>

						<rect x="0" y="0" width="100%" height="100%" fill="url(#dotGridSmall)" style={{ pointerEvents: 'none' }} />

						<CartesianGrid
							strokeDasharray="3 6"
							stroke="var(--input)"
							strokeOpacity={0.8}
							horizontal={true}
							vertical={false}
						/>

						{/* Highlight peak point */}
						{peakPoint && (
							<ReferenceLine 
								x={peakPoint[dateKey]} 
								stroke={color} 
								strokeDasharray="3 3" 
								strokeWidth={1} 
								strokeOpacity={0.7}
							/>
						)}

						<XAxis
							dataKey={dateKey}
							axisLine={false}
							tickLine={false}
							tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
							tickMargin={8}
							interval="preserveStartEnd"
							tickCount={3}
							tickFormatter={(value) => value?.toString().slice(0, 3) || value}
						/>

						<YAxis
							axisLine={false}
							tickLine={false}
							tick={{ fontSize: 10, fill: 'var(--muted-foreground)' }}
							tickFormatter={(value) => Number(value).toFixed(0)}
							tickMargin={8}
							width={40}
						/>

						<ChartTooltip
							content={(props) => (
								<CustomTooltip 
									{...props} 
									meterType={meterType}
									config={config} 
									formatTooltipValue={formatTooltipValue} 
								/>
							)}
							cursor={{ strokeDasharray: '2 2', stroke: 'var(--muted-foreground)', strokeOpacity: 0.4 }}
						/>

						<Line
							type="monotone"
							dataKey={meterType}
							stroke={color}
							strokeWidth={2.5}
							filter="url(#lineShadowSmall)"
							dot={(props) => {
								const { cx, cy, payload } = props;
								const value = payload?.[meterType];
								
								// Highlight peak, low, or unusual readings
								if (value === stats.high || value === stats.low || 
									Math.abs(value - stats.avg) > stats.avg * 0.25) {
									return (
										<circle
											key={`dot-${meterType}-${payload?.[dateKey]}`}
											cx={cx}
											cy={cy}
											r={4}
											fill={color}
											stroke="white"
											strokeWidth={1.5}
											filter="url(#dotShadowSmall)"
											style={{ cursor: onDataPointClick ? 'pointer' : 'default' }}
											onClick={onDataPointClick ? () => onDataPointClick(payload, meterType) : undefined}
										/>
									);
								}

								return <g key={`dot-${meterType}-${payload?.[dateKey]}`} />;
							}}
							activeDot={{
								r: 4,
								fill: color,
								stroke: 'white',
								strokeWidth: 1.5,
								filter: 'url(#dotShadowSmall)',
							}}
						/>
					</ComposedChart>
				</ChartContainer>
			</CardContent>
		</Card>
	);
};

// Main Multi-Card Usage Chart Component
export default function MultiCardUsageChart({
	data,
	config,
	selectedMeterTypes,
	title = "Usage Analysis",
	description = "Individual meter tracking and analysis",
	dateKey = 'date',
	formatValue,
	formatTooltipValue,
	onDataPointClick,
	className = '',
}: MultiCardUsageChartProps) {
	if (!data.length || !selectedMeterTypes.length) {
		return (
			<div className={`w-full ${className}`}>
				<div className="text-center py-8">
					<Activity className="w-8 h-8 mx-auto mb-2 opacity-50 text-muted-foreground" />
					<p className="text-muted-foreground">Select meter types to view usage analysis</p>
				</div>
			</div>
		);
	}

	return (
		<div className={`w-full space-y-6 ${className}`}>
			{/* Header */}
			{title && (
				<div className="space-y-1">
					<h2 className="text-xl font-semibold">{title}</h2>
					{description && <p className="text-muted-foreground">{description}</p>}
				</div>
			)}

			{/* Grid of Meter Cards */}
			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{selectedMeterTypes.map((meterType) => (
					<MeterCard
						key={meterType}
						data={data}
						meterType={meterType}
						config={config}
						dateKey={dateKey}
						formatValue={formatValue}
						formatTooltipValue={formatTooltipValue}
						onDataPointClick={onDataPointClick}
					/>
				))}
			</div>
		</div>
	);
}

// Export additional types and utilities
export { getMeterIcon, getMeterDisplayName, getMeterUnit, calculateMeterStats };
export type { MeterCardProps, TooltipProps };