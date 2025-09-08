import { useState, useEffect, useCallback } from 'react'
import { cn } from '@/lib/utils'

// Import gallery images - these will be optimized by vite-plugin-image-optimizer
import sunsetFishing from '@/assets/images/gallery/sunset-fishing.jpeg'
import beachSunset from '@/assets/images/gallery/beach-sunset.jpeg'
import infinityPoolSunset from '@/assets/images/gallery/infinity-pool-sunset.jpeg'
import poolOceanBoat from '@/assets/images/gallery/pool-ocean-boat.jpeg'
import poolSalaOcean from '@/assets/images/gallery/pool-sala-ocean.jpeg'
import villaA4View from '@/assets/images/gallery/villa-a4-view.jpeg'
import villaC11Pool from '@/assets/images/gallery/villa-c11-pool.jpeg'

interface BackgroundImage {
	src: string
	alt: string
	gradient: string
}

const backgroundImages: BackgroundImage[] = [
	{
		src: sunsetFishing,
		alt: 'Man fishing in the sunset',
		gradient: 'from-orange-900/80 via-red-900/60 to-purple-900/80'
	},
	{
		src: beachSunset,
		alt: 'Beach and sunset view',
		gradient: 'from-amber-900/70 via-orange-800/50 to-red-900/70'
	},
	{
		src: infinityPoolSunset,
		alt: 'Infinity pool with ocean sunset',
		gradient: 'from-blue-900/60 via-purple-800/40 to-pink-900/60'
	},
	{
		src: poolOceanBoat,
		alt: 'Pool, ocean and boat view',
		gradient: 'from-cyan-900/70 via-blue-800/50 to-indigo-900/70'
	},
	{
		src: poolSalaOcean,
		alt: 'Pool sala with ocean view',
		gradient: 'from-teal-900/60 via-blue-800/40 to-slate-900/60'
	},
	{
		src: villaA4View,
		alt: 'View from Villa A4',
		gradient: 'from-emerald-900/70 via-teal-800/50 to-blue-900/70'
	},
	{
		src: villaC11Pool,
		alt: 'Pool at Villa C11',
		gradient: 'from-blue-900/80 via-indigo-800/60 to-purple-900/80'
	}
]

interface BackgroundCarouselProps {
	className?: string
	transitionDuration?: number
}

export function BackgroundCarousel({ 
	className, 
	transitionDuration = 6000 
}: BackgroundCarouselProps) {
	const [currentImageIndex, setCurrentImageIndex] = useState(0)
	const [nextImageIndex, setNextImageIndex] = useState(1)
	const [isTransitioning, setIsTransitioning] = useState(false)
	const [isLoaded, setIsLoaded] = useState(false)
	const [loadedImages, setLoadedImages] = useState<Set<number>>(new Set())

	// Preload images
	useEffect(() => {
		const preloadImages = async () => {
			const imagePromises = backgroundImages.map((img, index) => {
				return new Promise<number>((resolve, reject) => {
					const image = new Image()
					image.onload = () => resolve(index)
					image.onerror = reject
					image.src = img.src
				})
			})

			try {
				const loadedIndices = await Promise.allSettled(imagePromises)
				const successfulIndices = loadedIndices
					.map((result, index) => result.status === 'fulfilled' ? index : -1)
					.filter(index => index !== -1)
				
				setLoadedImages(new Set(successfulIndices))
				if (successfulIndices.length > 0) {
					setIsLoaded(true)
				}
			} catch (error) {
				console.warn('Some images failed to preload:', error)
				setIsLoaded(true) // Still show component even if some images failed
			}
		}

		preloadImages()
	}, [])

	// Auto-advance carousel with smooth crossfade blending
	useEffect(() => {
		if (!isLoaded) return

		const interval = setInterval(() => {
			// Start crossfade transition
			setNextImageIndex((currentImageIndex + 1) % backgroundImages.length)
			setIsTransitioning(true)
			
			// Complete transition - swap current and next after crossfade
			setTimeout(() => {
				setCurrentImageIndex(nextImageIndex)
				setIsTransitioning(false)
			}, 2000) // Allow full crossfade time
		}, transitionDuration)

		return () => clearInterval(interval)
	}, [isLoaded, transitionDuration, currentImageIndex, nextImageIndex])

	const currentImage = backgroundImages[currentImageIndex]
	const nextImage = backgroundImages[nextImageIndex]

	if (!isLoaded) {
		return (
			<div className={cn(
				"fixed inset-0 bg-gradient-to-br from-slate-900 to-slate-800",
				className
			)} />
		)
	}

	return (
		<div className={cn("fixed inset-0 overflow-hidden", className)}>
			{/* Current background image layer with Ken Burns effect */}
			<div 
				className="absolute inset-0 bg-cover bg-center bg-no-repeat"
				style={{
					backgroundImage: `url(${currentImage.src})`,
					animation: 'ken-burns 20s ease-in-out infinite alternate',
					opacity: isTransitioning ? 0.3 : 1, // Gradual fade instead of hard cut
					transition: 'opacity 2s ease-in-out', // Longer crossfade
					zIndex: isTransitioning ? 1 : 2 // Layer ordering for smooth blend
				}}
			/>
			
			{/* Next background image layer (crossfades in) with Ken Burns effect */}
			<div 
				className="absolute inset-0 bg-cover bg-center bg-no-repeat"
				style={{
					backgroundImage: `url(${nextImage.src})`,
					animation: 'ken-burns 20s ease-in-out infinite alternate',
					opacity: isTransitioning ? 1 : 0,
					transition: 'opacity 2s ease-in-out', // Longer crossfade
					zIndex: isTransitioning ? 2 : 1 // Layer ordering for smooth blend
				}}
			/>
			
			{/* Current gradient overlay with smooth blending */}
			<div 
				className={cn(
					"absolute inset-0 bg-gradient-to-br",
					currentImage.gradient
				)}
				style={{
					opacity: isTransitioning ? 0.3 : 1, // Gradual fade
					transition: 'opacity 2s ease-in-out',
					zIndex: isTransitioning ? 3 : 4
				}}
			/>
			
			{/* Next gradient overlay (crossfades in) */}
			<div 
				className={cn(
					"absolute inset-0 bg-gradient-to-br",
					nextImage.gradient
				)}
				style={{
					opacity: isTransitioning ? 1 : 0,
					transition: 'opacity 2s ease-in-out',
					zIndex: isTransitioning ? 4 : 3
				}}
			/>

			{/* Additional overlay for login area */}
			<div className="absolute inset-0 bg-black/20" />

			{/* Image indicators */}
			<div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2">
				{backgroundImages.map((_, index) => (
					<button
						key={index}
						onClick={() => setCurrentImageIndex(index)}
						className={cn(
							"w-2 h-2 rounded-full transition-all duration-300",
							index === currentImageIndex
								? "bg-white/80 w-6"
								: "bg-white/40 hover:bg-white/60"
						)}
						aria-label={`View image ${index + 1}`}
					/>
				))}
			</div>
		</div>
	)
}