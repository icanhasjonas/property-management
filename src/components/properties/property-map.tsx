'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { MapPin, ExternalLink, Copy, Check } from 'lucide-react'

interface PropertyMapProps {
	coordinates: {
		lat: number
		lng: number
	}
	propertyName: string
}

export function PropertyMap({ coordinates, propertyName }: PropertyMapProps) {
	const [copied, setCopied] = useState(false)

	const copyCoordinates = () => {
		const coordString = `${coordinates.lat}, ${coordinates.lng}`
		navigator.clipboard.writeText(coordString)
		setCopied(true)
		setTimeout(() => setCopied(false), 2000)
	}

	const openInGoogleMaps = () => {
		const url = `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}`
		window.open(url, '_blank')
	}

	const openInAppleMaps = () => {
		const url = `https://maps.apple.com/?q=${coordinates.lat},${coordinates.lng}`
		window.open(url, '_blank')
	}

	return (
		<div className="space-y-4">
			{/* Map placeholder */}
			<Card>
				<CardContent className="p-0">
					<div className="aspect-video bg-gradient-to-br from-blue-50 to-green-50 relative rounded-lg overflow-hidden">
						{/* Map placeholder content */}
						<div className="absolute inset-0 flex items-center justify-center">
							<div className="text-center">
								<div className="relative inline-block">
									<MapPin className="w-16 h-16 text-red-500 drop-shadow-lg" />
									<div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 w-4 h-4 bg-red-500 rounded-full opacity-30 animate-pulse"></div>
								</div>
								<p className="mt-4 font-medium text-gray-700">{propertyName}</p>
								<p className="text-sm text-gray-500">
									{coordinates.lat.toFixed(6)}, {coordinates.lng.toFixed(6)}
								</p>
							</div>
						</div>

						{/* Overlay with property info */}
						<div className="absolute top-4 left-4">
							<Badge className="bg-white text-gray-900">
								<MapPin className="w-3 h-3 mr-1" />
								Property Location
							</Badge>
						</div>

						{/* Zoom controls placeholder */}
						<div className="absolute top-4 right-4 space-y-2">
							<Button size="sm" variant="secondary" className="w-8 h-8 p-0">+</Button>
							<Button size="sm" variant="secondary" className="w-8 h-8 p-0">-</Button>
						</div>
					</div>
				</CardContent>
			</Card>

			{/* Map actions */}
			<div className="flex flex-wrap gap-3">
				<Button variant="outline" size="sm" onClick={copyCoordinates}>
					{copied ? (
						<Check className="w-4 h-4 mr-2" />
					) : (
						<Copy className="w-4 h-4 mr-2" />
					)}
					{copied ? 'Copied!' : 'Copy Coordinates'}
				</Button>
				
				<Button variant="outline" size="sm" onClick={openInGoogleMaps}>
					<ExternalLink className="w-4 h-4 mr-2" />
					Google Maps
				</Button>
				
				<Button variant="outline" size="sm" onClick={openInAppleMaps}>
					<ExternalLink className="w-4 h-4 mr-2" />
					Apple Maps
				</Button>
			</div>

			{/* Location details */}
			<div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
				<div>
					<p className="font-medium mb-1">Latitude</p>
					<p className="text-muted-foreground font-mono">{coordinates.lat.toFixed(6)}</p>
				</div>
				<div>
					<p className="font-medium mb-1">Longitude</p>
					<p className="text-muted-foreground font-mono">{coordinates.lng.toFixed(6)}</p>
				</div>
			</div>
		</div>
	)
}