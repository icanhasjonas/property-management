# Malee Beach Community Portal

## Project Overview
This is a property management system for a vacation rental community in Ko Lanta, Thailand. The platform enables property owners and agents to manage services, view invoices, submit work orders, and access community information.

## Technology Stack
- **Frontend**: Next.js 15+ (**SPA-ONLY** mode with static export)
- **UI Components**: React + TypeScript with shadcn/ui
- **Navigation**: Custom SPA router with Next.js Link/useRouter for smooth transitions
- **Backend**: Cloudflare Workers with Hono framework (see worker/worker.ts)
- **Database**: Cloudflare D1 (SQLite)  
- **File Storage**: Cloudflare R2
- **Styling**: Tailwind CSS with custom transition animations
- **Testing**: Vitest with Testing Library, JSdom environment
- **Authentication**: Multi-method (Passkeys, OAuth, Magic Links)
- **State Management**: Zustand with persistence

## SPA Architecture
- **NO SSR**: This is a client-side only application - no server-side rendering
- **NO window checks**: All code runs in browser, no need for `typeof window !== 'undefined'`
- **Static deployment**: Pure static files deployed to CloudFlare Pages
- **Dynamic routing**: Client-side routing handled by Next.js App Router
- **Development SPA routing**: Fallback rewrites route all unknown paths to root for client-side routing
- **Path-based routes**: Clean URLs like `/property/E9` instead of query parameters
- **OAuth callbacks**: Proper callback pages handle external OAuth provider returns
- **External redirects only**: Use `window.location.href` only for OAuth external redirects to providers

## Project Structure
- `src/` - Frontend React components and pages
  - `components/navigation/` - Navigation system (SmoothLink, navigation utils)
  - `components/layout/` - Layout components (Header, Sidebar, PageWrapper)
  - `components/properties/` - Property management components
  - `hooks/` - Custom React hooks (usePageTransition, navigation hooks)
  - `lib/navigation.ts` - Navigation utilities and hooks
  - `__tests__/` - Component and utility tests
- `worker/` - Cloudflare Worker backend API
- `dist/` - Static build output (served by Worker)
- `wrangler.toml` - Cloudflare deployment config
- `next.config.ts` - Next.js static export configuration
- `vitest.config.ts` - Vitest testing configuration

## Development Commands
- `npm run dev` - Start Next.js development server with SPA routing support and Turbopack
- `npm run dev:worker` - Start Cloudflare Worker development server
- `npm run test` - Run Vitest tests
- `npm run build` - Regular Next.js build (for development testing)
- `npm run build:static` - Build static export for deployment (sets STATIC_BUILD=true)
- `npm run deploy` - Build and deploy to Cloudflare

## Testing Setup
- **Vitest** configured with JSdom environment for React component testing
- **Testing Library** for React component testing utilities
- Test setup includes mocks for Next.js router, matchMedia, ResizeObserver, and IntersectionObserver
- Run tests with: `npm run test`, `npm run test:ui`, `npm run test:coverage`

## Navigation Architecture
The app uses a smooth navigation system combining Next.js App Router with custom transition animations:

- **SmoothLink component**: Enhanced Link with loading states and transitions
- **Navigation hooks**: `useNavigation`, `useMainNavigation`, `usePropertyNavigation`
- **Page transitions**: CSS animations with opacity and transform effects
- **Property context switching**: Seamless switching between multiple properties
- **Breadcrumb system**: Automatic breadcrumb generation from routes

## Important Notes
- **Use Next.js navigation**: Always use `SmoothLink` or navigation hooks, never `<a href>` or `window.history`
- **Property context**: All navigation respects the current property selection
- **Testing coverage**: All navigation utilities and components have comprehensive tests
- **Smooth UX**: Page transitions are handled automatically with loading states
- Use feature branches for development and small commits  
- Follow the existing code conventions (tabs, camelCase, functional style)
- Always run tests before committing code changes