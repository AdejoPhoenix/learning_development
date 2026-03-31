# SecureCode Academy - Implementation Guide

**Document Type**: Technical Implementation Roadmap  
**Version**: 1.0  
**Date**: 2026-03-31

---

## 1. Prerequisites

### 1.1 Team Requirements

**Core Team** (Phase 1 - MVP):
- 1x Tech Lead / Architect
- 2x Backend Engineers (Node.js/Python)
- 2x Frontend Engineers (React/Next.js)
- 1x DevOps Engineer
- 1x Content Creator (Security SME)
- 1x Product Manager
- 1x UI/UX Designer

**Skills Required**:
- Strong understanding of security concepts
- Experience with containerization (Docker, Kubernetes)
- Microservices architecture experience
- Full-stack web development
- Cloud platforms (AWS/GCP/Azure)

### 1.2 Infrastructure Requirements

**Development Environment**:
- GitHub organization with repositories
- AWS/GCP account with billing setup
- Domain name (e.g., securecode.academy)
- Development Kubernetes cluster
- CI/CD pipeline (GitHub Actions)

**Tools & Licenses**:
- IDE licenses (VS Code, IntelliJ)
- Monitoring tools (Datadog trial / Grafana OSS)
- Design tools (Figma)
- Project management (Jira, Linear, or GitHub Projects)

---

## 2. Phase 1: Foundation & MVP (Months 1-3)

### Month 1: Infrastructure & Core Services

#### Week 1-2: Project Setup
```bash
# Day 1-2: Repository Structure
repos/
  securecode-platform/
    ├── services/
    │   ├── auth-service/
    │   ├── content-service/
    │   ├── challenge-service/
    │   ├── gamification-service/
    │   ├── analytics-service/
    │   └── social-service/
    ├── frontend/
    │   ├── web-app/
    │   └── admin-dashboard/
    ├── infrastructure/
    │   ├── terraform/
    │   ├── kubernetes/
    │   └── docker/
    ├── shared/
    │   ├── types/
    │   ├── utils/
    │   └── configs/
    └── docs/

# Day 3-5: Infrastructure as Code
cd infrastructure/terraform/

# Set up development environment
terraform/
  ├── environments/
  │   ├── dev/
  │   ├── staging/
  │   └── prod/
  ├── modules/
  │   ├── vpc/
  │   ├── eks/
  │   ├── rds/
  │   ├── redis/
  │   └── monitoring/
  └── main.tf
```

**Tasks**:
- [ ] Initialize Git repositories with proper .gitignore
- [ ] Set up monorepo structure (consider using Turborepo or Nx)
- [ ] Configure code quality tools (ESLint, Prettier, Husky)
- [ ] Set up Terraform for infrastructure
- [ ] Provision development Kubernetes cluster
- [ ] Set up PostgreSQL and Redis instances
- [ ] Configure secret management (AWS Secrets Manager)
- [ ] Set up CI/CD pipeline skeleton

#### Week 3: Auth Service Implementation

```typescript
// services/auth-service/src/app.ts
import express from 'express';
import passport from 'passport';
import { Strategy as JwtStrategy } from 'passport-jwt';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';

const app = express();

// JWT Strategy
passport.use(new JwtStrategy({
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: process.env.JWT_SECRET
}, async (payload, done) => {
  const user = await getUserById(payload.sub);
  return done(null, user);
}));

// Routes
app.post('/api/v1/auth/register', registerController);
app.post('/api/v1/auth/login', loginController);
app.post('/api/v1/auth/refresh', refreshTokenController);
app.get('/api/v1/auth/verify', verifyTokenController);

export default app;
```

**Database Schema**:
```sql
-- migrations/001_create_users.sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255),
  role VARCHAR(50) DEFAULT 'learner',
  organization_id UUID,
  email_verified BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_login TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_organization ON users(organization_id);

-- migrations/002_create_oauth_providers.sql
CREATE TABLE oauth_providers (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  provider VARCHAR(50) NOT NULL, -- google, github, microsoft
  provider_user_id VARCHAR(255) NOT NULL,
  access_token TEXT,
  refresh_token TEXT,
  expires_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(provider, provider_user_id)
);
```

**Tasks**:
- [ ] Implement user registration with email verification
- [ ] Implement login with JWT tokens
- [ ] Implement OAuth 2.0 (Google, GitHub)
- [ ] Set up password hashing with bcrypt
- [ ] Implement token refresh mechanism
- [ ] Add rate limiting (express-rate-limit)
- [ ] Write unit tests (Jest)
- [ ] Set up API documentation (Swagger)

