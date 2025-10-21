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
    - `assets-page.tsx` - Asset management and tracking
    - `contracts-page.tsx` - Contracts and warranties management
    - `vendors-page.tsx` - Vendor directory and management
    - `projects-page.tsx` - Project and task management with Kanban
  - `components/properties/` - Property management components
  - `components/projects/` - Project and task management components
    - `task-details-dialog.tsx` - Task details with alerts
    - `project-task-kanban.tsx` - Kanban board with drag-and-drop
  - `components/vendors/` - Vendor management components
    - `rfq-dialog.tsx` - Request for Quote form
  - `hooks/` - Custom React hooks (usePageTransition, navigation hooks)
  - `lib/navigation.ts` - Navigation utilities and hooks
  - `lib/api/mock-data.ts` - Comprehensive mock data for all features
  - `types/index.ts` - TypeScript type definitions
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

### Code Evolution Philosophy
**IMPORTANT: Improve in place, don't create new versions**

When improving or refactoring code:
- ✅ **DO**: Modify existing functions/modules/files directly
- ❌ **DON'T**: Create "enhanced", "v2", "new", or "improved" versions alongside old code
- ✅ **DO**: Let tests break and fix them - this reveals all dependencies immediately
- ❌ **DON'T**: Maintain multiple versions of the same functionality for "compatibility"

**Why this matters:**
- Tests immediately show what breaks when you change code
- No ambiguity about which version to use
- Prevents code duplication and maintenance burden
- Forces proper migration rather than indefinite legacy support
- Cleaner codebase with single source of truth

**Example - What NOT to do:**
```typescript
// ❌ BAD: Creating parallel versions
import { generateJWT } from './auth'
import { generateEnhancedJWT } from './auth-enhanced'  // Don't do this!
```

**Example - What TO do:**
```typescript
// ✅ GOOD: Improve the existing function
import { generateJWT } from './auth'  // Same import, better implementation
```

**Exceptions (rare):**
- Major breaking changes requiring gradual migration across many files
- Temporary parallel implementations during active development
- **Must have explicit justification and removal timeline**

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

## Management Systems
Comprehensive property and asset management features:

### Warranty Management System
Track warranties for property items and community equipment:

- **Warranty Types**: Manufacturer, extended, insurance, service contracts
- **Coverage Tracking**: Full, parts-only, labor-only, limited coverage
- **Claim History**: Track warranty claims with status and resolution
- **Document Management**: Store warranty documents, receipts, manuals
- **Status Indicators**: Active, expired, claimed, cancelled badges
- **Property & Community**: Warranties can be property-specific or community-wide
- **Integration**: Connected to asset management and contracts
- **Location**: `/properties/:id/contracts` (Warranties tab)
- **Types**: `src/types/index.ts` lines 748-831
- **Mock Data**: `src/lib/api/mock-data.ts` lines 589-898

### Asset Management System
Comprehensive tracking for property assets (appliances, HVAC, pool equipment, etc.):

- **Asset Categories**: HVAC, appliances, plumbing, electrical, pool, security, furniture, electronics, structural, landscaping
- **Warranty Integration**: Direct links to warranty records with status display
- **Service Agreements**: Track active service contracts and providers
- **Service History**: Complete maintenance log with costs, parts, warranty work flags
- **Cost of Ownership**: Track total costs (purchase, installation, service, parts)
- **Operational Status**: Operational, maintenance, out of service, decommissioned
- **Vendor Details**: Linked vendor information with contact details
- **Common Issues Knowledge Base**: Document known issues, symptoms, causes, solutions, preventive measures
- **Manufacturer Links**: Direct links to manufacturer websites and support
- **Service Alerts**: Automatic alerts for overdue service and maintenance schedules
- **Location**: `/properties/:id/assets`
- **Types**: `src/types/index.ts` lines 833-988
- **Mock Data**: `src/lib/api/mock-data.ts` lines 900-1482
- **Page**: `src/components/pages/assets-page.tsx`

### Vendor Management System
Directory of service providers with dual registration types:

- **Registration Types**:
  - **Registered (Global)**: Verified vendors visible across the entire platform
  - **Unregistered (Scoped)**: Management company-specific vendors with basic contact info
- **Vendor Categories**: 19 categories including HVAC, plumbing, electrical, pool maintenance, landscaping, pest control, etc.
- **Credential Tracking**: Certifications, licenses, insurance policies with expiry dates
- **Rating System**: 5-star ratings with breakdown (quality, timeliness, communication, value)
- **RFQ Support**: Flag vendors that accept Request for Quote submissions
- **Review System**: Track vendor performance with detailed reviews
- **Search & Filters**: Advanced filtering by category, registration status, rating, service areas
- **View Modes**: Grid and list view options
- **Contact Management**: Complete contact information with emergency availability
- **Location**: `/vendors`
- **Types**: `src/types/index.ts` lines 990-1289
- **Mock Data**: `src/lib/api/mock-data.ts` lines 1484-1941
- **Page**: `src/components/pages/vendors-page.tsx`

