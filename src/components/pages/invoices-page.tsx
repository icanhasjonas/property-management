'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
	FileText,
	Download,
	Eye,
	Calendar,
	CreditCard,
	AlertCircle,
	CheckCircle,
	Clock,
	DollarSign
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Invoice } from '@/types'

// Import mock data
import { mockInvoices } from '@/lib/api/mock-data'

const statusConfig = {
	draft: { label: 'Draft', color: 'bg-gray-100 text-gray-700', icon: Clock },
	issued: { label: 'Issued', color: 'bg-blue-100 text-blue-700', icon: FileText },
	sent: { label: 'Sent', color: 'bg-yellow-100 text-yellow-700', icon: FileText },
	paid: { label: 'Paid', color: 'bg-green-100 text-green-700', icon: CheckCircle },
	overdue: { label: 'Overdue', color: 'bg-red-100 text-red-700', icon: AlertCircle },
	cancelled: { label: 'Cancelled', color: 'bg-gray-100 text-gray-700', icon: AlertCircle }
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

	const handleViewInvoice = (invoice: Invoice) => {
		setSelectedInvoice(invoice)
	}

	const handleDownloadInvoice = (invoice: Invoice) => {
		// In real app, this would download the PDF
		console.log('Downloading invoice:', invoice.invoiceNumber)
	}

	const totalOutstanding = invoices
		.filter(inv => ['issued', 'sent', 'overdue'].includes(inv.status))
		.reduce((sum, inv) => sum + inv.totalAmount, 0)

	const overdueInvoices = invoices.filter(inv => inv.status === 'overdue')

	return (
		<div className="space-y-6">
			{/* Header */}
			<div>
				<h1 className="text-3xl font-bold tracking-tight">Invoices</h1>
				<p className="text-muted-foreground">
					View and manage your property service invoices
				</p>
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
				<h2 className="text-xl font-semibold">Your Invoices</h2>
				{invoices.map((invoice) => {
					const StatusIcon = statusConfig[invoice.status].icon
					const isOverdue = invoice.status === 'overdue'
					const daysOverdue = isOverdue ? calculateDaysOverdue(invoice.dueDate) : 0
					
					return (
						<Card key={invoice.id} className="transition-all hover:shadow-md">
							<CardHeader>
								<div className="flex items-start justify-between">
									<div className="space-y-1">
										<div className="flex items-center space-x-3">
											<CardTitle className="text-lg">{invoice.invoiceNumber}</CardTitle>
											<Badge className={cn("text-xs", statusConfig[invoice.status].color)}>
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
												<span>Period: {invoice.periodStart.toLocaleDateString()} - {invoice.periodEnd.toLocaleDateString()}</span>
											</div>
											<div className="flex items-center space-x-1">
												<CreditCard className="w-3 h-3" />
												<span>Due: {invoice.dueDate.toLocaleDateString()}</span>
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
											{invoice.lineItems.map((item) => (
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
														<p className="text-xs text-muted-foreground">
															Reference: {invoice.paymentReference}
														</p>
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
										<Button variant="outline" size="sm" onClick={() => handleDownloadInvoice(invoice)}>
											<Download className="w-4 h-4 mr-1" />
											Download PDF
										</Button>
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
										<p>{selectedInvoice.periodStart.toLocaleDateString()} - {selectedInvoice.periodEnd.toLocaleDateString()}</p>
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
										<p className="text-xl font-bold">{formatCurrency(selectedInvoice.totalAmount, selectedInvoice.currency)}</p>
									</div>
								</div>

								<div className="border-t pt-4">
									<h4 className="font-medium mb-3">Line Items</h4>
									<div className="space-y-3">
										{selectedInvoice.lineItems.map((item) => (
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