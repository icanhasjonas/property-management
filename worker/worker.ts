import { WorkerEntrypoint } from 'cloudflare:workers';

export default class extends WorkerEntrypoint<Env> {
	async fetch(request: Request): Promise<Response> {
		const url = new URL(request.url)
		
		// Handle API routes - all /api/* requests go to your API handlers
		if (url.pathname.startsWith('/api/')) {
			return this.handleApiRequest(request, url)
		}
		
		// Let CloudFlare Workers handle static assets automatically
		// This will serve your SPA files from the /dist directory
		return new Response('Static assets handled by CloudFlare Workers', { status: 404 })
	}

	private async handleApiRequest(request: Request, url: URL): Promise<Response> {
		const path = url.pathname.replace('/api', '')
		
		// Add CORS headers for API requests
		const corsHeaders = {
			'Access-Control-Allow-Origin': '*',
			'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
			'Access-Control-Allow-Headers': 'Content-Type, Authorization',
		}
		
		// Handle preflight OPTIONS requests
		if (request.method === 'OPTIONS') {
			return new Response(null, {
				headers: corsHeaders,
			})
		}
		
		// Route API requests based on path
		try {
			let response: Response
			
			switch (true) {
				case path.startsWith('/services'):
					response = await this.handleServicesAPI(request, path)
					break
				case path.startsWith('/properties'):
					response = await this.handlePropertiesAPI(request, path)
					break
				case path.startsWith('/auth'):
					response = await this.handleAuthAPI(request, path)
					break
				default:
					response = new Response('API endpoint not found', { status: 404 })
			}
			
			// Add CORS headers to the response
			Object.entries(corsHeaders).forEach(([key, value]) => {
				response.headers.set(key, value)
			})
			
			return response
			
		} catch (error) {
			console.error('API Error:', error)
			return new Response('Internal Server Error', { 
				status: 500,
				headers: corsHeaders
			})
		}
	}

	private async handleServicesAPI(request: Request, path: string): Promise<Response> {
		// Access environment variables through this.env
		// Access execution context through this.ctx
		// Example: const environment = this.env.ENVIRONMENT
		
		// Import your existing API logic here
		// For now, return mock data similar to your client-side API
		const mockServices = [
			{
				id: '1',
				name: 'Property Management',
				description: 'Full-service property management',
				category: 'management',
				basePrice: 150,
				availableForTypes: ['residential', 'commercial'],
				environment: this.env.ENVIRONMENT // Example of using env
			}
		]
		
		if (request.method === 'GET') {
			if (path === '/services') {
				return Response.json(mockServices)
			}
			
			// Handle individual service requests
			const serviceId = path.split('/')[2]
			if (serviceId) {
				const service = mockServices.find(s => s.id === serviceId)
				if (service) {
					return Response.json(service)
				}
			}
		}
		
		return new Response('Service not found', { status: 404 })
	}

	private async handlePropertiesAPI(request: Request, path: string): Promise<Response> {
		// Implement properties API logic here
		const mockProperties = [
			{
				id: '1',
				name: 'Sample Property',
				type: 'residential',
				address: '123 Main St',
				status: 'active'
			}
		]
		
		if (request.method === 'GET') {
			return Response.json(mockProperties)
		}
		
		return new Response('Method not allowed', { status: 405 })
	}

	private async handleAuthAPI(request: Request, path: string): Promise<Response> {
		// Implement auth API logic here
		if (request.method === 'POST' && path === '/auth/login') {
			// Mock login response
			return Response.json({ 
				token: 'mock-jwt-token',
				user: { id: '1', name: 'Test User', email: 'test@example.com' }
			})
		}
		
		return new Response('Auth endpoint not found', { status: 404 })
	}
}