### RFQ (Request for Quote) System
Simple quote request workflow for vendor services:

- **Project Details**: Title, description, category, service type (one-time, recurring, project, contract)
- **Timing**: Preferred start date, urgency level (low, medium, high, emergency)
- **Budget**: Optional budget range specification
- **Site Visit**: Flag if site visit required
- **Contact Info**: Automatic population of property owner contact details
- **Auto-generated RFQ Numbers**: Unique identifiers for tracking
- **Confirmation Page**: Success message with RFQ details and expected response time
- **Vendor Integration**: Linked to vendor's RFQ acceptance and response time
- **Component**: `src/components/vendors/rfq-dialog.tsx`
- **Types**: `src/types/index.ts` (RFQ, RFQResponse interfaces)

### Project Task Management System
Advanced task tracking for project management:

- **Task Organization**: Kanban board with drag-and-drop (todo, in progress, checking, completed)
- **Multiple Alerts**: Each task can have multiple alert/reminder entries with dates and notes
- **Alert Status Indicators**:
  - 🟡 Yellow: Urgent alerts (within 7 days)
  - 🔵 Blue: Upcoming alerts
  - ⚪ Gray: Past alerts
- **Due Dates**: Optional deadline tracking with overdue indicators
- **Priority Levels**: Low, medium, high, urgent with color-coded dots
- **Checklists**: Subtask tracking with drag-and-drop reordering
- **Assignees**: Multi-user assignment support
- **Time Tracking**: Estimated hours vs actual hours
- **Dependencies**: Link tasks that depend on other tasks
- **Tags**: Flexible tagging system for organization
- **Attachments**: File attachments support (R2 URLs)
- **Markdown Body**: Rich text descriptions with markdown support
- **Quotation Links**: Connect tasks to specific quotations
- **Alert Display**: Kanban cards show alert count badges with urgency colors
- **Location**: `/projects/:id` (Project detail page)
- **Types**: `src/types/index.ts` lines 488-509 (TaskAlert interface lines 488-493)
- **Components**:
  - `src/components/projects/task-details-dialog.tsx`
  - `src/components/projects/project-task-kanban.tsx`

### Contracts Management System
Track property contracts, agreements, and warranties:

- **Contract Types**: Management agreements, service contracts, vendor contracts
- **Multi-tab Interface**: Active Contracts, Archived Contracts, Warranties, Agreements
- **Document Management**: Store and access contract PDFs and documents
- **Status Tracking**: Active, pending, expired, terminated
- **Renewal Tracking**: Automatic renewal date monitoring
- **Party Management**: Track all parties involved in contracts
- **Financial Terms**: Payment schedules, amounts, penalties
- **Location**: `/properties/:id/contracts`
- **Page**: `src/components/pages/contracts-page.tsx`

## Feature Implementation Status
Current implementation progress (updated October 14, 2025):

- **✅ Completed**: Multi-method auth, property management, work orders, invoices, dashboard, assets, warranties, vendors, contracts, task alerts
- **✅ Migration Complete**: Successfully migrated from Next.js to Vite + React Router v7
- **🚀 Performance**: 10-100x faster dev server, optimized bundle (279KB), instant HMR
- **⏳ Remaining**: Service subscriptions, analytics, user invitations, global calendar view, announcements

## Upcoming Features

### Global Calendar View (Planned)
Unified calendar dashboard showing all time-sensitive items across the platform:

- **Task Due Dates & Alerts**: Project task deadlines and alert reminders
- **Warranty Expirations**: Track warranty expiry dates across all properties
- **Service Renewals**: Service agreement renewal dates
- **Asset Maintenance Schedules**: Scheduled service dates for all assets
- **Contract Renewals**: Contract and agreement expiry/renewal dates
- **Community Schedules**: Community events and maintenance schedules
- **Color Coding**: Visual distinction by category type
- **Icon System**: Clear iconography for each event type
- **Multi-property View**: Aggregate view across all user properties
- **Filter Options**: Filter by property, category, urgency
- **Date Range**: Week, month, quarter, year views
- **Status**: 🔄 Planned - Not yet implemented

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
- **Rate Limiting**: Cloudflare native rate limiting API protecting all endpoints (see below)

## Rate Limiting System

The application uses **Cloudflare's native Rate Limiting API** (GA as of September 2025) to protect against abuse and brute force attacks. This provides zero-latency, memcached-backed rate limiting at the edge.

### Configuration (`wrangler.toml`)

Three rate limiter bindings are configured:

