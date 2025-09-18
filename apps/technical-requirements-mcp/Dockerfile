# Build stage
FROM node:20-alpine AS builder

# Set working directory
WORKDIR /app

# Copy package files
COPY package*.json ./
COPY nx.json ./
COPY tsconfig*.json ./

# Copy source code
COPY apps/technical-requirements-mcp ./apps/technical-requirements-mcp

# Install dependencies
RUN npm ci --legacy-peer-deps

# Build the application
RUN npx nx build technical-requirements-mcp --configuration=production

# Production stage
FROM node:20-alpine AS production

# Create app directory
WORKDIR /app

# Copy built application
COPY --from=builder /app/apps/technical-requirements-mcp/dist ./dist

# Copy package files for production dependencies
COPY --from=builder /app/apps/technical-requirements-mcp/dist/package*.json ./

# Install only production dependencies
RUN npm ci --only=production --legacy-peer-deps && npm cache clean --force

# Copy workspace modules if needed
COPY --from=builder /app/apps/technical-requirements-mcp/dist/workspace_modules ./workspace_modules

# Create non-root user
RUN addgroup -g 1001 -S nodejs
RUN adduser -S mcpuser -u 1001

# Change ownership of the app directory
RUN chown -R mcpuser:nodejs /app
USER mcpuser

# Set environment variable for API URL
ENV API_URL=http://api:3000

# Start the application
CMD ["node", "dist/main.js"]