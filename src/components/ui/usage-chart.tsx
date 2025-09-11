'use client';

import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ChartConfig, ChartContainer, ChartTooltip } from '@/components/ui/line-charts-9';
import { Zap, TrendingUp } from 'lucide-react';
import { CartesianGrid, ComposedChart, Line, ReferenceLine, XAxis, YAxis } from 'recharts';

// Utility usage tracking with daily fluctuations (in kWh for electricity)
const usageData = [
  { date: 'Jan 1', value: 24.5, time: '20:00' },
  { date: 'Jan 2', value: 28.2, time: '00:00' },
  { date: 'Jan 3', value: 31.8, time: '04:00' },
  { date: 'Jan 4', value: 29.4, time: '08:00' },
  { date: 'Jan 5', value: 35.2, time: '12:00' },
  { date: 'Jan 6', value: 38.1, time: '16:00' },
  { date: 'Jan 7', value: 33.7, time: '20:00' },
  { date: 'Jan 8', value: 42.3, time: '00:00' },
  { date: 'Jan 9', value: 39.8, time: '04:00' },
  { date: 'Jan 10', value: 36.9, time: '08:00' },
  { date: 'Jan 11', value: 41.2, time: '12:00' },
  { date: 'Jan 12', value: 44.8, time: '16:00' },
  { date: 'Jan 13', value: 38.5, time: '20:00' },
  { date: 'Jan 14', value: 32.1, time: '00:00' },
  { date: 'Jan 15', value: 27.9, time: '04:00' },
  { date: 'Jan 16', value: 25.6, time: '08:00' },
  { date: 'Jan 17', value: 29.8, time: '12:00' },
  { date: 'Jan 18', value: 33.4, time: '16:00' },
  { date: 'Jan 19', value: 37.2, time: '20:00' },
  { date: 'Jan 20', value: 40.5, time: '00:00' },
  { date: 'Jan 21', value: 43.1, time: '04:00' },
  { date: 'Jan 22', value: 41.8, time: '08:00' },
  { date: 'Jan 23', value: 39.6, time: '12:00' },
  { date: 'Jan 24', value: 45.2, time: '16:00' },
  { date: 'Jan 25', value: 42.7, time: '20:00' },
  { date: 'Jan 26', value: 47.3, time: '00:00' },
  { date: 'Jan 27', value: 49.8, time: '04:00' },
  { date: 'Jan 28', value: 44.1, time: '08:00' },
  { date: 'Jan 29', value: 38.9, time: '12:00' },
  { date: 'Feb 15', value: 41.2, time: '14:00' },
  { date: 'Mar 24', value: 36.8, time: '16:00' },
];

// Chart configuration
const chartConfig = {
  value: {
    label: 'Usage',
    color: 'var(--color-blue-500)',
  },
} satisfies ChartConfig;

// Calculate usage metrics
const currentMonthUsage = 1247.83; // kWh
const todaysUsage = 42.8; // kWh
const usageChange = 5.2; // percentage change from yesterday
const highValue = Math.max(...usageData.map((d) => d.value));
const lowValue = Math.min(...usageData.map((d) => d.value));
const avgUsage = usageData.reduce((sum, d) => sum + d.value, 0) / usageData.length;

// Custom Tooltip
interface TooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      date: string;
      value: number;
      time: string;
    };
  }>;
  label?: string;
}

const CustomTooltip = ({ active, payload }: TooltipProps) => {
  if (active && payload && payload.length) {
    const data = payload[0].payload;
    return (
      <div className="bg-popover border border-border rounded-lg p-3 shadow-lg">
        <div className="text-sm text-muted-foreground mb-1">{data.date} at {data.time}</div>
        <div className="flex items-center gap-2">
          <div className="text-base font-bold">{data.value} kWh</div>
          <div className="text-[11px] text-blue-600">Daily usage</div>
        </div>
      </div>
    );
  }
  return null;
};

