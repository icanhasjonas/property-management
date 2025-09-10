# Malee Beach Community Portal

## Project Overview
This is a property management system for a vacation rental community in Ko Lanta, Thailand. The platform enables property owners and agents to manage services, view invoices, submit work orders, and access community information.

## Technology Stack
- **Build Tool**: Vite 7 with React SWC plugin and TypeScript paths
- **Router**: React Router v7 with lazy loading and programmatic routing
- **UI Components**: React + TypeScript with shadcn/ui
- **Navigation**: React Router navigation with smooth transitions
- **Fonts**: @fontsource packages (Geist + Geist Mono)
- **Backend**: Multi-tenant architecture with Cloudflare Workers + Durable Objects (see ARCHITECTURE.md)
- **Database**: D1 for global tenant registry + Durable Objects for per-tenant data
- **File Storage**: Cloudflare R2
- **Styling**: Tailwind CSS with custom transition animations
- **Testing**: Vitest with Testing Library, JSdom environment
- **Authentication**: Multi-method (Passkeys, OAuth, Magic Links)
- **State Management**: Zustand with persistence

## SPA Architecture
- **NO SSR**: This is a client-side only application - no server-side rendering
- **NO window checks**: All code runs in browser, no need for `typeof window !== 'undefined'`
- **Static deployment**: Optimized static files deployed to CloudFlare Workers
- **Dynamic routing**: Client-side routing handled by React Router v7
- **Development SPA routing**: Vite dev server with history API fallback
- **Route-based code splitting**: Automatic lazy loading with React.lazy()
- **Path-based routes**: Clean URLs like `/property/E9` instead of query parameters
- **OAuth callbacks**: Proper callback pages handle external OAuth provider returns
- **External redirects only**: Use `window.location.href` only for OAuth external redirects to providers

## Architecture References
- **🏗️ ARCHITECTURE.md**: Complete multi-tenant system architecture with Durable Objects
  - **CRITICAL**: This is the definitive architectural design for the backend system
  - Documents the three-layer design: Worker (routing) + D1 (tenant registry) + Durable Objects (per-tenant logic)
  - Essential reading for understanding scalability, security, and multi-tenant isolation
  - Includes request flows, data patterns, and deployment strategies
  
- **📋 COMPONENTS.md**: Complete architectural map of all 112 components, features, and systems
  - **IMPORTANT**: Keep this file updated when adding/modifying components or features
  - Provides quick reference for locating any functionality in the codebase
  - Documents component relationships, props interfaces, and usage patterns
  - Essential reading for understanding the frontend application architecture

## Project Structure
- `src/` - Frontend React components and pages
  - `components/navigation/` - Navigation system (SmoothLink, navigation utils)
  - `components/layout/` - Layout components (Header, Sidebar, PageWrapper)
  - `components/pages/` - Page components with lazy loading
  - `components/properties/` - Property management components
  - `hooks/` - Custom React hooks (usePageTransition, navigation hooks)
  - `lib/navigation.ts` - Navigation utilities and hooks
  - `router.tsx` - React Router configuration with lazy routes
  - `main.tsx` - Application entry point
  - `__tests__/` - Component and utility tests
- `worker/` - Cloudflare Worker backend API
- `index.html` - HTML entry point
- `vite.config.ts` - Vite build configuration
- `dist/` - Static build output (served by Worker)
- `wrangler.toml` - Cloudflare deployment config
- `vitest.config.ts` - Vitest testing configuration

## Development Commands
- `npm run dev` - Start Vite development server (lightning fast HMR on port 3001)
- `npm run dev:worker` - Start Cloudflare Worker development server
- `npm run test` - Run Vitest tests
- `npm run build` - Build optimized production bundle (~279KB)
- `npm run preview` - Preview production build locally
- `npm run deploy` - Build and deploy to Cloudflare

## Debug Logging
The project uses the `debug` package for structured logging:

- **Namespace Format**: `app:{page/lib/component}:{name}`
- **Examples**: 
  - `app:page:login` - Login page specific logs
  - `app:lib:store` - Store/state management logs
  - `app:component:header` - Header component logs
- **Enable in browser**: `window.app.debug.enable('app:*')` or specific namespace like `window.app.debug.enable('app:page:*')`
- **Usage in code**:
  ```typescript
  import debug from 'debug'
  const logger = debug('app:page:login')
  logger('Message with data:', data)
  ```

