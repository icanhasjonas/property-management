import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor, act } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import LoginPage from '@/components/pages/login-page'
import { mockPasskeyAuth } from '../passkey'
import { mockOAuth } from '../oauth'
import { mockMagicLink } from '../magic-link'

// Mock the auth store
const mockLogin = vi.fn()
const mockNavigate = vi.fn()

vi.mock('@/lib/stores/app-store', () => ({
	useAuth: () => ({
		login: mockLogin
	})
}))

vi.mock('@/lib/navigation', () => ({
	useNavigation: () => ({
		navigate: mockNavigate
	})
}))

// Mock window.location for magic link tests
Object.defineProperty(window, 'location', {
	value: {
		search: '',
		pathname: '/login',
		origin: 'http://localhost:3000'
	},
	writable: true
})

describe('Authentication Integration', () => {
	beforeEach(() => {
		vi.clearAllMocks()
		window.location.search = ''
		localStorage.clear()
	})

	describe('Passkey Authentication', () => {
		it('should authenticate with passkey successfully', async () => {
			const user = userEvent.setup()
			
			await act(async () => {
				render(<LoginPage />)
			})

			// Click on passkey button (should be available since Passkey tab is default)
			const passkeyButton = screen.getByRole('button', { name: /sign in with passkey/i })
			
			await user.click(passkeyButton)

			// Wait for authentication to complete
			await waitFor(() => {
				expect(mockLogin).toHaveBeenCalledWith(
					expect.objectContaining({
						authMethod: 'passkey',
						deviceName: expect.any(String)
					})
				)
			})

			// Check success message
			expect(screen.getByText('Authentication successful!')).toBeInTheDocument()
		})

		it('should show passkey with email', async () => {
			const user = userEvent.setup()
			
			await act(async () => {
				render(<LoginPage />)
			})

			const emailInput = screen.getByLabelText(/email \(optional\)/i)
			await user.type(emailInput, 'test@example.com')

			const passkeyButton = screen.getByRole('button', { name: /sign in with passkey/i })
			await user.click(passkeyButton)

			await waitFor(() => {
				expect(mockLogin).toHaveBeenCalled()
			})
		})
	})

	describe('OAuth Authentication', () => {
		it('should authenticate with Google OAuth', async () => {
			const user = userEvent.setup()
			
			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to OAuth tab first
			const oauthTab = screen.getByRole('tab', { name: /oauth/i })
			await user.click(oauthTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(oauthTab.getAttribute('aria-selected')).toBe('true')
			})

			const googleButton = screen.getByRole('button', { name: /continue with google/i })
			await user.click(googleButton)

			// Wait for authentication to complete (with longer timeout due to 2s delay in mock)
			await waitFor(() => {
				expect(mockLogin).toHaveBeenCalledWith(
					expect.objectContaining({
						authMethod: 'oauth',
						provider: 'google'
					})
				)
			}, { timeout: 5000 })

			expect(screen.getByText(/signed in with google!/i)).toBeInTheDocument()
		})

		it('should authenticate with Microsoft OAuth', async () => {
			const user = userEvent.setup()
			
			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to OAuth tab first
			const oauthTab = screen.getByRole('tab', { name: /oauth/i })
			await user.click(oauthTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(oauthTab.getAttribute('aria-selected')).toBe('true')
			})

			const microsoftButton = screen.getByRole('button', { name: /continue with microsoft/i })
			await user.click(microsoftButton)

			// Wait for authentication to complete (with longer timeout due to 2s delay in mock)
			await waitFor(() => {
				expect(mockLogin).toHaveBeenCalledWith(
					expect.objectContaining({
						authMethod: 'oauth',
						provider: 'microsoft'
					})
				)
			}, { timeout: 5000 })

			expect(screen.getByText(/signed in with microsoft!/i)).toBeInTheDocument()
		})
	})

	describe('Magic Link Authentication', () => {
		it('should send magic link successfully', async () => {
			const user = userEvent.setup()
			
			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to Magic Link tab first
			const magicLinkTab = screen.getByRole('tab', { name: /magic link/i })
			await user.click(magicLinkTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(magicLinkTab.getAttribute('aria-selected')).toBe('true')
			})

			const emailInput = screen.getByLabelText(/email address/i)
			await user.type(emailInput, 'test@example.com')

			const sendButton = screen.getByRole('button', { name: /send magic link/i })
			await user.click(sendButton)

			await waitFor(() => {
				expect(screen.getByText(/magic link sent to test@example.com/i)).toBeInTheDocument()
			})

			expect(screen.getByText(/check your email/i)).toBeInTheDocument()
		})

		it('should validate email before sending magic link', async () => {
			const user = userEvent.setup()
			
			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to Magic Link tab first
			const magicLinkTab = screen.getByRole('tab', { name: /magic link/i })
			await user.click(magicLinkTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(magicLinkTab.getAttribute('aria-selected')).toBe('true')
			})

			// Try to send without email
			const sendButton = screen.getByRole('button', { name: /send magic link/i })
			await user.click(sendButton)

			await waitFor(() => {
				expect(screen.getByText(/please enter a valid email address/i)).toBeInTheDocument()
			})
		})

		it('should verify magic link token from URL', async () => {
			// Set up URL with token
			window.location.search = '?token=valid-magic-token'

			await act(async () => {
				render(<LoginPage />)
			})

			// Should automatically verify the token and log in
			await waitFor(() => {
				expect(mockLogin).toHaveBeenCalledWith(
					expect.objectContaining({
						authMethod: 'magic-link'
					})
				)
			})

			expect(screen.getByText(/magic link verified successfully!/i)).toBeInTheDocument()
		})
	})

	describe('Error Handling', () => {
		it('should handle passkey authentication errors', async () => {
			const user = userEvent.setup()
			
			// Mock passkey auth to fail
			vi.spyOn(mockPasskeyAuth, 'authenticate').mockRejectedValue(
				new Error('Passkey not found')
			)

			await act(async () => {
				render(<LoginPage />)
			})

			const passkeyButton = screen.getByRole('button', { name: /sign in with passkey/i })
			await user.click(passkeyButton)

			await waitFor(() => {
				expect(screen.getByText(/passkey not found/i)).toBeInTheDocument()
			})
		})

		it('should handle OAuth authentication errors', async () => {
			const user = userEvent.setup()
			
			// Mock OAuth to fail
			vi.spyOn(mockOAuth, 'authenticate').mockRejectedValue(
				new Error('OAuth provider unavailable')
			)

			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to OAuth tab first
			const oauthTab = screen.getByRole('tab', { name: /oauth/i })
			await user.click(oauthTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(oauthTab.getAttribute('aria-selected')).toBe('true')
			})

			const googleButton = screen.getByRole('button', { name: /continue with google/i })
			await user.click(googleButton)

			await waitFor(() => {
				expect(screen.getByText(/oauth provider unavailable/i)).toBeInTheDocument()
			})
		})

		it('should handle magic link verification errors', async () => {
			// Mock magic link verification to fail
			vi.spyOn(mockMagicLink, 'verify').mockRejectedValue(
				new Error('Invalid or expired magic link')
			)

			window.location.search = '?token=invalid-token'

			await act(async () => {
				render(<LoginPage />)
			})

			await waitFor(() => {
				expect(screen.getByText(/invalid or expired magic link/i)).toBeInTheDocument()
			})
		})
	})

	describe('Loading States', () => {
		it('should show loading state during passkey authentication', async () => {
			const user = userEvent.setup()
			
			// Create a promise we can control to pause the authentication
			let resolveAuth: (value: {
				success: boolean
				user: { id: string; name: string; email: string }
				credentialId: string
				deviceName: string
			}) => void
			const authPromise = new Promise((resolve) => {
				resolveAuth = resolve
			})
			
			// Mock passkey auth to use our controlled promise
			vi.spyOn(mockPasskeyAuth, 'authenticate').mockImplementation(() => authPromise)
			
			await act(async () => {
				render(<LoginPage />)
			})

			const passkeyButton = screen.getByRole('button', { name: /sign in with passkey/i })
			
			// Click and immediately check loading state (before resolving promise)
			await user.click(passkeyButton)
			
			// Check that the button is now disabled while loading
			expect(passkeyButton).toBeDisabled()
			
			// Now resolve the authentication to complete the test
			resolveAuth!({
				success: true,
				user: {
					id: 'user_1',
					name: 'Demo User',
					email: 'demo@maleebeach.com'
				},
				credentialId: 'mock_credential_123',
				deviceName: 'Test Device'
			})
		})

		it('should show loading state during OAuth authentication', async () => {
			const user = userEvent.setup()
			
			// Create a promise we can control to pause the authentication
			let resolveAuth: (value: {
				id: string
				email: string
				name: string
				picture: string
				provider: string
			}) => void
			const authPromise = new Promise((resolve) => {
				resolveAuth = resolve
			})
			
			// Mock OAuth auth to use our controlled promise
			vi.spyOn(mockOAuth, 'authenticate').mockImplementation(() => authPromise)
			
			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to OAuth tab first
			const oauthTab = screen.getByRole('tab', { name: /oauth/i })
			await user.click(oauthTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(oauthTab.getAttribute('aria-selected')).toBe('true')
			})

			const googleButton = screen.getByRole('button', { name: /continue with google/i })
			
			// Click and immediately check loading state (before resolving promise)
			await user.click(googleButton)
			
			// Check that the button is now disabled while loading
			expect(googleButton).toBeDisabled()
			
			// Now resolve the authentication to complete the test
			resolveAuth!({
				id: 'google_user_123',
				email: 'demo@google.com',
				name: 'Demo Google User',
				picture: 'https://ui-avatars.com/api/?name=Google+User&background=random',
				provider: 'google'
			})
		})

		it('should show loading state during magic link sending', async () => {
			const user = userEvent.setup()
			
			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to Magic Link tab first
			const magicLinkTab = screen.getByRole('tab', { name: /magic link/i })
			await user.click(magicLinkTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(magicLinkTab.getAttribute('aria-selected')).toBe('true')
			})

			const emailInput = screen.getByLabelText(/email address/i)
			await user.type(emailInput, 'test@example.com')

			const sendButton = screen.getByRole('button', { name: /send magic link/i })
			await user.click(sendButton)

			expect(sendButton).toBeDisabled()
		})
	})

	describe('Rate Limiting', () => {
		it('should enforce rate limiting for magic link requests', async () => {
			const user = userEvent.setup()
			
			// Simulate a recent magic link request
			localStorage.setItem('magic_link_test@example.com', Date.now().toString())

			await act(async () => {
				render(<LoginPage />)
			})

			// Switch to Magic Link tab first
			const magicLinkTab = screen.getByRole('tab', { name: /magic link/i })
			await user.click(magicLinkTab)

			// Wait for tab content to be visible
			await waitFor(() => {
				expect(magicLinkTab.getAttribute('aria-selected')).toBe('true')
			})

			const emailInput = screen.getByLabelText(/email address/i)
			await user.type(emailInput, 'test@example.com')

			const sendButton = screen.getByRole('button', { name: /send magic link/i })
			await user.click(sendButton)

			await waitFor(() => {
				expect(screen.getByText(/please wait.*seconds before requesting another link/i)).toBeInTheDocument()
			})

			// Clean up
			localStorage.removeItem('magic_link_test@example.com')
		})
	})
})