```toml
# GraphQL API - per authenticated user (via JWT sub claim)
[[unsafe.bindings]]
name = "GRAPHQL_RATE_LIMITER"
type = "ratelimit"
namespace_id = "1001"
simple = { limit = 100, period = 60 }  # 100 requests per 60 seconds

# Auth - per email/userId (primary defense against account targeting)
[[unsafe.bindings]]
name = "AUTH_IDENTIFIER_RATE_LIMITER"
type = "ratelimit"
namespace_id = "1002"
simple = { limit = 5, period = 300 }  # 5 attempts per 5 minutes

# Auth - per IP (secondary defense, loose to avoid false positives)
[[unsafe.bindings]]
name = "AUTH_IP_RATE_LIMITER"
type = "ratelimit"
namespace_id = "1003"
simple = { limit = 50, period = 60 }  # 50 requests per 60 seconds
```

### Protected Endpoints

#### 1. GraphQL API (`/api/graphql`)
- **Key**: `graphql:user:{userId}` (from JWT `sub` claim)
- **Limit**: 100 requests per 60 seconds per user
- **Scope**: Per-user (requires authentication)
- **Why**: Prevents abuse of expensive GraphQL queries and protects backend resources

**Implementation** (`worker.ts:76-104`):
```typescript
app.use('/api/graphql', async (c, next) => {
	const user = c.get('user')
	if (!user) {
		return c.json({ error: 'Authentication required for GraphQL API' }, 401)
	}

	const rateLimitKey = `graphql:user:${user.id}`
	const { success } = await c.env.GRAPHQL_RATE_LIMITER.limit({ key: rateLimitKey })

	if (!success) {
		const response = c.json({ error: 'Rate limit exceeded. Too many GraphQL requests.', retryAfter: 60 }, 429)
		response.headers.set('Retry-After', '60')
		return response
	}

	await next()
})
```

#### 2. Authentication Endpoints
**Dual-layer rate limiting** on all auth endpoints following Cloudflare best practices:

##### Primary Defense: Per-Identifier (email/userId/credentialId)
- **Key Format**:
  - Login: `auth:email:{email}`
  - Passkey: `auth:credential:{credentialId}`
  - Refresh: `auth:refresh:{userId}`
- **Limit**: 5 attempts per 5 minutes (300 seconds)
- **Why**: Prevents targeted attacks on specific accounts without false positives from shared IPs

##### Secondary Defense: Per-IP
- **Key Format**: `auth:ip:{CF-Connecting-IP}`
- **Limit**: 50 requests per 60 seconds (LOOSE - to avoid blocking shared IPs)
- **Why**:
  - Catches distributed attacks rotating through email addresses
  - Per Cloudflare recommendations: "Many users may share a single IP, especially on mobile networks or when using privacy-enabling proxies"
  - Set very high to avoid false positives while still providing secondary protection

**Protected Endpoints**:
- `POST /api/auth/login` - Email/password authentication
- `POST /api/auth/passkey` - Passkey authentication
- `POST /api/auth/refresh` - JWT token refresh

**Example Implementation Pattern** (`worker.ts:165-221`):
```typescript
app.post('/api/auth/login', async (c) => {
	const { email, password } = await c.req.json()

	// PRIMARY: Per-email rate limiting
	const emailKey = `auth:email:${email.toLowerCase()}`
	const { success: emailRateLimitOk } = await c.env.AUTH_IDENTIFIER_RATE_LIMITER.limit({ key: emailKey })
	if (!emailRateLimitOk) {
		const response = c.json({
			error: 'Too many login attempts for this email address. Please try again in 5 minutes.',
			retryAfter: 300
		}, 429)
		response.headers.set('Retry-After', '300')
		return response
	}

	// SECONDARY: Per-IP rate limiting (loose limit)
	const ip = c.req.header('CF-Connecting-IP') || 'unknown'
	const ipKey = `auth:ip:${ip}`
	const { success: ipRateLimitOk } = await c.env.AUTH_IP_RATE_LIMITER.limit({ key: ipKey })
	if (!ipRateLimitOk) {
		const response = c.json({
			error: 'Too many authentication requests from your network. Please try again in 1 minute.',
			retryAfter: 60
		}, 429)
		response.headers.set('Retry-After', '60')
		return response
	}

	// Continue with authentication...
})
```

### Rate Limiting Strategy

#### Why Identifier-First (Not IP-First)
Following Cloudflare's official guidance:
> "It is not recommended to use IP addresses or locations (regions or countries), since these can be shared by many users in many valid cases, and you may find yourself unintentionally rate limiting a wider group of users than you intended."

**Common Shared IP Scenarios**:
- 📱 Mobile networks (thousands of users per IP)
- 🔒 Privacy proxies (iCloud Private Relay, VPNs)
- 🏢 Corporate networks (entire companies behind one IP)
- 🌍 CGNAT (Carrier-Grade NAT - entire neighborhoods share one IP)

