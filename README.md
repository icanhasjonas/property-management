# Malee Beach Community Portal - Dashboard

A modern Vite + React Router single-page application (SPA) for managing vacation rental properties at Malee Beach, Ko Lanta, Thailand.

## Features

- **Property Management**: View and manage vacation rental properties
- **Service Catalog**: Browse and subscribe to property services
- **Authentication System**: Multi-method auth with Passkey, Google, Microsoft, and Magic Link
- **Responsive Design**: Built with Tailwind CSS and shadcn/ui components
- **Static Export**: Optimized for CloudFlare Workers hosting

## Tech Stack

- **Build Tool**: Vite 7 with React SWC plugin
- **Router**: React Router v7 with lazy loading
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui components
- **State Management**: Zustand with persistence
- **Server State**: TanStack Query
- **Fonts**: @fontsource (Geist + Geist Mono)
- **Build Output**: Static build to `dist/` directory
- **Deployment**: CloudFlare Workers with static assets

## Development

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open browser
open http://localhost:3001
```

### Available Scripts

- `npm run dev` - Start Vite development server (lightning fast HMR)
- `npm run build` - Build production SPA to `dist/`
- `npm run preview` - Preview production build locally
- `npm run lint` - Run ESLint
- `npm run deploy` - Build and deploy to CloudFlare

## Static Build & Deployment

### Building for Production

```bash
# Generate optimized build
npm run build

# Files will be output to ./dist/
# Bundle size: ~279KB (gzipped: ~85KB)
```

### CloudFlare Workers Deployment

The project is configured for CloudFlare Workers hosting with static assets:

1. **Install Wrangler CLI** (if not already installed):
   ```bash
   npm install -g wrangler
   ```

2. **Deploy using the included script**:
   ```bash
   ./deploy.sh
   ```

3. **Or deploy manually**:
   ```bash
   npm run build
   wrangler deploy
   ```

### Configuration Files

- **`wrangler.toml`**: CloudFlare Workers configuration
- **`worker.ts`**: TypeScript worker for serving SPA with routing
- **`vite.config.ts`**: Vite build configuration with optimized chunking
- **`index.html`**: Application entry point
- **`tsconfig.worker.json`**: Separate TypeScript config for worker

## Project Structure

```
src/
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── layout/           # Layout components
│   ├── pages/            # Page components
│   └── ui/               # shadcn/ui components
├── lib/                  # Utilities and configurations
│   ├── api/              # API functions (client-side)
│   ├── actions/          # Form actions (client-side)
│   └── stores/           # Zustand state stores
├── types/                # TypeScript type definitions
├── router.tsx            # React Router configuration
└── main.tsx              # Application entry point

index.html                # HTML entry point
vite.config.ts           # Vite configuration
dist/                     # Static build output
worker.ts                 # CloudFlare Worker
wrangler.toml            # CloudFlare configuration
deploy.sh                # Deployment script
```

## Authentication

The app uses client-side authentication suitable for static hosting:

- **Storage**: localStorage + cookies for persistence
- **Methods**: Passkey, Google OAuth, Microsoft OAuth, Magic Links
- **Demo Credentials**: Pre-filled for easy testing
- **Redirect Handling**: Client-side routing after auth

## Mock Data

The demo includes realistic mock data for:
- **Properties**: 3 sample properties (Villa, Apartment, Row House)
- **Services**: Pool maintenance, security, cleaning, etc.
- **Users**: Sample user profiles with auth methods
- **Invoices**: Monthly billing examples

## Production Considerations

For production deployment, you would need to:

1. **Replace mock APIs** with real backend services
2. **Set up proper authentication** with OAuth providers
3. **Configure real payment processing**
4. **Add proper error monitoring** and analytics
5. **Set up CI/CD pipeline** for automated deployments

## Database Management (Cloudflare D1)

The project uses Cloudflare D1 for the database with proper migrations following Cloudflare best practices.

### Database Configuration

The D1 database is configured in `wrangler.toml`:

```toml
[[d1_databases]]
binding = "D1_MAIN"
database_name = "malee-dashboard-db"
database_id = "3d3fd768-dbf3-49d8-b5c3-7b24bb696413"
migrations_dir = "worker/migrations"
```

### Migration Commands

#### Creating Migrations

Create a new migration file:

```bash
# Create a new migration with descriptive name
wrangler d1 migrations create <database_name> "<description>"

