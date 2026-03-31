# 📚 Developer Guide - SecureCode Academy

**Version**: 1.0  
**Last Updated**: March 31, 2026  
**For**: Entry-Level Developers

---

## 📋 Table of Contents

1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Technology Stack](#technology-stack)
4. [Getting Started](#getting-started)
5. [Project Structure](#project-structure)
6. [Backend Services](#backend-services)
7. [Frontend Application](#frontend-application)
8. [Database](#database)
9. [API Integration](#api-integration)
10. [Development Workflows](#development-workflows)
11. [Testing](#testing)
12. [Deployment](#deployment)
13. [Troubleshooting](#troubleshooting)
14. [Common Tasks](#common-tasks)
15. [Best Practices](#best-practices)
16. [Resources](#resources)

---

## 1. Project Overview

### What is SecureCode Academy?

SecureCode Academy is a **gamified security training platform** for software engineers. It helps developers learn secure coding practices through:

- **Challenges**: Hands-on security exercises (SQL injection, XSS, etc.)
- **Courses**: Video-based learning modules
- **Gamification**: XP, levels, badges, achievements, leaderboards
- **Analytics**: Track learning progress and performance

### Key Features

1. **Authentication System**: User registration, login, JWT tokens
2. **Challenge Platform**: Code editor, solution submission, test validation
3. **Course Platform**: Video player, progress tracking, enrollments
4. **Gamification Engine**: XP system, badges, achievements, streaks, leaderboards
5. **Analytics Dashboard**: User metrics, activity tracking, reporting

### Project Goals

- Teach secure coding practices
- Make learning interactive and fun
- Track user progress
- Provide comprehensive analytics

---

## 2. Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js)                   │
│                   http://localhost:3000                  │
└────────────────────┬────────────────────────────────────┘
                     │
        ┌────────────┴────────────┐
        │                         │
        ▼                         ▼
┌──────────────┐          ┌──────────────┐
│   Auth API   │          │  Content API │
│   Port 4000  │          │   Port 4001  │
└──────┬───────┘          └──────┬───────┘
       │                         │
       ▼                         ▼
┌──────────────┐          ┌──────────────┐
│ PostgreSQL   │          │ PostgreSQL   │
│   Port 5433  │          │   Port 5434  │
└──────────────┘          └──────────────┘

┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│Challenge API │          │Gamification  │          │Analytics API │
│  Port 4003   │          │     API      │          │  Port 4004   │
│              │          │  Port 4002   │          │              │
└──────┬───────┘          └──────┬───────┘          └──────┬───────┘
       │                         │                         │
       ▼                         ▼                         ▼
┌──────────────┐          ┌──────────────┐          ┌──────────────┐
│ PostgreSQL   │          │ PostgreSQL   │          │ PostgreSQL   │
│   Port 5435  │          │   Port 5436  │          │   Port 5437  │
└──────────────┘          └──────────────┘          └──────────────┘

                    ┌──────────────┐
                    │    Redis     │
                    │  Port 6379   │
                    │   (Caching)  │
                    └──────────────┘
```

### Microservices Architecture

The application uses a **microservices architecture** with 5 independent services:

1. **Auth Service** (Port 4000) - User authentication and authorization
2. **Content Service** (Port 4001) - Courses, modules, lessons
3. **Gamification Service** (Port 4002) - XP, badges, achievements, leaderboards
4. **Challenge Service** (Port 4003) - Security challenges, submissions
5. **Analytics Service** (Port 4004) - Event tracking, metrics, reporting

### Why Microservices?

- **Scalability**: Each service can scale independently
- **Isolation**: Failures in one service don't affect others
- **Team Organization**: Different teams can work on different services
- **Technology Flexibility**: Each service can use different technologies
- **Database Isolation**: Each service has its own database

---

## 3. Technology Stack

### Backend

| Technology | Purpose | Version |
|------------|---------|---------|
| **Node.js** | Runtime environment | 20.x |
| **TypeScript** | Type-safe JavaScript | 5.x |
| **Express.js** | Web framework | 4.x |
| **Prisma** | ORM (Database) | 5.x |
| **PostgreSQL** | Database | 15.x |
| **Redis** | Caching | 7.x |
| **JWT** | Authentication tokens | - |

### Frontend

| Technology | Purpose | Version |
|------------|---------|---------|
| **Next.js** | React framework | 14.x |
| **React** | UI library | 18.x |
| **TypeScript** | Type safety | 5.x |
| **TanStack Query** | Data fetching | 5.x |
| **Tailwind CSS** | Styling | 3.x |
| **shadcn/ui** | UI components | - |
| **Monaco Editor** | Code editor | 4.x |

### Infrastructure

| Technology | Purpose |
|------------|---------|
| **Docker** | Containerization |
| **Docker Compose** | Multi-container orchestration |

---

## 4. Getting Started

### Prerequisites

Before you start, make sure you have these installed:

```bash
# Check Node.js (need v20+)
node --version

# Check npm
npm --version

# Check Docker (for running services)
docker --version
docker-compose --version

# Check Git
git --version
```

### Installation Steps

#### 1. Clone the Repository

```bash
git clone <repository-url>
cd revamp_sec
```

#### 2. Install Dependencies

```bash
# Install all dependencies (root + all workspaces)
npm install
```

This will install dependencies for:
- Root workspace
- All 5 backend services
- Frontend application
- Shared packages

#### 3. Start Infrastructure

```bash
# Start PostgreSQL and Redis with Docker
docker-compose -f docker-compose.infra.yml up -d
```

This starts:
- 5 PostgreSQL databases (one per service)
- 1 Redis instance (shared)

#### 4. Set Up Databases

```bash
# For each service, generate Prisma client and run migrations
cd services/auth-service
npx prisma generate
npx prisma migrate dev
npx prisma db seed  # Optional: seed with test data

cd ../content-service
npx prisma generate
npx prisma migrate dev
npx prisma db seed

# Repeat for: challenge-service, gamification-service, analytics-service
```

#### 5. Start Backend Services

```bash
# Option 1: Start all services with Docker
docker-compose -f docker-compose.dev.yml up

# Option 2: Start services manually (separate terminals)
# Terminal 1
cd services/auth-service && npm run dev

# Terminal 2
cd services/content-service && npm run dev

# Terminal 3
cd services/challenge-service && npm run dev

# Terminal 4
cd services/gamification-service && npm run dev

# Terminal 5
cd services/analytics-service && npm run dev
```

#### 6. Start Frontend

```bash
# New terminal
cd frontend/web-app
npm run dev
```

#### 7. Access the Application

- **Frontend**: http://localhost:3000
- **Auth API**: http://localhost:4000
- **Content API**: http://localhost:4001
- **Gamification API**: http://localhost:4002
- **Challenge API**: http://localhost:4003
- **Analytics API**: http://localhost:4004

---

## 5. Project Structure

### Root Directory

```
revamp_sec/
├── services/              # Backend microservices
│   ├── auth-service/
│   ├── content-service/
│   ├── challenge-service/
│   ├── gamification-service/
│   └── analytics-service/
├── frontend/              # Frontend applications
│   └── web-app/          # Main web application
├── shared/                # Shared code/types
│   └── types/            # TypeScript type definitions
├── infrastructure/        # Infrastructure code
│   └── docker/           # Docker configurations
├── docs/                  # Documentation
├── docker-compose.*.yml   # Docker Compose files
├── package.json          # Root package.json (workspaces)
└── README.md             # Project README
```

### Backend Service Structure

Each backend service follows the same structure:

```
services/[service-name]/
├── src/
│   ├── index.ts           # Entry point
│   ├── config/            # Configuration
│   │   └── env.ts         # Environment variables
│   ├── controllers/       # Route handlers
│   │   └── *.controller.ts
│   ├── services/          # Business logic
│   │   └── *.service.ts
│   ├── routes/            # API routes
│   │   └── *.routes.ts
│   ├── middleware/        # Express middleware
│   │   ├── auth.ts        # Authentication
│   │   ├── error.ts       # Error handling
│   │   └── validation.ts  # Input validation
│   └── utils/             # Helper functions
│       ├── logger.ts      # Logging
│       └── errors.ts      # Error types
├── prisma/
│   ├── schema.prisma      # Database schema
│   ├── migrations/        # Database migrations
│   └── seed.ts           # Seed data
├── tests/                 # Tests
├── .env                   # Environment variables
├── tsconfig.json         # TypeScript config
└── package.json          # Dependencies
```

### Frontend Structure

```
frontend/web-app/
├── src/
│   ├── app/               # Next.js App Router
│   │   ├── (app)/        # Authenticated routes
│   │   │   ├── challenges/
│   │   │   ├── courses/
│   │   │   ├── profile/
│   │   │   └── leaderboard/
│   │   ├── (auth)/       # Auth routes
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── layout.tsx    # Root layout
│   │   └── page.tsx      # Landing page
│   ├── components/        # React components
│   │   ├── ui/           # shadcn/ui components
│   │   ├── navigation.tsx
│   │   ├── code-editor.tsx
│   │   └── video-player.tsx
│   ├── lib/              # Utilities
│   │   ├── api/          # API clients
│   │   │   ├── challenge-api.ts
│   │   │   ├── content-api.ts
│   │   │   ├── gamification-api.ts
│   │   │   └── analytics-api.ts
│   │   ├── hooks/        # Custom React hooks
│   │   │   ├── use-challenges.ts
│   │   │   ├── use-courses.ts
│   │   │   ├── use-gamification.ts
│   │   │   └── use-analytics.ts
│   │   └── utils.ts      # Helper functions
│   ├── styles/           # CSS styles
│   │   └── globals.css
│   └── types/            # TypeScript types
├── public/               # Static files
├── .env.local           # Environment variables
├── next.config.js       # Next.js config
├── tailwind.config.js   # Tailwind config
├── tsconfig.json        # TypeScript config
└── package.json         # Dependencies
```

---

## 6. Backend Services

### Service Communication Flow

1. **Frontend** makes HTTP request to a service
2. **Service** receives request in a **route**
3. **Middleware** validates auth, input, rate limits
4. **Controller** handles the request
5. **Service layer** contains business logic
6. **Prisma** interacts with database
7. **Response** sent back to frontend

### Example: Auth Service

#### Route Definition (`src/routes/auth.routes.ts`)

```typescript
import { Router } from 'express';
import { authController } from '../controllers/auth.controller';
import { validateRequest } from '../middleware/validation';
import { loginSchema, registerSchema } from '../schemas/auth.schemas';

const router = Router();

// POST /api/v1/auth/register
router.post('/register', 
  validateRequest(registerSchema), 
  authController.register
);

// POST /api/v1/auth/login
router.post('/login', 
  validateRequest(loginSchema), 
  authController.login
);

export default router;
```

#### Controller (`src/controllers/auth.controller.ts`)

```typescript
import { Request, Response } from 'express';
import { authService } from '../services/auth.service';

export const authController = {
  async register(req: Request, res: Response) {
    try {
      const result = await authService.registerUser(req.body);
      res.status(201).json({
        success: true,
        data: result
      });
    } catch (error) {
      // Error handling middleware will catch this
      throw error;
    }
  },

  async login(req: Request, res: Response) {
    try {
      const result = await authService.loginUser(req.body);
      res.json({
        success: true,
        data: result
      });
    } catch (error) {
      throw error;
    }
  }
};
```

#### Service (`src/services/auth.service.ts`)

```typescript
import { prisma } from '../config/database';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export const authService = {
  async registerUser(data: RegisterInput) {
    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 10);

    // Create user in database
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
        role: 'LEARNER'
      }
    });

    // Generate JWT token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '1h' }
    );

    return { user, token };
  },

  async loginUser(data: LoginInput) {
    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email }
    });

    if (!user) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const valid = await bcrypt.compare(data.password, user.passwordHash);
    if (!valid) {
      throw new Error('Invalid credentials');
    }

    // Generate token
    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SECRET!,
      { expiresIn: '1h' }
    );

    return { user, token };
  }
};
```

### Key Concepts

#### 1. Dependency Injection

Services are imported and used, not instantiated:

```typescript
import { authService } from '../services/auth.service';

// Use directly
const result = await authService.registerUser(data);
```

#### 2. Error Handling

All errors are caught by middleware:

```typescript
// In middleware/error.ts
export const errorHandler = (
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  logger.error('Error:', err);

  res.status(err.statusCode || 500).json({
    success: false,
    error: {
      message: err.message,
      code: err.code
    }
  });
};
```

#### 3. Authentication Middleware

```typescript
// middleware/auth.ts
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    // Get token from header
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      throw new UnauthorizedError('No token provided');
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET!);
    
    // Attach user to request
    req.user = decoded;
    next();
  } catch (error) {
    next(new UnauthorizedError('Invalid token'));
  }
};
```

#### 4. Validation

```typescript
// schemas/auth.schemas.ts
import { z } from 'zod';

export const registerSchema = z.object({
  body: z.object({
    email: z.string().email(),
    username: z.string().min(3).max(50),
    password: z.string().min(8)
  })
});
```

---

## 7. Frontend Application

### Next.js App Router

The frontend uses Next.js 14 with the **App Router**:

- **Server Components**: Default (faster, SEO-friendly)
- **Client Components**: Use `'use client'` directive (for interactivity)

### Page Structure

```typescript
// app/(app)/challenges/page.tsx
'use client';

import { useState } from 'react';
import { useChallenges } from '@/lib/hooks/use-challenges';

export default function ChallengesPage() {
  const [search, setSearch] = useState('');
  
  // Fetch data with React Query
  const { data, isLoading, error } = useChallenges({ search });

  if (isLoading) return <Loader />;
  if (error) return <Error message={error.message} />;

  return (
    <div>
      <h1>Challenges</h1>
      {data.challenges.map(challenge => (
        <ChallengeCard key={challenge.id} challenge={challenge} />
      ))}
    </div>
  );
}
```

### Data Fetching with React Query

#### API Client (`lib/api/challenge-api.ts`)

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_CHALLENGE_API_URL;

export const challengeApi = {
  async listChallenges(params?: { search?: string }) {
    const query = new URLSearchParams(params).toString();
    const response = await fetch(
      `${API_BASE_URL}/api/v1/challenges?${query}`,
      {
        headers: {
          'Authorization': `Bearer ${getToken()}`
        }
      }
    );
    return response.json();
  }
};
```

#### Custom Hook (`lib/hooks/use-challenges.ts`)

```typescript
import { useQuery } from '@tanstack/react-query';
import { challengeApi } from '../api/challenge-api';

export function useChallenges(params?: { search?: string }) {
  return useQuery({
    queryKey: ['challenges', params],
    queryFn: () => challengeApi.listChallenges(params),
    staleTime: 60 * 1000, // 1 minute
  });
}
```

### Key Concepts

#### 1. Server vs Client Components

**Server Component** (default):
```typescript
// No 'use client' - runs on server
export default function Page() {
  return <div>Static content</div>;
}
```

**Client Component**:
```typescript
'use client'; // Required for hooks, state, events

import { useState } from 'react';

export default function Page() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

#### 2. React Query Cache

```typescript
// Query is cached by key
const { data } = useQuery({
  queryKey: ['challenges', { search: 'sql' }],
  queryFn: () => fetchChallenges({ search: 'sql' })
});

// Same key = cached result
const { data } = useQuery({
  queryKey: ['challenges', { search: 'sql' }], // Same!
  // Won't refetch if data is fresh
});
```

#### 3. Mutations

```typescript
import { useMutation, useQueryClient } from '@tanstack/react-query';

export function useSubmitSolution() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data) => challengeApi.submitSolution(data),
    onSuccess: () => {
      // Invalidate queries to refetch
      queryClient.invalidateQueries({ queryKey: ['submissions'] });
    }
  });
}

