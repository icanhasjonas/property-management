'use client'

import { useState, useCallback } from 'react'

export type ToastType = 'success' | 'error' | 'warning' | 'info'

export interface Toast {
	id: string
	type: ToastType
	title?: string
	message: string
	duration?: number
}

export function useToast() {
	const [toasts, setToasts] = useState<Toast[]>([])

	const showToast = useCallback(({ type, title, message, duration = 5000 }: Omit<Toast, 'id'>) => {
		const id = Math.random().toString(36).slice(2)
		const toast: Toast = { id, type, title, message, duration }
		
		setToasts(prev => [...prev, toast])
		
		if (duration > 0) {
			setTimeout(() => {
				setToasts(prev => prev.filter(t => t.id !== id))
			}, duration)
		}

		return id
	}, [])

	const removeToast = useCallback((id: string) => {
		setToasts(prev => prev.filter(t => t.id !== id))
	}, [])

	const clearToasts = useCallback(() => {
		setToasts([])
	}, [])

	return {
		toasts,
		showToast,
		removeToast,
		clearToasts,
		success: (message: string, title?: string) => showToast({ type: 'success', title, message }),
		error: (message: string, title?: string) => showToast({ type: 'error', title, message }),
		warning: (message: string, title?: string) => showToast({ type: 'warning', title, message }),
		info: (message: string, title?: string) => showToast({ type: 'info', title, message })
	}
}