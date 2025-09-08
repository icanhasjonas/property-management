'use client'

import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Toast, ToastType } from '@/hooks/use-toast'
import { cn } from '@/lib/utils'

const toastConfig = {
	success: {
		icon: CheckCircle,
		className: 'border-green-200 bg-green-50 text-green-900',
		iconClassName: 'text-green-600'
	},
	error: {
		icon: AlertCircle,
		className: 'border-red-200 bg-red-50 text-red-900',
		iconClassName: 'text-red-600'
	},
	warning: {
		icon: AlertTriangle,
		className: 'border-orange-200 bg-orange-50 text-orange-900',
		iconClassName: 'text-orange-600'
	},
	info: {
		icon: Info,
		className: 'border-blue-200 bg-blue-50 text-blue-900',
		iconClassName: 'text-blue-600'
	}
}

interface ToastComponentProps {
	toast: Toast
	onRemove: (id: string) => void
}

export function ToastComponent({ toast, onRemove }: ToastComponentProps) {
	const config = toastConfig[toast.type]
	const IconComponent = config.icon

	return (
		<Card className={cn('shadow-lg', config.className)}>
			<CardContent className="p-4">
				<div className="flex items-start space-x-3">
					<IconComponent className={cn('w-5 h-5 mt-0.5 flex-shrink-0', config.iconClassName)} />
					<div className="flex-1 min-w-0">
						{toast.title && (
							<p className="font-semibold text-sm">{toast.title}</p>
						)}
						<p className="text-sm">{toast.message}</p>
					</div>
					<Button
						variant="ghost"
						size="sm"
						onClick={() => onRemove(toast.id)}
						className="h-6 w-6 p-0 text-current hover:bg-current/10"
					>
						<X className="w-4 h-4" />
					</Button>
				</div>
			</CardContent>
		</Card>
	)
}

interface ToastContainerProps {
	toasts: Toast[]
	onRemove: (id: string) => void
}

export function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
	if (toasts.length === 0) return null

	return (
		<div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm w-full">
			{toasts.map(toast => (
				<ToastComponent key={toast.id} toast={toast} onRemove={onRemove} />
			))}
		</div>
	)
}