export default function UsageChart() {
  return (
    <Card className="w-full">
      <CardContent className="flex flex-col items-stretch gap-5">
        {/* Header */}
        <div className="mb-5">
          <h1 className="text-base text-muted-foreground font-medium mb-1">Monthly Usage</h1>
          <div className="flex flex-wrap items-baseline gap-1.5 sm:gap-3.5">
            <span className="text-4xl font-bold">{currentMonthUsage.toLocaleString()} kWh</span>
            <div className="flex items-center gap-1 text-blue-600">
              <Zap className="w-4 h-4" />
              <span className="font-medium">+{usageChange}%</span>
              <span className="text-muted-foreground font-normal">vs last month</span>
            </div>
          </div>
        </div>

        <div className="grow">
          {/* Stats Row */}
          <div className="flex items-center justify-between flex-wrap gap-2.5 text-sm mb-2.5">
            {/* Today's Usage */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <span className="text-muted-foreground">Today&apos;s Usage:</span>
                <span className="font-semibold">{todaysUsage} kWh</span>
                <div className="flex items-center gap-1 text-blue-600">
                  <TrendingUp className="w-3 h-3" />
                  <span>(+{usageChange}%)</span>
                </div>
              </div>
            </div>

            {/* Usage Stats */}
            <div className="flex items-center gap-6 text-muted-foreground">
              <span>
                Peak: <span className="text-orange-600 font-medium">{highValue.toFixed(1)} kWh</span>
              </span>
              <span>
                Low: <span className="text-green-600 font-medium">{lowValue.toFixed(1)} kWh</span>
              </span>
              <span>
                Avg: <span className="text-blue-600 font-medium">{avgUsage.toFixed(1)} kWh</span>
              </span>
            </div>
          </div>

          {/* Chart */}
          <ChartContainer
            config={chartConfig}
            className="h-96 w-full [&_.recharts-curve.recharts-tooltip-cursor]:stroke-initial"
          >
            <ComposedChart
              data={usageData}
              margin={{
                top: 20,
                right: 10,
                left: 5,
                bottom: 20,
              }}
            >
              <defs>
                <linearGradient id="usageGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={chartConfig.value.color} stopOpacity={0.1} />
                  <stop offset="100%" stopColor={chartConfig.value.color} stopOpacity={0} />
                </linearGradient>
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

              {/* Highlight peak usage day */}
              <ReferenceLine x="Jan 27" stroke={chartConfig.value.color} strokeDasharray="4 4" strokeWidth={1} />

              <XAxis
                dataKey="date"
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: chartConfig.value.color }}
                tickMargin={15}
                interval="preserveStartEnd"
                tickCount={5}
              />

              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fontSize: 12, fill: chartConfig.value.color }}
                tickFormatter={(value) => `${value.toFixed(0)} kWh`}
                tickMargin={15}
              />

              <ChartTooltip
                content={<CustomTooltip />}
                cursor={{ strokeDasharray: '3 3', stroke: 'var(--muted-foreground)', strokeOpacity: 0.5 }}
              />

              <Line
                type="monotone"
                dataKey="value"
                stroke={chartConfig.value.color}
                strokeWidth={2}
                filter="url(#lineShadow)"
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  // Highlight peak usage days or unusual readings
                  if (payload.date === 'Jan 27' || payload.value > 45 || payload.value < 26) {
                    return (
                      <circle
                        key={`dot-${payload.date}`}
                        cx={cx}
                        cy={cy}
                        r={6}
                        fill={chartConfig.value.color}
                        stroke="white"
                        strokeWidth={2}
                        filter="url(#dotShadow)"
                      />
                    );
                  }

                  return <g key={`dot-${payload.date}`} />; // Return empty group for other points
                }}
                activeDot={{
                  r: 6,
                  fill: chartConfig.value.color,
                  stroke: 'white',
                  strokeWidth: 2,
                  filter: 'url(#dotShadow)',
                }}
              />
            </ComposedChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}