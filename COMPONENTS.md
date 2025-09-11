# Component Architecture Guide - Malee Beach Community Portal

## Overview
This document provides a comprehensive map of the component architecture for the Malee Beach Community Portal, a property management system for a vacation rental community in Ko Lanta, Thailand. The application is built with React + TypeScript, Vite, React Router v7, and uses a sophisticated component-based architecture with 112 TypeScript files.

## Table of Contents
- [Application Architecture](#application-architecture)
- [Core Systems](#core-systems)
- [Page Components](#page-components)
- [Feature Components](#feature-components)
- [UI Component System](#ui-component-system)
- [Utilities & Infrastructure](#utilities--infrastructure)
- [Quick Reference](#quick-reference)

---

## Application Architecture

### Entry Point & Routing
- **Entry Point**: `src/main.tsx` - Application bootstrap with providers, theme system, error boundaries, and React Router setup
- **Router Configuration**: `src/router.tsx` - React Router v7 with lazy loading, authentication guards, nested routes, and OAuth callback handling
- **SPA Router**: `src/components/spa-router.tsx` - Client-side routing wrapper for React Router v7

### Core Layout System
- **Main Layout**: `src/components/layout/layout.tsx` - Root layout with provider composition (auth, permissions, command palette)
- **Header**: `src/components/layout/header.tsx` - Navigation header with property selector, command palette, notifications, quick actions, and user menu
- **Sidebar**: `src/components/layout/sidebar.tsx` - Collapsible navigation sidebar with categorized menu sections (Main, Account, Management)
- **Page Wrapper**: `src/components/layout/page-wrapper.tsx` - Page transition utilities (PageWrapper, PageHeader, LoadingWrapper)

---

## Core Systems

### Authentication System (`src/components/auth/`)
**Purpose**: Multi-method authentication with demo/production modes
- **AuthGuard**: `auth-guard.tsx` - Route protection and authentication enforcement
- **LoginForm**: `login-form.tsx` - Multi-method authentication interface (Passkeys, OAuth, Magic Links)
- **ParticleEffects**: `particle-effects.tsx` - Canvas-based visual enhancements (ocean, floating, sparkles styles)
- **BackgroundCarousel**: `background-carousel.tsx` - Dynamic image carousel with Ken Burns effects

**Authentication Methods**:
- Passkey (WebAuthn API with Touch ID/Face ID/Windows Hello support)
- OAuth (Google & Microsoft with CSRF protection)
- Magic Links (Email-based with rate limiting)

### Navigation System (`src/components/navigation/`)
**Purpose**: Enhanced navigation with smooth transitions and keyboard shortcuts
- **SmoothLink**: `smooth-link.tsx` - Enhanced Link component with loading states, smooth transitions, external link support
- **CommandPalette**: `command-palette.tsx` - Global search (Cmd/Ctrl+K) with nested commands, fuzzy search, property context awareness

### Permissions & Access Control (`src/components/permissions/`)
**Purpose**: Role-based access control with property-specific permissions
- **PermissionGate**: `permission-gate.tsx` - Declarative access control components
- **Permission Logic**: `src/lib/permissions.ts` - Core permission validation, mock data, contract-based permissions
- **Permission Hooks**: `src/lib/hooks/use-permissions.tsx` - React hooks and context provider

**Permission Types**: 9 granular permissions including view_property, submit_work_orders, manage_permissions, view_invoices, etc.

### State Management (`src/lib/stores/`)
**Purpose**: Global state with persistence using Zustand
- **App Store**: `app-store.ts` - Central Zustand store with authentication, property context, UI state
- **Providers**: `src/components/providers/app-providers.tsx` - Provider wrapper and app initialization

**Store Features**:
- Multi-method authentication management
- Property context switching with validation
- Theme preferences (light/dark/system)
- Global modal state management (work order dialog)
- Persistent state with selective serialization

### Global Modal System
**Purpose**: Globally accessible modals that can be triggered from any page with proper authentication and property validation

**Implementation Pattern**:
1. **Global Component**: Created in feature directory (`src/components/work-orders/global-work-order-dialog.tsx`)
2. **Store Integration**: Added to main Zustand store with state and actions
3. **Root Mount**: Added to Layout component for global availability
4. **Hook Interface**: Custom hook with validation (`useWorkOrderDialog`)

**Work Order Dialog System**:
- **Global Access**: Callable from any page via `useWorkOrderDialog().openDialog()`
- **Authentication Guard**: Validates user authentication before opening
- **Property Validation**: Ensures valid property context and user access
- **Draft Persistence**: Maintains localStorage draft functionality
- **Form State**: Independent of page-specific state management

**Usage Example**:
```typescript
const { openDialog } = useWorkOrderDialog()

// Opens dialog with validation - returns boolean success
const success = openDialog(optionalPropertyId)
if (!success) {
  // Handle validation failure (redirect, show message, etc.)
}
```

**Security Features**:
- User must be authenticated (`isAuthenticated: true`)
- Property must be specified (current property or explicit ID)
- User must have access to the specified property
- Proper error logging for debugging validation failures

---

## Page Components

### Main Application Pages (`src/components/pages/`)
**Pattern**: All pages follow consistent structure with PageWrapper, lazy loading, and property context awareness

#### Core Business Pages
- **Dashboard**: `dashboard-page.tsx` - Central overview with metrics, property summary, recent activity, quick actions
- **Properties**: `properties-page.tsx` - Property listing, filtering, visual cards with amenities and specifications
- **Property Details**: `property-details-page.tsx` - Comprehensive property info with tabbed interface (Overview, Rooms, Gallery, Location, Owner Info)
- **Work Orders**: `work-orders-page.tsx` - Work order management with list view only (creation handled by global modal)
- **Invoices**: `invoices-page.tsx` - Invoice viewing with bulk operations, PDF generation, CSV export, payment tracking
- **Services**: `services-page.tsx` - Service catalog with dynamic pricing, subscription management, property-specific filtering
- **Service Scheduling**: `service-scheduling-page.tsx` / `service-scheduling-page-simple.tsx` - Service appointment management
- **Contracts**: `contracts-page.tsx` - Contract lifecycle management with expiration monitoring

#### Account & Administrative Pages
- **Account Settings**: `account-settings-page.tsx` - Profile and security settings with multi-factor authentication
- **Account Properties**: `account-properties-page.tsx` - User's owned properties view
- **Management Properties**: `management-properties-page.tsx` - Managed properties interface
- **User Invitations**: `user-invitations-page.tsx` - User invitation management
- **Permissions Management**: `permissions-management-page.tsx` - Administrative user permissions and roles

#### Authentication & Utility Pages
- **Login Page**: `login-page.tsx` - Cinematic authentication with particle effects and glassmorphism UI
- **Error Page**: `error-page.tsx` - Graceful error display with recovery options
- **Invitation Accept**: `invitation-accept-page.tsx` - New user onboarding

#### OAuth Callback Pages
- **Google Callback**: `auth/google-callback-page.tsx` - OAuth return handler for Google
- **Microsoft Callback**: `auth/microsoft-callback-page.tsx` - OAuth return handler for Microsoft
- **Magic Link Verify**: `auth/magic-link-verify-page.tsx` - Email verification handler

#### Debug & Development Pages
- **Debug Charts**: `debug-charts-page.tsx` - Chart component testing and visualization examples
- **Debug Picture**: `debug-picture-page.tsx` - ResponsiveImage component showcase with performance comparisons, usage examples, and technical implementation details

---

## Feature Components

### Properties Management (`src/components/properties/`)
**Purpose**: Multi-property context management with detailed information display
- **PropertySelector**: `property-selector.tsx` - Main property switching interface with search and filtering
- **PropertyOwnerInfo**: `property-owner-info.tsx` - Owner information with privacy protection and permission gating
- **PropertyImageGallery**: `property-image-gallery.tsx` - Image gallery with category filtering, fullscreen modal
- **PropertyMap**: `property-map.tsx` - Interactive map with GPS coordinates and external map integration

**Features**: Property context switching, owner data masking, image management, location services

### Services Management (`src/components/services/`)
**Purpose**: Service scheduling, subscription management, and tracking
- **ServiceCalendar**: `service-calendar.tsx` - Calendar view with event management, iCal export, statistics
- **ServiceAlerts**: `service-alerts.tsx` - Notification system with configurable alerts and multi-channel support
- **ServiceHistory**: `service-history.tsx` - Service records with search/filter, CSV export, rating system
- **ServiceSubscriptionDialog**: `service-subscription-dialog.tsx` - Subscription management with dynamic pricing

**Features**: Property-scoped operations, real-time status tracking, export functionality, approval workflows

### Contracts Management (`src/components/contracts/`)
**Purpose**: Document management and contract lifecycle tracking
- **ContractDetailsModal**: `contract-details-modal.tsx` - Full-featured contract viewer with expiration monitoring
- **PDFViewer**: `pdf-viewer.tsx` - Built-in PDF viewer with zoom, rotation, page navigation

**Features**: Document viewing, lifecycle tracking, expiration alerts, secure downloads

---

## UI Component System

### Design System Foundation (`src/components/ui/`)
**Based on**: shadcn/ui with Tailwind CSS, OKLCH color space, comprehensive design tokens

#### Form Components
- **Button**: `button.tsx` - 5 variants, 4 sizes, polymorphic rendering with asChild prop
- **Input**: `input.tsx` - File upload support, validation states
- **Form**: `form.tsx` - React Hook Form integration with automatic ARIA associations
- **Select**: `select.tsx` - Search/scroll support, keyboard navigation
- **Checkbox**: `checkbox.tsx` - Custom styling with focus states
- **Switch**: `switch.tsx` - Smooth transitions
- **Textarea**: `textarea.tsx` - Resizable input

#### Layout Components
- **Card**: `card.tsx` - Compound component (Header, Title, Description, Content, Footer, Action)
- **Sheet**: `sheet.tsx` - Side panels (top, right, bottom, left) with backdrop overlay
- **Tabs**: `tabs.tsx` - Keyboard navigation with active state management
- **Dialog**: `dialog.tsx` - Modal system with focus trapping and accessibility
- **Separator**: `separator.tsx` - Visual dividers

#### Data Display
- **Table**: `table.tsx` - Responsive tables with hover states and selection support
- **Badge**: `badge.tsx` - 4 variants (default, secondary, destructive, outline)
- **Avatar**: `avatar.tsx` - User profile images with fallbacks
- **Calendar**: `calendar.tsx` - Date picker component
- **Picture**: `Picture.tsx` - Advanced responsive image component with automatic format optimization (AVIF/WebP/JPEG), multiple breakpoints, lazy loading, and build-time processing

#### Feedback Components
- **Alert**: `alert.tsx` - 2 variants (default, destructive) with icon support
- **Toast**: `toast.tsx` - Notification system with auto-dismiss
- **Sonner**: `sonner.tsx` - Toast notifications integration

#### Navigation Components
- **DropdownMenu**: `dropdown-menu.tsx` - Complex dropdown with submenus, shortcuts, keyboard navigation
- **Command**: `command.tsx` - Command palette UI primitives (Updated: migrated from deprecated `React.ElementRef` to `React.ComponentRef`)

#### Utility Components
- **Icons**: `icons.tsx` - Custom icons (spinner with animation)
- **ErrorBoundary**: `error-boundary.tsx` - App/page/component-level error handling

### Theme System (`src/components/`)
- **ThemeProvider**: `theme-provider.tsx` - Theme context with light/dark/system modes, localStorage persistence
- **ThemeToggle**: `theme-toggle.tsx` - Theme switcher dropdown with icons

---

## Utilities & Infrastructure

### Core Utilities (`src/lib/`)
- **Utils**: `utils.ts` - Class name merging with clsx and tailwind-merge (`cn` function)
- **Navigation**: `navigation.ts` - Navigation hooks (useNavigation, usePropertyNavigation, useMainNavigation)
- **Demo Utils**: `demo-utils.ts` - Development utilities and mock data helpers

### Image Optimization System (`vite.config.ts`)
**Purpose**: Advanced build-time image processing with automatic format conversion and responsive breakpoints
- **ResponsiveImage Plugin**: `@responsive-image/vite-plugin` - Automatic AVIF/WebP/JPEG generation with 6 breakpoints (320px to 1920px)
- **Image Optimizer Plugin**: `vite-plugin-image-optimizer` - Quality optimization and lossless compression with caching
- **Build Integration**: Seamless integration with Vite build process, generating 100+ optimized image variants
- **Performance**: 33% average file size reduction, automatic format selection based on browser support

**Features**:
- Build-time processing with `.build/image-cache` for faster subsequent builds
- Query parameter API: `import image from './photo.jpg?&w=640;1280&format=avif;webp&responsive'`
- Automatic Picture element generation with proper srcset and source tags
- Lazy loading and Core Web Vitals optimization built-in

### API Layer (`src/lib/api/`)
**Pattern**: Mock-first development with realistic API simulation
- **Mock Data**: `mock-data.ts` - Comprehensive 612-line mock dataset
- **Authentication**: `auth.ts` - Multi-method auth with session validation
- **Properties**: `properties.ts`, `client-properties.ts` - Property CRUD with metrics
- **Services**: `services.ts`, `services-api.ts`, `client-services.ts` - Service catalog and subscription management
- **Invitations**: `invitations.ts` - User invitation lifecycle
- **Account Recovery**: `account-recovery.ts` - Password reset and account recovery

### Authentication Libraries (`src/lib/auth/`)
- **Magic Link**: `magic-link.ts` - Email-based authentication with rate limiting
- **OAuth**: `oauth.ts` - Google/Microsoft OAuth with CSRF protection
- **Passkey**: `passkey.ts` - WebAuthn implementation with device detection
- **Demo Passkey**: `demo-passkey.ts` - Mock implementation for development

### Type System (`src/types/`)
- **Core Types**: `index.ts` - 679 lines of comprehensive domain models covering Property, Service, User, Contract, Invoice, WorkOrder, and Permission types

### Hooks (`src/hooks/`)
- **Page Transition**: `use-page-transition.ts` - Smooth page animations
- **Toast**: `use-toast.ts` - Toast notification management
- **Theme**: `useTheme.ts` - Theme context access with error boundary

### Data (`src/data/`)
- **Mock Services**: `mock-services.ts` - Service catalog data
- **Mock Schedules**: `mock-service-schedules.ts` - Service scheduling data

---

## Quick Reference

### Key Navigation Patterns
```typescript
// Property context switching
const { currentProperty, switchProperty } = useProperties()

// Smooth navigation
<SmoothLink href="/dashboard">Dashboard</SmoothLink>

// Programmatic navigation
const { navigate } = useNavigation()
navigate('/properties/E9')

// Property-aware navigation
const { goToPropertyDashboard } = usePropertyNavigation()
```

### Permission Patterns
```typescript
// Declarative access control
<PermissionGate permission="view_invoices" propertyId="E9">
  <InvoicesList />
</PermissionGate>

// Hook-based permission checks
const { hasPermission } = usePermissions()
const canEdit = hasPermission('modify_services', propertyId)
```

### State Management Patterns
```typescript
// Authentication state
const { user, isAuthenticated, login, logout } = useAuth()

// UI state
const { sidebarCollapsed, toggleSidebar, theme } = useUI()

// Property context
const { currentProperty, properties, switchProperty } = useProperties()
```

### Common UI Patterns
```typescript
// Page structure
<PageWrapper title="Page Title">
  <PageHeader title="Page Title" description="Description">
    <Button>Action</Button>
  </PageHeader>
  {/* Page content */}
</PageWrapper>

// Form patterns
<Form {...form}>
  <FormField
    control={form.control}
    name="fieldName"
    render={({ field }) => (
      <FormItem>
        <FormLabel>Label</FormLabel>
        <FormControl>
          <Input {...field} />
        </FormControl>
        <FormMessage />
      </FormItem>
    )}
  />
</Form>

// Class name utility
<div className={cn(
  "base-classes",
  isActive && "active-classes",
  variant === "primary" && "primary-classes"
)} />
```

### File Location Patterns
- **Pages**: `src/components/pages/*-page.tsx`
- **Feature Components**: `src/components/{domain}/`
- **UI Components**: `src/components/ui/*.tsx`
- **API Layer**: `src/lib/api/*.ts`
- **Hooks**: `src/hooks/*.ts` or `src/lib/hooks/*.tsx`
- **Types**: `src/types/index.ts`
- **Utilities**: `src/lib/*.ts`

---

## Development Notes

### Architecture Principles
- **Mock-First Development**: Comprehensive mock data enables rapid development
- **Property Context Awareness**: All components respect current property selection
- **Permission-Driven UI**: Declarative access control throughout the application
- **Route-Based Code Splitting**: Automatic lazy loading for optimal performance
- **Type-Safe Everything**: Complete TypeScript coverage across all components

### Performance Considerations
- React Router v7 with lazy loading provides 10-100x faster dev server
- Route-based code splitting with React.lazy() and Suspense boundaries
- Optimized bundle (279KB) with vendor chunk splitting
- Efficient state management with Zustand preventing unnecessary re-renders

### Security Features
- Multi-method authentication with session management
- Role-based permissions with property-scoped access control
- CSRF protection for OAuth flows
- Data masking for sensitive information (PII)
- Permission gates preventing unauthorized access

### Recent Updates
- **React Type Migration** (September 2025): Updated all `React.ElementRef` usages to `React.ComponentRef` in UI components to address React 18+ deprecation warnings. This affects the Command component which is used by the command palette system.

This architecture provides a scalable, maintainable, and secure foundation for property management operations while delivering an excellent developer and user experience.