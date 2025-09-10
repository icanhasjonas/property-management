import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SmoothLink, NavigationButton } from '../smooth-link'

const mockPush = vi.fn()
const mockReplace = vi.fn()

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		push: mockPush,
		replace: mockReplace
	})
}))

vi.mock('next/link', () => {
	return {
		default: ({ children, onClick, ...props }: React.PropsWithChildren<{ onClick?: () => void; [key: string]: unknown }>) => (
			<a onClick={onClick} {...props}>
				{children}
			</a>
		)
	}
})

describe('SmoothLink', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('should render children correctly', () => {
		render(
			<SmoothLink href="/dashboard">
				Dashboard
			</SmoothLink>
		)

		expect(screen.getByText('Dashboard')).toBeInTheDocument()
	})

	it('should navigate on click', () => {
		render(
			<SmoothLink href="/properties">
				Properties
			</SmoothLink>
		)

		fireEvent.click(screen.getByText('Properties'))
		expect(mockPush).toHaveBeenCalledWith('/properties', { scroll: true })
	})

	it('should navigate with replace option', () => {
		render(
			<SmoothLink href="/dashboard" replace>
				Dashboard
			</SmoothLink>
		)

		fireEvent.click(screen.getByText('Dashboard'))
		expect(mockReplace).toHaveBeenCalledWith('/dashboard', { scroll: true })
	})

	it('should prevent navigation when disabled', () => {
		render(
			<SmoothLink href="/properties" disabled>
				Properties
			</SmoothLink>
		)

		fireEvent.click(screen.getByText('Properties'))
		expect(mockPush).not.toHaveBeenCalled()
	})

	it('should handle external links', () => {
		render(
			<SmoothLink href="https://example.com" external>
				External Link
			</SmoothLink>
		)

		const link = screen.getByText('External Link')
		expect(link.closest('a')).toHaveAttribute('target', '_blank')
		expect(link.closest('a')).toHaveAttribute('rel', 'noopener noreferrer')
	})

	it('should call custom onClick handler', () => {
		const onClickMock = vi.fn()
		
		render(
			<SmoothLink href="/test" onClick={onClickMock}>
				Test Link
			</SmoothLink>
		)

		fireEvent.click(screen.getByText('Test Link'))
		expect(onClickMock).toHaveBeenCalled()
	})
})

describe('NavigationButton', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it('should render as button with correct styling', () => {
		render(
			<NavigationButton href="/services" variant="default">
				Services
			</NavigationButton>
		)

		const button = screen.getByText('Services')
		expect(button).toBeInTheDocument()
	})

	it('should navigate on click', () => {
		render(
			<NavigationButton href="/invoices">
				Invoices
			</NavigationButton>
		)

		fireEvent.click(screen.getByText('Invoices'))
		expect(mockPush).toHaveBeenCalledWith('/invoices', { scroll: true })
	})
})