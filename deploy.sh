#!/bin/bash

# Malee Dashboard Deployment Script
# Builds static SPA and deploys to CloudFlare Workers

set -e

echo "🏗️  Building Malee Dashboard for production..."

# Clean previous build
rm -rf dist/

# Build the static SPA
npm run build:static

echo "✅ Build completed successfully!"
echo "📁 Static files generated in: ./dist/"

# Check if wrangler is installed
if ! command -v wrangler &> /dev/null; then
    echo "❌ Wrangler CLI not found. Please install it:"
    echo "   npm install -g wrangler"
    exit 1
fi

# Optional: Deploy to CloudFlare Workers
read -p "🚀 Deploy to CloudFlare Workers? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    echo "🚀 Deploying to CloudFlare Workers..."
    wrangler deploy
    echo "✅ Deployment completed!"
else
    echo "ℹ️  Skipping deployment. To deploy manually:"
    echo "   wrangler deploy"
fi

echo "🎉 Process completed!"