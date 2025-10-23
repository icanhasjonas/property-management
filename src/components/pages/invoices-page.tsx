import {
	AlertCircle,
	Calendar,
	CheckCircle,
	Clock,
	CreditCard,
	DollarSign,
	Download,
	Eye,
	FileDown,
	FileText,
	Package,
} from 'lucide-react'
import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
// Import mock data
import { mockInvoices } from '@/lib/api/mock-data'
import { cn } from '@/lib/utils'
import type { Invoice } from '@/types'

const statusConfig = {
	draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700', icon: Clock },
	issued: { label: 'Issued', color: 'bg-blue-100 text-blue-700', icon: FileText },
	sent: { label: 'Sent', color: 'bg-yellow-100 text-yellow-700', icon: FileText },
	paid: { label: 'Paid', color: 'bg-green-100 text-green-700', icon: CheckCircle },
	overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700', icon: AlertCircle },
	cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-700', icon: AlertCircle },
}

function formatCurrency(amount: number, currency: string = 'THB') {
	const symbol = currency === 'THB' ? '₿' : currency === 'USD' ? '$' : '€'
	return `${symbol}${amount.toLocaleString()}`
}

function calculateDaysOverdue(dueDate: Date): number {
	const today = new Date()
	const diffTime = today.getTime() - dueDate.getTime()
	return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

export default function InvoicesPage() {
	const [invoices] = useState<Invoice[]>(mockInvoices)
	const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)
	const [selectedInvoices, setSelectedInvoices] = useState<string[]>([])
	const [isDownloading, setIsDownloading] = useState(false)

	const handleViewInvoice = (invoice: Invoice) => {
		setSelectedInvoice(invoice)
	}

	const generateInvoicePDF = async (invoice: Invoice): Promise<string> => {
		// Create HTML content for the invoice
		const htmlContent = `
			<!DOCTYPE html>
			<html>
			<head>
				<meta charset="utf-8">
				<title>Invoice ${invoice.invoiceNumber}</title>
				<style>
					body { font-family: Arial, sans-serif; margin: 40px; color: #333; }
					.header { display: flex; justify-content: space-between; margin-bottom: 30px; }
					.company-info h1 { color: #2563eb; margin: 0; }
					.invoice-info { text-align: right; }
					.invoice-details { margin: 30px 0; }
					.line-items { width: 100%; border-collapse: collapse; margin: 20px 0; }
					.line-items th, .line-items td { border-bottom: 1px solid #ddd; padding: 12px; text-align: left; }
					.line-items th { background-color: #f8fafc; font-weight: 600; }
					.totals { text-align: right; margin-top: 20px; }
					.totals div { margin: 5px 0; }
					.total-final { font-weight: bold; font-size: 18px; border-top: 2px solid #333; padding-top: 10px; }
					.status-badge { display: inline-block; padding: 4px 12px; border-radius: 12px; font-size: 12px; font-weight: 500; }
					.status-paid { background-color: #dcfce7; color: #166534; }
					.status-overdue { background-color: #fee2e2; color: #dc2626; }
					.status-issued { background-color: #dbeafe; color: #1d4ed8; }
				</style>
			</head>
			<body>
				<div class="header">
					<div class="company-info">
						<h1>Malee Beach Community Portal</h1>
						<p>Ko Lanta, Thailand</p>
						<p>Email: billing@maleebeach.com</p>
					</div>
					<div class="invoice-info">
						<h2>${invoice.invoiceNumber}</h2>
						<p><strong>Issue Date:</strong> ${invoice.periodStart.toLocaleDateString()}</p>
						<p><strong>Due Date:</strong> ${invoice.dueDate.toLocaleDateString()}</p>
						<p><strong>Status:</strong> <span class="status-badge status-${invoice.status}">${statusConfig[invoice.status].label}</span></p>
					</div>
				</div>

				<div class="invoice-details">
					<h3>Billing Period</h3>
					<p>${invoice.periodStart.toLocaleDateString()} - ${invoice.periodEnd.toLocaleDateString()}</p>
				</div>

				<table class="line-items">
					<thead>
						<tr>
							<th>Description</th>
							<th>Quantity</th>
							<th>Unit Price</th>
							<th>Amount</th>
						</tr>
					</thead>
					<tbody>
						${invoice.lineItems
							.map(
								item => `
							<tr>
								<td>
									<strong>${item.description}</strong>
									${item.calculationDetails ? `<br><small style="color: #666;">${item.calculationDetails}</small>` : ''}
								</td>
								<td>${item.quantity}</td>
								<td>${formatCurrency(item.unitPrice, invoice.currency)}</td>
								<td>${formatCurrency(item.amount, invoice.currency)}</td>
							</tr>
						`,
							)
							.join('')}
					</tbody>
				</table>

				<div class="totals">
					<div>Subtotal: ${formatCurrency(invoice.subtotal, invoice.currency)}</div>
					${invoice.taxAmount > 0 ? `<div>Tax: ${formatCurrency(invoice.taxAmount, invoice.currency)}</div>` : ''}
					<div class="total-final">Total: ${formatCurrency(invoice.totalAmount, invoice.currency)}</div>
				</div>

				${
					invoice.paymentInstructions
						? `
					<div style="margin-top: 30px; padding: 20px; background-color: #f8fafc; border-left: 4px solid #2563eb;">
						<h4>Payment Instructions</h4>
						<p>${invoice.paymentInstructions}</p>
						${invoice.paymentReference ? `<p><strong>Reference:</strong> ${invoice.paymentReference}</p>` : ''}
					</div>
				`
						: ''
				}

				${
					invoice.paidDate
						? `
					<div style="margin-top: 20px; padding: 15px; background-color: #dcfce7; border: 1px solid #16a34a; border-radius: 8px; color: #166534;">
						<strong>✓ Paid on ${invoice.paidDate.toLocaleDateString()}</strong>
						${invoice.paymentMethod ? ` via ${invoice.paymentMethod}` : ''}
					</div>
				`
						: ''
				}
			</body>
			</html>
		`

		// Create a blob URL for the HTML content
		const blob = new Blob([htmlContent], { type: 'text/html' })
		return URL.createObjectURL(blob)
	}

	const generateInvoiceCSV = (invoice: Invoice): string => {
		const csvRows = [
			// Header
			['Invoice Number', 'Date', 'Due Date', 'Status', 'Description', 'Quantity', 'Unit Price', 'Amount', 'Currency'],
			// Line items
			...invoice.lineItems.map(item => [
				invoice.invoiceNumber,
				invoice.periodStart.toLocaleDateString(),
				invoice.dueDate.toLocaleDateString(),
				statusConfig[invoice.status].label,
				`"${item.description}"`,
				item.quantity.toString(),
				item.unitPrice.toString(),
				item.amount.toString(),
				invoice.currency,
			]),
			// Summary row
			['', '', '', '', 'SUBTOTAL', '', '', invoice.subtotal.toString(), invoice.currency],
			...(invoice.taxAmount > 0
				? [['', '', '', '', 'TAX', '', '', invoice.taxAmount.toString(), invoice.currency]]
				: []),
			['', '', '', '', 'TOTAL', '', '', invoice.totalAmount.toString(), invoice.currency],
		]

		return csvRows.map(row => row.join(',')).join('\n')
	}

	const handleDownloadInvoice = async (invoice: Invoice, format: 'pdf' | 'csv' = 'pdf') => {
		try {
			if (format === 'pdf') {
				const htmlUrl = await generateInvoicePDF(invoice)

				// Open the HTML in a new window for the user to print as PDF
				const printWindow = window.open(htmlUrl, '_blank')
				if (printWindow) {
					printWindow.onload = () => {
						// Auto-trigger print dialog after a short delay
						setTimeout(() => {
							printWindow.print()
						}, 500)
					}
				} else {
					alert('Please allow pop-ups to download invoices as PDF')
				}
			} else if (format === 'csv') {
				const csvContent = generateInvoiceCSV(invoice)
				const blob = new Blob([csvContent], { type: 'text/csv' })
				const url = URL.createObjectURL(blob)

				const a = document.createElement('a')
				a.href = url
				a.download = `invoice-${invoice.invoiceNumber}.csv`
				document.body.appendChild(a)
				a.click()
				document.body.removeChild(a)
				URL.revokeObjectURL(url)
			}
		} catch (error) {
			console.error('Error generating invoice download:', error)
			alert('Failed to download invoice. Please try again.')
		}
	}

	const handleBulkDownload = async (format: 'pdf' | 'csv' = 'csv') => {
		if (selectedInvoices.length === 0) {
			alert('Please select invoices to download')
			return
		}

		setIsDownloading(true)

		try {
			const selectedInvoiceObjects = invoices.filter(inv => selectedInvoices.includes(inv.id))

			if (format === 'csv') {
				// Generate combined CSV for all selected invoices
				const allCsvRows = [
					[
						'Invoice Number',
						'Date',
						'Due Date',
						'Status',
						'Description',
						'Quantity',
						'Unit Price',
						'Amount',
						'Currency',
					],
				]

				selectedInvoiceObjects.forEach(invoice => {
					invoice.lineItems.forEach(item => {
						allCsvRows.push([
							invoice.invoiceNumber,
							invoice.periodStart.toLocaleDateString(),
							invoice.dueDate.toLocaleDateString(),
							statusConfig[invoice.status].label,
							`"${item.description}"`,
							item.quantity.toString(),
							item.unitPrice.toString(),
							item.amount.toString(),
							invoice.currency,
						])
					})

					// Add summary rows for each invoice
					allCsvRows.push([
						'',
						'',
						'',
						'',
						`${invoice.invoiceNumber} SUBTOTAL`,
						'',
						'',
						invoice.subtotal.toString(),
						invoice.currency,
					])
					if (invoice.taxAmount > 0) {
						allCsvRows.push([
							'',
							'',
							'',
							'',
							`${invoice.invoiceNumber} TAX`,
							'',
							'',
							invoice.taxAmount.toString(),
							invoice.currency,
						])
					}
					allCsvRows.push([
						'',
						'',
						'',
						'',
						`${invoice.invoiceNumber} TOTAL`,
						'',
						'',
						invoice.totalAmount.toString(),
						invoice.currency,
					])
					allCsvRows.push(['', '', '', '', '', '', '', '', '']) // Separator row
				})

				const csvContent = allCsvRows.map(row => row.join(',')).join('\n')
				const blob = new Blob([csvContent], { type: 'text/csv' })
				const url = URL.createObjectURL(blob)

				const a = document.createElement('a')
				a.href = url
				a.download = `invoices-${new Date().toISOString().slice(0, 10)}.csv`
				document.body.appendChild(a)
				a.click()
				document.body.removeChild(a)
				URL.revokeObjectURL(url)
			} else if (format === 'pdf') {
				// For PDF bulk download, create separate PDF windows for each invoice
				// In a real app, you might want to combine them into a single PDF
				for (const invoice of selectedInvoiceObjects) {
					await new Promise(resolve => setTimeout(resolve, 500)) // Delay to avoid popup blockers
					await handleDownloadInvoice(invoice, 'pdf')
				}
			}

			// Clear selections
			setSelectedInvoices([])
		} catch (error) {
			console.error('Error with bulk download:', error)
			alert('Failed to download invoices. Please try again.')
		} finally {
			setIsDownloading(false)
		}
	}

	const toggleInvoiceSelection = (invoiceId: string) => {
		setSelectedInvoices(prev => (prev.includes(invoiceId) ? prev.filter(id => id !== invoiceId) : [...prev, invoiceId]))
	}

	const selectAllInvoices = () => {
		if (selectedInvoices.length === invoices.length) {
			setSelectedInvoices([])
		} else {
			setSelectedInvoices(invoices.map(inv => inv.id))
		}
	}

	const totalOutstanding = invoices
		.filter(inv => ['issued', 'sent', 'overdue'].includes(inv.status))
		.reduce((sum, inv) => sum + inv.totalAmount, 0)

	const overdueInvoices = invoices.filter(inv => inv.status === 'overdue')

	return (
		<div className="space-y-6">
			{/* Header */}
			<div className="flex items-start justify-between">
				<div>
					<h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
					<p className="text-muted-foreground">View and manage your property service invoices</p>
				</div>

				{/* Bulk Actions */}
				{selectedInvoices.length > 0 && (
					<div className="flex items-center space-x-2">
						<span className="text-sm text-muted-foreground">{selectedInvoices.length} selected</span>
						<DropdownMenu>
							<DropdownMenuTrigger asChild>
								<Button variant="outline" disabled={isDownloading}>
									<Package className="w-4 h-4 mr-2" />
									{isDownloading ? 'Downloading...' : 'Bulk Download'}
								</Button>
							</DropdownMenuTrigger>
							<DropdownMenuContent>
								<DropdownMenuItem onClick={() => handleBulkDownload('csv')}>
									<FileDown className="w-4 h-4 mr-2" />
									Download as CSV
								</DropdownMenuItem>
								<DropdownMenuItem onClick={() => handleBulkDownload('pdf')}>
									<FileText className="w-4 h-4 mr-2" />
									Download as PDF
								</DropdownMenuItem>
								<DropdownMenuSeparator />
								<DropdownMenuItem onClick={() => setSelectedInvoices([])}>Clear Selection</DropdownMenuItem>
							</DropdownMenuContent>
						</DropdownMenu>
					</div>
				)}
			</div>

			{/* Summary Cards */}
			<div className="grid grid-cols-1 md:grid-cols-3 gap-4">
				<Card>
					<CardContent className="p-6">
						<div className="flex items-center space-x-2">
							<DollarSign className="h-4 w-4 text-muted-foreground" />
							<div className="space-y-1">
								<p className="text-sm font-medium leading-none">Total Outstanding</p>
								<p className="text-2xl font-bold">{formatCurrency(totalOutstanding)}</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center space-x-2">
							<AlertCircle className="h-4 w-4 text-red-500" />
							<div className="space-y-1">
								<p className="text-sm font-medium leading-none">Overdue Invoices</p>
								<p className="text-2xl font-bold">{overdueInvoices.length}</p>
							</div>
						</div>
					</CardContent>
				</Card>

				<Card>
					<CardContent className="p-6">
						<div className="flex items-center space-x-2">
							<FileText className="h-4 w-4 text-muted-foreground" />
							<div className="space-y-1">
								<p className="text-sm font-medium leading-none">Total Invoices</p>
								<p className="text-2xl font-bold">{invoices.length}</p>
							</div>
						</div>
					</CardContent>
				</Card>
			</div>

			{/* Invoice List */}
			<div className="space-y-4">
				<div className="flex items-center justify-between">
					<h2 className="text-xl font-semibold">Your Invoices</h2>
					<div className="flex items-center space-x-2">
						<Checkbox checked={selectedInvoices.length === invoices.length} onCheckedChange={selectAllInvoices} />
						<span className="text-sm text-muted-foreground">Select All</span>
					</div>
				</div>
				{invoices.map(invoice => {
					const StatusIcon = statusConfig[invoice.status].icon
					const isOverdue = invoice.status === 'overdue'
					const daysOverdue = isOverdue ? calculateDaysOverdue(invoice.dueDate) : 0

					return (
						<Card key={invoice.id} className="transition-all hover:shadow-md">
							<CardHeader>
								<div className="flex items-start justify-between">
									<div className="flex items-start space-x-3">
										<Checkbox
											checked={selectedInvoices.includes(invoice.id)}
											onCheckedChange={() => toggleInvoiceSelection(invoice.id)}
											className="mt-1"
										/>
										<div className="space-y-1">
											<div className="flex items-center space-x-3">
												<CardTitle className="text-lg">{invoice.invoiceNumber}</CardTitle>
												<Badge className={cn('text-xs', statusConfig[invoice.status].color)}>
													{statusConfig[invoice.status].label}
												</Badge>
												{isOverdue && (
													<Badge variant="destructive" className="text-xs">
														{daysOverdue} days overdue
													</Badge>
												)}
											</div>
											<div className="flex items-center space-x-4 text-sm text-muted-foreground">
												<div className="flex items-center space-x-1">
													<Calendar className="w-3 h-3" />
													<span>
														Period: {invoice.periodStart.toLocaleDateString()} -{' '}
														{invoice.periodEnd.toLocaleDateString()}
													</span>
												</div>
												<div className="flex items-center space-x-1">
													<CreditCard className="w-3 h-3" />
													<span>Due: {invoice.dueDate.toLocaleDateString()}</span>
												</div>
											</div>
										</div>
									</div>
									<div className="flex items-center space-x-2">
										<StatusIcon className="w-4 h-4" />
										<span className="text-2xl font-bold">{formatCurrency(invoice.totalAmount, invoice.currency)}</span>
									</div>
								</div>
							</CardHeader>
							<CardContent>
								<div className="space-y-4">
									{/* Line Items Summary */}
									<div className="space-y-2">
										<h4 className="font-medium text-sm">Services</h4>
										<div className="space-y-1">
											{invoice.lineItems.map(item => (
												<div key={item.id} className="flex justify-between text-sm">
													<div className="flex-1">
														<span>{item.description}</span>
														{item.calculationDetails && (
															<p className="text-xs text-muted-foreground">{item.calculationDetails}</p>
														)}
													</div>
													<div className="text-right">
														<span>{formatCurrency(item.amount, invoice.currency)}</span>
														{item.quantity > 1 && (
															<p className="text-xs text-muted-foreground">
																{item.quantity} × {formatCurrency(item.unitPrice, invoice.currency)}
															</p>
														)}
													</div>
												</div>
											))}
										</div>
									</div>

									{/* Invoice Totals */}
									<div className="border-t pt-2 space-y-1 text-sm">
										<div className="flex justify-between">
											<span>Subtotal:</span>
											<span>{formatCurrency(invoice.subtotal, invoice.currency)}</span>
										</div>
										{invoice.taxAmount > 0 && (
											<div className="flex justify-between">
												<span>Tax:</span>
												<span>{formatCurrency(invoice.taxAmount, invoice.currency)}</span>
											</div>
										)}
										<div className="flex justify-between font-semibold text-base border-t pt-1">
											<span>Total:</span>
											<span>{formatCurrency(invoice.totalAmount, invoice.currency)}</span>
										</div>
									</div>

									{/* Payment Information */}
									{(invoice.paymentInstructions || invoice.paidDate) && (
										<div className="border-t pt-2">
											{invoice.paidDate ? (
												<div className="flex items-center space-x-2 text-sm text-green-600">
													<CheckCircle className="w-4 h-4" />
													<span>Paid on {invoice.paidDate.toLocaleDateString()}</span>
													{invoice.paymentMethod && <span>via {invoice.paymentMethod}</span>}
												</div>
											) : (
												<div className="space-y-1">
													<p className="text-sm font-medium">Payment Instructions:</p>
													<p className="text-sm text-muted-foreground">{invoice.paymentInstructions}</p>
													{invoice.paymentReference && (
														<p className="text-xs text-muted-foreground">Reference: {invoice.paymentReference}</p>
													)}
												</div>
											)}
										</div>
									)}

									{/* Actions */}
									<div className="flex justify-end space-x-2 pt-2 border-t">
										<Button variant="outline" size="sm" onClick={() => handleViewInvoice(invoice)}>
											<Eye className="w-4 h-4 mr-1" />
											View
										</Button>
										<DropdownMenu>
											<DropdownMenuTrigger asChild>
												<Button variant="outline" size="sm">
													<Download className="w-4 h-4 mr-1" />
													Download
												</Button>
											</DropdownMenuTrigger>
											<DropdownMenuContent>
												<DropdownMenuItem onClick={() => handleDownloadInvoice(invoice, 'pdf')}>
													<FileText className="w-4 h-4 mr-2" />
													PDF
												</DropdownMenuItem>
												<DropdownMenuItem onClick={() => handleDownloadInvoice(invoice, 'csv')}>
													<FileDown className="w-4 h-4 mr-2" />
													CSV
												</DropdownMenuItem>
											</DropdownMenuContent>
										</DropdownMenu>
									</div>
								</div>
							</CardContent>
						</Card>
					)
				})}
			</div>

			{/* Invoice Detail Modal/View would go here */}
			{selectedInvoice && (
				<div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
					<Card className="max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
						<CardHeader>
							<div className="flex items-start justify-between">
								<div>
									<CardTitle>Invoice Details</CardTitle>
									<CardDescription>{selectedInvoice.invoiceNumber}</CardDescription>
								</div>
								<Button variant="ghost" onClick={() => setSelectedInvoice(null)}>
									×
								</Button>
							</div>
						</CardHeader>
						<CardContent>
							<div className="space-y-4">
								<div className="grid grid-cols-2 gap-4 text-sm">
									<div>
										<p className="font-medium">Billing Period</p>
										<p>
											{selectedInvoice.periodStart.toLocaleDateString()} -{' '}
											{selectedInvoice.periodEnd.toLocaleDateString()}
										</p>
									</div>
									<div>
										<p className="font-medium">Due Date</p>
										<p>{selectedInvoice.dueDate.toLocaleDateString()}</p>
									</div>
									<div>
										<p className="font-medium">Status</p>
										<Badge className={statusConfig[selectedInvoice.status].color}>
											{statusConfig[selectedInvoice.status].label}
										</Badge>
									</div>
									<div>
										<p className="font-medium">Total Amount</p>
										<p className="text-xl font-bold">
											{formatCurrency(selectedInvoice.totalAmount, selectedInvoice.currency)}
										</p>
									</div>
								</div>

								<div className="border-t pt-4">
									<h4 className="font-medium mb-3">Line Items</h4>
									<div className="space-y-3">
										{selectedInvoice.lineItems.map(item => (
											<div key={item.id} className="flex justify-between items-start p-3 bg-gray-50 rounded">
												<div className="flex-1">
													<p className="font-medium">{item.description}</p>
													{item.calculationDetails && (
														<p className="text-sm text-muted-foreground mt-1">{item.calculationDetails}</p>
													)}
													<p className="text-sm text-muted-foreground">
														Quantity: {item.quantity} × {formatCurrency(item.unitPrice, selectedInvoice.currency)}
													</p>
												</div>
												<div className="text-right">
													<p className="font-bold">{formatCurrency(item.amount, selectedInvoice.currency)}</p>
												</div>
											</div>
										))}
									</div>
								</div>
							</div>
						</CardContent>
					</Card>
				</div>
			)}
		</div>
	)
}
