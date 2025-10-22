# Deployment Guide - UI Initiative Resource

This guide covers deploying the UI Initiative Resource application to various environments.

## Table of Contents

- [Prerequisites](#prerequisites)
- [Build Process](#build-process)
- [Environment Configuration](#environment-configuration)
- [Deployment Options](#deployment-options)
- [Docker Deployment](#docker-deployment)
- [Static Hosting](#static-hosting)
- [CI/CD Pipeline](#cicd-pipeline)
- [Production Checklist](#production-checklist)
- [Monitoring](#monitoring)
- [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

- Node.js >= 18.x
- npm >= 9.x
- Access to production API endpoint
- Deployment target credentials

## Build Process

### Production Build

```bash
# Build for production
npx nx build ui-initiative-resource --configuration=production

# Output location
# dist/ui-initiative-resource/
```

### Build Configuration

The production build includes:

- ✅ Code minification
- ✅ Tree shaking
- ✅ Asset optimization
- ✅ Source maps (for debugging)
- ✅ Bundle splitting

### Verify Build

```bash
# Preview production build locally
npx nx preview ui-initiative-resource

# Runs on http://localhost:4300
```

## Environment Configuration

### Environment Variables

Create environment-specific `.env` files:

**Development (.env.development)**

```env
VITE_API_BASE_URL=http://localhost:3000
VITE_ENV=development
```

**Staging (.env.staging)**

```env
VITE_API_BASE_URL=https://api-staging.example.com
VITE_ENV=staging
```

**Production (.env.production)**

```env
VITE_API_BASE_URL=https://api.example.com
VITE_ENV=production
```

### Build with Environment

```bash
# Development
npx nx build ui-initiative-resource --configuration=development

# Production
npx nx build ui-initiative-resource --configuration=production
```

## Deployment Options

### Option 1: Docker Deployment

#### Create Dockerfile

```dockerfile
# /ui-initiative-resource/Dockerfile
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./
RUN npm ci

# Copy source
COPY . .

# Build application
RUN npx nx build ui-initiative-resource --configuration=production

# Production image
FROM nginx:alpine

# Copy built assets
COPY --from=builder /app/dist/ui-initiative-resource /usr/share/nginx/html

# Copy nginx config
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

#### Create nginx.conf

```nginx
server {
    listen 80;
    server_name localhost;
    root /usr/share/nginx/html;
    index index.html;

    # Enable gzip compression
    gzip on;
    gzip_vary on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;

    # SPA routing - redirect all to index.html
    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "no-referrer-when-downgrade" always;
}
```

#### Build and Run Docker

```bash
# Build Docker image
docker build -t ui-initiative-resource:latest .

# Run container
docker run -d \
  -p 8080:80 \
  --name ui-initiative-resource \
  ui-initiative-resource:latest

# Access at http://localhost:8080
```

#### Docker Compose

```yaml
# docker-compose.yml
version: '3.8'

services:
  ui:
    build:
      context: .
      dockerfile: Dockerfile
    ports:
      - '8080:80'
    environment:
      - VITE_API_BASE_URL=https://api.example.com
    restart: unless-stopped
    healthcheck:
      test:
        ['CMD', 'wget', '--quiet', '--tries=1', '--spider', 'http://localhost/']
      interval: 30s
      timeout: 10s
      retries: 3
```

```bash
# Deploy with Docker Compose
docker compose up -d
```

### Option 2: Static Hosting (Vercel, Netlify, etc.)

#### Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy to Vercel
vercel --prod
```

**vercel.json**

```json
{
  "buildCommand": "npx nx build ui-initiative-resource --configuration=production",
  "outputDirectory": "dist/ui-initiative-resource",
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }],
  "headers": [
    {
      "source": "/(.*)",
      "headers": [
        { "key": "X-Frame-Options", "value": "SAMEORIGIN" },
        { "key": "X-Content-Type-Options", "value": "nosniff" }
      ]
    }
  ]
}
```

#### Netlify

**netlify.toml**

```toml
[build]
  command = "npx nx build ui-initiative-resource --configuration=production"
  publish = "dist/ui-initiative-resource"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "SAMEORIGIN"
    X-Content-Type-Options = "nosniff"
    X-XSS-Protection = "1; mode=block"
```

```bash
# Deploy to Netlify
npx netlify deploy --prod
```

### Option 3: AWS S3 + CloudFront

```bash
# Build production bundle
npx nx build ui-initiative-resource --configuration=production

# Sync to S3
aws s3 sync dist/ui-initiative-resource/ s3://your-bucket-name/ --delete

# Invalidate CloudFront cache
aws cloudfront create-invalidation \
  --distribution-id YOUR_DISTRIBUTION_ID \
  --paths "/*"
```

## CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy UI Initiative Resource

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest

    steps:
      - uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '18'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run tests
        run: |
          npx nx test ui-initiative-resource
          npx nx lint ui-initiative-resource

      - name: Build production
        run: npx nx build ui-initiative-resource --configuration=production
        env:
          VITE_API_BASE_URL: ${{ secrets.VITE_API_BASE_URL }}

      - name: Deploy to production
        run: |
          # Add your deployment command here
          # e.g., vercel --prod, aws s3 sync, etc.
```

## Production Checklist

Before deploying to production:

### Code Quality

- [ ] All tests passing (`npm test`)
- [ ] No linting errors (`npm run lint`)
- [ ] TypeScript compilation successful (`npm run typecheck`)
- [ ] E2E tests passing (`npm run test:e2e`)

### Performance

- [ ] Bundle size optimized (< 500KB gzipped)
- [ ] Load time < 2 seconds
- [ ] Lighthouse score > 90

### Security

- [ ] API endpoints use HTTPS
- [ ] No sensitive data in source code
- [ ] Security headers configured
- [ ] Dependencies updated (`npm audit`)

### Configuration

- [ ] Environment variables configured
- [ ] API base URL set correctly
- [ ] Error tracking configured (Sentry, etc.)
- [ ] Analytics configured (GA, etc.)

### Accessibility

- [ ] WCAG 2.1 AA compliance verified
- [ ] Screen reader tested
- [ ] Keyboard navigation working

### Documentation

- [ ] README.md updated
- [ ] DEPLOYMENT.md updated
- [ ] API documentation reviewed

## Monitoring

### Health Checks

Implement health check endpoint:

```typescript
// Add to nginx.conf or application
location /health {
    access_log off;
    return 200 "healthy\n";
    add_header Content-Type text/plain;
}
```

### Error Tracking

Install Sentry (optional):

```bash
npm install @sentry/react
```

```typescript
// src/main.tsx
import * as Sentry from '@sentry/react';

if (import.meta.env.VITE_ENV === 'production') {
  Sentry.init({
    dsn: import.meta.env.VITE_SENTRY_DSN,
    environment: import.meta.env.VITE_ENV,
    tracesSampleRate: 1.0,
  });
}
```

### Performance Monitoring

```typescript
// Web Vitals
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals';

getCLS(console.log);
getFID(console.log);
getFCP(console.log);
getLCP(console.log);
getTTFB(console.log);
```

## Troubleshooting

### Build Failures

**Issue**: Build fails with "out of memory"

```bash
# Solution: Increase Node memory
NODE_OPTIONS="--max-old-space-size=4096" npx nx build ui-initiative-resource --configuration=production
```

**Issue**: Missing environment variables

```bash
# Solution: Verify .env file exists
cat .env.production

# Or set inline
VITE_API_BASE_URL=https://api.example.com npx nx build ui-initiative-resource --configuration=production
```

### Deployment Issues

**Issue**: 404 on page refresh (SPA routing)

```
Solution: Configure server to redirect all routes to index.html
See nginx.conf or vercel.json examples above
```

**Issue**: API CORS errors

```
Solution: Ensure backend allows requests from deployed domain
Configure CORS headers on backend
```

**Issue**: Assets not loading

```
Solution: Check base path in vite.config.ts
Set correct public path for CDN/subdirectory deployments
```

### Performance Issues

**Issue**: Slow initial load

```
Solutions:
1. Enable CDN for static assets
2. Enable gzip/brotli compression
3. Implement code splitting
4. Optimize images
5. Enable HTTP/2
```

**Issue**: API timeout

```
Solutions:
1. Increase Axios timeout in apiClient.ts
2. Implement retry logic
3. Add loading states
4. Cache API responses longer
```

## Rollback Procedure

If deployment fails:

```bash
# Docker
docker tag ui-initiative-resource:previous ui-initiative-resource:latest
docker restart ui-initiative-resource

# Vercel
vercel rollback

# AWS S3
aws s3 sync s3://backup-bucket/ s3://production-bucket/ --delete
aws cloudfront create-invalidation --distribution-id ID --paths "/*"
```

## Support

For deployment issues:

- Check logs: `docker logs ui-initiative-resource`
- Review monitoring dashboards
- Contact DevOps team

---

**Last Updated**: 2025-10-21
**Version**: 1.0.0
