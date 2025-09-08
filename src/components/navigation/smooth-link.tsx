'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ReactNode, forwardRef, useState } from 'react'
import { cn } from '@/lib/utils'

interface SmoothLinkProps {
	href: string
	children: ReactNode
	className?: string
	prefetch?: boolean
	replace?: boolean
	scroll?: boolean
	onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void
	disabled?: boolean
	external?: boolean
}

/**
 * Enhanced Link component with smooth transitions and loading states
 */
export const SmoothLink = forwardRef<HTMLAnchorElement, SmoothLinkProps>(
	({ 
		href, 
		children, 
		className,
		prefetch = true,
		replace = false,
		scroll = true,
		onClick,
		disabled = false,
		external = false,
		...props 
	}, ref) => {
		const router = useRouter()
		const [isNavigating, setIsNavigating] = useState(false)

		const handleClick = async (e: React.MouseEvent<HTMLAnchorElement>) => {
			if (disabled) {
				e.preventDefault()
				return
			}

			// Call custom onClick handler if provided
			if (onClick) {
				onClick(e)
				if (e.defaultPrevented) {
					return
				}
			}

			// Handle external links normally
			if (external) {
				return
			}

			// Prevent default link behavior for internal navigation
			e.preventDefault()
			
			// Set loading state
			setIsNavigating(true)

			try {
				// Use router for navigation with options
				if (replace) {
					router.replace(href, { scroll })
				} else {
					router.push(href, { scroll })
				}
			} catch (error) {
				console.error('Navigation error:', error)
			} finally {
				// Reset loading state after a brief delay
				setTimeout(() => setIsNavigating(false), 150)
			}
		}

		// For external links, use regular anchor tag
		if (external) {
			return (
				<a
					ref={ref}
					href={href}
					className={cn(
						'transition-colors duration-200',
						disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
						className
					)}
					onClick={onClick}
					target="_blank"
					rel="noopener noreferrer"
					{...props}
				>
					{children}
				</a>
			)
		}

		return (
			<Link
				ref={ref}
				href={href}
				prefetch={prefetch}
				onClick={handleClick}
				className={cn(
					'transition-all duration-200',
					'hover:opacity-80 focus:opacity-80',
					disabled && 'opacity-50 pointer-events-none cursor-not-allowed',
					isNavigating && 'opacity-75',
					className
				)}
				{...props}
			>
				<span className={cn(
					'inline-flex items-center',
					isNavigating && 'animate-pulse'
				)}>
					{children}
				</span>
			</Link>
		)
	}
)

SmoothLink.displayName = 'SmoothLink'

/**
 * Navigation button component that uses smooth transitions
 */
interface NavigationButtonProps {
	href: string
	children: ReactNode
	variant?: 'default' | 'ghost' | 'outline'
	size?: 'default' | 'sm' | 'lg'
	className?: string
	disabled?: boolean
	replace?: boolean
	onClick?: () => void
}

export function NavigationButton({ 
	href, 
	children, 
	variant = 'default',
	size = 'default',
	className,
	disabled = false,
	replace = false,
	onClick
}: NavigationButtonProps) {
	const baseClasses = cn(
		'inline-flex items-center justify-center rounded-md font-medium transition-colors',
		'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
		'disabled:opacity-50 disabled:pointer-events-none',
		{
			'bg-primary text-primary-foreground hover:bg-primary/90': variant === 'default',
			'hover:bg-accent hover:text-accent-foreground': variant === 'ghost',
			'border border-input hover:bg-accent hover:text-accent-foreground': variant === 'outline'
		},
		{
			'h-10 px-4 py-2': size === 'default',
			'h-9 rounded-md px-3': size === 'sm',
			'h-11 rounded-md px-8': size === 'lg'
		}
	)

	return (
		<SmoothLink
			href={href}
			replace={replace}
			disabled={disabled}
			onClick={onClick}
			className={cn(baseClasses, className)}
		>
			{children}
		</SmoothLink>
	)
}