#### Week 4: Content Service & Database

```typescript
// services/content-service/src/models/Course.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export interface Course {
  id: string;
  title: string;
  description: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  technology_stack: string;
  estimated_hours: number;
  thumbnail_url: string;
  modules: Module[];
}

export async function getCourses(filters: CourseFilters) {
  return await prisma.course.findMany({
    where: {
      difficulty: filters.difficulty,
      technology_stack: filters.technology
    },
    include: {
      modules: true
    },
    skip: (filters.page - 1) * filters.limit,
    take: filters.limit
  });
}
```

**Prisma Schema**:
```prisma
// services/content-service/prisma/schema.prisma
datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}

model Course {
  id                String   @id @default(uuid())
  title             String
  description       String
  difficulty        Difficulty
  technology_stack  String
  estimated_hours   Int
  thumbnail_url     String
  created_at        DateTime @default(now())
  updated_at        DateTime @updatedAt
  
  modules           Module[]
  enrollments       Enrollment[]
  
  @@index([difficulty])
  @@index([technology_stack])
}

model Module {
  id               String   @id @default(uuid())
  course_id        String
  title            String
  order_index      Int
  content_type     ContentType
  content_url      String?
  duration_minutes Int
  
  course           Course   @relation(fields: [course_id], references: [id])
  
  @@index([course_id])
}

enum Difficulty {
  beginner
  intermediate
  advanced
}

enum ContentType {
  video
  text
  challenge
  quiz
}
```

**Tasks**:
- [ ] Set up Prisma ORM
- [ ] Create database schema
- [ ] Implement course CRUD operations
- [ ] Implement module management
- [ ] Set up S3 for video/asset storage
- [ ] Create admin API for content creation
- [ ] Implement content search
- [ ] Write integration tests

---

### Month 2: Challenge System & Frontend

#### Week 5-6: Challenge Service Core

```python
# services/challenge-service/app/main.py
from fastapi import FastAPI, Depends, HTTPException
from kubernetes import client, config
import docker
import hashlib

app = FastAPI()

class ChallengeEnvironment:
    def __init__(self, user_id: str, challenge_id: str):
        self.user_id = user_id
        self.challenge_id = challenge_id
        self.pod_name = f"challenge-{user_id}-{challenge_id}"[:63]
    
    async def create(self):
        """Create isolated Kubernetes pod for challenge"""
        config.load_incluster_config()
        k8s_client = client.CoreV1Api()
        
        pod_manifest = {
            "apiVersion": "v1",
            "kind": "Pod",
            "metadata": {
                "name": self.pod_name,
                "namespace": "securecode-sandboxes",
                "labels": {
                    "app": "challenge-sandbox",
                    "user-id": self.user_id,
                    "challenge-id": self.challenge_id
                }
            },
            "spec": {
                "runtimeClassName": "gvisor",  # Secure runtime
                "containers": [{
                    "name": "challenge",
                    "image": f"securecode/{self.challenge_id}:latest",
                    "resources": {
                        "limits": {
                            "cpu": "1",
                            "memory": "512Mi"
                        },
                        "requests": {
                            "cpu": "500m",
                            "memory": "256Mi"
                        }
                    },
                    "securityContext": {
                        "runAsNonRoot": True,
                        "readOnlyRootFilesystem": True,
                        "capabilities": {
                            "drop": ["ALL"]
                        }
                    }
                }],
                "restartPolicy": "Never"
            }
        }
        
        pod = k8s_client.create_namespaced_pod(
            namespace="securecode-sandboxes",
            body=pod_manifest
        )
        
        return {
            "pod_name": pod.metadata.name,
            "status": "provisioning"
        }
    
    async def get_status(self):
        """Check pod status and get access URL"""
        config.load_incluster_config()
        k8s_client = client.CoreV1Api()
        
        pod = k8s_client.read_namespaced_pod(
            name=self.pod_name,
            namespace="securecode-sandboxes"
        )
        
        if pod.status.phase == "Running":
            service = k8s_client.read_namespaced_service(
                name=f"svc-{self.pod_name}",
                namespace="securecode-sandboxes"
            )
            return {
                "status": "ready",
                "url": f"https://{service.status.load_balancer.ingress[0].hostname}"
            }
        
        return {"status": pod.status.phase.lower()}

@app.post("/api/v1/challenges/{challenge_id}/start")
async def start_challenge(
    challenge_id: str,
    current_user = Depends(get_current_user)
):
    env = ChallengeEnvironment(current_user.id, challenge_id)
    result = await env.create()
    return result
```

