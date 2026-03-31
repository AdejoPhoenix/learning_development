# Stage 1: Dependencies
FROM node:25-alpine AS deps

WORKDIR /app

# Copy workspace root package files
COPY package*.json ./
COPY frontend/web-app/package*.json ./frontend/web-app/
COPY shared/types/package*.json ./shared/types/

# Install dependencies
RUN npm ci

# Stage 2: Build
FROM node:25-alpine AS builder

WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/frontend/web-app/node_modules ./frontend/web-app/node_modules
COPY --from=deps /app/shared/types/node_modules ./shared/types/node_modules

# Copy source code
COPY shared/types ./shared/types
COPY frontend/web-app ./frontend/web-app
COPY package*.json ./

# Build shared types
WORKDIR /app/shared/types
RUN npm run build

# Build Next.js application
WORKDIR /app/frontend/web-app

# Build arguments for environment variables
ARG NEXT_PUBLIC_API_URL
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL

# Disable telemetry
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# Stage 3: Production
FROM node:25-alpine AS runner

WORKDIR /app

# Install dumb-init
RUN apk add --no-cache dumb-init

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nextjs -u 1001

# Copy necessary files from builder
COPY --from=builder /app/frontend/web-app/public ./public
COPY --from=builder /app/frontend/web-app/.next/standalone ./
COPY --from=builder /app/frontend/web-app/.next/static ./frontend/web-app/.next/static

# Set ownership
RUN chown -R nextjs:nodejs /app

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

CMD ["node", "frontend/web-app/server.js"]
