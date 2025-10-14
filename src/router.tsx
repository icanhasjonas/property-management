import React, { lazy, Suspense } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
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

export const router = createBrowserRouter([
	{
		path: '/',
		element: <Navigate to="/dashboard" replace />,
	},
	{
		path: '/login',
		element: (
			<LazyPage>
				<LoginPage />
			</LazyPage>
		),
	},
	// OAuth callback routes (no lazy loading for proper redirect handling)
	{
		path: '/auth/callback/google',
		element: <GoogleCallbackPage />,
	},
	{
		path: '/auth/callback/microsoft',
		element: <MicrosoftCallbackPage />,
	},
	{
		path: '/auth/magic-link/verify',
		element: <MagicLinkVerifyPage />,
	},
	// Invitation acceptance (public route)
	{
		path: '/invitation/accept/:token',
		element: (
			<LazyPage>
				<InvitationAcceptPage />
			</LazyPage>
		),
	},
	// Protected routes with layout
	{
		path: '/',
		element: (
			<AuthGuard>
				<Layout />
			</AuthGuard>
		),
		children: [
			{
				path: 'dashboard',
				element: (
					<LazyPage>
						<DashboardPage />
					</LazyPage>
				),
			},
			// Property routes with nested structure
			{
				path: 'properties/:id',
				element: <PropertyLayout />,
				children: [
					{
						index: true,
						element: (
							<LazyPage>
								<PropertyDetailsPage />
							</LazyPage>
						),
					},
					{
						path: 'services',
						element: (
							<LazyPage>
								<ServicesPage />
							</LazyPage>
						),
					},
					{
						path: 'work-orders',
						element: (
							<LazyPage>
								<WorkOrdersPage />
							</LazyPage>
						),
					},
					{
						path: 'invoices',
						element: (
							<LazyPage>
								<InvoicesPage />
							</LazyPage>
						),
					},
					{
						path: 'contracts',
						element: (
							<LazyPage>
								<ContractsPage />
							</LazyPage>
						),
					},
					{
						path: 'assets',
						element: (
							<LazyPage>
								<AssetsPage />
							</LazyPage>
						),
					},
					{
						path: 'usage',
						element: (
							<LazyPage>
								<UsageTrackingPage />
							</LazyPage>
						),
					},
				],
			},
			{
				path: 'account/properties',
				element: (
					<LazyPage>
						<AccountPropertiesPage />
					</LazyPage>
				),
			},
			{
				path: 'management/properties',
				element: (
					<LazyPage>
						<ManagementPropertiesPage />
					</LazyPage>
				),
			},
			{
				path: 'scheduling',
				element: (
					<LazyPage>
						<ServiceSchedulingPage />
					</LazyPage>
				),
			},
			{
				path: 'settings',
				element: (
					<LazyPage>
						<AccountSettingsPage />
					</LazyPage>
				),
			},
			{
				path: 'invitations',
				element: (
					<LazyPage>
						<UserInvitationsPage />
					</LazyPage>
				),
			},
			{
				path: 'community/resources',
				element: (
					<LazyPage>
						<CommunityResourcesPage />
					</LazyPage>
				),
			},
			{
				path: 'community/announcements',
				element: (
					<LazyPage>
						<AnnouncementsPage />
					</LazyPage>
				),
			},
			{
				path: 'management/delegations',
				element: (
					<LazyPage>
						<DelegationManagementPage />
					</LazyPage>
				),
			},
			{
				path: 'projects',
				element: (
					<LazyPage>
						<ProjectsPage />
					</LazyPage>
				),
			},
			{
				path: 'vendors',
				element: (
					<LazyPage>
						<VendorsPage />
					</LazyPage>
				),
			},
			{
				path: 'calendar',
				element: (
					<LazyPage>
						<CalendarPage />
					</LazyPage>
				),
			},
			{
				path: 'projects/:projectId',
				element: (
					<LazyPage>
						<ProjectDetailsPage />
					</LazyPage>
				),
				children: [
					{
						index: true,
						element: (
							<LazyPage>
								<ProjectOverview />
							</LazyPage>
						),
					},
					{
						path: 'tasks',
						element: (
							<LazyPage>
								<ProjectTasks />
							</LazyPage>
						),
					},
					{
						path: 'quotations',
						element: (
							<LazyPage>
								<ProjectQuotations />
							</LazyPage>
						),
					},
				],
			},
			{
				path: 'quotations/:quotationId',
				element: (
					<LazyPage>
						<QuotationDetailsPage />
					</LazyPage>
				),
			},
			// Dynamic debug routes (development only)
			...(isDebugModeEnabled() ? [
				// Debug index route
				{
					path: 'debug',
					element: <DebugLayout />,
					children: generateDebugRoutes()
				}
			] : []),
		],
	},
	// Catch all route - redirect to dashboard
	{
		path: '*',
		element: <Navigate to="/dashboard" replace />,
	},
])