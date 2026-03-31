## Challenge Service API Documentation

Base URL: `http://localhost:4003/api/v1`

All authenticated endpoints require the `Authorization` header with a valid JWT token:
```
Authorization: Bearer <token>
```

---

## Challenges

### List Challenges

Get all challenges with optional filters.

```http
GET /challenges
```

**Query Parameters:**

| Parameter | Type | Description |
|-----------|------|-------------|
| difficulty | string | Filter by difficulty: beginner, intermediate, advanced, expert |
| challengeType | string | Filter by type: flag_based, code_review, exploitation, remediation, multi_step, quiz |
| categoryId | string | Filter by category ID |
| tags | string | Comma-separated tags |
| owaspCategory | string | OWASP category filter |
| isPublished | boolean | Filter published challenges |
| isFeatured | boolean | Filter featured challenges |
| search | string | Search in title, description, tags |
| page | number | Page number (default: 1) |
| limit | number | Items per page (default: 20) |
| sortBy | string | Sort field: title, createdAt, points, difficulty, attemptCount |
| sortOrder | string | Sort order: asc, desc |

**Response:**

```json
{
  "challenges": [
    {
      "id": "uuid",
      "title": "SQL Injection Login Bypass",
      "slug": "sql-injection-login-bypass",
      "description": "...",
      "difficulty": "beginner",
      "challenge_type": "flag_based",
      "points": 100,
      "category": {
        "id": "uuid",
        "name": "SQL Injection",
        "slug": "sql-injection"
      },
      "_count": {
        "flags": 1,
        "hints": 2
      },
      "userProgress": {
        "is_completed": false,
        "completion_percentage": 0
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 50,
    "totalPages": 3
  }
}
```

### Get Featured Challenges

```http
GET /challenges/featured?limit=6
```

### Get Challenge by ID

```http
GET /challenges/:id
```

**Response:**

```json
{
  "id": "uuid",
  "title": "SQL Injection Login Bypass",
  "slug": "sql-injection-login-bypass",
  "description": "Full description...",
  "instructions": "Markdown instructions...",
  "difficulty": "beginner",
  "challenge_type": "flag_based",
  "points": 100,
  "time_limit_minutes": 30,
  "docker_image": "securecode/sql-injection:latest",
  "requires_sandbox": true,
  "category": {
    "id": "uuid",
    "name": "SQL Injection"
  },
  "flags": [
    {
      "id": "uuid",
      "name": "exploitation",
      "points": 100,
      "description": "Flag found in admin dashboard",
      "is_required": true
    }
  ],
  "hints": [
    {
      "id": "uuid",
      "order_index": 1,
      "point_cost": 10,
      "unlock_count": 42
    }
  ],
  "userProgress": {
    "is_completed": false,
    "best_score": 0,
    "total_attempts": 0
  }
}
```

### Get Challenge by Slug

```http
GET /challenges/slug/:slug
```

### Get Challenge Statistics

```http
GET /challenges/:id/statistics
```

**Response:**

```json
{
  "totalAttempts": 150,
  "completedAttempts": 75,
  "successRate": 50.0,
  "averageScore": 85,
  "averageTimeMinutes": 25,
  "totalSubmissions": 300
}
```

### Start Challenge

Start a new attempt for a challenge.

```http
POST /challenges/:id/start
```

🔒 **Requires Authentication**

**Response:**

```json
{
  "id": "uuid",
  "user_id": "uuid",
  "challenge_id": "uuid",
  "status": "in_progress",
  "total_flags": 1,
  "flags_found": 0,
  "hints_used": 0,
  "points_earned": 0,
  "started_at": "2024-01-15T10:00:00Z",
  "challenge": {
    "id": "uuid",
    "title": "SQL Injection Login Bypass",
    "requires_sandbox": true
  }
}
```

### Submit Flag

Submit a flag for validation.

```http
POST /challenges/:id/submit
```

🔒 **Requires Authentication**

**Request Body:**

```json
{
  "flagId": "uuid",
  "value": "FLAG{your_flag_here}",
  "attemptId": "uuid"
}
```

**Response:**

```json
{
  "isCorrect": true,
  "pointsEarned": 120,
  "feedback": "🎉 Correct! First blood bonus: +20 points | ⚡ Speed bonus: +10 points",
  "submission": {
    "id": "uuid",
    "status": "correct",
    "submitted_at": "2024-01-15T10:15:00Z"
  }
}
```

### Get User Submissions

Get all submissions for a challenge by the authenticated user.

```http
GET /challenges/:id/submissions
```

🔒 **Requires Authentication**

### Get Active Attempt

Get the user's current active attempt for a challenge.

```http
GET /challenges/:id/attempt
```

🔒 **Requires Authentication**

### Complete Attempt

Mark the current attempt as completed.

```http
POST /challenges/:id/complete
```

🔒 **Requires Authentication**

### Abandon Attempt

Abandon the current attempt.

```http
POST /challenges/:id/abandon
```

🔒 **Requires Authentication**