**MongoDB Challenge Schema**:
```javascript
// Challenge document structure
{
  _id: ObjectId("..."),
  title: "SQL Injection in Authentication",
  slug: "sql-injection-auth",
  description: "Find and exploit SQL injection vulnerability...",
  difficulty: "intermediate",
  category: "injection",
  owasp_category: "A03:2021-Injection",
  technology: "nodejs",
  
  // Points and rewards
  points: 500,
  bonus_conditions: [
    { type: "speed", threshold_minutes: 20, bonus_points: 100 },
    { type: "no_hints", bonus_points: 50 }
  ],
  
  // Challenge content
  vulnerable_code: {
    language: "javascript",
    files: [
      {
        path: "server.js",
        content: "const express = require('express');\n..."
      }
    ]
  },
  
  // Success criteria
  validation: {
    type: "flag", // or "automated_tests"
    flags: [
      {
        name: "exploitation",
        value_hash: "sha256_hash_here",
        points: 300
      },
      {
        name: "remediation",
        validation_script: "remediation_test.js",
        points: 200
      }
    ]
  },
  
  // Hints system
  hints: [
    {
      order: 1,
      text: "Look at the login endpoint",
      xp_cost: 50
    },
    {
      order: 2,
      text: "Consider how to comment out the password check",
      xp_cost: 100
    }
  ],
  
  // Environment configuration
  environment: {
    docker_image: "securecode/nodejs-sqli:v1",
    exposed_ports: [3000],
    environment_variables: {
      "NODE_ENV": "production"
    },
    timeout_minutes: 120
  },
  
  // Learning resources
  learning_objectives: [
    "Understand SQL injection attack vectors",
    "Learn to identify vulnerable code patterns",
    "Practice secure coding techniques"
  ],
  
  resources: [
    {
      type: "documentation",
      title: "OWASP SQL Injection",
      url: "https://owasp.org/..."
    }
  ],
  
  // Statistics
  stats: {
    attempts_count: 1234,
    success_count: 840,
    completion_rate: 0.68,
    average_time_minutes: 35,
    average_score: 450
  },
  
  tags: ["sql-injection", "authentication", "owasp-top-10"],
  created_at: ISODate("2026-01-15T00:00:00Z"),
  updated_at: ISODate("2026-03-31T00:00:00Z")
}
```

**Tasks**:
- [ ] Set up FastAPI service
- [ ] Implement Kubernetes client for pod management
- [ ] Create challenge Docker images (5-10 basic challenges)
- [ ] Implement challenge start/stop/status endpoints
- [ ] Set up MongoDB for challenge storage
- [ ] Implement solution validation system
- [ ] Add automatic cleanup for expired environments
- [ ] Implement hint system
- [ ] Security hardening (gVisor, network policies)
- [ ] Write integration tests

#### Week 7-8: Frontend Foundation

```typescript
// frontend/web-app/src/app/layout.tsx
import { Inter } from 'next/font/google';
import { Providers } from './providers';
import { Navigation } from '@/components/Navigation';

const inter = Inter({ subsets: ['latin'] });

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          <Navigation />
          <main className="min-h-screen bg-gray-50">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}

// frontend/web-app/src/app/challenges/page.tsx
import { ChallengeGrid } from '@/components/ChallengeGrid';
import { ChallengeFilters } from '@/components/ChallengeFilters';

export default async function ChallengesPage() {
  return (
    <div className="container mx-auto py-8">
      <h1 className="text-4xl font-bold mb-8">Security Challenges</h1>
      
      <div className="grid grid-cols-4 gap-8">
        <aside className="col-span-1">
          <ChallengeFilters />
        </aside>
        
        <div className="col-span-3">
          <ChallengeGrid />
        </div>
      </div>
    </div>
  );
}

// frontend/web-app/src/components/ChallengeCard.tsx
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Trophy, Clock, Users } from 'lucide-react';

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const difficultyColor = {
    beginner: 'bg-green-100 text-green-800',
    intermediate: 'bg-yellow-100 text-yellow-800',
    advanced: 'bg-red-100 text-red-800'
  };
  
  return (
    <Card className="p-6 hover:shadow-lg transition-shadow">
      <div className="flex justify-between items-start mb-4">
        <h3 className="text-xl font-semibold">{challenge.title}</h3>
        <Badge className={difficultyColor[challenge.difficulty]}>
          {challenge.difficulty}
        </Badge>
      </div>
      
      <p className="text-gray-600 mb-4">{challenge.description}</p>
      
      <div className="flex gap-4 text-sm text-gray-500 mb-4">
        <span className="flex items-center gap-1">
          <Trophy className="w-4 h-4" />
          {challenge.points} XP
        </span>
        <span className="flex items-center gap-1">
          <Clock className="w-4 h-4" />
          {challenge.estimated_time_minutes} min
        </span>
        <span className="flex items-center gap-1">
          <Users className="w-4 h-4" />
          {challenge.completion_rate * 100}% success
        </span>
      </div>
      
      <div className="flex gap-2 flex-wrap mb-4">
        {challenge.tags.map(tag => (
          <Badge key={tag} variant="outline">{tag}</Badge>
        ))}
      </div>
      
      <Button className="w-full">
        {challenge.is_completed ? 'Retry Challenge' : 'Start Challenge'}
      </Button>
    </Card>
  );
}
```

