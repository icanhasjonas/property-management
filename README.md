# Malee Beach Community Portal - Dashboard

A Next.js 15 single-page application (SPA) for managing vacation rental properties at Malee Beach, Ko Lanta, Thailand.

## Features

- **Property Management**: View and manage vacation rental properties
- **Service Catalog**: Browse and subscribe to property services
- **Authentication System**: Multi-method auth with Passkey, Google, Microsoft, and Magic Link
- **Responsive Design**: Built with Tailwind CSS and shadcn/ui components
- **Static Export**: Optimized for CloudFlare Workers hosting

## Tech Stack

- **Framework**: Next.js 15 with App Router and Turbopack
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4 + shadcn/ui components
- **State Management**: Zustand with persistence
- **Server State**: TanStack Query
- **Build Output**: Static export to `dist/` directory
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
open http://localhost:3000
```

### Available Scripts

- `npm run dev` - Start development server with Turbopack
- `npm run build:static` - Build and export static SPA to `dist/`
- `npm run lint` - Run ESLint

## Static Build & Deployment

### Building for Production

```bash
# Generate static build
npm run build:static

# Files will be output to ./dist/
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
   npm run build:static
   wrangler deploy
   ```

### Configuration Files

- **`wrangler.toml`**: CloudFlare Workers configuration
- **`worker.ts`**: TypeScript worker for serving SPA with routing
- **`next.config.ts`**: Next.js static export configuration
- **`tsconfig.worker.json`**: Separate TypeScript config for worker

## Project Structure

```
src/
├── app/                    # Next.js app router
│   ├── (auth)/            # Authentication pages
│   └── (dashboard)/       # Dashboard pages
├── components/            # React components
│   ├── auth/             # Authentication components
│   ├── layout/           # Layout components
│   └── ui/               # shadcn/ui components
├── lib/                  # Utilities and configurations
│   ├── api/              # API functions (client-side)
│   ├── actions/          # Form actions (client-side)
│   └── stores/           # Zustand state stores
└── types/                # TypeScript type definitions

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

## CloudFlare Workers Features

The worker handles:
- **SPA Routing**: Fallback to `index.html` for client-side routes
- **Static Assets**: Optimized caching for CSS, JS, images
- **Security Headers**: CORS, XSS protection, content type sniffing prevention
- **TypeScript**: Fully typed worker with CloudFlare Workers types

## License

Private project for Malee Beach Community Portal demonstration.