### Get Flag Completion Status

Get completion status for all flags in a challenge.

```http
GET /challenges/:id/flags/status
```

🔒 **Requires Authentication**

**Response:**

```json
[
  {
    "id": "uuid",
    "name": "exploitation",
    "points": 100,
    "isRequired": true,
    "isCompleted": true,
    "description": "Flag found in admin dashboard"
  },
  {
    "id": "uuid",
    "name": "remediation",
    "points": 50,
    "isRequired": false,
    "isCompleted": false,
    "description": "Fix the vulnerability"
  }
]
```

### Create Challenge (Admin)

```http
POST /challenges
```

🔒 **Requires Admin Authentication**

**Request Body:**

```json
{
  "title": "New Challenge",
  "slug": "new-challenge",
  "description": "Challenge description...",
  "difficulty": "intermediate",
  "challenge_type": "flag_based",
  "points": 150,
  "instructions": "Detailed instructions...",
  "category_id": "uuid",
  "tags": ["sql", "injection"],
  "docker_image": "securecode/challenge:latest",
  "requires_sandbox": true
}
```

### Update Challenge (Admin)

```http
PATCH /challenges/:id
```

🔒 **Requires Admin Authentication**

### Delete Challenge (Admin)

```http
DELETE /challenges/:id
```

🔒 **Requires Admin Authentication**

### Publish Challenge (Admin)

```http
POST /challenges/:id/publish
```

🔒 **Requires Admin Authentication**

---

## Categories

### List Categories

```http
GET /categories
```

**Response:**

```json
[
  {
    "id": "uuid",
    "name": "SQL Injection",
    "slug": "sql-injection",
    "description": "Learn SQL injection techniques...",
    "icon": "🗄️",
    "color": "#FF6B6B",
    "challenge_count": 5,
    "order_index": 1
  }
]
```

### Get Category by ID

```http
GET /categories/:id
```

### Get Category by Slug

```http
GET /categories/slug/:slug
```

### Get Category Challenges

```http
GET /categories/:id/challenges?difficulty=beginner&limit=20
```

### Get Category Statistics

```http
GET /categories/:id/statistics
```

**Response:**

```json
{
  "totalChallenges": 10,
  "totalAttempts": 500,
  "totalCompletions": 250,
  "averageCompletionRate": 50.0
}
```

### Create Category (Admin)

```http
POST /categories
```

🔒 **Requires Admin Authentication**

### Update Category (Admin)

```http
PATCH /categories/:id
```

🔒 **Requires Admin Authentication**

### Delete Category (Admin)

```http
DELETE /categories/:id
```

🔒 **Requires Admin Authentication**

---

## Hints

### Get Challenge Hints

```http
GET /hints/challenge/:challengeId
```

🔒 **Requires Authentication** (to see unlocked hints)

**Response:**

```json
[
  {
    "id": "uuid",
    "order_index": 1,
    "point_cost": 10,
    "unlock_count": 42,
    "isUnlocked": true,
    "content": "SQL comments can be made using -- or #",
    "unlockedAt": "2024-01-15T10:05:00Z"
  },
  {
    "id": "uuid",
    "order_index": 2,
    "point_cost": 20,
    "unlock_count": 28,
    "isUnlocked": false
  }
]
```

### Get Unlocked Hints

Get all hints unlocked by the user for a challenge.

```http
GET /hints/challenge/:challengeId/unlocked
```

🔒 **Requires Authentication**

### Get Next Hint to Unlock

```http
GET /hints/challenge/:challengeId/next
```

🔒 **Requires Authentication**

### Unlock Hint

```http
POST /hints/challenge/:challengeId/:hintId/unlock
```

🔒 **Requires Authentication**

**Request Body:**

```json
{
  "attemptId": "uuid"
}
```

**Response:**

```json
{
  "hint": {
    "id": "uuid",
    "content": "Try entering admin' OR '1'='1 as username",
    "point_cost": 20
  },
  "alreadyUnlocked": false,
  "pointCost": 20
}
```

### Get User Hint Statistics

```http
GET /hints/user/statistics
```

🔒 **Requires Authentication**

**Response:**

```json
{
  "totalHintsUnlocked": 15,
  "totalPointsSpent": 180
}
```

### Get Challenge Hint Statistics

```http
GET /hints/challenge/:challengeId/statistics
```

**Response:**

```json
{
  "totalHints": 3,
  "totalUnlocks": 85,
  "hints": [
    {
      "id": "uuid",
      "orderIndex": 1,
      "pointCost": 10,
      "unlockCount": 42
    }
  ]
}
```

---

## Progress & Leaderboard

### Get User Progress

Get progress for all challenges.

```http
GET /progress/user
```

🔒 **Requires Authentication**

### Get User Challenge Progress

Get progress for a specific challenge.

```http
GET /progress/challenge/:challengeId
```

🔒 **Requires Authentication**

### Get User Statistics

```http
GET /progress/user/statistics
```

🔒 **Requires Authentication**

**Response:**