**File Structure**:
```
frontend/web-app/
├── src/
│   ├── app/
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   └── register/
│   │   ├── challenges/
│   │   │   ├── [id]/
│   │   │   │   ├── page.tsx
│   │   │   │   └── environment/
│   │   │   └── page.tsx
│   │   ├── courses/
│   │   ├── leaderboard/
│   │   ├── profile/
│   │   └── layout.tsx
│   ├── components/
│   │   ├── ui/ (shadcn components)
│   │   ├── ChallengeCard.tsx
│   │   ├── CodeEditor.tsx
│   │   ├── Terminal.tsx
│   │   └── Navigation.tsx
│   ├── lib/
│   │   ├── api.ts
│   │   ├── auth.ts
│   │   └── utils.ts
│   └── hooks/
│       ├── useAuth.ts
│       ├── useChallenges.ts
│       └── useGamification.ts
├── public/
└── package.json
```

**Tasks**:
- [ ] Set up Next.js 14 with App Router
- [ ] Install and configure Tailwind CSS + shadcn/ui
- [ ] Implement authentication pages (login, register)
- [ ] Create challenge listing page with filters
- [ ] Implement challenge detail page
- [ ] Integrate Monaco Editor for code viewing
- [ ] Create user profile page
- [ ] Implement responsive navigation
- [ ] Set up React Query for API calls
- [ ] Add loading states and error handling

---

### Month 3: Gamification & Testing

#### Week 9-10: Gamification Service

```go
// services/gamification-service/internal/service/xp_service.go
package service

import (
    "context"
    "time"
)

type XPService struct {
    redis  *redis.Client
    db     *gorm.DB
}

func (s *XPService) AwardXP(ctx context.Context, userID string, amount int, source string) error {
    // Update user progress
    progress, err := s.db.GetUserProgress(userID)
    if err != nil {
        return err
    }
    
    oldLevel := progress.CurrentLevel
    progress.TotalXP += amount
    progress.CurrentLevel = s.calculateLevel(progress.TotalXP)
    
    // Check for level up
    if progress.CurrentLevel > oldLevel {
        // Award level up bonuses
        s.handleLevelUp(ctx, userID, progress.CurrentLevel)
    }
    
    // Update cache
    s.redis.HIncrBy(ctx, fmt.Sprintf("user:%s:progress", userID), "total_xp", int64(amount))
    
    // Check for achievements
    s.checkAchievements(ctx, userID, source, amount)
    
    return s.db.SaveUserProgress(progress)
}

func (s *XPService) calculateLevel(totalXP int) int {
    levels := []int{0, 100, 300, 600, 1000, 1500, 2500, 4000, 6000, 9000, 15000}
    
    for i := len(levels) - 1; i >= 0; i-- {
        if totalXP >= levels[i] {
            return i + 1
        }
    }
    
    return 1
}

func (s *XPService) GetLeaderboard(ctx context.Context, period string, limit int) ([]LeaderboardEntry, error) {
    cacheKey := fmt.Sprintf("leaderboard:%s", period)
    
    // Try cache first
    cached, err := s.redis.ZRevRangeWithScores(ctx, cacheKey, 0, int64(limit-1)).Result()
    if err == nil && len(cached) > 0 {
        return s.parseLeaderboard(cached), nil
    }
    
    // Fetch from database
    entries, err := s.db.GetLeaderboard(period, limit)
    if err != nil {
        return nil, err
    }
    
    // Update cache
    for _, entry := range entries {
        s.redis.ZAdd(ctx, cacheKey, redis.Z{
            Score:  float64(entry.Score),
            Member: entry.UserID,
        })
    }
    s.redis.Expire(ctx, cacheKey, 5*time.Minute)
    
    return entries, nil
}
```

