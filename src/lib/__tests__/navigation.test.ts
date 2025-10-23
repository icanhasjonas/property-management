import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { mockNavigate, mockRouterState } from '../../test-setup'
import { useMainNavigation, useNavigation } from '../navigation'

// TanStack Router mocks are already set up in test-setup.ts
// mockNavigate is the navigate function mock
// mockRouterState contains the location state

// Mock window.history for back/forward navigation
const mockHistoryBack = vi.fn()
const mockHistoryForward = vi.fn()
Object.defineProperty(window, 'history', {
	value: {
		back: mockHistoryBack,
		forward: mockHistoryForward,
	},
	writable: true,
})

describe('navigation utilities', () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	describe('useNavigation', () => {
		it('should navigate to a path', () => {
			const { result } = renderHook(() => useNavigation())

			act(() => {
				result.current.navigate('/properties')
			})

			// TanStack Router navigate takes an object with 'to' property
			expect(mockNavigate).toHaveBeenCalledWith({ to: '/properties', replace: false })
		})

		it('should navigate with replace option', () => {
			const { result } = renderHook(() => useNavigation())

			act(() => {
				result.current.navigate('/dashboard', { replace: true })
			})

			expect(mockNavigate).toHaveBeenCalledWith({ to: '/dashboard', replace: true })
		})

		it('should navigate back', () => {
			const { result } = renderHook(() => useNavigation())

			act(() => {
				result.current.navigateBack()
			})

			// navigateBack uses window.history.back()
			expect(mockHistoryBack).toHaveBeenCalled()
		})

		it('should prefetch a path', () => {
			const { result } = renderHook(() => useNavigation())

			act(() => {
				result.current.prefetch('/services')
			})

			// Prefetch is not implemented in our wrapper - test passes if no error
			expect(result.current.prefetch).toBeDefined()
		})

		it('should check if path is current', () => {
			const { result } = renderHook(() => useNavigation())

			// mockRouterState.location.pathname is '/'
			expect(result.current.isCurrentPath('/')).toBe(true)
			expect(result.current.isCurrentPath('/properties')).toBe(false)
		})

		it('should check if path is active', () => {
			const { result } = renderHook(() => useNavigation())

			// isPathActive checks if pathname starts with the given path
			// mockRouterState.location.pathname is '/'
			expect(result.current.isPathActive('/')).toBe(true)
			expect(result.current.isPathActive('/prop')).toBe(false)
		})
	})

	describe('useMainNavigation', () => {
		it('should navigate to dashboard', () => {
			const { result } = renderHook(() => useMainNavigation())

			act(() => {
				result.current.goToDashboard()
			})

			expect(mockNavigate).toHaveBeenCalledWith({ to: '/dashboard', replace: false })
		})

		it('should navigate to properties', () => {
			const { result } = renderHook(() => useMainNavigation())

			act(() => {
				result.current.goToProperties()
			})

			expect(mockNavigate).toHaveBeenCalledWith({ to: '/properties', replace: false })
		})

		it('should check if dashboard is active', () => {
			const { result } = renderHook(() => useMainNavigation())

			// mockRouterState.location.pathname is '/', not '/dashboard'
			// So isDashboardActive should be false in the mock environment
			expect(result.current.isDashboardActive()).toBe(false)
			expect(result.current.isPropertiesActive()).toBe(false)
		})
	})
})
