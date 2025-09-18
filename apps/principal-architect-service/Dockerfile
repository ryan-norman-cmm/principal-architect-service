# Build stage
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY nx.json ./
COPY tsconfig*.json ./

# Copy source code
COPY apps/principal-architect-service ./apps/principal-architect-service

# Install dependencies
RUN npm ci --legacy-peer-deps

# Build the application
RUN npx nx build principal-architect-service --configuration=production

# Production stage
FROM node:20-alpine AS production

# Create app directory
WORKDIR /app

# Copy built application
COPY --from=builder /app/apps/principal-architect-service/dist ./dist

# Copy package files for production dependencies
COPY --from=builder /app/apps/principal-architect-service/dist/package*.json ./

# Install only production dependencies
RUN npm ci --only=production --legacy-peer-deps && npm cache clean --force

# Copy workspace modules if needed
COPY --from=builder /app/apps/principal-architect-service/dist/workspace_modules ./workspace_modules

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nestjs -u 1001

# Change ownership of the app directory
RUN chown -R nestjs:nodejs /app
USER nestjs

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000/health', (res) => { process.exit(res.statusCode === 200 ? 0 : 1) })"

# Start the application
CMD ["node", "dist/main.js"]