// In component
const submitMutation = useSubmitSolution();

const handleSubmit = () => {
  submitMutation.mutate({ code: '...' });
};
```

#### 4. Toast Notifications

```typescript
import { useToast } from '@/hooks/use-toast';

export default function Page() {
  const { toast } = useToast();

  const handleSuccess = () => {
    toast({
      title: 'Success!',
      description: 'Challenge completed',
    });
  };

  const handleError = () => {
    toast({
      title: 'Error',
      description: 'Something went wrong',
      variant: 'destructive',
    });
  };
}
```

---

## 8. Database

### Prisma ORM

Prisma is used for database access. It provides:
- Type-safe database queries
- Automatic migrations
- Schema validation

### Schema Definition

```prisma
// prisma/schema.prisma
model User {
  id            String   @id @default(uuid()) @db.Uuid
  email         String   @unique
  username      String   @unique
  passwordHash  String
  role          UserRole @default(LEARNER)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  // Relations
  sessions      Session[]
  
  @@map("users")
}

enum UserRole {
  ADMIN
  INSTRUCTOR
  LEARNER
}
```

### Common Prisma Operations

#### Create

```typescript
const user = await prisma.user.create({
  data: {
    email: 'user@example.com',
    username: 'johndoe',
    passwordHash: hashedPassword
  }
});
```

#### Find

```typescript
// Find unique
const user = await prisma.user.findUnique({
  where: { email: 'user@example.com' }
});

