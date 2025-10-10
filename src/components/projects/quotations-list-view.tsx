import { ProjectQuotation } from '@/types'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { Building2, Calendar, DollarSign, Users, FileText } from 'lucide-react'
import { cn } from '@/lib/utils'

interface QuotationsListViewProps {
	quotations: ProjectQuotation[]
	onQuotationClick: (quotation: ProjectQuotation) => void
}

const statusConfig = {
	draft: { label: 'Draft', color: 'bg-gray-100 text-gray-800' },
	submitted: { label: 'Submitted', color: 'bg-blue-100 text-blue-800' },
	under_review: { label: 'Under Review', color: 'bg-yellow-100 text-yellow-800' },
	accepted: { label: 'Accepted', color: 'bg-green-100 text-green-800' },
	rejected: { label: 'Rejected', color: 'bg-red-100 text-red-800' },
	expired: { label: 'Expired', color: 'bg-gray-100 text-gray-800' },
}

export function QuotationsListView({ quotations, onQuotationClick }: QuotationsListViewProps) {
	if (quotations.length === 0) {
		return (
			<div className="text-center py-12 text-muted-foreground">
				<FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
				<p>No quotations found</p>
				<p className="text-sm mt-2">Create your first quotation to get started</p>
			</div>
		)
	}

	return (
		<div className="grid gap-4">
			{quotations.map((quotation) => (
				<QuotationCard
					key={quotation.id}
					quotation={quotation}
					onClick={() => onQuotationClick(quotation)}
				/>
			))}
		</div>
	)
}

interface QuotationCardProps {
	quotation: ProjectQuotation
	onClick: () => void
}

function QuotationCard({ quotation, onClick }: QuotationCardProps) {
	const statusInfo = statusConfig[quotation.status]
	const currencySymbol = quotation.currency === 'THB' ? '฿' : quotation.currency

	return (
		<Card
			className="p-6 hover:bg-accent/50 cursor-pointer transition-colors"
			onClick={onClick}
		>
			<div className="flex items-start justify-between gap-4">
				{/* Left side - Main info */}
				<div className="flex-1 space-y-3">
					{/* Title and quotation number */}
					<div>
						<div className="flex items-center gap-2 mb-1">
							<h3 className="font-semibold text-lg">{quotation.title}</h3>
							<Badge variant="outline" className="text-xs">
								{quotation.quotationNumber}
							</Badge>
						</div>
						{quotation.description && (
							<p className="text-sm text-muted-foreground line-clamp-2">
								{quotation.description}
							</p>
						)}
					</div>

					{/* Provider and participants */}
					<div className="flex items-center gap-4 text-sm">
						<div className="flex items-center gap-1.5 text-muted-foreground">
							<Building2 className="h-4 w-4" />
							<span>{quotation.providerName}</span>
						</div>
						{quotation.participants && quotation.participants.length > 0 && (
							<div className="flex items-center gap-1.5 text-muted-foreground">
								<Users className="h-3.5 w-3.5" />
								<span>{quotation.participants.length} participant{quotation.participants.length !== 1 ? 's' : ''}</span>
							</div>
						)}
					</div>

					{/* Dates */}
					<div className="flex items-center gap-4 text-xs text-muted-foreground">
						{quotation.submittedAt && (
							<div className="flex items-center gap-1.5">
								<Calendar className="h-3.5 w-3.5" />
								<span>Submitted {new Date(quotation.submittedAt).toLocaleDateString()}</span>
							</div>
						)}
						{quotation.validUntil && new Date(quotation.validUntil) > new Date() && (
							<div className="flex items-center gap-1.5">
								<span>Valid until {new Date(quotation.validUntil).toLocaleDateString()}</span>
							</div>
						)}
					</div>
				</div>

				{/* Right side - Status and amount */}
				<div className="flex flex-col items-end gap-3">
					<Badge variant="outline" className={cn('font-medium', statusInfo.color)}>
						{statusInfo.label}
					</Badge>
					<div className="text-right">
						<div className="text-sm text-muted-foreground">Total Amount</div>
						<div className="text-2xl font-bold">
							{currencySymbol}{quotation.totalAmount.toLocaleString()}
						</div>
					</div>
				</div>
			</div>

			{/* Line items summary */}
			{quotation.lineItems.length > 0 && (
				<div className="mt-4 pt-4 border-t">
					<div className="text-xs text-muted-foreground">
						{quotation.lineItems.length} line item{quotation.lineItems.length !== 1 ? 's' : ''}
						{quotation.lineItems.length > 0 && (
							<span className="ml-2">
								• {quotation.lineItems[0].description}
								{quotation.lineItems.length > 1 && ` and ${quotation.lineItems.length - 1} more`}
							</span>
						)}
					</div>
				</div>
			)}
		</Card>
	)
}
