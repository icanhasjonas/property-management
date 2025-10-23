import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vitest/config'

export default defineConfig({
	plugins: [react()],
	test: {
		environment: 'jsdom',
		globals: true,
		setupFiles: ['./src/test-setup.ts'],
		css: true,
	},
	resolve: {
		alias: {
			'@': path.resolve(__dirname, './src'),
			'cloudflare:workers': path.resolve(__dirname, './worker/__mocks__/cloudflare-workers.ts'),
		},
	},
})
