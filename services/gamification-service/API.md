# Gamification Service API Documentation

Base URL: `http://localhost:4004/api/v1`

All authenticated endpoints require the `Authorization` header with a valid JWT token:
```
Authorization: Bearer <token>
```

---

## Profile

### Get User Gamification Profile

Get complete gamification profile including XP, level, badges, achievements, and streaks.

```http
GET /profile
Authorization: Bearer <token>
```

**Response:**

```json
{
  "userProgress": {
    "id": "uuid",
    "user_id": "uuid",
    "total_xp": 5250,
    "current_level": 10,
    "xp_to_next_level": 750,
    "level_title": "Senior Developer",
    "challenges_completed": 25,
    "challenges_attempted": 30,
    "total_points_earned": 3500,
    "current_streak_days": 7,
    "longest_streak_days": 14,
    "last_activity_date": "2024-01-15T00:00:00Z"
  },
  "badges": [
    {
      "id": "uuid",
      "slug": "week-streak",
      "name": "7-Day Streak",
      "icon": "🔥",
      "rarity": "uncommon",
      "earnedAt": "2024-01-15T10:30:00Z"
    }
  ],
  "achievements": [
    {
      "id": "uuid",
      "slug": "challenge-enthusiast",
      "name": "Challenge Enthusiast",
      "type": "count",
      "rarity": "common",
      "progress_percentage": 100,
      "is_completed": true,
      "completed_at": "2024-01-14T15:00:00Z"
    }
  ],
  "streak": {
    "currentStreak": 7,
    "longestStreak": 14,
    "lastActivityDate": "2024-01-15T00:00:00Z",
    "isActiveToday": true
  },
  "unreadNotifications": 3
}
```

### Get User Profile by ID (Admin)

```http
GET /profile/:userId
Authorization: Bearer <token>
```

---

## XP System

### Award XP (Internal/Admin)

Award XP to a user. Called by other services when users complete challenges.

```http
POST /xp/award
Authorization: Bearer <admin-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "userId": "uuid",
  "amount": 100,
  "sourceType": "challenge_completed",
  "sourceId": "challenge-uuid",
  "description": "Completed SQL Injection challenge",
  "multiplier": 1.5,
  "bonusAmount": 20
}
```

**Response:**

```json
{
  "transaction": {
    "id": "uuid",
    "user_id": "uuid",
    "amount": 170,
    "source_type": "challenge_completed",
    "source_id": "challenge-uuid",
    "description": "Completed SQL Injection challenge",
    "multiplier": 1.5,
    "bonus_amount": 20,
    "created_at": "2024-01-15T10:00:00Z"
  },
  "userProgress": {
    "total_xp": 5420,
    "current_level": 10,
    "level_title": "Senior Developer"
  },
  "didLevelUp": false,
  "newLevel": 10,
  "levelTitle": "Senior Developer"
}
```

### Get XP History

Get user's XP transaction history.

```http
GET /xp/history?limit=50&offset=0
Authorization: Bearer <token>
```

**Response:**

```json
{
  "transactions": [
    {
      "id": "uuid",
      "amount": 170,
      "source_type": "challenge_completed",
      "description": "Completed SQL Injection challenge",
      "multiplier": 1.5,
      "bonus_amount": 20,
      "created_at": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 125
  }
}
```

### Award Daily Login XP

Award daily login bonus XP. Call this once per day per user.

```http
POST /xp/daily-login
Authorization: Bearer <token>
```

**Response:**

```json
{
  "awarded": true,
  "transaction": {
    "amount": 10,
    "description": "Daily login bonus"
  },
  "userProgress": {
    "total_xp": 5260,
    "current_level": 10
  }
}
```

Or if already awarded today:

```json
{
  "awarded": false,
  "message": "Already awarded today"
}
```

### Get XP Statistics

Get detailed XP statistics for the current user.

```http
GET /xp/statistics
Authorization: Bearer <token>
```

