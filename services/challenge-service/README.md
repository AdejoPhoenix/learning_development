# Challenge Service

Hands-on security challenge management service for SecureCode Academy.

## Features

- **Challenge Management**: Create, update, and manage security challenges
- **Challenge Categories**: Organize challenges by OWASP categories and difficulty
- **Submission System**: Handle user submissions and validate solutions
- **Flag Validation**: Support for flag-based challenge validation
- **Hints System**: Progressive hint system for learners
- **Sandbox Environments**: Isolated Docker containers for hands-on challenges
- **Progress Tracking**: Track user progress and scores
- **Leaderboards**: Competition and ranking system

## Tech Stack

- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Sandboxing**: Docker for isolated challenge environments
- **Validation**: Zod for input validation

## Challenge Types

1. **Flag-based**: Find hidden flags in vulnerable applications
2. **Code Review**: Identify vulnerabilities in code
3. **Exploitation**: Exploit vulnerabilities to achieve objectives
4. **Remediation**: Fix vulnerable code
5. **Multi-step**: Complex challenges with multiple objectives

## API Endpoints

### Challenges

```
GET    /api/v1/challenges              - List all challenges
GET    /api/v1/challenges/:id          - Get challenge details
POST   /api/v1/challenges              - Create challenge (admin)
PATCH  /api/v1/challenges/:id          - Update challenge (admin)
DELETE /api/v1/challenges/:id          - Delete challenge (admin)
POST   /api/v1/challenges/:id/start    - Start a challenge
POST   /api/v1/challenges/:id/submit   - Submit solution
GET    /api/v1/challenges/:id/hints    - Get available hints
POST   /api/v1/challenges/:id/hints/:hintId - Unlock a hint
```

### Categories

```
GET    /api/v1/categories              - List all categories
GET    /api/v1/categories/:id/challenges - Get challenges by category
```

### Submissions

```
GET    /api/v1/submissions/user/:userId - Get user submissions
GET    /api/v1/submissions/:id         - Get submission details
```

### Progress

```
GET    /api/v1/progress/user/:userId   - Get user progress
GET    /api/v1/leaderboard             - Get leaderboard
```

## Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 16
- Redis 7
- Docker (for sandbox environments)

### Installation

```bash
# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database
npx prisma db seed
```

### Development

```bash
# Start in development mode
npm run dev

# Build for production
npm run build

# Run tests
npm test
```

## Environment Variables

See `.env.example` for all configuration options.

Key variables:
- `PORT`: Server port (default: 4003)
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_HOST`: Redis server host
- `MAX_CHALLENGE_TIME`: Maximum time per challenge (minutes)
- `CONTAINER_CPU_LIMIT`: Docker container CPU limit
- `CONTAINER_MEMORY_LIMIT`: Docker container memory limit

## Challenge Development

### Creating a Challenge

1. Define challenge metadata (title, description, difficulty)
2. Create vulnerable application or scenario
3. Define success criteria (flags, automated tests)
4. Create hints (optional)
5. Test thoroughly before publishing

### Flag Format

Flags should follow the format: `FLAG{unique_string_here}`

Example: `FLAG{sql_injection_master_2024}`

## Docker Sandbox Integration

The service includes Docker integration for isolated challenge environments. When a challenge requires a sandbox, the service automatically:

- Creates an isolated Docker container
- Applies resource limits (CPU, memory)
- Provides access URL to the user
- Cleans up containers on completion

**See [DOCKER.md](./DOCKER.md) for complete documentation.**

Quick start:
1. Install Docker Desktop
2. Start the service: `npm run dev`
3. Containers are automatically managed

## Security Considerations

- **Sandbox Isolation**: Each challenge runs in an isolated Docker container
- **Resource Limits**: CPU and memory limits prevent resource exhaustion
- **Network Isolation**: Containers have limited network access
- **Time Limits**: Automatic cleanup of long-running containers
- **Input Validation**: All user inputs are validated and sanitized
- **Flag Security**: Flags are stored as hashed values

## Production Considerations

- Enable authentication middleware on all endpoints
- Configure proper CORS origins
- Set up container orchestration (Kubernetes)
- Implement rate limiting per user
- Monitor container resource usage
- Set up automated container cleanup
- Configure backup strategy for challenge data

## Related Services

- **Auth Service**: User authentication (port 4001)
- **Content Service**: Course management (port 4002)
- **Gamification Service**: XP, badges, leaderboards
- **Analytics Service**: Learning analytics

---

**Service**: Challenge Service  
**Port**: 4003  
**Status**: ✅ Complete (Core functionality)
