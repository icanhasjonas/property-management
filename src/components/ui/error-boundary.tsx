import React, { Component, ErrorInfo, ReactNode } from 'react'
import { Copy, Check } from 'lucide-react'
import ErrorPage from '@/components/pages/error-page'

interface Props {
	children: ReactNode
	fallback?: ReactNode
	showDetails?: boolean
	level?: 'app' | 'page' | 'component'
}

interface State {
	hasError: boolean
	error?: Error
	copied?: boolean
}

export class ErrorBoundary extends Component<Props, State> {
	constructor(props: Props) {
		super(props)
		this.state = { hasError: false }
	}

	public static getDerivedStateFromError(error: Error): State {
		return { hasError: true, error }
	}

	public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
		const { level = 'component' } = this.props
		
		console.group(`🚨 ErrorBoundary (${level} level)`)
		console.error('Error:', error)
		console.error('Error Info:', errorInfo)
		console.groupEnd()

		// In production, send to error reporting service
		if (process.env.NODE_ENV === 'production') {
			// Example: Sentry.captureException(error, { extra: errorInfo })
		}
	}

	private resetError = () => {
		this.setState({ hasError: false, error: undefined, copied: false })
	}

	private copyErrorDetails = async () => {
		if (!this.state.error) return
		
		const errorDetails = `Error Details:
Message: ${this.state.error.message}
Stack: ${this.state.error.stack || 'No stack trace available'}
Timestamp: ${new Date().toISOString()}
URL: ${window.location.href}
User Agent: ${navigator.userAgent}`

		try {
			await navigator.clipboard.writeText(errorDetails)
			this.setState({ copied: true })
			setTimeout(() => this.setState({ copied: false }), 2000)
		} catch (err) {
			// Fallback for older browsers
			const textArea = document.createElement('textarea')
			textArea.value = errorDetails
			document.body.appendChild(textArea)
			textArea.select()
			document.execCommand('copy')
			document.body.removeChild(textArea)
			this.setState({ copied: true })
			setTimeout(() => this.setState({ copied: false }), 2000)
		}
	}

	public componentDidUpdate(prevProps: Props) {
		// Reset error state when children change (e.g., due to navigation)
		if (prevProps.children !== this.props.children && this.state.hasError) {
			this.setState({ hasError: false, error: undefined })
		}
	}

	public render() {
		if (this.state.hasError) {
			// Use custom fallback if provided
			if (this.props.fallback) {
				return this.props.fallback
			}

			// Different error pages based on level
			const { level = 'component', showDetails = process.env.NODE_ENV === 'development' } = this.props

			if (level === 'app') {
				// Full page error for app-level errors
				return (
					<ErrorPage 
						error={this.state.error}
						resetError={this.resetError}
						title="Application Error"
						showDetails={showDetails}
					/>
				)
			}

			if (level === 'page') {
				// Page-level error
				return (
					<ErrorPage 
						error={this.state.error}
						resetError={this.resetError}
						title="Page Error"
						showDetails={showDetails}
					/>
				)
			}

			// Component-level error (smaller inline error)
			return (
				<div className="p-4 border border-red-500/20 bg-red-500/10 rounded-lg">
					<div className="text-red-800 dark:text-red-200 text-sm">
						<strong>Component Error:</strong> {this.state.error?.message || 'Something went wrong with this component.'}
					</div>
					{showDetails && this.state.error?.stack && (
						<details className="mt-2">
							<summary className="text-xs text-red-600 dark:text-red-400 cursor-pointer">Stack trace</summary>
							<pre className="text-xs mt-1 text-red-600 dark:text-red-400 overflow-auto max-h-32">
								{this.state.error.stack}
							</pre>
						</details>
					)}
					<div className="mt-2 flex gap-2">
						<button 
							onClick={this.resetError}
							className="text-xs text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 underline"
						>
							Try again
						</button>
						{showDetails && (
							<button 
								onClick={this.copyErrorDetails}
								className="text-xs text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 underline flex items-center gap-1"
							>
								{this.state.copied ? (
									<>
										<Check className="w-3 h-3" />
										Copied!
									</>
								) : (
									<>
										<Copy className="w-3 h-3" />
										Copy details
									</>
								)}
							</button>
						)}
					</div>
				</div>
			)
		}

		return this.props.children
	}
}

// Convenience components for different levels
export function AppErrorBoundary({ children }: { children: ReactNode }) {
	return (
		<ErrorBoundary level="app" showDetails={process.env.NODE_ENV === 'development'}>
			{children}
		</ErrorBoundary>
	)
}

export function PageErrorBoundary({ children }: { children: ReactNode }) {
	return (
		<ErrorBoundary level="page">
			{children}
		</ErrorBoundary>
	)
}

export function ComponentErrorBoundary({ children }: { children: ReactNode }) {
	return (
		<ErrorBoundary level="component">
			{children}
		</ErrorBoundary>
	)
}

// Hook version for functional components
export function withErrorBoundary<P extends object>(
	Component: React.ComponentType<P>,
	level: 'app' | 'page' | 'component' = 'component'
) {
	return function WithErrorBoundaryWrapper(props: P) {
		return (
			<ErrorBoundary level={level}>
				<Component {...props} />
			</ErrorBoundary>
		)
	}
}