## Testing Setup
- **Vitest** configured with JSdom environment for React component testing
- **Testing Library** for React component testing utilities
- Test setup includes mocks for React Router, matchMedia, ResizeObserver, and IntersectionObserver
- Run tests with: `npm run test`, `npm run test:ui`, `npm run test:coverage`

## Navigation Architecture
The app uses a smooth navigation system with React Router and custom transition animations:

- **SmoothLink component**: Enhanced React Router Link with loading states and transitions
- **Navigation hooks**: `useNavigate`, `useMainNavigation`, `usePropertyNavigation`
- **Route-based code splitting**: Lazy loaded pages with React.lazy() and Suspense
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

## User Story Documentation

### Story Structure & Location
All user stories are maintained in `docs/stories/` with comprehensive documentation:

- **Story Files**: Individual `.md` files for each user story with detailed acceptance criteria
- **Epic Organization**: Stories organized by domain (auth, property, service, work order, etc.)
- **Naming Convention**: `{epic}-{number}-{description}.md` (e.g., `auth-01-multi-method-auth-setup.md`)
- **Additional Epics**: `epics/{domain}/` folders for domain-specific stories
- **Templates**: `templates/user-story-template.md` for consistent story creation

### Progress Tracking System

#### PROGRESS.md - Detailed Implementation Status
The root `PROGRESS.md` file tracks implementation progress with:
- **Epic-level tracking**: Progress by user story epic
- **Checkbox status**: Detailed acceptance criteria completion tracking
- **Story point tracking**: Completion metrics and remaining work
- **Implementation notes**: Recent achievements and current focus areas
- **Phase tracking**: Development phase progress and timeline

#### docs/story-index.md - Story Overview
The story index provides:
- **Complete story catalog**: All 26 stories across 12 epics  
- **Visual status indicators**: ✅ completed, 🔄 in progress, unmarked for not started
- **Story point totals**: 149 total points, ~36% completion rate
- **Priority classification**: High/Medium/Low priority organization
- **Documentation structure**: File organization and naming conventions

### Updating Progress
When implementing features:
1. **Update PROGRESS.md**: Mark acceptance criteria as complete with `[x]`
2. **Update story-index.md**: Change status indicators (✅ 🔄) as needed  
3. **Update story files**: Add implementation notes and technical details
4. **Commit tracking**: Use git commits to track story completion milestones

### Story Point System
- **Scale**: 1-13 Fibonacci scale for complexity estimation
- **Current totals**: 149 total story points across 26 stories
- **Completion tracking**: 53 points completed, 13 in progress, 83 remaining
- **Epic breakdown**: Points tracked per epic for milestone planning

## Feature Implementation Status
Current implementation progress (updated September 8, 2025):

- **✅ Completed**: Multi-method auth, property management, work orders, invoices, dashboard
- **✅ Migration Complete**: Successfully migrated from Next.js to Vite + React Router v7
- **🚀 Performance**: 10-100x faster dev server, optimized bundle (279KB), instant HMR
- **⏳ Remaining**: Service subscriptions, analytics, user invitations, contracts, announcements

## Performance & Optimization
Key performance improvements with Vite:

- **Lightning Fast Dev**: 10-100x faster startup than Next.js
- **Optimized Bundles**: 279KB main bundle with vendor chunk splitting
- **Code Splitting**: Automatic route-based lazy loading with React.lazy()
- **Native ESM**: No bundling in development for instant updates
- **Tree Shaking**: Aggressive dead code elimination
- **Font Optimization**: Direct @fontsource imports (faster than Google Fonts)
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
- **Use React Router navigation**: Always use `SmoothLink` or `useNavigate()` hook, never `<a href>` or `window.history`
- **Property context**: All navigation respects the current property selection
- **Route-based splitting**: Pages are automatically lazy loaded for optimal performance
- **Testing coverage**: All navigation utilities and components have comprehensive tests
- **Smooth UX**: Page transitions are handled automatically with loading states
- **Permission checks**: Always use PermissionGate or usePermissions for access control
- **Mock data first**: Implement with mock data, then connect to real APIs
- Use feature branches for development and small commits  
- Follow the existing code conventions (tabs, camelCase, functional style)
- Always run tests before committing code changes
- **✅ SUCCESS**: Successfully escaped Next.js garbage! Now running on blazing fast Vite + React Router stack!
- Find good react/html components using `shadcn` tool or `magic` tool