// Find many
const users = await prisma.user.findMany({
  where: { role: 'LEARNER' },
  include: { sessions: true }, // Include relations
  orderBy: { createdAt: 'desc' },
  take: 10, // Limit
  skip: 0   // Offset
});
```

#### Update

```typescript
const user = await prisma.user.update({
  where: { id: userId },
  data: {
    email: 'newemail@example.com'
  }
});
```

#### Delete

```typescript
await prisma.user.delete({
  where: { id: userId }
});
```

### Migrations

```bash
# Create a new migration
npx prisma migrate dev --name add_user_avatar

# Apply migrations to production
npx prisma migrate deploy

# Reset database (development only!)
npx prisma migrate reset
```

### Seeding

```typescript
// prisma/seed.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  // Create test users
  await prisma.user.createMany({
    data: [
      { email: 'admin@test.com', username: 'admin', role: 'ADMIN' },
      { email: 'user@test.com', username: 'testuser', role: 'LEARNER' }
    ]
  });

  console.log('✓ Database seeded');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
```

Run seed:
```bash
npx prisma db seed
```

---

## 9. API Integration

### API Response Format

All APIs return a consistent format:

**Success Response:**
```json
{
  "success": true,
  "data": {
    // Response data
  }
}
```

**Error Response:**
```json
{
  "success": false,
  "error": {
    "message": "Error description",
    "code": "ERROR_CODE",
    "details": {}
  }
}
```

### Authentication

All protected endpoints require a JWT token:

```typescript
// Frontend
const response = await fetch('http://localhost:4000/api/v1/protected', {
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  }
});
```

### API Documentation

Each service has an `API.md` file with:
- All endpoints
- Request/response examples
- Authentication requirements

Example:
```
services/
├── auth-service/
│   └── API.md         # Auth endpoints
├── content-service/
│   └── API.md         # Content endpoints
etc.
```

---

## 10. Development Workflows

### Daily Development Flow

1. **Pull latest changes**
   ```bash
   git pull origin main
   ```

2. **Start infrastructure**
   ```bash
   docker-compose -f docker-compose.infra.yml up -d
   ```

3. **Start services**
   ```bash
   # All services
   docker-compose -f docker-compose.dev.yml up
   
   # Or individual service
   cd services/auth-service && npm run dev
   ```

4. **Start frontend**
   ```bash
   cd frontend/web-app && npm run dev
   ```

5. **Make changes and test**

6. **Stop services**
   ```bash
   docker-compose -f docker-compose.dev.yml down
   ```

### Adding a New API Endpoint

Let's add a new endpoint to get user profile:

#### 1. Add Route (`src/routes/user.routes.ts`)

```typescript
router.get('/profile', authenticate, userController.getProfile);
```

#### 2. Add Controller (`src/controllers/user.controller.ts`)

```typescript
export const userController = {
  async getProfile(req: Request, res: Response) {
    try {
      const profile = await userService.getUserProfile(req.user.userId);
      res.json({ success: true, data: profile });
    } catch (error) {
      throw error;
    }
  }
};
```

#### 3. Add Service Logic (`src/services/user.service.ts`)

```typescript
export const userService = {
  async getUserProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        role: true,
        createdAt: true
      }
    });

    if (!user) {
      throw new NotFoundError('User not found');
    }

    return user;
  }
};
```

#### 4. Test the Endpoint

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:4000/api/v1/users/profile
```

