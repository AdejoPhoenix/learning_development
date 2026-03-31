# SecureCode Academy - Development Setup Guide

This guide will help you set up and run all microservices locally.

## Prerequisites

- Node.js 20+
- Docker Desktop (for databases and Redis)
- Git

## Quick Start

### Option 1: Run Infrastructure + Services Locally (Recommended for Development)

This option runs databases and Redis in Docker, but services run locally for faster development.

#### 1. Start Infrastructure

```bash
# Make sure Docker Desktop is running
docker compose -f docker-compose.infra.yml up -d
```

This starts:
- PostgreSQL databases (ports 5433-5437)
- Redis (port 6379)

#### 2. Setup Each Service

**Auth Service (Port 4001)**
```bash
cd services/auth-service
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

**Content Service (Port 4002)**
```bash
cd services/content-service
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

**Challenge Service (Port 4003)**
```bash
cd services/challenge-service
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

**Gamification Service (Port 4004)**
```bash
cd services/gamification-service
npm install
npx prisma generate
npx prisma migrate dev
npx prisma db seed
npm run dev
```

**Analytics Service (Port 4005)**
```bash
cd services/analytics-service
npm install
npx prisma generate
npx prisma migrate dev
npm run dev
```

### Option 2: Everything in Docker

```bash
docker compose -f docker-compose.dev.yml up -d
```

This starts all services and infrastructure in Docker containers.

## Database Ports

Each service has its own PostgreSQL database:

- **Auth Service**: `localhost:5433` (auth_db)
- **Content Service**: `localhost:5434` (content_db)
- **Challenge Service**: `localhost:5435` (challenge_db)
- **Gamification Service**: `localhost:5436` (gamification_db)
- **Analytics Service**: `localhost:5437` (analytics_db)

Default credentials: `postgres:postgres`

## Service Ports

- **Auth Service**: http://localhost:4001
- **Content Service**: http://localhost:4002
- **Challenge Service**: http://localhost:4003
- **Gamification Service**: http://localhost:4004
- **Analytics Service**: http://localhost:4005

## Health Checks

Check if services are running:

```bash
curl http://localhost:4001/health  # Auth
curl http://localhost:4002/health  # Content
curl http://localhost:4003/health  # Challenge
curl http://localhost:4004/health  # Gamification
curl http://localhost:4005/health  # Analytics
```

## Database Management

### Connect to a Database

```bash
# Using psql
psql -h localhost -p 5437 -U postgres -d analytics_db

# Using Adminer (web UI)
docker run -d -p 8080:8080 --name adminer adminer
# Then open http://localhost:8080
# System: PostgreSQL, Server: host.docker.internal:5437, Username: postgres, Password: postgres
```

### View Database Logs

```bash
docker logs analytics-postgres
```

## Redis

Redis is shared across all services at `localhost:6379`

```bash
# Connect to Redis CLI
docker exec -it securecode-redis redis-cli

# View all keys
KEYS *

# Flush all data (careful in production!)
FLUSHALL
```

## Troubleshooting

### Port Already in Use

```bash
# Find process using port
netstat -ano | findstr :4005

# Kill the process (Windows)
taskkill /PID <PID> /F

# Or change the port in service's .env file
```

### Database Connection Error

```bash
# Check if database container is running
docker ps | grep postgres

# Restart database
docker restart analytics-postgres

# Check database logs
docker logs analytics-postgres
```

### Redis Connection Error

```bash
# Check if Redis is running
docker ps | grep redis

# Restart Redis
docker restart securecode-redis

# Check Redis logs
docker logs securecode-redis
```

### Prisma Issues

```bash
# Regenerate Prisma client
npx prisma generate

# Reset database (WARNING: deletes all data)
npx prisma migrate reset

# View current migrations
npx prisma migrate status
```

## Stopping Services

### Stop Infrastructure Only

```bash
docker compose -f docker-compose.infra.yml down
```

### Stop Infrastructure and Remove Volumes (Delete All Data)

```bash
docker compose -f docker-compose.infra.yml down -v
```

### Stop Local Services

Press `Ctrl+C` in each terminal running `npm run dev`

## Development Workflow

1. Start infrastructure: `docker compose -f docker-compose.infra.yml up -d`
2. Start services you're working on: `npm run dev`
3. Make changes - services will hot-reload
4. Run tests: `npm test`
5. Commit changes: `git add . && git commit -m "message"`

## Environment Variables

Each service has a `.env` file. Copy from `.env.example`:

```bash
cd services/analytics-service
cp .env.example .env
# Edit .env with your configuration
```

## API Documentation

Each service has an `API.md` file with complete endpoint documentation:

- `services/auth-service/API.md`
- `services/content-service/API.md`
- `services/challenge-service/API.md`
- `services/gamification-service/API.md`
- `services/analytics-service/API.md`

## Testing

```bash
# Run tests for a service
cd services/analytics-service
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage
```

## Building for Production

```bash
# Build a service
cd services/analytics-service
npm run build

# Run production build
npm start
```

## Next Steps

1. Read the main README.md for project overview
2. Check individual service READMEs for service-specific details
3. Review API documentation in each service's API.md
4. Set up the frontend (coming in Week 13-14)

## Useful Commands

```bash
# View all running containers
docker ps

# View all containers (including stopped)
docker ps -a

# View container logs
docker logs <container-name>

# Follow logs in real-time
docker logs -f <container-name>

# Execute command in container
docker exec -it <container-name> sh

# Remove all stopped containers
docker container prune

# Remove all unused volumes
docker volume prune
```

## Getting Help

- Check service logs: `docker logs <container-name>`
- Check service README: `services/<service-name>/README.md`
- Check API docs: `services/<service-name>/API.md`
- Check health endpoint: `curl http://localhost:<port>/health`
