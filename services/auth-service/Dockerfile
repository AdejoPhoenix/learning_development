# Stage 1: Build
FROM node:26-alpine AS builder

WORKDIR /app

# Copy workspace root package files
COPY package*.json ./
COPY services/auth-service/package*.json ./services/auth-service/
COPY shared/types/package*.json ./shared/types/

# Install all dependencies
RUN npm ci

# Copy source code
COPY shared/types ./shared/types
COPY services/auth-service ./services/auth-service

# Generate Prisma Client
WORKDIR /app/services/auth-service
RUN npx prisma generate

# Build TypeScript
RUN npm run build

# Stage 2: Production
FROM node:26-alpine AS production

WORKDIR /app

# Install dumb-init for proper signal handling
RUN apk add --no-cache dumb-init

# Copy package files
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/services/auth-service/package*.json ./services/auth-service/
COPY --from=builder /app/shared/types/package*.json ./shared/types/

# Install production dependencies only
RUN npm ci --omit=dev

# Copy built application
COPY --from=builder /app/services/auth-service/dist ./services/auth-service/dist
COPY --from=builder /app/services/auth-service/prisma ./services/auth-service/prisma
COPY --from=builder /app/shared/types/dist ./shared/types/dist

# Copy Prisma generated client
COPY --from=builder /app/node_modules/.prisma ./node_modules/.prisma
COPY --from=builder /app/node_modules/@prisma ./node_modules/@prisma

WORKDIR /app/services/auth-service

# Create non-root user
RUN addgroup -g 1001 -S nodejs && \
    adduser -S nodejs -u 1001

# Set ownership
RUN chown -R nodejs:nodejs /app

USER nodejs

EXPOSE 4001

ENV NODE_ENV=production

# Use dumb-init to handle signals properly
ENTRYPOINT ["dumb-init", "--"]

CMD ["node", "dist/index.js"]