### Adding a New Frontend Page

Let's add a settings page:

#### 1. Create Page File

```typescript
// app/(app)/settings/page.tsx
'use client';

import { useUserSettings } from '@/lib/hooks/use-settings';

export default function SettingsPage() {
  const { data, isLoading } = useUserSettings();

  if (isLoading) return <Loader />;

  return (
    <div>
      <h1>Settings</h1>
      {/* Settings form */}
    </div>
  );
}
```

#### 2. Add to Navigation

```typescript
// components/navigation.tsx
<Link href="/settings">Settings</Link>
```

#### 3. Add API Client

```typescript
// lib/api/user-api.ts
export const userApi = {
  async getSettings() {
    const response = await fetch(`${API_BASE_URL}/api/v1/users/settings`, {
      headers: { Authorization: `Bearer ${getToken()}` }
    });
    return response.json();
  }
};
```

#### 4. Add Hook

```typescript
// lib/hooks/use-settings.ts
export function useUserSettings() {
  return useQuery({
    queryKey: ['user-settings'],
    queryFn: () => userApi.getSettings()
  });
}
```

---

## 11. Testing

### Backend Testing

#### Unit Tests

```typescript
// tests/services/auth.service.test.ts
import { authService } from '../../src/services/auth.service';
import { prisma } from '../../src/config/database';

describe('AuthService', () => {
  describe('registerUser', () => {
    it('should create a new user', async () => {
      const data = {
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123'
      };

      const result = await authService.registerUser(data);

      expect(result.user).toBeDefined();
      expect(result.user.email).toBe(data.email);
      expect(result.token).toBeDefined();
    });

    it('should throw error for duplicate email', async () => {
      const data = {
        email: 'existing@example.com',
        username: 'testuser',
        password: 'password123'
      };

      await expect(authService.registerUser(data))
        .rejects
        .toThrow('Email already exists');
    });
  });
});
```

