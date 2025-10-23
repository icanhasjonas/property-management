import React, { lazy, Suspense } from 'react'
import {
	createRootRoute,
	createRoute,
	createRouter,
	redirect,
	Outlet,
} from '@tanstack/react-router'
import { Layout } from './components/layout/layout'
import { PropertyLayout } from './components/layout/property-layout'
import { DebugLayout } from './components/layout/debug-layout'
import { AuthGuard } from './components/auth/auth-guard'
import { PageErrorBoundary } from './components/ui/error-boundary'
import { generateDebugRoutes, isDebugModeEnabled } from './lib/navigation/debug-router'

// Lazy load pages for code splitting
const LoginPage = lazy(() => import('./components/pages/login-page'))
const DashboardPage = lazy(() => import('./components/pages/dashboard-page'))
const PropertyDetailsPage = lazy(() => import('./components/pages/property-details-page'))
const ServicesPage = lazy(() => import('./components/pages/services-page'))
const ServiceSchedulingPage = lazy(() => import('./components/pages/service-scheduling-page-simple'))
const WorkOrdersPage = lazy(() => import('./components/pages/work-orders-page'))
const InvoicesPage = lazy(() => import('./components/pages/invoices-page'))
const ContractsPage = lazy(() => import('./components/pages/contracts-page'))
const AssetsPage = lazy(() => import('./components/pages/assets-page'))
const VendorsPage = lazy(() => import('./components/pages/vendors-page'))
const CalendarPage = lazy(() => import('./components/pages/calendar-page'))
const AccountSettingsPage = lazy(() => import('./components/pages/account-settings-page'))
const AccountPropertiesPage = lazy(() => import('./components/pages/account-properties-page'))
const ManagementPropertiesPage = lazy(() => import('./components/pages/management-properties-page'))
const UserInvitationsPage = lazy(() => import('./components/pages/user-invitations-page'))
const InvitationAcceptPage = lazy(() => import('./components/pages/invitation-accept-page'))
const CommunityResourcesPage = lazy(() => import('./components/pages/community-resources-page'))
const AnnouncementsPage = lazy(() => import('./components/pages/announcements-page'))
const UsageTrackingPage = lazy(() => import('./components/pages/usage-tracking-page'))
const DelegationManagementPage = lazy(() => import('./components/pages/delegation-management-page'))
const ProjectsPage = lazy(() => import('./components/pages/projects-page'))
const ProjectDetailsPage = lazy(() => import('./components/pages/project-details-page'))
const ProjectOverview = lazy(() => import('./components/pages/project-details/project-overview'))
const ProjectTasks = lazy(() => import('./components/pages/project-details/project-tasks'))
const ProjectQuotations = lazy(() => import('./components/pages/project-details/project-quotations'))
const QuotationDetailsPage = lazy(() => import('./components/pages/quotation-details-page'))

// OAuth callback pages (need to be sync for proper redirect handling)
import GoogleCallbackPage from './components/pages/auth/google-callback-page'
import MicrosoftCallbackPage from './components/pages/auth/microsoft-callback-page'
import MagicLinkVerifyPage from './components/pages/auth/magic-link-verify-page'

// Loading component
function PageLoader() {
	return (
		<div className="flex items-center justify-center min-h-screen">
			<div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
		</div>
	)
}

// Wrapper for lazy loaded pages with error boundary
function LazyPage({ children }: { children: React.ReactNode }) {
	return (
		<PageErrorBoundary>
			<Suspense fallback={<PageLoader />}>
				{children}
			</Suspense>
		</PageErrorBoundary>
	)
}

// Root route
const rootRoute = createRootRoute({
	component: () => <Outlet />,
})

// Redirect root to dashboard
const indexRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/',
	beforeLoad: () => {
		throw redirect({ to: '/dashboard' })
	},
})

// Login route (public)
const loginRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/login',
	component: () => (
		<LazyPage>
			<LoginPage />
		</LazyPage>
	),
})

// OAuth callback routes (public, no lazy loading for proper redirect handling)
const googleCallbackRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/auth/callback/google',
	component: GoogleCallbackPage,
})

const microsoftCallbackRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/auth/callback/microsoft',
	component: MicrosoftCallbackPage,
})

const magicLinkVerifyRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/auth/magic-link/verify',
	component: MagicLinkVerifyPage,
})

// Invitation acceptance route (public)
const invitationAcceptRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: '/invitation/accept/$token',
	component: () => (
		<LazyPage>
			<InvitationAcceptPage />
		</LazyPage>
	),
})

// Protected layout route (with auth guard)
const protectedLayoutRoute = createRoute({
	getParentRoute: () => rootRoute,
	id: 'protected',
	component: () => (
		<AuthGuard>
			<Layout />
		</AuthGuard>
	),
})

// Dashboard route
const dashboardRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/dashboard',
	component: () => (
		<LazyPage>
			<DashboardPage />
		</LazyPage>
	),
})

// Property layout route (nested under protected)
const propertyLayoutRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/properties/$id',
	component: PropertyLayout,
})

// Property detail routes (nested under property layout)
const propertyDetailsRoute = createRoute({
	getParentRoute: () => propertyLayoutRoute,
	path: '/',
	component: () => (
		<LazyPage>
			<PropertyDetailsPage />
		</LazyPage>
	),
})

const propertyServicesRoute = createRoute({
	getParentRoute: () => propertyLayoutRoute,
	path: '/services',
	component: () => (
		<LazyPage>
			<ServicesPage />
		</LazyPage>
	),
})

