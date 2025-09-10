// Usage Tracking API for water, electricity, and other meter readings

export type MeterType = 'water_main' | 'water_pool' | 'electricity_main' | 'electricity_pool' | 'gas' | 'solar'

export interface UsageReading {
	id: string
	propertyId: string
	meterType: MeterType
	meterLocation: string
	reading: number // actual meter reading
	readingDate: Date
	previousReading?: number
	consumption?: number // calculated consumption since last reading
	period?: number // days since last reading
	photoUrl?: string
	notes?: string
	recordedBy: string
	recordedAt: Date
	validated: boolean
	anomalyFlags?: string[]
}

export interface MeterInfo {
	id: string
	propertyId: string
	type: MeterType
	location: string
	unit: string // kWh, cubic meters, etc.
	serialNumber?: string
	installDate: Date
	lastReading?: UsageReading
	isActive: boolean
}

export interface UsageStatistics {
	propertyId: string
	meterType: MeterType
	currentMonth: {
		consumption: number
		cost?: number
		daysInPeriod: number
		averageDaily: number
	}
	previousMonth: {
		consumption: number
		cost?: number
		daysInPeriod: number
		averageDaily: number
	}
	yearToDate: {
		consumption: number
		cost?: number
		averageMonthly: number
	}
	trend: {
		percentage: number // +/- percentage change from previous month
		direction: 'up' | 'down' | 'stable'
		description: string
	}
	highestUsage: {
		consumption: number
		period: string
		date: Date
	}
	lowestUsage: {
		consumption: number
		period: string
		date: Date
	}
}

export interface UsageChartData {
	date: string
	reading: number
	consumption: number
	meterType: MeterType
	anomaly?: boolean
}

class UsageAPI {
	// Mock meter data
	private mockMeters: MeterInfo[] = [
		{
			id: 'meter-1',
			propertyId: 'E9',
			type: 'water_main',
			location: 'Main water supply',
			unit: 'cubic meters',
			serialNumber: 'WM-E9-001',
			installDate: new Date('2023-01-15'),
			isActive: true,
		},
		{
			id: 'meter-2',
			propertyId: 'E9',
			type: 'electricity_main',
			location: 'Main electrical panel',
			unit: 'kWh',
			serialNumber: 'EM-E9-001',
			installDate: new Date('2023-01-15'),
			isActive: true,
		},
		{
			id: 'meter-3',
			propertyId: 'E9',
			type: 'water_pool',
			location: 'Pool area',
			unit: 'cubic meters',
			serialNumber: 'WP-E9-001',
			installDate: new Date('2023-02-01'),
			isActive: true,
		},
	]

	// Mock usage readings - generating realistic data
	private generateMockReadings(propertyId: string, meterType: MeterType, months: number = 12): UsageReading[] {
		const readings: UsageReading[] = []
		const baseConsumption = this.getBaseConsumption(meterType)
		let cumulativeReading = 1000 // Starting point
		
		for (let i = months; i >= 0; i--) {
			const date = new Date()
			date.setMonth(date.getMonth() - i)
			date.setDate(15) // Mid-month reading
			
			// Add some seasonal variation and randomness
			const seasonalFactor = this.getSeasonalFactor(date.getMonth(), meterType)
			const randomFactor = 0.8 + Math.random() * 0.4 // ±20% variation
			const monthlyConsumption = baseConsumption * seasonalFactor * randomFactor
			
			cumulativeReading += monthlyConsumption
			
			const reading: UsageReading = {
				id: `reading-${propertyId}-${meterType}-${i}`,
				propertyId,
				meterType,
				meterLocation: this.mockMeters.find(m => m.type === meterType)?.location || 'Unknown',
				reading: Math.round(cumulativeReading * 100) / 100,
				readingDate: date,
				previousReading: i === months ? undefined : readings[readings.length - 1]?.reading,
				consumption: Math.round(monthlyConsumption * 100) / 100,
				period: 30 + Math.floor(Math.random() * 5), // 30-35 days between readings
				recordedBy: Math.random() > 0.5 ? 'Community Staff' : 'Property Owner',
				recordedAt: new Date(date.getTime() + Math.random() * 86400000), // Within 24h of reading date
				validated: true,
				anomalyFlags: this.generateAnomalyFlags(monthlyConsumption, baseConsumption),
			}
			
			readings.push(reading)
		}
		
		return readings
	}

