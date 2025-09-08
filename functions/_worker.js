/**
 * CloudFlare Pages Function for Malee Dashboard SPA
 * Handles static assets and SPA routing with fallback to index.html
 */

export default {
	async fetch(request, env) {
		const url = new URL(request.url)
		
		// Handle CORS preflight requests
		if (request.method === 'OPTIONS') {
			return new Response(null, {
				status: 204,
				headers: {
					'Access-Control-Allow-Origin': '*',
					'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
					'Access-Control-Allow-Headers': 'Content-Type, Authorization',
					'Access-Control-Max-Age': '86400',
				},
			})
		}

		// Handle API routes - pass through to backend API when implemented
		if (url.pathname.startsWith('/api/')) {
			// TODO: Forward to backend API server when implemented
			// For now, return a 501 Not Implemented status
			return new Response(JSON.stringify({ 
				error: 'API not implemented yet',
				message: 'API routes will be handled by backend services'
			}), {
				status: 501,
				headers: {
					'Content-Type': 'application/json',
					'Access-Control-Allow-Origin': '*',
				},
			})
		}

		// Serve static assets directly (JS, CSS, images, etc.)
		const isStaticAsset = url.pathname.match(/\.(css|js|png|jpg|jpeg|gif|ico|svg|woff|woff2|txt|xml|json|map)$/)
		
		if (isStaticAsset) {
			// Let CloudFlare Pages handle static assets
			return env.ASSETS.fetch(request)
		} else {
			// For all non-static, non-API requests (SPA routes), serve index.html
			const indexRequest = new Request(
				new URL('/index.html', request.url).toString(),
				{
					method: 'GET',
					headers: request.headers,
				}
			)
			
			const response = await env.ASSETS.fetch(indexRequest)
			
			// Add security headers for HTML
			const newResponse = new Response(response.body, response)
			newResponse.headers.set('Content-Type', 'text/html; charset=utf-8')
			newResponse.headers.set('X-Content-Type-Options', 'nosniff')
			newResponse.headers.set('X-Frame-Options', 'DENY')
			newResponse.headers.set('X-XSS-Protection', '1; mode=block')
			newResponse.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
			newResponse.headers.set('Cache-Control', 'public, max-age=3600, must-revalidate')
			
			return newResponse
		}
	},
}