**Database Schema (PostgreSQL)**:
```sql
-- Gamification tables
CREATE TABLE user_progress (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) UNIQUE,
  total_xp INT DEFAULT 0,
  current_level INT DEFAULT 1,
  challenges_completed INT DEFAULT 0,
  challenges_attempted INT DEFAULT 0,
  current_streak_days INT DEFAULT 0,
  longest_streak_days INT DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_progress_xp ON user_progress(total_xp DESC);

CREATE TABLE user_achievements (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  achievement_id VARCHAR(100),
  progress_current INT DEFAULT 0,
  progress_required INT,
  earned_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(user_id, achievement_id)
);

CREATE TABLE leaderboards (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  period VARCHAR(50), -- daily, weekly, monthly, all_time
  period_start DATE,
  period_end DATE,
  user_id UUID REFERENCES users(id),
  rank INT,
  score INT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(period, period_start, user_id)
);

CREATE INDEX idx_leaderboards_period ON leaderboards(period, period_start, rank);
```

**Tasks**:
- [ ] Implement XP calculation and award system
- [ ] Implement leveling system
- [ ] Create achievement definitions (JSON config)
- [ ] Implement achievement checking engine
- [ ] Build leaderboard calculation (Redis sorted sets)
- [ ] Implement streak tracking
- [ ] Create badge assignment logic
- [ ] Add event listeners for gamification triggers
- [ ] Write unit tests for all gamification logic
- [ ] Create admin dashboard for gamification config

#### Week 11: Integration & E2E Testing

```typescript
// tests/e2e/challenge-flow.spec.ts
import { test, expect } from '@playwright/test';

test.describe('Challenge Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Login
    await page.goto('/login');
    await page.fill('[name="email"]', 'testuser@example.com');
    await page.fill('[name="password"]', 'TestPassword123!');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/challenges');
  });
  
  test('complete full challenge workflow', async ({ page }) => {
    // Navigate to challenges
    await page.goto('/challenges');
    
    // Filter by category
    await page.click('text=Injection');
    await expect(page.locator('.challenge-card')).toHaveCount(25);
    
    // Select a challenge
    await page.click('text=SQL Injection in Authentication');
    await expect(page).toHaveURL(/\/challenges\/[a-f0-9-]+/);
    
    // Read challenge description
    await expect(page.locator('h1')).toContainText('SQL Injection');
    
    // Start challenge
    await page.click('text=Start Challenge');
    await expect(page.locator('text=Provisioning environment')).toBeVisible();
    
    // Wait for environment to be ready (with timeout)
    await page.waitForSelector('text=Environment Ready', { timeout: 60000 });
    
    // View vulnerable code
    await expect(page.locator('.monaco-editor')).toBeVisible();
    
    // Submit solution
    await page.fill('[name="flag"]', 'SECURECODE{sql_1nj3ct10n}');
    await page.click('text=Submit Solution');
    
    // Verify success
    await expect(page.locator('text=Correct!')).toBeVisible();
    await expect(page.locator('text=+500 XP')).toBeVisible();
    
    // Check XP was awarded
    const xpBadge = page.locator('[data-testid="user-xp"]');
    await expect(xpBadge).toContainText('500');
  });
  
  test('hint system reduces XP', async ({ page }) => {
    await page.goto('/challenges/sql-injection-basic');
    await page.click('text=Start Challenge');
    await page.waitForSelector('text=Environment Ready');
    
    // Check initial available XP
    const initialXP = await page.locator('[data-testid="available-xp"]').innerText();
    
    // Get hint
    await page.click('text=Get Hint (50 XP)');
    await expect(page.locator('.hint-text')).toBeVisible();
    
    // Verify XP deducted
    const newXP = await page.locator('[data-testid="available-xp"]').innerText();
    expect(parseInt(newXP)).toBe(parseInt(initialXP) - 50);
  });
});
```