Run tests:
```bash
npm test
```

### Frontend Testing

#### Component Tests

```typescript
// components/__tests__/ChallengeCard.test.tsx
import { render, screen } from '@testing-library/react';
import { ChallengeCard } from '../ChallengeCard';

describe('ChallengeCard', () => {
  it('renders challenge information', () => {
    const challenge = {
      id: '1',
      title: 'SQL Injection',
      difficulty: 'intermediate',
      points: 500
    };

    render(<ChallengeCard challenge={challenge} />);

    expect(screen.getByText('SQL Injection')).toBeInTheDocument();
    expect(screen.getByText('500 XP')).toBeInTheDocument();
  });
});
```

---

## 12. Deployment

### Docker Deployment

#### Build Images

```bash
# Build all service images
docker-compose -f docker-compose.prod.yml build
```

#### Push to Registry

```bash
docker-compose -f docker-compose.prod.yml push
```

#### Deploy

```bash
# On production server
docker-compose -f docker-compose.prod.yml up -d
```

### Environment Variables

#### Production `.env` Template

```env
# Auth Service
DATABASE_URL=postgresql://user:pass@host:5432/auth_db
JWT_SECRET=super-secret-key-production
REFRESH_TOKEN_SECRET=refresh-secret-key-production
PORT=4000
NODE_ENV=production
CORS_ORIGIN=https://yourdomain.com
```