**Response:**

```json
{
  "currentXP": 5250,
  "currentLevel": 10,
  "xpToNextLevel": 750,
  "totalEarned": 5500,
  "totalSpent": 250,
  "netXP": 5250,
  "sourceBreakdown": {
    "challenge_completed": 4800,
    "daily_login": 200,
    "streak_bonus": 350,
    "hint_unlock": -250
  },
  "transactionCount": 125
}
```

### Get XP Leaderboard

Get top users by total XP.

```http
GET /xp/leaderboard?limit=100&offset=0
```

**Response:**

```json
[
  {
    "rank": 1,
    "userId": "uuid",
    "totalXP": 50000,
    "level": 15,
    "levelTitle": "Security Champion"
  },
  {
    "rank": 2,
    "userId": "uuid",
    "totalXP": 45000,
    "level": 14,
    "levelTitle": "Senior Developer"
  }
]
```

---

## Badges

### List All Badges

Get all badge definitions with optional filters.

```http
GET /badges?rarity=rare&limit=100&offset=0
Authorization: Bearer <token> (optional)
```

**Query Parameters:**
- `rarity`: Filter by rarity (common, uncommon, rare, epic, legendary)
- `isSecret`: Filter by secret status (true/false)
- `limit`: Items per page (default: 100)
- `offset`: Pagination offset (default: 0)

**Response:**

```json
{
  "badges": [
    {
      "id": "uuid",
      "slug": "sql-master",
      "name": "SQL Master",
      "description": "Complete all SQL injection challenges",
      "icon": "🗄️",
      "rarity": "rare",
      "points": 300,
      "times_earned": 42,
      "is_secret": false,
      "isEarned": true
    }
  ],
  "pagination": {
    "limit": 100,
    "offset": 0,
    "total": 12
  }
}
```

### Get Badge by ID

```http
GET /badges/:id
Authorization: Bearer <token> (optional)
```

**Response:**

```json
{
  "id": "uuid",
  "slug": "sql-master",
  "name": "SQL Master",
  "description": "Complete all SQL injection challenges",
  "icon": "🗄️",
  "image_url": null,
  "rarity": "rare",
  "points": 300,
  "criteria": {
    "type": "category_completion",
    "category": "sql-injection"
  },
  "times_earned": 42,
  "is_secret": false,
  "isEarned": true,
  "earnedAt": "2024-01-10T14:30:00Z"
}
```

### Get User's Badges

Get all badges earned by the current user.

```http
GET /badges/user
Authorization: Bearer <token>
```

**Response:**

```json
[
  {
    "id": "uuid",
    "slug": "first-challenge",
    "name": "First Steps",
    "description": "Complete your first challenge",
    "icon": "🎯",
    "rarity": "common",
    "points": 50,
    "earnedAt": "2024-01-01T10:00:00Z"
  }
]
```

### Create Badge (Admin)

```http
POST /badges
Authorization: Bearer <admin-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "slug": "custom-badge",
  "name": "Custom Badge",
  "description": "Custom achievement",
  "icon": "⭐",
  "rarity": "rare",
  "points": 200,
  "criteria": {
    "type": "challenges_completed",
    "count": 25
  },
  "isSecret": false,
  "displayOrder": 50
}
```

### Update Badge (Admin)

```http
PATCH /badges/:id
Authorization: Bearer <admin-token>
```

### Delete Badge (Admin)

```http
DELETE /badges/:id
Authorization: Bearer <admin-token>
```

### Get Badge Statistics

```http
GET /badges/statistics
```

**Response:**

```json
{
  "totalBadges": 12,
  "totalAwarded": 456,
  "byRarity": [
    { "rarity": "common", "_count": { "id": 3 } },
    { "rarity": "rare", "_count": { "id": 4 } }
  ]
}
```

---

## Achievements

### List All Achievements

```http
GET /achievements?type=count&category=Challenges&limit=100
Authorization: Bearer <token> (optional)
```