**Load Testing** (k6):
```javascript
// tests/load/challenge-start.js
import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '2m', target: 50 },   // Ramp up to 50 users
    { duration: '5m', target: 50 },   // Stay at 50 users
    { duration: '2m', target: 100 },  // Ramp up to 100
    { duration: '5m', target: 100 },  // Stay at 100
    { duration: '2m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500', 'p(99)<1000'], // 95% < 500ms, 99% < 1s
    http_req_failed: ['rate<0.01'],                  // Error rate < 1%
  },
};

const BASE_URL = 'https://api-staging.securecode.academy';

export function setup() {
  // Login and get token
  const loginRes = http.post(`${BASE_URL}/api/v1/auth/login`, JSON.stringify({
    email: 'loadtest@example.com',
    password: 'LoadTest123!'
  }), {
    headers: { 'Content-Type': 'application/json' },
  });
  
  return { token: loginRes.json('access_token') };
}

export default function(data) {
  const headers = {
    'Authorization': `Bearer ${data.token}`,
    'Content-Type': 'application/json',
  };
  
  // List challenges
  let res = http.get(`${BASE_URL}/api/v1/challenges?page=1&limit=20`, { headers });
  check(res, {
    'list challenges status 200': (r) => r.status === 200,
    'list challenges has data': (r) => r.json('challenges').length > 0,
  });
  
  sleep(1);
  
  // Get challenge details
  const challengeId = res.json('challenges.0.id');
  res = http.get(`${BASE_URL}/api/v1/challenges/${challengeId}`, { headers });
  check(res, {
    'get challenge status 200': (r) => r.status === 200,
  });
  
  sleep(2);
  
  // Start challenge (heavy operation)
  res = http.post(`${BASE_URL}/api/v1/challenges/${challengeId}/start`, null, { headers });
  check(res, {
    'start challenge status 201': (r) => r.status === 201,
    'environment provisioning': (r) => r.json('environment.status') === 'provisioning',
  });
  
  sleep(5);
}
```

**Tasks**:
- [ ] Set up Playwright for E2E tests
- [ ] Write test cases for main user flows
- [ ] Set up k6 for load testing
- [ ] Run load tests on staging
- [ ] Identify and fix performance bottlenecks
- [ ] Set up automated testing in CI/CD
- [ ] Create smoke tests for deployment validation
- [ ] Document test coverage

#### Week 12: MVP Polish & Launch Prep

**Tasks**:
- [ ] UI/UX polish and accessibility improvements
- [ ] Implement error boundaries and fallbacks
- [ ] Add analytics (Mixpanel, PostHog, or Plausible)
- [ ] Set up monitoring dashboards
- [ ] Configure alerts for critical metrics
- [ ] Security audit (automated scanning + manual review)
- [ ] Performance optimization
- [ ] Documentation (user guide, API docs)
- [ ] Create onboarding flow for new users
- [ ] Beta testing with 50-100 users
- [ ] Bug fixes from beta feedback
- [ ] Prepare launch announcement
- [ ] Set up support channels

---

## 3. Phase 2: Growth Features (Months 4-6)

### Key Features to Implement

1. **Advanced Gamification**
   - Daily challenges
   - Limited-time events
   - Seasonal competitions
   - Referral system

2. **Social Features**
   - Team battles
   - Discussion forums
   - Peer code reviews
   - Mentorship matching

3. **Content Expansion**
   - 50+ intermediate challenges
   - Multiple technology tracks
   - Video tutorials
   - Interactive labs

4. **Analytics Dashboard**
   - User progress tracking
   - Skill gap analysis
   - Learning recommendations
   - Organization insights

---

## 4. Phase 3: Enterprise Features (Months 7-9)

1. **Enterprise Admin**
   - SSO (SAML, Okta)
   - Custom branding
   - User provisioning
   - Compliance reports

2. **Advanced Analytics**
   - ROI tracking
   - Security posture improvement
   - Team benchmarking
   - Custom reports

3. **Integration**
   - API for external integrations
   - Webhooks
   - CI/CD plugins
   - Slack/Teams integration

---

## 5. Deployment Checklist

### Pre-Production

- [ ] All services deployed to staging
- [ ] Load testing completed
- [ ] Security audit passed
- [ ] Backup and disaster recovery tested
- [ ] Monitoring and alerting configured
- [ ] Documentation completed
- [ ] Support runbooks created

### Production Launch

- [ ] Deploy to production (blue-green deployment)
- [ ] Smoke tests passed
- [ ] Monitoring dashboards active
- [ ] On-call rotation scheduled
- [ ] Marketing announcement ready
- [ ] Support team trained

### Post-Launch

- [ ] Monitor error rates and performance
- [ ] Gather user feedback
- [ ] Plan next iteration
- [ ] Celebrate! 🎉

---

**For questions, contact the engineering team lead.**
