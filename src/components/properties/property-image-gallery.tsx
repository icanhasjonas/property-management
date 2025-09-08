'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Dialog, DialogContent, DialogTrigger } from '@/components/ui/dialog'
import { 
	Camera, 
	ZoomIn, 
	Filter, 
	Grid3X3,
	X,
	ChevronLeft,
	ChevronRight
} from 'lucide-react'
import { cn } from '@/lib/utils'

interface PropertyImage {
	id: string
	url: string
	category: 'exterior' | 'interior' | 'pool' | 'amenities'
	title: string
	roomId?: string
	isPrimary?: boolean
}

interface PropertyImageGalleryProps {
	images: PropertyImage[]
}

const categoryLabels = {
	exterior: 'Exterior',
	interior: 'Interior',
	pool: 'Pool Area',
	amenities: 'Amenities'
}

const categoryColors = {
	exterior: 'bg-blue-100 text-blue-700',
	interior: 'bg-green-100 text-green-700',
	pool: 'bg-cyan-100 text-cyan-700',
	amenities: 'bg-purple-100 text-purple-700'
}

export function PropertyImageGallery({ images }: PropertyImageGalleryProps) {
	const [selectedCategory, setSelectedCategory] = useState<string>('all')
	const [selectedImageIndex, setSelectedImageIndex] = useState(0)
	const [isFullscreen, setIsFullscreen] = useState(false)

	// Get unique categories from images
	const categories = Array.from(new Set(images.map(img => img.category)))
	
	// Filter images by category
	const filteredImages = selectedCategory === 'all' 
		? images 
		: images.filter(img => img.category === selectedCategory)

	const openFullscreen = (index: number) => {
		setSelectedImageIndex(index)
		setIsFullscreen(true)
	}

	const nextImage = () => {
		setSelectedImageIndex((prev) => 
			prev === filteredImages.length - 1 ? 0 : prev + 1
		)
	}

	const previousImage = () => {
		setSelectedImageIndex((prev) => 
			prev === 0 ? filteredImages.length - 1 : prev - 1
		)
	}

	return (
		<div className="space-y-6">
			{/* Category Filter */}
			<div className="flex items-center space-x-4">
				<Filter className="w-4 h-4 text-muted-foreground" />
				<div className="flex flex-wrap gap-2">
					<Button
						variant={selectedCategory === 'all' ? 'default' : 'outline'}
						size="sm"
						onClick={() => setSelectedCategory('all')}
					>
						All ({images.length})
					</Button>
					{categories.map(category => (
						<Button
							key={category}
							variant={selectedCategory === category ? 'default' : 'outline'}
							size="sm"
							onClick={() => setSelectedCategory(category)}
						>
							{categoryLabels[category]} ({images.filter(img => img.category === category).length})
						</Button>
					))}
				</div>
			</div>

			{/* Image Grid */}
			{filteredImages.length === 0 ? (
				<Card>
					<CardContent className="flex items-center justify-center py-12">
						<div className="text-center">
							<Camera className="w-12 h-12 text-gray-400 mx-auto mb-4" />
							<p className="text-muted-foreground">No images available for this category</p>
						</div>
					</CardContent>
				</Card>
			) : (
				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
					{filteredImages.map((image, index) => (
						<Card key={image.id} className="group cursor-pointer overflow-hidden">
							<CardContent className="p-0 relative">
								<div className="aspect-square bg-gray-200 relative overflow-hidden">
									{/* Placeholder for actual images */}
									<div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200">
										<Camera className="w-8 h-8 text-gray-400" />
									</div>
									
									{/* Hover overlay */}
									<div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-30 transition-all duration-200 flex items-center justify-center">
										<Button
											variant="secondary"
											size="sm"
											className="opacity-0 group-hover:opacity-100 transition-opacity"
											onClick={() => openFullscreen(index)}
										>
											<ZoomIn className="w-4 h-4 mr-2" />
											View
										</Button>
									</div>

									{/* Primary badge */}
									{image.isPrimary && (
										<Badge className="absolute top-2 left-2">
											Primary
										</Badge>
									)}

									{/* Category badge */}
									<Badge 
										variant="secondary"
										className={cn(
											"absolute top-2 right-2 text-xs",
											categoryColors[image.category]
										)}
									>
										{categoryLabels[image.category]}
									</Badge>
								</div>
								
								{/* Image info */}
								<div className="p-3">
									<p className="font-medium text-sm truncate">{image.title}</p>
									{image.roomId && (
										<p className="text-xs text-muted-foreground">
											Room specific
										</p>
									)}
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			)}

			{/* Fullscreen Dialog */}
			<Dialog open={isFullscreen} onOpenChange={setIsFullscreen}>
				<DialogContent className="max-w-7xl w-full h-[90vh] p-0">
					<div className="relative w-full h-full bg-black">
						{/* Close button */}
						<Button
							variant="ghost"
							size="sm"
							className="absolute top-4 right-4 z-10 bg-black bg-opacity-50 text-white hover:bg-opacity-70"
							onClick={() => setIsFullscreen(false)}
						>
							<X className="w-4 h-4" />
						</Button>

						{/* Navigation arrows */}
						{filteredImages.length > 1 && (
							<>
								<Button
									variant="ghost"
									size="sm"
									className="absolute left-4 top-1/2 -translate-y-1/2 z-10 bg-black bg-opacity-50 text-white hover:bg-opacity-70"
									onClick={previousImage}
								>
									<ChevronLeft className="w-6 h-6" />
								</Button>
								<Button
									variant="ghost"
									size="sm"
									className="absolute right-4 top-1/2 -translate-y-1/2 z-10 bg-black bg-opacity-50 text-white hover:bg-opacity-70"
									onClick={nextImage}
								>
									<ChevronRight className="w-6 h-6" />
								</Button>
							</>
						)}

						{/* Image */}
						<div className="w-full h-full flex items-center justify-center">
							<div className="relative max-w-full max-h-full">
								<div className="w-[800px] h-[600px] bg-gray-800 flex items-center justify-center rounded">
									<div className="text-center text-gray-400">
										<Camera className="w-16 h-16 mx-auto mb-4" />
										<p className="text-lg font-medium">{filteredImages[selectedImageIndex]?.title}</p>
										<Badge 
											variant="secondary"
											className={cn(
												"mt-2",
												categoryColors[filteredImages[selectedImageIndex]?.category]
											)}
										>
											{categoryLabels[filteredImages[selectedImageIndex]?.category]}
										</Badge>
									</div>
								</div>
							</div>
						</div>

						{/* Image counter */}
						<div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-black bg-opacity-50 text-white px-3 py-1 rounded">
							{selectedImageIndex + 1} of {filteredImages.length}
						</div>
					</div>
				</DialogContent>
			</Dialog>
		</div>
	)
}