**Query Parameters:**
- `type`: count, streak, performance, category_completion, skill_mastery, social, special
- `rarity`: common, uncommon, rare, epic, legendary
- `category`: Achievement category
- `limit`, `offset`: Pagination

**Response:**

```json
{
  "achievements": [
    {
      "id": "uuid",
      "slug": "challenge-master",
      "name": "Challenge Master",
      "description": "Complete 100 challenges",
      "icon": "🎯",
      "type": "count",
      "rarity": "epic",
      "points": 1000,
      "criteria": {
        "type": "challenges_completed",
        "count": 100
      },
      "category": "Challenges",
      "userProgress": {
        "progress_percentage": 25,
        "progress_current": 25,
        "progress_target": 100,
        "is_completed": false
      }
    }
  ],
  "pagination": {
    "limit": 100,
    "offset": 0,
    "total": 16
  }
}
```

### Get Achievement by ID

```http
GET /achievements/:id
Authorization: Bearer <token> (optional)
```

### Get User's Achievements

```http
GET /achievements/user?includeIncomplete=true
Authorization: Bearer <token>
```

**Query Parameters:**
- `includeIncomplete`: Include in-progress achievements (default: false)

**Response:**

```json
[
  {
    "id": "uuid",
    "user_id": "uuid",
    "achievement_id": "uuid",
    "progress_percentage": 100,
    "progress_current": 10,
    "progress_target": 10,
    "is_completed": true,
    "completed_at": "2024-01-14T15:00:00Z",
    "achievement": {
      "slug": "challenge-enthusiast",
      "name": "Challenge Enthusiast",
      "icon": "🎯",
      "type": "count",
      "rarity": "common",
      "points": 100
    }
  }
]
```

### Get User Achievement Summary

```http
GET /achievements/user/summary
Authorization: Bearer <token>
```

**Response:**

```json
{
  "total": 16,
  "completed": 4,
  "inProgress": 8,
  "notStarted": 4,
  "completionRate": 25.0
}
```

### Track Achievement Progress

Update progress for an achievement.

```http
POST /achievements/:achievementId/track
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "count": 1
}
```

**Response:**

```json
{
  "completed": false,
  "userAchievement": {
    "progress_percentage": 30,
    "progress_current": 3,
    "progress_target": 10
  },
  "progress": {
    "current": 3,
    "target": 10
  }
}
```

### Create Achievement (Admin)

```http
POST /achievements
Authorization: Bearer <admin-token>
```

---

## Leaderboards

### Get Leaderboard

```http
GET /leaderboard?period=weekly&limit=100&offset=0
```

**Query Parameters:**
- `period`: daily, weekly, monthly, all_time
- `limit`: Items per page (default: 100)
- `offset`: Pagination offset

**Response:**

```json
{
  "entries": [
    {
      "rank": 1,
      "userId": "uuid",
      "username": "hacker123",
      "score": 50000,
      "challengesCompleted": 100,
      "totalXp": 50000,
      "streakDays": 30
    }
  ],
  "total": 250
}
```

### Get User Rank

Get current user's rank in leaderboard.

```http
GET /leaderboard/rank?period=all_time
Authorization: Bearer <token>
```

**Response:**

```json
{
  "rank": 42,
  "score": 15000,
  "percentile": 83
}
```

### Get Streak Leaderboard

```http
GET /leaderboard/streaks?limit=100
```

**Response:**

```json
[
  {
    "rank": 1,
    "userId": "uuid",
    "currentStreak": 365,
    "longestStreak": 365,
    "lastActivity": "2024-01-15T00:00:00Z"
  }
]
```

---

## Streaks

### Get User Streak

```http
GET /streaks
Authorization: Bearer <token>
```

**Response:**

```json
{
  "currentStreak": 7,
  "longestStreak": 14,
  "lastActivityDate": "2024-01-15T00:00:00Z",
  "isActiveToday": true
}
```

