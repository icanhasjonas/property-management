import React from 'react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { SmoothLink, NavigationButton } from '../smooth-link'
import { mockNavigate } from '../../../test-setup'

// TanStack Router mocks are already set up in test-setup.ts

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
		// TanStack Router navigate uses object syntax
		expect(mockNavigate).toHaveBeenCalledWith({ to: '/properties', replace: false })
	})

	it('should navigate with replace option', () => {
		render(
			<SmoothLink href="/dashboard" replace>
				Dashboard
			</SmoothLink>
		)

		fireEvent.click(screen.getByText('Dashboard'))
		expect(mockNavigate).toHaveBeenCalledWith({ to: '/dashboard', replace: true })
	})

	it('should prevent navigation when disabled', () => {
		render(
			<SmoothLink href="/properties" disabled>
				Properties
			</SmoothLink>
		)

		fireEvent.click(screen.getByText('Properties'))
		expect(mockNavigate).not.toHaveBeenCalled()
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
		expect(mockNavigate).toHaveBeenCalledWith({ to: '/invoices', replace: false })
	})
})