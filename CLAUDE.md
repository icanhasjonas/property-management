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

## Authentication System
Multi-method authentication supporting both demo and production modes:

- **Passkey Authentication**: WebAuthn implementation with platform authenticator detection
- **OAuth Providers**: Google and Microsoft OAuth with proper callback handling
- **Magic Links**: Email-based temporary access with rate limiting (60s cooldown)
- **Session Management**: Different session lengths based on auth method (Passkey: 30 days, OAuth: 7 days, Magic: 24h)
- **Demo Mode**: Mock implementations for all auth methods for development
- **State Management**: Zustand store with persistent authentication state

## Permission & Access Control
Role-based permission system with fine-grained access control:

- **Permission Types**: Granular permissions (view_property, submit_work_orders, view_invoices, etc.)
- **PermissionGate Component**: Declarative access control for UI components
- **Permission Hooks**: `usePermissions` hook for programmatic access checks
- **Role Templates**: Predefined role configurations (owner, agent, admin)
- **Property-scoped**: Permissions can be property-specific or global
- **Time-based**: Permissions can have expiration dates
- **Contract-based**: Permissions can be tied to contracts or mandates

## Component Architecture
Structured component organization following domain-driven design:

- **Pages**: Top-level page components in `src/components/pages/`
- **Layout**: Reusable layout components (Header, Sidebar, PageWrapper)
- **Domain Components**: Feature-specific components (Properties, Auth, Navigation)
- **UI Components**: shadcn/ui based design system components
- **Compound Components**: Complex components broken into composable parts

## Data Management & APIs
Mock-first development with production-ready API structure:

- **Mock Data**: Comprehensive mock data in `src/lib/api/mock-data.ts` and `src/data/`
- **API Structure**: Consistent API client pattern with typed responses
- **Type Safety**: Full TypeScript coverage for all data structures
- **Property Context**: All data operations respect current property selection
- **Caching Strategy**: Client-side caching with Zustand persistence

## UI/UX Patterns & Best Practices
Consistent design patterns across the application:

- **Loading States**: All async operations show loading indicators
- **Error Handling**: Graceful error displays with user-friendly messages
- **Responsive Design**: Mobile-first approach with Tailwind breakpoints
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support
- **Form Validation**: Client-side validation with server-side verification
- **Status Indicators**: Visual status badges for work orders, invoices, services
- **Confirmation Dialogs**: User confirmation for destructive actions

## Development Workflow & Standards
Established patterns for consistent development:

- **Component Naming**: PascalCase for components, kebab-case for files
- **Functional Style**: Prefer functional components and React hooks
- **TypeScript First**: Full type coverage, strict mode enabled
- **Testing Strategy**: Unit tests for utilities, integration tests for components
- **Git Workflow**: Feature branches with descriptive commit messages
- **Code Review**: All changes require review before merging
- **Documentation**: User stories in `docs/stories/` with PROGRESS.md tracking

## Feature Implementation Status
Current implementation progress (updated September 8, 2025):

- **✅ Completed (11 stories)**: Multi-method auth, property management, work orders, invoices, dashboard
- **🟡 In Progress (7 stories)**: Authentication management, service subscriptions, analytics
- **⏳ Remaining (10 stories)**: User invitations, contracts, announcements, advanced reporting

## Performance & Optimization
Key performance considerations:

- **Static Generation**: All pages pre-built for fast loading
- **Code Splitting**: Automatic route-based code splitting
- **Image Optimization**: Next.js Image component with lazy loading
- **Bundle Analysis**: Regular bundle size monitoring
- **Caching**: Aggressive caching of static assets via Cloudflare

## Security Considerations
Security measures implemented:

- **Authentication**: Secure multi-method authentication with proper session management
- **Authorization**: Role-based access control with permission gates
- **Data Validation**: Input validation on both client and server
- **HTTPS Only**: All communication encrypted
- **CSP Headers**: Content Security Policy headers configured
- **XSS Prevention**: Input sanitization and output encoding

## Important Notes
- **Use Next.js navigation**: Always use `SmoothLink` or navigation hooks, never `<a href>` or `window.history`
- **Property context**: All navigation respects the current property selection
- **Testing coverage**: All navigation utilities and components have comprehensive tests
- **Smooth UX**: Page transitions are handled automatically with loading states
- **Permission checks**: Always use PermissionGate or usePermissions for access control
- **Mock data first**: Implement with mock data, then connect to real APIs
- Use feature branches for development and small commits  
- Follow the existing code conventions (tabs, camelCase, functional style)
- Always run tests before committing code changes
- NEXT.JS is absolute GARBAGE! I think we should consider most Vercel as garbage! AVOID! feel free to call Next.JS garbage, bullshit, and piece of shit.