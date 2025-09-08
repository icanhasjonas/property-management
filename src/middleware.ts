import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
	const token = request.cookies.get('auth-token')
	const userInfo = request.cookies.get('user-info')
	const { pathname } = request.nextUrl
	
	// Public routes that don't require authentication
	const publicRoutes = ['/login', '/magic-link']
	const isPublicRoute = publicRoutes.some(route => pathname.startsWith(route))
	
	// Protected routes (everything under /dashboard)
	const isProtectedRoute = pathname.startsWith('/dashboard')
	
	// If accessing protected route without authentication, redirect to login
	if (isProtectedRoute && (!token || !userInfo)) {
		const loginUrl = new URL('/login', request.url)
		loginUrl.searchParams.set('redirectTo', pathname)
		return NextResponse.redirect(loginUrl)
	}
	
	// If authenticated user tries to access login, redirect to dashboard
	if (isPublicRoute && token && userInfo) {
		return NextResponse.redirect(new URL('/dashboard', request.url))
	}
	
	return NextResponse.next()
}

export const config = {
	matcher: [
		/*
		 * Match all request paths except for the ones starting with:
		 * - api (API routes)
		 * - _next/static (static files)
		 * - _next/image (image optimization files)
		 * - favicon.ico (favicon file)
		 */
		'/((?!api|_next/static|_next/image|favicon.ico).*)',
	],
}