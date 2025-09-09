import { useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface Particle {
	x: number
	y: number
	size: number
	speedX: number
	speedY: number
	opacity: number
	fadeSpeed: number
	life: number
	maxLife: number
}

interface ParticleEffectsProps {
	className?: string
	particleCount?: number
	color?: string
	style?: 'ocean' | 'floating' | 'sparkles'
}

export function ParticleEffects({ 
	className,
	particleCount = 50,
	color = 'rgba(255, 255, 255, 0.6)',
	style = 'ocean'
}: ParticleEffectsProps) {
	const canvasRef = useRef<HTMLCanvasElement | null>(null)
	const animationRef = useRef<number>(0)
	const particlesRef = useRef<Particle[]>([])
	const mouseRef = useRef({ x: 0, y: 0 })

	useEffect(() => {
		const canvas = canvasRef.current
		if (!canvas) return

		const ctx = canvas.getContext('2d')
		if (!ctx) return

		// Set canvas size
		const setCanvasSize = () => {
			canvas.width = window.innerWidth
			canvas.height = window.innerHeight
		}
		setCanvasSize()

		// Initialize particles
		const initParticles = () => {
			particlesRef.current = []
			for (let i = 0; i < particleCount; i++) {
				particlesRef.current.push(createParticle(canvas.width, canvas.height))
			}
		}

		// Create a single particle
		const createParticle = (width: number, height: number): Particle => {
			const particle: Particle = {
				x: Math.random() * width,
				y: Math.random() * height,
				size: Math.random() * 3 + 1,
				speedX: (Math.random() - 0.5) * 0.5,
				speedY: style === 'ocean' ? -Math.random() * 0.3 - 0.1 : (Math.random() - 0.5) * 0.3,
				opacity: Math.random() * 0.5 + 0.1,
				fadeSpeed: Math.random() * 0.02 + 0.005,
				life: 0,
				maxLife: Math.random() * 200 + 100
			}

			// Style-specific modifications
			if (style === 'sparkles') {
				particle.size = Math.random() * 2 + 0.5
				particle.opacity = Math.random() * 0.8 + 0.2
				particle.speedX *= 0.3
				particle.speedY *= 0.3
			} else if (style === 'floating') {
				particle.speedY = Math.sin(Math.random() * Math.PI * 2) * 0.2
				particle.speedX *= 0.4
			}

			return particle
		}

		// Update particle
		const updateParticle = (particle: Particle, width: number, height: number) => {
			particle.x += particle.speedX
			particle.y += particle.speedY
			particle.life += 1

			// Style-specific behaviors
			if (style === 'ocean') {
				// Ocean spray effect - particles rise up
				if (particle.y < -10) {
					particle.y = height + 10
					particle.x = Math.random() * width
				}
			} else if (style === 'floating') {
				// Floating particles with gentle sine wave movement
				particle.speedY += Math.sin(particle.life * 0.01) * 0.002
				particle.speedX += Math.cos(particle.life * 0.008) * 0.001
			} else if (style === 'sparkles') {
				// Sparkles with twinkling effect
				particle.opacity = Math.abs(Math.sin(particle.life * 0.05)) * 0.8 + 0.2
			}

			// Boundary wrapping
			if (particle.x > width + 10) particle.x = -10
			if (particle.x < -10) particle.x = width + 10
			if (particle.y > height + 10) particle.y = -10
			if (particle.y < -10 && style !== 'ocean') particle.y = height + 10

			// Fade in/out based on life
			if (particle.life > particle.maxLife * 0.8) {
				particle.opacity -= particle.fadeSpeed
			}

			// Reset particle when it dies
			if (particle.opacity <= 0 || particle.life > particle.maxLife) {
				Object.assign(particle, createParticle(width, height))
			}
		}

		// Draw particle
		const drawParticle = (ctx: CanvasRenderingContext2D, particle: Particle) => {
			ctx.save()
			ctx.globalAlpha = particle.opacity
			
			if (style === 'sparkles') {
				// Draw sparkle as a star
				ctx.fillStyle = color
				ctx.beginPath()
				const spikes = 4
				const outerRadius = particle.size
				const innerRadius = outerRadius * 0.4
				
				for (let i = 0; i < spikes * 2; i++) {
					const radius = i % 2 === 0 ? outerRadius : innerRadius
					const angle = (i * Math.PI) / spikes
					const x = particle.x + Math.cos(angle) * radius
					const y = particle.y + Math.sin(angle) * radius
					if (i === 0) ctx.moveTo(x, y)
					else ctx.lineTo(x, y)
				}
				ctx.closePath()
				ctx.fill()
			} else {
				// Draw circular particle
				ctx.fillStyle = color
				ctx.beginPath()
				ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2)
				ctx.fill()
				
				// Add glow effect
				if (style === 'floating') {
					ctx.shadowBlur = 10
					ctx.shadowColor = color
					ctx.fill()
				}
			}
			
			ctx.restore()
		}

		// Mouse interaction
		const handleMouseMove = (e: MouseEvent) => {
			const rect = canvas.getBoundingClientRect()
			mouseRef.current.x = e.clientX - rect.left
			mouseRef.current.y = e.clientY - rect.top
			
			// Add mouse interaction for particles
			particlesRef.current.forEach(particle => {
				const dx = mouseRef.current.x - particle.x
				const dy = mouseRef.current.y - particle.y
				const distance = Math.sqrt(dx * dx + dy * dy)
				
				if (distance < 100) {
					const force = (100 - distance) / 100
					particle.speedX += (dx / distance) * force * 0.01
					particle.speedY += (dy / distance) * force * 0.01
				}
			})
		}

		// Animation loop
		const animate = () => {
			ctx.clearRect(0, 0, canvas.width, canvas.height)
			
			particlesRef.current.forEach(particle => {
				updateParticle(particle, canvas.width, canvas.height)
				drawParticle(ctx, particle)
			})
			
			animationRef.current = requestAnimationFrame(animate)
		}

		// Event listeners
		const handleResize = () => {
			setCanvasSize()
			initParticles()
		}

		window.addEventListener('resize', handleResize)
		canvas.addEventListener('mousemove', handleMouseMove)

		// Start animation
		initParticles()
		animate()

		// Cleanup
		return () => {
			window.removeEventListener('resize', handleResize)
			canvas.removeEventListener('mousemove', handleMouseMove)
			if (animationRef.current) {
				cancelAnimationFrame(animationRef.current)
			}
		}
	}, [particleCount, color, style])

	return (
		<canvas
			ref={canvasRef}
			className={cn(
				"absolute inset-0 pointer-events-none",
				style === 'sparkles' ? "mix-blend-screen" : "mix-blend-soft-light",
				className
			)}
			style={{ zIndex: 1 }}
		/>
	)
}