### Update Activity

Update user's daily activity and streak.

```http
POST /streaks/activity
Authorization: Bearer <token>
```

**Response:**

```json
{
  "updated": true,
  "streak": 8,
  "longestStreak": 14,
  "streakIncreased": true,
  "bonusXP": 40
}
```

---

## Notifications

### Get Notifications

```http
GET /notifications?isRead=false&type=level_up&limit=50&offset=0
Authorization: Bearer <token>
```

**Query Parameters:**
- `isRead`: Filter by read status (true/false)
- `type`: level_up, badge_earned, achievement_unlocked, streak_milestone, leaderboard_rank, xp_bonus
- `limit`, `offset`: Pagination

**Response:**

```json
{
  "notifications": [
    {
      "id": "uuid",
      "type": "level_up",
      "title": "Level Up! You're now Level 10",
      "message": "Congratulations! You've reached Senior Developer!",
      "metadata": {
        "level": 10,
        "levelTitle": "Senior Developer"
      },
      "action_url": "/profile",
      "is_read": false,
      "created_at": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "limit": 50,
    "offset": 0,
    "total": 25
  },
  "unreadCount": 8
}
```

### Get Unread Count

```http
GET /notifications/unread-count
Authorization: Bearer <token>
```

**Response:**

```json
{
  "count": 8
}
```

### Mark Notification as Read

```http
PATCH /notifications/:id/read
Authorization: Bearer <token>
```

### Mark All as Read

```http
POST /notifications/mark-all-read
Authorization: Bearer <token>
```

**Response:**

```json
{
  "count": 8
}
```

### Delete Notification

```http
DELETE /notifications/:id
Authorization: Bearer <token>
```

---

## Integration Examples

### Challenge Completion Flow

When a user completes a challenge in the Challenge Service:

```typescript
// 1. Calculate XP with bonuses
const xpCalc = calculateChallengeXP(
  basePoints: 100,
  difficulty: 'intermediate',
  speedBonus: true,
  firstAttempt: true
);

// 2. Award XP
await fetch('http://localhost:4004/api/v1/xp/award', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${serviceToken}` },
  body: JSON.stringify({
    userId: user.id,
    amount: xpCalc.baseXP,
    sourceType: 'challenge_completed',
    sourceId: challenge.id,
    description: `Completed ${challenge.title}`,
    multiplier: xpCalc.multiplier,
    bonusAmount: xpCalc.bonusXP
  })
});

// 3. Track achievement progress
await fetch(`http://localhost:4004/api/v1/achievements/${achievementId}/track`, {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${user.token}` },
  body: JSON.stringify({ count: 1 })
});

// 4. Update streak
await fetch('http://localhost:4004/api/v1/streaks/activity', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${user.token}` }
});
```

### Daily Login Flow

```typescript
// Call when user logs in
const response = await fetch('http://localhost:4004/api/v1/xp/daily-login', {
  method: 'POST',
  headers: { 'Authorization': `Bearer ${token}` }
});

const result = await response.json();
if (result.awarded) {
  console.log(`Awarded ${result.transaction.amount} XP`);
}
```

### Profile Page Data

```typescript
// Fetch complete gamification profile
const profile = await fetch('http://localhost:4004/api/v1/profile', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// Display:
// - Current level and XP progress
// - Recent badges
// - Achievement progress
// - Streak status
// - Unread notifications
```

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": {
    "message": "Missing required fields",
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

### 404 Not Found

```json
{
  "success": false,
  "error": {
    "message": "Badge not found",
    "code": "NOT_FOUND"
  }
}
```

### 429 Rate Limit

```json
{
  "success": false,
  "error": {
    "message": "Too many requests from this IP, please try again later",
    "code": "RATE_LIMIT_EXCEEDED"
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

The service expects JWT tokens issued by the Auth Service. Include the token in the Authorization header:

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Token should contain:
- `id`: User ID
- `role`: User role (user, admin)
