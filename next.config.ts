import type { NextConfig } from "next";

const nextConfig: NextConfig = {
	// True SPA configuration - single index.html
	output: 'export',
	distDir: 'dist',
	trailingSlash: false,
	skipTrailingSlashRedirect: false,
	eslint: {
		ignoreDuringBuilds: true,
	},
	// Note: rewrites don't work with static export, 
	// SPA routing will be handled by CloudFlare Worker
	// Turbopack is enabled by default in Next.js 15 dev mode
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
};

export default nextConfig;