**⚠️ Security**: Never commit `.env` files to Git!

---

## 13. Troubleshooting

### Common Issues

#### Issue: "Port already in use"

```bash
# Find process using port
lsof -i :4000

# Kill process
kill -9 <PID>
```

#### Issue: "Prisma Client not generated"

```bash
cd services/auth-service
npx prisma generate
```

#### Issue: "Database connection failed"

1. Check Docker containers are running:
   ```bash
   docker ps
   ```

2. Check database credentials in `.env`

3. Test database connection:
   ```bash
   npx prisma studio
   ```

#### Issue: "Cannot find module"

```bash
# Reinstall dependencies
rm -rf node_modules
npm install
```

#### Issue: "Frontend not loading data"

1. Check backend services are running
2. Check browser console for errors
3. Verify API URLs in frontend `.env.local`
4. Check CORS settings in backend

### Debugging Tips

#### Backend Debugging

```typescript
// Add logging
import { logger } from '../utils/logger';

logger.info('User registered:', { userId: user.id });
logger.error('Registration failed:', error);
```

#### Frontend Debugging

```typescript
// React Query DevTools (already installed)
// Open browser and check React Query tab

// Console logging
console.log('Data:', data);
console.error('Error:', error);
```

---

## 14. Common Tasks

### Task 1: Add a New Challenge

1. **Login to application as admin**
2. **Use database or API to create challenge**:

```typescript
await prisma.challenge.create({
  data: {
    title: 'XSS Attack',
    description: 'Find the XSS vulnerability',
    difficulty: 'INTERMEDIATE',
    category: 'xss',
    points: 500,
    starterCode: '// Your code here',
    testCases: {
      create: [
        {
          name: 'Test 1',
          description: 'Should detect XSS',
          input: '<script>alert("xss")</script>',
          expectedOutput: 'XSS detected'
        }
      ]
    }
  }
});
```

### Task 2: Update User Role

```typescript
await prisma.user.update({
  where: { email: 'user@example.com' },
  data: { role: 'ADMIN' }
});
```

### Task 3: Reset User Password