const propertyWorkOrdersRoute = createRoute({
	getParentRoute: () => propertyLayoutRoute,
	path: '/work-orders',
	component: () => (
		<LazyPage>
			<WorkOrdersPage />
		</LazyPage>
	),
})

const propertyInvoicesRoute = createRoute({
	getParentRoute: () => propertyLayoutRoute,
	path: '/invoices',
	component: () => (
		<LazyPage>
			<InvoicesPage />
		</LazyPage>
	),
})

const propertyContractsRoute = createRoute({
	getParentRoute: () => propertyLayoutRoute,
	path: '/contracts',
	component: () => (
		<LazyPage>
			<ContractsPage />
		</LazyPage>
	),
})

const propertyAssetsRoute = createRoute({
	getParentRoute: () => propertyLayoutRoute,
	path: '/assets',
	component: () => (
		<LazyPage>
			<AssetsPage />
		</LazyPage>
	),
})

const propertyUsageRoute = createRoute({
	getParentRoute: () => propertyLayoutRoute,
	path: '/usage',
	component: () => (
		<LazyPage>
			<UsageTrackingPage />
		</LazyPage>
	),
})

// Account routes
const accountPropertiesRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/account/properties',
	component: () => (
		<LazyPage>
			<AccountPropertiesPage />
		</LazyPage>
	),
})

// Management routes
const managementPropertiesRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/management/properties',
	component: () => (
		<LazyPage>
			<ManagementPropertiesPage />
		</LazyPage>
	),
})

const delegationManagementRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/management/delegations',
	component: () => (
		<LazyPage>
			<DelegationManagementPage />
		</LazyPage>
	),
})

// Scheduling route
const schedulingRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/scheduling',
	component: () => (
		<LazyPage>
			<ServiceSchedulingPage />
		</LazyPage>
	),
})

// Settings route
const settingsRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/settings',
	component: () => (
		<LazyPage>
			<AccountSettingsPage />
		</LazyPage>
	),
})

// Invitations route
const invitationsRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/invitations',
	component: () => (
		<LazyPage>
			<UserInvitationsPage />
		</LazyPage>
	),
})

// Community routes
const communityResourcesRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/community/resources',
	component: () => (
		<LazyPage>
			<CommunityResourcesPage />
		</LazyPage>
	),
})

const communityAnnouncementsRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/community/announcements',
	component: () => (
		<LazyPage>
			<AnnouncementsPage />
		</LazyPage>
	),
})

// Projects routes
const projectsRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/projects',
	component: () => (
		<LazyPage>
			<ProjectsPage />
		</LazyPage>
	),
})

// Project details layout route
const projectDetailsLayoutRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/projects/$projectId',
	component: () => (
		<LazyPage>
			<ProjectDetailsPage />
		</LazyPage>
	),
})

// Project detail tab routes
const projectOverviewRoute = createRoute({
	getParentRoute: () => projectDetailsLayoutRoute,
	path: '/',
	component: () => (
		<LazyPage>
			<ProjectOverview />
		</LazyPage>
	),
})

const projectTasksRoute = createRoute({
	getParentRoute: () => projectDetailsLayoutRoute,
	path: '/tasks',
	component: () => (
		<LazyPage>
			<ProjectTasks />
		</LazyPage>
	),
})

const projectQuotationsRoute = createRoute({
	getParentRoute: () => projectDetailsLayoutRoute,
	path: '/quotations',
	component: () => (
		<LazyPage>
			<ProjectQuotations />
		</LazyPage>
	),
})

// Vendors route
const vendorsRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/vendors',
	component: () => (
		<LazyPage>
			<VendorsPage />
		</LazyPage>
	),
})

// Calendar route
const calendarRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/calendar',
	component: () => (
		<LazyPage>
			<CalendarPage />
		</LazyPage>
	),
})

// Quotation details route
const quotationDetailsRoute = createRoute({
	getParentRoute: () => protectedLayoutRoute,
	path: '/quotations/$quotationId',
	component: () => (
		<LazyPage>
			<QuotationDetailsPage />
		</LazyPage>
	),
})

// Debug routes (development only)
const debugLayoutRoute = isDebugModeEnabled()
	? createRoute({
			getParentRoute: () => protectedLayoutRoute,
			path: '/debug',
			component: DebugLayout,
	  })
	: null

// Build the route tree
const routeTree = rootRoute.addChildren([
	indexRoute,
	loginRoute,
	googleCallbackRoute,
	microsoftCallbackRoute,
	magicLinkVerifyRoute,
	invitationAcceptRoute,
	protectedLayoutRoute.addChildren([
		dashboardRoute,
		propertyLayoutRoute.addChildren([
			propertyDetailsRoute,
			propertyServicesRoute,
			propertyWorkOrdersRoute,
			propertyInvoicesRoute,
			propertyContractsRoute,
			propertyAssetsRoute,
			propertyUsageRoute,
		]),
		accountPropertiesRoute,
		managementPropertiesRoute,
		delegationManagementRoute,
		schedulingRoute,
		settingsRoute,
		invitationsRoute,
		communityResourcesRoute,
		communityAnnouncementsRoute,
		projectsRoute,
		projectDetailsLayoutRoute.addChildren([
			projectOverviewRoute,
			projectTasksRoute,
			projectQuotationsRoute,
		]),
		vendorsRoute,
		calendarRoute,
		quotationDetailsRoute,
		...(debugLayoutRoute ? [debugLayoutRoute] : []),
	]),
])

// Create the router instance
export const router = createRouter({
	routeTree,
	defaultPreload: 'intent',
	defaultPreloadDelay: 100,
})

// Register router for type safety
declare module '@tanstack/react-router' {
	interface Register {
		router: typeof router
	}
}
