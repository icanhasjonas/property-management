'use client'

import { ReactNode, useEffect, useState } from 'react'
import { usePageTransition } from '@/hooks/use-page-transition'
import { cn } from '@/lib/utils'

interface PageWrapperProps {
	children: ReactNode
	className?: string
	title?: string
}

export function PageWrapper({ children, className, title }: PageWrapperProps) {
	const { isTransitioning } = usePageTransition()
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])

	useEffect(() => {
		if (title) {
			document.title = `${title} | Malee Beach Portal`
		}
	}, [title])

	if (!mounted) {
		return (
			<div className={cn(
				'page-transition-enter opacity-0',
				className
			)}>
				{children}
			</div>
		)
	}

	return (
		<div className={cn(
			'page-transition-enter-active',
			isTransitioning && 'page-transition-exit-active',
			className
		)}>
			{children}
		</div>
	)
}

interface PageHeaderProps {
	title: string
	description?: string
	children?: ReactNode
	className?: string
}

export function PageHeader({ title, description, children, className }: PageHeaderProps) {
	return (
		<div className={cn('mb-6', className)}>
			<div className="flex items-center justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">{title}</h1>
					{description && (
						<p className="text-muted-foreground mt-1">
							{description}
						</p>
					)}
				</div>
				{children && (
					<div className="flex items-center space-x-4">
						{children}
					</div>
				)}
			</div>
		</div>
	)
}

interface LoadingWrapperProps {
	children: ReactNode
	isLoading: boolean
	className?: string
}

export function LoadingWrapper({ children, isLoading, className }: LoadingWrapperProps) {
	return (
		<div className={cn(
			'loading-transition',
			isLoading && 'loading',
			className
		)}>
			{children}
		</div>
	)
}