	private getBaseConsumption(meterType: MeterType): number {
		switch (meterType) {
			case 'water_main': return 15 // cubic meters per month
			case 'water_pool': return 3 // cubic meters per month
			case 'electricity_main': return 800 // kWh per month
			case 'electricity_pool': return 200 // kWh per month
			case 'gas': return 50 // cubic meters per month
			case 'solar': return -600 // kWh per month (generation)
			default: return 10
		}
	}

	private getSeasonalFactor(month: number, meterType: MeterType): number {
		// Thai seasons: Cool (Nov-Feb), Hot (Mar-May), Rainy (Jun-Oct)
		if (meterType.includes('electricity')) {
			// Higher AC usage in hot season
			if (month >= 2 && month <= 4) return 1.4 // Hot season
			if (month >= 10 || month <= 1) return 0.8 // Cool season
			return 1.0 // Rainy season
		}
		
		if (meterType.includes('water')) {
			// Higher water usage in hot season
			if (month >= 2 && month <= 4) return 1.2 // Hot season
			return 0.9 // Other seasons
		}
		
		return 1.0
	}

	private generateAnomalyFlags(consumption: number, baseConsumption: number): string[] {
		const flags: string[] = []
		const ratio = consumption / baseConsumption
		
		if (ratio > 1.5) flags.push('High usage detected')
		if (ratio < 0.3) flags.push('Low usage - possible meter issue')
		if (Math.random() < 0.1) flags.push('Reading overdue')
		
		return flags
	}

	// API Methods
	async getPropertyMeters(propertyId: string): Promise<MeterInfo[]> {
		await new Promise(resolve => setTimeout(resolve, 300))
		return this.mockMeters.filter(meter => meter.propertyId === propertyId)
	}

	async getMeterReadings(
		propertyId: string, 
		meterType?: MeterType, 
		months: number = 12
	): Promise<UsageReading[]> {
		await new Promise(resolve => setTimeout(resolve, 500))
		
		const meterTypes = meterType ? [meterType] : ['water_main', 'electricity_main', 'water_pool']
		let allReadings: UsageReading[] = []
		
		for (const type of meterTypes) {
			const readings = this.generateMockReadings(propertyId, type as MeterType, months)
			allReadings = [...allReadings, ...readings]
		}
		
		return allReadings.sort((a, b) => b.readingDate.getTime() - a.readingDate.getTime())
	}

	async getUsageStatistics(propertyId: string, meterType: MeterType): Promise<UsageStatistics> {
		await new Promise(resolve => setTimeout(resolve, 400))
		
		const readings = await this.getMeterReadings(propertyId, meterType, 24)
		const currentMonthReadings = readings.filter(r => {
			const now = new Date()
			return r.readingDate.getMonth() === now.getMonth() && 
				   r.readingDate.getFullYear() === now.getFullYear()
		})
		
		const previousMonthReadings = readings.filter(r => {
			const lastMonth = new Date()
			lastMonth.setMonth(lastMonth.getMonth() - 1)
			return r.readingDate.getMonth() === lastMonth.getMonth() && 
				   r.readingDate.getFullYear() === lastMonth.getFullYear()
		})
		
		const currentConsumption = currentMonthReadings.reduce((sum, r) => sum + (r.consumption || 0), 0)
		const previousConsumption = previousMonthReadings.reduce((sum, r) => sum + (r.consumption || 0), 0)
		const yearToDateConsumption = readings
			.filter(r => r.readingDate.getFullYear() === new Date().getFullYear())
			.reduce((sum, r) => sum + (r.consumption || 0), 0)
		
		const trend = this.calculateTrend(currentConsumption, previousConsumption)
		const { highest, lowest } = this.findExtremes(readings)
		
		return {
			propertyId,
			meterType,
			currentMonth: {
				consumption: Math.round(currentConsumption * 100) / 100,
				daysInPeriod: 30,
				averageDaily: Math.round((currentConsumption / 30) * 100) / 100,
			},
			previousMonth: {
				consumption: Math.round(previousConsumption * 100) / 100,
				daysInPeriod: 30,
				averageDaily: Math.round((previousConsumption / 30) * 100) / 100,
			},
			yearToDate: {
				consumption: Math.round(yearToDateConsumption * 100) / 100,
				averageMonthly: Math.round((yearToDateConsumption / new Date().getMonth()) * 100) / 100,
			},
			trend,
			highestUsage: highest,
			lowestUsage: lowest,
		}
	}