# Example
wrangler d1 migrations create malee-dashboard-db "Add user preferences table"
```

This creates a timestamped `.sql` file in `worker/migrations/` directory.

#### Applying Migrations

**For Local Development:**

```bash
# Apply migrations to local database
wrangler d1 migrations apply malee-dashboard-db --local

# Use with persistent local storage
wrangler d1 migrations apply malee-dashboard-db --local --persist-to=./.wrangler/state
```

**For Production:**

```bash
# Apply migrations to production database (requires confirmation)
wrangler d1 migrations apply malee-dashboard-db

# Apply in CI/CD (skips confirmation)
wrangler d1 migrations apply malee-dashboard-db --remote
```

#### Database Operations

**Check database info:**

```bash
# Get database information (may need retry if API call fails)
wrangler d1 info malee-dashboard-db

# If the command fails, wait ~5 seconds and retry - this is common with Cloudflare API
```

**Execute SQL files:**

```bash
# Local development
wrangler d1 execute malee-dashboard-db --local --file=./script.sql

# Production
wrangler d1 execute malee-dashboard-db --remote --file=./script.sql
```

**Direct SQL commands:**

```bash
# Local development
wrangler d1 execute malee-dashboard-db --local --command="SELECT * FROM users;"

# Production  
wrangler d1 execute malee-dashboard-db --remote --command="SELECT * FROM users;"
```

### Development Workflow

#### Initial Database Setup

1. **Create the database** (if not exists):
   ```bash
   wrangler d1 create malee-dashboard-db
   ```

2. **Apply initial migration**:
   ```bash
   wrangler d1 migrations apply malee-dashboard-db --local
   ```

3. **Start development with persistent local DB**:
   ```bash
   wrangler dev --persist-to=./.wrangler/state
   ```

#### Adding New Schema Changes

1. **Create migration**:
   ```bash
   wrangler d1 migrations create malee-dashboard-db "Add new feature table"
   ```

2. **Edit the generated SQL file** in `worker/migrations/`

3. **Apply to local database**:
   ```bash
   wrangler d1 migrations apply malee-dashboard-db --local
   ```

4. **Test changes** with `wrangler dev --local`

5. **Apply to production** when ready:
   ```bash
   wrangler d1 migrations apply malee-dashboard-db
   ```

### Migration Best Practices

- **Descriptive names**: Use clear migration names that describe the change
- **Incremental changes**: Keep migrations small and focused
- **Test locally first**: Always test migrations locally before production
- **Backup policy**: Cloudflare automatically backs up before applying migrations
- **Foreign key constraints**: Use `PRAGMA defer_foreign_keys = true` when needed
- **Version control**: All migration files are committed to git
- **No rollbacks**: Design migrations to be forward-compatible only
- **API reliability**: Cloudflare API calls may fail intermittently - retry after 5 seconds if commands fail

### Database Schema

The current schema includes:

- **tenants**: Multi-tenant organization registry
- **users**: Global user authentication and profiles  
- **sessions**: JWT session management across auth methods
- **user_auth_methods**: Passkey, OAuth, and other auth credentials
- **magic_links**: Email-based temporary access tokens
- **tenant_usage**: Cross-tenant analytics and billing data
- **system_config**: Global system configuration and feature flags

See `worker/migrations/0001_Initial_schema_setup.sql` for complete schema details.

## CloudFlare Workers Features

The worker handles:
- **SPA Routing**: Fallback to `index.html` for client-side routes
- **Static Assets**: Optimized caching for CSS, JS, images
- **Security Headers**: CORS, XSS protection, content type sniffing prevention
- **TypeScript**: Fully typed worker with CloudFlare Workers types
- **D1 Database**: Multi-tenant architecture with proper migrations

## License

Private project for Malee Beach Community Portal demonstration.