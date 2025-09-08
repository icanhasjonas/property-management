import React, { useState, useCallback } from 'react'
import { Document, Page, pdfjs } from 'react-pdf'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ZoomIn, ZoomOut, RotateCw, Download, ChevronLeft, ChevronRight } from 'lucide-react'

// Set up the worker
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`

interface PDFViewerProps {
	fileUrl: string
	className?: string
}

export function PDFViewer({ fileUrl, className }: PDFViewerProps) {
	const [numPages, setNumPages] = useState<number>(0)
	const [pageNumber, setPageNumber] = useState<number>(1)
	const [scale, setScale] = useState<number>(1.0)
	const [rotation, setRotation] = useState<number>(0)
	const [isLoading, setIsLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	const onDocumentLoadSuccess = useCallback(({ numPages }: { numPages: number }) => {
		setNumPages(numPages)
		setIsLoading(false)
		setError(null)
	}, [])

	const onDocumentLoadError = useCallback((error: Error) => {
		console.error('PDF load error:', error)
		setError('Failed to load PDF document')
		setIsLoading(false)
	}, [])

	const goToPreviousPage = () => {
		setPageNumber(prev => Math.max(1, prev - 1))
	}

	const goToNextPage = () => {
		setPageNumber(prev => Math.min(numPages, prev + 1))
	}

	const zoomIn = () => {
		setScale(prev => Math.min(3.0, prev + 0.25))
	}

	const zoomOut = () => {
		setScale(prev => Math.max(0.5, prev - 0.25))
	}

	const rotate = () => {
		setRotation(prev => (prev + 90) % 360)
	}

	const downloadPDF = () => {
		const link = document.createElement('a')
		link.href = fileUrl
		link.download = 'contract.pdf'
		link.click()
	}

	if (error) {
		return (
			<div className={`flex items-center justify-center h-full ${className || ''}`}>
				<Card className="w-full max-w-md">
					<CardContent className="p-6 text-center">
						<div className="mb-4">
							<div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
								<Download className="w-6 h-6 text-red-600" />
							</div>
							<h3 className="font-medium text-gray-900">Cannot display PDF</h3>
							<p className="text-sm text-gray-500 mt-1">{error}</p>
						</div>
						<Button onClick={downloadPDF} size="sm">
							<Download className="w-4 h-4 mr-2" />
							Download PDF
						</Button>
					</CardContent>
				</Card>
			</div>
		)
	}

	return (
		<div className={`flex flex-col h-full ${className || ''}`}>
			{/* Toolbar */}
			<div className="flex items-center justify-between p-2 border-b bg-gray-50">
				<div className="flex items-center gap-2">
					<Button 
						variant="outline" 
						size="sm" 
						onClick={goToPreviousPage}
						disabled={pageNumber <= 1 || isLoading}
					>
						<ChevronLeft className="w-4 h-4" />
					</Button>
					<span className="text-sm font-medium px-2">
						{isLoading ? 'Loading...' : `${pageNumber} of ${numPages}`}
					</span>
					<Button 
						variant="outline" 
						size="sm" 
						onClick={goToNextPage}
						disabled={pageNumber >= numPages || isLoading}
					>
						<ChevronRight className="w-4 h-4" />
					</Button>
				</div>
				
				<div className="flex items-center gap-1">
					<Button variant="outline" size="sm" onClick={zoomOut} disabled={scale <= 0.5}>
						<ZoomOut className="w-4 h-4" />
					</Button>
					<span className="text-xs px-2 min-w-12 text-center">
						{Math.round(scale * 100)}%
					</span>
					<Button variant="outline" size="sm" onClick={zoomIn} disabled={scale >= 3.0}>
						<ZoomIn className="w-4 h-4" />
					</Button>
					<Button variant="outline" size="sm" onClick={rotate}>
						<RotateCw className="w-4 h-4" />
					</Button>
					<Button variant="outline" size="sm" onClick={downloadPDF}>
						<Download className="w-4 h-4" />
					</Button>
				</div>
			</div>

			{/* PDF Document */}
			<div className="flex-1 overflow-auto bg-gray-100 flex items-center justify-center">
				{isLoading && (
					<div className="flex items-center justify-center h-full">
						<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
					</div>
				)}
				
				<Document
					file={fileUrl}
					onLoadSuccess={onDocumentLoadSuccess}
					onLoadError={onDocumentLoadError}
					loading=""
					className="flex items-center justify-center"
				>
					<Page 
						pageNumber={pageNumber}
						scale={scale}
						rotate={rotation}
						renderTextLayer={false}
						renderAnnotationLayer={false}
						className="shadow-lg"
					/>
				</Document>
			</div>
		</div>
	)
}