**Solution**: Use user-specific identifiers as primary rate limit key:
- ✅ Email address (login)
- ✅ Credential ID (passkey authentication)
- ✅ User ID (token refresh, GraphQL)

IP-based limiting is only a **secondary defense** with very loose limits.

### HTTP Headers

All rate-limited responses include standard `Retry-After` header (in seconds):
- GraphQL: `Retry-After: 60`
- Auth (identifier): `Retry-After: 300`
- Auth (IP): `Retry-After: 60`

**Note**: Cloudflare's native Rate Limiting API returns only `{ success: boolean }`, so `X-RateLimit-Limit` and `X-RateLimit-Remaining` headers are not available (these require state tracking which would negate the performance benefits).

### Performance Characteristics

- **Latency**: <1ms (memcached-backed at edge)
- **Throughput**: Handles extreme scale automatically
- **Geographic Distribution**: Per-location counters (not globally coordinated)
- **No Overhead**: Zero impact on Worker execution time

### Migration from Durable Objects

The application previously used a custom Durable Objects-based rate limiter for token refresh (10 refreshes per 5 minutes via Global DO). This has been **replaced** with the native Rate Limiting API for:
- ✅ Better performance (<1ms vs ~5-15ms)
- ✅ Zero maintenance overhead
- ✅ Official Cloudflare support (GA status)
- ✅ Consistent pattern across all endpoints

**Removed Code**:
- `Global.canRefreshToken()` - Removed from `worker/durable-objects/global.ts`
- `Global.recordTokenRefresh()` - Removed from `worker/durable-objects/global.ts`
- Rate limit check in `refreshUserToken()` - Removed from `worker/auth.ts:205-216`

### Adding Rate Limiting to New Endpoints

To add rate limiting to a new endpoint:

1. **Choose appropriate rate limiter binding**:
   - User-specific operations: `GRAPHQL_RATE_LIMITER` or `AUTH_IDENTIFIER_RATE_LIMITER`
   - Authentication flows: `AUTH_IDENTIFIER_RATE_LIMITER` (primary) + `AUTH_IP_RATE_LIMITER` (secondary)

2. **Generate unique key**: Use user identifier, not IP
   ```typescript
   const key = `namespace:type:${identifier}`
   // Examples:
   // - graphql:user:${userId}
   // - auth:email:${email}
   // - api:operation:${userId}
   ```

3. **Check rate limit**:
   ```typescript
   const { success } = await c.env.RATE_LIMITER_NAME.limit({ key })
   if (!success) {
   	const response = c.json({ error: 'Rate limit exceeded', retryAfter: SECONDS }, 429)
   	response.headers.set('Retry-After', SECONDS.toString())
   	return response
   }
   ```

4. **Add new binding to `wrangler.toml`** if needed:
   ```toml
   [[unsafe.bindings]]
   name = "NEW_RATE_LIMITER"
   type = "ratelimit"
   namespace_id = "UNIQUE_ID"
   simple = { limit = X, period = Y }
   ```

5. **Update TypeScript types** in `worker/types.ts`:
   ```typescript
   export interface Env {
   	// ...
   	NEW_RATE_LIMITER: RateLimiter
   }
   ```

## Important Notes

### Navigation & Routing
- **Use React Router navigation**: Always use `SmoothLink` or `useNavigate()` hook, never `<a href>` or `window.history`
- **Property context**: All navigation respects the current property selection
- **Property-specific routes**: Many pages require property ID in URL (e.g., `/properties/:id/assets`, `/properties/:id/contracts`)
- **Sidebar navigation**: Property-specific links automatically resolve to current property via `resolveHref` function
- **Route-based splitting**: Pages are automatically lazy loaded for optimal performance
- **Smooth UX**: Page transitions are handled automatically with loading states

### Development Best Practices
- **Mock data first**: Implement with mock data, then connect to real APIs
- **Permission checks**: Always use PermissionGate or usePermissions for access control
- **Testing coverage**: All navigation utilities and components have comprehensive tests
- Use feature branches for development and small commits
- Follow the existing code conventions (tabs, camelCase, functional style)
- Always run tests before committing code changes
- Update CLAUDE.md when adding significant features or architectural changes
- Keep COMPONENTS.md in sync with component additions/modifications

### Type Safety
- **Full TypeScript coverage**: All data structures have complete type definitions in `src/types/index.ts`
- **Mock data alignment**: Mock data must match TypeScript interfaces exactly
- **API contracts**: Maintain consistent API response structures

### Component Discovery
- Find good react/html components using `shadcn` tool or `magic` tool
- **✅ SUCCESS**: Successfully escaped Next.js garbage! Now running on blazing fast Vite + React Router stack!