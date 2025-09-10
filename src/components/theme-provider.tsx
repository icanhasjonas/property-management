import React, { useEffect, useState } from 'react'
import { ThemeProviderContext, type Theme } from '../hooks/useTheme'

type ThemeProviderProps = {
	children: React.ReactNode
	defaultTheme?: Theme
	storageKey?: string
}

export function ThemeProvider({
	children,
	defaultTheme = 'system',
	storageKey = 'malee-ui-theme',
	...props
}: ThemeProviderProps) {
	const [theme, setTheme] = useState<Theme>(
		() => (localStorage.getItem(storageKey) as Theme) || defaultTheme
	)

	useEffect(() => {
		const root = window.document.documentElement

		// Use requestAnimationFrame to ensure atomic DOM updates
		requestAnimationFrame(() => {
			if (theme === 'system') {
				const systemTheme = window.matchMedia('(prefers-color-scheme: dark)')
					.matches
					? 'dark'
					: 'light'

				// Atomically switch themes to prevent flash
				root.classList.remove('light', 'dark')
				root.classList.add(systemTheme)
				
				// Listen for system theme changes
				const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)')
				const handleChange = () => {
					requestAnimationFrame(() => {
						const newSystemTheme = mediaQuery.matches ? 'dark' : 'light'
						root.classList.remove('light', 'dark')
						root.classList.add(newSystemTheme)
					})
				}

				mediaQuery.addEventListener('change', handleChange)
				return () => mediaQuery.removeEventListener('change', handleChange)
			}

			// Atomically switch themes to prevent flash
			root.classList.remove('light', 'dark')
			root.classList.add(theme)
		})
	}, [theme])

	const value = {
		theme,
		setTheme: (theme: Theme) => {
			localStorage.setItem(storageKey, theme)
			setTheme(theme)
		},
	}

	return (
		<ThemeProviderContext.Provider {...props} value={value}>
			{children}
		</ThemeProviderContext.Provider>
	)
}