```bash
# Generate password reset token
curl -X POST http://localhost:4000/api/v1/auth/password-reset \
  -H "Content-Type: application/json" \
  -d '{"email": "user@example.com"}'

# User receives email with token
# Use token to reset password
curl -X POST http://localhost:4000/api/v1/auth/password-reset/confirm \
  -H "Content-Type: application/json" \
  -d '{"token": "RESET_TOKEN", "newPassword": "newpass123"}'
```

### Task 4: View Application Logs

```bash
# Docker logs
docker-compose -f docker-compose.dev.yml logs -f auth-service

# Or if running manually
cd services/auth-service
npm run dev  # Logs appear in terminal
```

### Task 5: Backup Database

```bash
# Using Docker
docker exec -t postgres-auth pg_dump -U auth_user auth_db > backup.sql

# Restore
docker exec -i postgres-auth psql -U auth_user auth_db < backup.sql
```

---

## 15. Best Practices

### Code Style

1. **Use TypeScript** - Always type your code
2. **Use async/await** - Not callbacks or `.then()`
3. **Handle errors** - Use try-catch
4. **Log important events** - Use logger
5. **Validate input** - Use Zod or Joi
6. **Comment complex logic** - Help future developers

### Security

1. **Never commit secrets** - Use `.env` files
2. **Validate all inputs** - Prevent injection attacks
3. **Use parameterized queries** - Prisma does this automatically
4. **Hash passwords** - Use bcrypt
5. **Sanitize user input** - Especially for XSS
6. **Use HTTPS** in production
7. **Rate limit APIs** - Prevent abuse

### Database

1. **Use migrations** - Never modify database manually
2. **Index frequently queried fields**
3. **Use transactions** - For related operations
4. **Don't expose IDs** - Use UUIDs
5. **Soft delete** - Don't actually delete user data

### Git

1. **Write clear commit messages**
   ```
   feat: add user profile endpoint
   fix: correct XP calculation bug
   docs: update API documentation
   ```

2. **Create feature branches**
   ```bash
   git checkout -b feature/user-profile
   ```

3. **Keep commits small** - One feature per commit

4. **Pull before push**
   ```bash
   git pull origin main
   git push origin feature/user-profile
   ```

---

## 16. Resources

### Documentation

- **Prisma**: https://www.prisma.io/docs
- **Next.js**: https://nextjs.org/docs
- **React Query**: https://tanstack.com/query/latest/docs/react/overview
- **Express**: https://expressjs.com
- **TypeScript**: https://www.typescriptlang.org/docs

### Internal Documentation

- `README.md` - Project overview
- `PROGRESS.md` - Development progress
- `INTEGRATION.md` - API integration guide
- `PAGE_ACCESS_GUIDE.md` - Frontend pages guide
- `services/*/API.md` - API documentation per service

### Getting Help

1. **Check documentation** first
2. **Search existing issues** on GitHub
3. **Ask team lead** for guidance
4. **Create detailed issue** if you find a bug

---

## 📝 Quick Reference Card

### Start Development

```bash
# 1. Start infrastructure
docker-compose -f docker-compose.infra.yml up -d

# 2. Start all services
docker-compose -f docker-compose.dev.yml up

# 3. Start frontend (separate terminal)
cd frontend/web-app && npm run dev
```

### URLs
- Frontend: http://localhost:3000
- Auth API: http://localhost:4000
- Content API: http://localhost:4001
- Gamification API: http://localhost:4002
- Challenge API: http://localhost:4003
- Analytics API: http://localhost:4004

### Useful Commands

```bash
# View logs
docker-compose -f docker-compose.dev.yml logs -f [service-name]

# Restart service
docker-compose -f docker-compose.dev.yml restart auth-service

# Database migration
npx prisma migrate dev

# Generate Prisma client
npx prisma generate

# Open Prisma Studio (DB GUI)
npx prisma studio

# Run tests
npm test

# Check types
npm run type-check

# Lint code
npm run lint
```

---

## 🎉 Welcome to the Team!

You're now ready to start maintaining SecureCode Academy. Remember:

1. **Read the code** - Understanding comes from reading
2. **Ask questions** - No question is too simple
3. **Test your changes** - Always test before committing
4. **Document as you go** - Help future developers (including yourself!)
5. **Have fun** - You're building something great!

**Happy coding! 🚀**

---

**Document Version**: 1.0  
**Last Updated**: March 31, 2026  
**Maintained by**: Development Team
