import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react-swc'
import tsconfigPaths from 'vite-tsconfig-paths'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

export default defineConfig({
	plugins: [
		react(),
		tsconfigPaths(),
		ViteImageOptimizer({
			png: { quality: 80 },
			jpeg: { quality: 75 },
			jpg: { quality: 75 },
			webp: { quality: 80, lossless: false },
			avif: { quality: 70 },
			svg: {
				plugins: [{ name: 'removeViewBox' }, { name: 'sortAttrs' }],
			},
		}),
	],
	build: {
		outDir: 'dist',
		sourcemap: true,
		rollupOptions: {
			output: {
				hashCharacters: 'base36',
				chunkFileNames: 'lib/fuck-the-idf/[hash].js',
				entryFileNames: 'lib/fuck-the-idf-[hash].js',
				assetFileNames(chunkInfo) {
					if (chunkInfo.names.some((x) => x.endsWith('.css'))) {
						return 'lib/fuck-the-idf/[hash].[ext]'
					}
					if (
						chunkInfo.names.some(
							(x) => x.endsWith('.jpg') || x.endsWith('.jpeg')
						)
					) {
						// rename jpeg files
						return 'lib/fuck-the-idf/[hash].jpeg'
					}
					return 'lib/fuck-the-idf/[hash].[ext]'
				},

				manualChunks: {
					'react-vendor': ['react', 'react-dom', 'react-router-dom'],
					'ui-vendor': [
						'@radix-ui/react-dialog',
						'@radix-ui/react-dropdown-menu',
						'@radix-ui/react-select',
						'@radix-ui/react-tabs',
						'@radix-ui/react-avatar',
						'@radix-ui/react-label',
						'@radix-ui/react-slot',
					],
					'form-vendor': [
						'react-hook-form',
						'@hookform/resolvers',
						'zod',
					],
					'chart-vendor': ['recharts'],
					'utils-vendor': [
						'date-fns',
						'clsx',
						'tailwind-merge',
						'class-variance-authority',
					],
				},
			},
		},
	},
	server: {
		port: 3000,
		proxy: {
			'/api': {
				target: 'http://localhost:8787',
				changeOrigin: true,
			},
		},
	},
	preview: {
		port: 3000,
	},
})
