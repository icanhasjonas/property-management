import '@testing-library/jest-dom'
import { vi } from 'vitest'
import * as React from 'react'

// Mock TanStack Router
const mockNavigate = vi.fn()
const mockRouterState = {
	location: {
		pathname: '/',
		search: '',
		hash: '',
		state: {},
	},
	matches: [],
	status: 'idle' as const,
}

vi.mock('@tanstack/react-router', async () => {
	const actual = await vi.importActual('@tanstack/react-router')
	return {
		...actual,
		useNavigate: () => mockNavigate,
		useRouterState: () => mockRouterState,
		useLocation: () => mockRouterState.location,
		useParams: () => ({}),
		useMatchRoute: () => vi.fn(),
		Link: ({ children, to, ...props }: any) =>
			React.createElement('a', { href: to, ...props }, children),
		Outlet: ({ children }: any) =>
			React.createElement('div', {}, children),
	}
})

// Export mocks for test utilities
export { mockNavigate, mockRouterState }

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
	writable: true,
	value: vi.fn().mockImplementation(query => ({
		matches: false,
		media: query,
		onchange: null,
		addListener: vi.fn(),
		removeListener: vi.fn(),
		addEventListener: vi.fn(),
		removeEventListener: vi.fn(),
		dispatchEvent: vi.fn(),
	})),
})

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
	observe: vi.fn(),
	unobserve: vi.fn(),
	disconnect: vi.fn(),
}))

// Mock IntersectionObserver
global.IntersectionObserver = vi.fn().mockImplementation(() => ({
	observe: vi.fn(),
	unobserve: vi.fn(),
	disconnect: vi.fn(),
}))
