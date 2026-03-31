# Getting Started with SecureCode Academy

Welcome to SecureCode Academy! This guide will help you get the platform running locally in minutes.

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** - [Download](https://nodejs.org/)
- **Docker Desktop** - [Download](https://www.docker.com/products/docker-desktop)
- **Git** - [Download](https://git-scm.com/)

### One-Command Setup

```bash
# Clone and set up everything
git clone <repo-url> && cd revamp_sec && make setup
```

This will:
1. Start all Docker services (PostgreSQL, MongoDB, Redis, etc.)
2. Install all dependencies
3. Set up the development environment

### Manual Setup

If you prefer step-by-step setup:

```bash
# 1. Start infrastructure services
make docker-up

# 2. Install dependencies
npm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env if needed (defaults work for local development)

# 4. Initialize git hooks
npx husky install
```

## 🎯 Running the Application

### Start Backend (Auth Service)

```bash
cd services/auth-service

# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma migrate dev

# Start the service
npm run dev
```

**Auth API**: http://localhost:4001

### Start Frontend (Web App)

In a new terminal:

```bash
cd frontend/web-app

# Copy environment config
cp .env.local.example .env.local

# Install dependencies
npm install

# Start Next.js dev server
npm run dev
```

**Web App**: http://localhost:3000

## 🧪 Test the Application

### Browser Testing

1. **Visit**: http://localhost:3000
2. **Sign Up**: Click "Get started" and create an account
3. **Explore**: Browse challenges and features
4. **Login**: Try logging out and back in

### API Testing

```bash
# Health check
curl http://localhost:4001/health

# Register user
curl -X POST http://localhost:4001/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "password": "Test@1234"
  }'

# Login
curl -X POST http://localhost:4001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "Test@1234"
  }'
```

## 📊 Available Services

Once Docker is running, you have access to:

| Service | URL | Purpose |
|---------|-----|---------|
| **Frontend** | http://localhost:3000 | Web application |
| **Auth API** | http://localhost:4001 | Authentication service |
| **PostgreSQL** | localhost:5432 | Main database |
| **MongoDB** | localhost:27017 | Challenge storage |
| **Redis** | localhost:6379 | Caching & sessions |
| **Adminer** | http://localhost:8080 | Database UI |
| **MailHog** | http://localhost:8025 | Email testing |
| **MinIO Console** | http://localhost:9001 | S3-compatible storage |
| **Kibana** | http://localhost:5601 | Log analysis |

## 🛠️ Common Commands

### Makefile Commands

```bash
make help           # Show all available commands
make docker-up      # Start all Docker services
make docker-down    # Stop all Docker services
make dev            # Start all services in dev mode
make lint           # Run linting
make test           # Run tests
make clean          # Clean build artifacts
```

### Database Commands

```bash
# Create a new migration
cd services/auth-service
npx prisma migrate dev --name your_migration_name

# Reset database
npx prisma migrate reset

# Open Prisma Studio (GUI for database)
npx prisma studio
```

### Docker Commands

```bash
# View logs
make docker-logs

# Restart services
make docker-restart

# Stop and remove volumes
make docker-down-volumes
```

## 📁 Project Structure

```
revamp_sec/
├── services/               # Backend microservices
│   └── auth-service/      # Authentication API (✅ Complete)
├── frontend/
│   └── web-app/           # Next.js web application (✅ Complete)
├── shared/
│   └── types/             # Shared TypeScript types
├── infrastructure/
│   ├── docker/            # Docker Compose setup
│   ├── terraform/         # Infrastructure as Code
│   └── kubernetes/        # K8s manifests
├── docs/                  # Documentation
├── docker-compose.yml     # Local development services
├── Makefile              # Development commands
└── package.json          # Workspace configuration
```

## 🎓 What's Implemented

### ✅ Backend (Auth Service)
- User registration & login
- JWT authentication
- Password reset flow
- Email verification (structure)
- OAuth support (structure)
- Rate limiting & security

### ✅ Frontend (Web App)
- Landing page
- Login & registration pages
- Challenges listing
- Responsive navigation
- Auth state management
- API integration

### 🚧 Coming Soon
- Challenge detail pages
- Code editor integration
- Real-time leaderboards
- Team competitions
- Gamification (XP, badges)
- Profile customization

## 🐛 Troubleshooting

### Port already in use

```bash
# Kill process using port 3000 (frontend)
npx kill-port 3000

# Kill process using port 4001 (backend)
npx kill-port 4001
```

### Docker services won't start

```bash
# Reset Docker
make docker-down-volumes
make docker-up
```

### Prisma errors

```bash
# Regenerate Prisma client
cd services/auth-service
npx prisma generate

# Reset database
npx prisma migrate reset --force
```

### Frontend build errors

```bash
# Clean and reinstall
cd frontend/web-app
rm -rf node_modules .next
npm install
npm run dev
```

## 📚 Documentation

- **[SYSTEM_BLUEPRINT.md](./SYSTEM_BLUEPRINT.md)** - Complete architecture (44KB)
- **[API_SPECIFICATION.md](./API_SPECIFICATION.md)** - API documentation (16KB)
- **[IMPLEMENTATION_GUIDE.md](./IMPLEMENTATION_GUIDE.md)** - Development roadmap (28KB)
- **[PROGRESS.md](./PROGRESS.md)** - Current implementation status
- **[README.md](./README.md)** - Project overview

## 🤝 Need Help?

1. Check [PROGRESS.md](./PROGRESS.md) for implementation status
2. Review [Troubleshooting](#-troubleshooting) above
3. Check Docker logs: `make docker-logs`
4. Verify environment variables in `.env`

## 🎉 You're Ready!

You now have:
- ✅ Full-stack application running
- ✅ All infrastructure services
- ✅ Development tools configured
- ✅ Documentation at your fingertips

**Start building!** The platform is ready for you to add challenges, features, and functionality.

---

**Happy Coding!** 🚀🔒