```json
{
  "totalChallengesStarted": 25,
  "completedChallenges": 15,
  "completionRate": 60.0,
  "totalPoints": 2500,
  "totalTimeSpentMinutes": 750,
  "averageTimeMinutes": 50,
  "bestScores": [
    {
      "best_score": 300,
      "challenge": {
        "title": "JWT Algorithm Confusion",
        "difficulty": "advanced"
      }
    }
  ]
}
```

### Get Progress by Difficulty

```http
GET /progress/user/difficulty
```

🔒 **Requires Authentication**

**Response:**

```json
{
  "beginner": { "total": 10, "completed": 8 },
  "intermediate": { "total": 8, "completed": 5 },
  "advanced": { "total": 5, "completed": 2 },
  "expert": { "total": 2, "completed": 0 }
}
```

### Get Progress by Category

```http
GET /progress/user/category
```

🔒 **Requires Authentication**

### Get Recent Activity

```http
GET /progress/user/activity?limit=10
```

🔒 **Requires Authentication**

### Get User Attempts

```http
GET /progress/user/attempts?status=completed&limit=50
```

🔒 **Requires Authentication**

### Get User Submissions

```http
GET /progress/user/submissions?limit=20
```

🔒 **Requires Authentication**

### Get Submission Statistics

```http
GET /progress/user/submissions/statistics
```

🔒 **Requires Authentication**

**Response:**

```json
{
  "totalSubmissions": 150,
  "correctSubmissions": 75,
  "successRate": 50.0,
  "totalPoints": 2500
}
```

### Get Attempt Statistics

```http
GET /progress/user/attempts/statistics
```

🔒 **Requires Authentication**

**Response:**

```json
{
  "totalAttempts": 25,
  "completedAttempts": 15,
  "completionRate": 60.0,
  "totalPointsEarned": 2500,
  "totalTimeSpentMinutes": 750
}
```

### Get Leaderboard

```http
GET /progress/leaderboard?period=all_time&limit=100&offset=0
```

**Query Parameters:**
- `period`: all_time, weekly, monthly
- `limit`: number of entries (default: 100)
- `offset`: pagination offset (default: 0)

**Response:**

```json
{
  "leaderboard": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "username": "hacker123",
      "total_points": 5000,
      "challenges_completed": 30,
      "global_rank": 1,
      "current_streak": 7,
      "longest_streak": 15
    }
  ],
  "pagination": {
    "limit": 100,
    "offset": 0,
    "total": 250
  }
}
```

### Get User Rank

```http
GET /progress/user/rank
```

🔒 **Requires Authentication**

**Response:**

```json
{
  "globalRank": 42,
  "totalPoints": 2500,
  "weeklyPoints": 350,
  "monthlyPoints": 1200,
  "challengesCompleted": 15
}
```

### Get Top Performers by Category

```http
GET /progress/leaderboard/category/:categoryId?limit=10
```

**Response:**

```json
[
  {
    "userId": "uuid",
    "username": "sql_master",
    "categoryPoints": 850
  }
]
```

### Get Platform Statistics (Admin)

```http
GET /progress/platform/statistics
```

🔒 **Requires Admin Authentication**

**Response:**

```json
{
  "totalUsers": 500,
  "totalChallenges": 50,
  "totalCompletions": 2500,
  "totalAttempts": 5000,
  "totalSubmissions": 10000,
  "averageCompletionsPerUser": 5.0,
  "averageAttemptsPerChallenge": 100.0
}
```

---

## Error Responses

All endpoints may return the following error responses:

### 400 Bad Request

```json
{
  "success": false,
  "error": {
    "message": "Validation error message",
    "code": "VALIDATION_ERROR"
  }
}
```

### 401 Unauthorized

```json
{
  "success": false,
  "error": {
    "message": "Authentication required",
    "code": "UNAUTHORIZED"
  }
}
```

### 403 Forbidden

```json
{
  "success": false,
  "error": {
    "message": "Access denied",
    "code": "FORBIDDEN"
  }
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": {
    "message": "Resource not found",
    "code": "NOT_FOUND"
  }
}
```

### 429 Rate Limit Exceeded

```json
{
  "success": false,
  "error": {
    "message": "Too many requests from this IP, please try again later",
    "code": "RATE_LIMIT_EXCEEDED"
  }
}
```

### 500 Internal Server Error

```json
{
  "success": false,
  "error": {
    "message": "Internal server error",
    "code": "INTERNAL_ERROR"
  }
}
```

---

## Health Check

```http
GET /health
```

**Response:**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2024-01-15T10:00:00Z",
    "uptime": 3600,
    "environment": "development",
    "services": {
      "database": "healthy",
      "redis": "healthy"
    }
  }
}
```

---

## Rate Limiting

- Window: 15 minutes
- Max requests: 100 per IP
- Applies to all `/api/` routes

---

## Authentication

The Challenge Service expects JWT tokens issued by the Auth Service. Include the token in the Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Token should contain:
- `id`: User ID
- `role`: User role (user, admin)