	private calculateTrend(current: number, previous: number) {
		if (previous === 0) {
			return { percentage: 0, direction: 'stable' as const, description: 'No previous data' }
		}
		
		const percentage = Math.round(((current - previous) / previous) * 100)
		const direction = percentage > 5 ? 'up' as const : percentage < -5 ? 'down' as const : 'stable' as const
		
		let description = ''
		if (direction === 'up') description = `${percentage}% increase from last month`
		else if (direction === 'down') description = `${Math.abs(percentage)}% decrease from last month`
		else description = 'Similar to last month'
		
		return { percentage, direction, description }
	}

	private findExtremes(readings: UsageReading[]) {
		if (readings.length === 0) {
			return {
				highest: { consumption: 0, period: 'N/A', date: new Date() },
				lowest: { consumption: 0, period: 'N/A', date: new Date() }
			}
		}
		
		const validReadings = readings.filter(r => r.consumption && r.consumption > 0)
		const highest = validReadings.reduce((max, r) => (r.consumption || 0) > (max.consumption || 0) ? r : max)
		const lowest = validReadings.reduce((min, r) => (r.consumption || 0) < (min.consumption || 0) ? r : min)
		
		return {
			highest: {
				consumption: highest.consumption || 0,
				period: highest.readingDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
				date: highest.readingDate,
			},
			lowest: {
				consumption: lowest.consumption || 0,
				period: lowest.readingDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
				date: lowest.readingDate,
			}
		}
	}

	async getUsageChartData(
		propertyId: string, 
		meterTypes: MeterType[], 
		months: number = 12
	): Promise<UsageChartData[]> {
		await new Promise(resolve => setTimeout(resolve, 400))
		
		const chartData: UsageChartData[] = []
		
		for (const meterType of meterTypes) {
			const readings = this.generateMockReadings(propertyId, meterType, months)
			
			readings.forEach(reading => {
				chartData.push({
					date: reading.readingDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
					reading: reading.reading,
					consumption: reading.consumption || 0,
					meterType,
					anomaly: reading.anomalyFlags && reading.anomalyFlags.length > 0,
				})
			})
		}
		
		// Sort by date and group by month
		return chartData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
	}

	async addMeterReading(
		propertyId: string,
		meterType: MeterType,
		reading: number,
		readingDate: Date,
		notes?: string,
		photoUrl?: string
	): Promise<UsageReading> {
		await new Promise(resolve => setTimeout(resolve, 500))
		
		// Get previous reading for consumption calculation
		const existingReadings = await this.getMeterReadings(propertyId, meterType, 1)
		const previousReading = existingReadings.length > 0 ? existingReadings[0] : undefined
		
		const consumption = previousReading 
			? Math.max(0, reading - previousReading.reading) 
			: 0
		
		const period = previousReading 
			? Math.ceil((readingDate.getTime() - previousReading.readingDate.getTime()) / (1000 * 60 * 60 * 24))
			: 30
		
		const newReading: UsageReading = {
			id: `reading-${Date.now()}`,
			propertyId,
			meterType,
			meterLocation: this.mockMeters.find(m => m.type === meterType)?.location || 'Unknown',
			reading,
			readingDate,
			previousReading: previousReading?.reading,
			consumption,
			period,
			photoUrl,
			notes,
			recordedBy: 'Current User', // TODO: Get from auth context
			recordedAt: new Date(),
			validated: true,
			anomalyFlags: this.generateAnomalyFlags(consumption, this.getBaseConsumption(meterType)),
		}
		
		return newReading
	}

	async exportUsageData(
		propertyId: string,
		_meterTypes: MeterType[],
		_startDate: Date,
		_endDate: Date
	): Promise<string> {
		await new Promise(resolve => setTimeout(resolve, 800))
		
		// In a real implementation, this would generate and return a CSV download URL
		// For now, return a mock URL
		return `https://api.maleebeach.com/export/usage-${propertyId}-${Date.now()}.csv`
	}
}

export const usageAPI = new UsageAPI()