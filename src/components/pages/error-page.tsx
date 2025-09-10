import { useState } from 'react'
import { AlertTriangle, Home, RefreshCw, ArrowLeft, Bug, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { useNavigate } from 'react-router-dom'

interface ErrorPageProps {
	error?: Error
	resetError?: () => void
	title?: string
	showDetails?: boolean
}

export default function ErrorPage({ 
	error, 
	resetError, 
	title = "Something went wrong",
	showDetails = false 
}: ErrorPageProps) {
	const navigate = useNavigate()
	const [showFullDetails, setShowFullDetails] = useState(false)
	const [copied, setCopied] = useState(false)

	const handleGoHome = () => {
		if (resetError) {
			resetError()
		}
		navigate('/dashboard')
	}

	const handleGoBack = () => {
		window.history.back()
	}

	const handleReload = () => {
		if (resetError) {
			resetError()
		} else {
			window.location.reload()
		}
	}

	const handleCopyError = async () => {
		if (!error) return
		
		const errorDetails = `Error Details:
Message: ${error.message}
Stack: ${error.stack || 'No stack trace available'}
Timestamp: ${new Date().toISOString()}
URL: ${window.location.href}
User Agent: ${navigator.userAgent}`

		try {
			await navigator.clipboard.writeText(errorDetails)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		} catch (err) {
			// Fallback for older browsers
			const textArea = document.createElement('textarea')
			textArea.value = errorDetails
			document.body.appendChild(textArea)
			textArea.select()
			document.execCommand('copy')
			document.body.removeChild(textArea)
			setCopied(true)
			setTimeout(() => setCopied(false), 2000)
		}
	}

	const handleReportError = () => {
		// In a real app, this would send error details to monitoring service
		const errorDetails = {
			message: error?.message,
			stack: error?.stack,
			timestamp: new Date().toISOString(),
			userAgent: navigator.userAgent,
			url: window.location.href
		}
		
		console.group('🐛 Error Report')
		console.error('Error details:', errorDetails)
		console.groupEnd()
		
		// Could integrate with Sentry, LogRocket, etc.
		alert('Error details have been logged. Please check the browser console or contact support if the issue persists.')
	}

	return (
		<div className="min-h-screen bg-background flex items-center justify-center p-6">
			<div className="max-w-md w-full space-y-6">
				{/* Main Error Card */}
				<Card className="text-center">
					<CardHeader className="pb-4">
						<div className="mx-auto w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
							<AlertTriangle className="w-8 h-8 text-red-600 dark:text-red-400" />
						</div>
						<CardTitle className="text-xl">
							{title}
						</CardTitle>
						<CardDescription>
							{error?.message || "An unexpected error occurred while loading this page."}
						</CardDescription>
					</CardHeader>
					<CardContent className="space-y-4">
						{/* Action Buttons */}
						<div className="flex flex-col space-y-2">
							<Button onClick={handleReload} className="w-full">
								<RefreshCw className="w-4 h-4 mr-2" />
								Try Again
							</Button>
							<div className="grid grid-cols-2 gap-2">
								<Button variant="outline" onClick={handleGoBack}>
									<ArrowLeft className="w-4 h-4 mr-2" />
									Go Back
								</Button>
								<Button variant="outline" onClick={handleGoHome}>
									<Home className="w-4 h-4 mr-2" />
									Dashboard
								</Button>
							</div>
						</div>
					</CardContent>
				</Card>

				{/* Error Details (Development) */}
				{showDetails && error && (
					<Card>
						<CardHeader>
							<CardTitle className="text-sm flex items-center justify-between">
								<div className="flex items-center">
									<Bug className="w-4 h-4 mr-2" />
									Error Details
								</div>
								<Button 
									variant="ghost" 
									size="sm"
									onClick={() => setShowFullDetails(!showFullDetails)}
									className="h-auto p-1"
								>
									{showFullDetails ? (
										<ChevronUp className="w-4 h-4" />
									) : (
										<ChevronDown className="w-4 h-4" />
									)}
								</Button>
							</CardTitle>
						</CardHeader>
						<CardContent>
							<Alert variant="destructive">
								<AlertDescription>
									<div className="space-y-2 text-xs">
										<div className="break-words">
											<strong>Message:</strong> {error.message}
										</div>
										{error.stack && (
											<div>
												<strong>Stack:</strong>
												{showFullDetails ? (
													<pre className="mt-1 text-xs bg-muted/50 p-2 rounded overflow-auto max-h-64 whitespace-pre-wrap break-all">
														{error.stack}
													</pre>
												) : (
													<div>
														<div className="mt-1 text-xs bg-muted/50 p-2 rounded break-words">
															{error.stack.split('\n')[0]}
															{error.stack.split('\n').length > 1 && (
																<span className="text-muted-foreground ml-2">
																	(+{error.stack.split('\n').length - 1} more lines - click arrow to expand)
																</span>
															)}
														</div>
													</div>
												)}
											</div>
										)}
									</div>
								</AlertDescription>
							</Alert>
							<div className="grid grid-cols-2 gap-2 mt-2">
								<Button 
									variant="ghost" 
									size="sm" 
									onClick={handleCopyError}
									className="flex items-center"
								>
									{copied ? (
										<>
											<Check className="w-4 h-4 mr-2" />
											Copied!
										</>
									) : (
										<>
											<Copy className="w-4 h-4 mr-2" />
											Copy Details
										</>
									)}
								</Button>
								<Button 
									variant="ghost" 
									size="sm" 
									onClick={handleReportError}
								>
									Report Error
								</Button>
							</div>
						</CardContent>
					</Card>
				)}

				{/* Help Text */}
				<div className="text-center text-sm text-muted-foreground">
					<p>If this problem continues, please contact support.</p>
					<p className="mt-1">
						<strong>Malee Beach Community Portal</strong> v1.0.0
					</p>
				</div>
			</div>
		</div>
	)
}