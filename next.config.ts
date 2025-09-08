import type { NextConfig } from 'next'

const isDev = process.env.NODE_ENV === 'development'
const isStaticBuild = process.env.STATIC_BUILD === 'true'

const nextConfig: NextConfig = {
	// Static export only for production build
	...(isStaticBuild && { output: 'export' }),
	distDir: 'dist',
	trailingSlash: false,
	skipTrailingSlashRedirect: false,
	// assetPrefix: isStaticBuild ? '/hello-world/hello/world' : undefined,
	eslint: {
		ignoreDuringBuilds: true,
	},

	// SPA development mode configuration - route all paths to root
	rewrites: isStaticBuild
		? undefined
		: async () => {
				// Only apply rewrites in development - rewrites don't work with static export
				if (isDev) {
					return {
						fallback: [
							// Route all unknown paths to the SPA root for client-side routing
							{
								source: '/((?!api|_next|_static|favicon.ico).*)',
								destination: '/',
							},
						],
					}
				}
				return []
		  },

	images: {
		unoptimized: true, // Required for static export
		remotePatterns: [
			{
				protocol: 'https',
				hostname: 'images.unsplash.com',
			},
			{
				protocol: 'https',
				hostname: 'picsum.photos',
			},
		],
	},
}

export default nextConfig
