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

## CloudFlare Workers Features

The worker handles:
- **SPA Routing**: Fallback to `index.html` for client-side routes
- **Static Assets**: Optimized caching for CSS, JS, images
- **Security Headers**: CORS, XSS protection, content type sniffing prevention
- **TypeScript**: Fully typed worker with CloudFlare Workers types

## License

Private project for Malee Beach Community Portal demonstration.