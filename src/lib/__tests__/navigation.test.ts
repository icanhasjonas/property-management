import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useNavigation, useMainNavigation } from '../navigation'

// Mock Next.js navigation
const mockPush = vi.fn()
const mockReplace = vi.fn()
const mockBack = vi.fn()
const mockForward = vi.fn()
const mockPrefetch = vi.fn()

vi.mock('next/navigation', () => ({
	useRouter: () => ({
		push: mockPush,
		replace: mockReplace,
		back: mockBack,
		forward: mockForward,
		prefetch: mockPrefetch
	}),
	usePathname: () => '/dashboard'
}))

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

			expect(mockPush).toHaveBeenCalledWith('/properties', { scroll: true })
		})

		it('should navigate with replace option', () => {
			const { result } = renderHook(() => useNavigation())

			act(() => {
				result.current.navigate('/dashboard', { replace: true })
			})

			expect(mockReplace).toHaveBeenCalledWith('/dashboard', { scroll: true })
		})

		it('should navigate back', () => {
			const { result } = renderHook(() => useNavigation())

			act(() => {
				result.current.navigateBack()
			})

			expect(mockBack).toHaveBeenCalled()
		})

		it('should prefetch a path', () => {
			const { result } = renderHook(() => useNavigation())

			act(() => {
				result.current.prefetch('/services')
			})

			expect(mockPrefetch).toHaveBeenCalledWith('/services')
		})

		it('should check if path is current', () => {
			const { result } = renderHook(() => useNavigation())

			expect(result.current.isCurrentPath('/dashboard')).toBe(true)
			expect(result.current.isCurrentPath('/properties')).toBe(false)
		})

		it('should check if path is active', () => {
			const { result } = renderHook(() => useNavigation())

			expect(result.current.isPathActive('/dash')).toBe(true)
			expect(result.current.isPathActive('/prop')).toBe(false)
		})
	})

	describe('useMainNavigation', () => {
		it('should navigate to dashboard', () => {
			const { result } = renderHook(() => useMainNavigation())

			act(() => {
				result.current.goToDashboard()
			})

			expect(mockPush).toHaveBeenCalledWith('/dashboard', { scroll: true })
		})

		it('should navigate to properties', () => {
			const { result } = renderHook(() => useMainNavigation())

			act(() => {
				result.current.goToProperties()
			})

			expect(mockPush).toHaveBeenCalledWith('/properties', { scroll: true })
		})

		it('should check if dashboard is active', () => {
			const { result } = renderHook(() => useMainNavigation())

			expect(result.current.isDashboardActive()).toBe(true)
			expect(result.current.isPropertiesActive()).toBe(false)
		})
	})
})