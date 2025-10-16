/**
 * Invoices Resolvers
 * GraphQL IDs: invoice-query-list, invoice-query-by-id,
 *              invoice-mutation-mark-paid, invoice-mutation-download-pdf
 */

import type { GraphQLContext } from '../types'
import { mockInvoices, mockProperties } from './mock-data'

export const invoiceQueries = {
	// invoice-query-by-id
	invoice: (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const invoice = mockInvoices.find(inv => inv.id === id)

		if (!invoice) {
			throw new Error('Invoice not found')
		}

		// TODO: Check user has access to property

		return invoice
	},

	// invoice-query-list
	invoices: (_, { propertyId, filter }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		let invoices = mockInvoices.filter(inv => inv.propertyId === propertyId)

		// Apply filters
		if (filter) {
			if (filter.status) {
				invoices = invoices.filter(inv => inv.status === filter.status)
			}
			if (filter.dateFrom) {
				invoices = invoices.filter(inv =>
					inv.issuedDate >= filter.dateFrom
				)
			}
			if (filter.dateTo) {
				invoices = invoices.filter(inv =>
					inv.issuedDate <= filter.dateTo
				)
			}
		}

		return invoices
	},
}

export const invoiceMutations = {
	// invoice-mutation-mark-paid
	markInvoicePaid: (_, { id, paidDate }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		// Only admins can mark invoices as paid
		if (context.user.role !== 'ADMIN') {
			throw new Error('Unauthorized: Admin access required')
		}

		const invoice = mockInvoices.find(inv => inv.id === id)

		if (!invoice) {
			throw new Error('Invoice not found')
		}

		invoice.status = 'PAID'
		invoice.paidDate = paidDate
		invoice.updatedAt = new Date()

		return invoice
	},

	// invoice-mutation-download-pdf
	generateInvoicePDF: async (_, { id }, context: GraphQLContext) => {
		if (!context.user) {
			throw new Error('Not authenticated')
		}

		const invoice = mockInvoices.find(inv => inv.id === id)

		if (!invoice) {
			throw new Error('Invoice not found')
		}

		// TODO: Generate PDF using a PDF generation service
		// For now, return existing PDF URL or generate mock URL

		const pdfUrl = invoice.pdfUrl || `https://r2.example.com/invoices/${id}.pdf`

		return pdfUrl
	},
}

// Field resolvers for Invoice type
export const invoiceFieldResolvers = {
	property: (invoice) => {
		return mockProperties.find(p => p.id === invoice.propertyId)
	},
}
