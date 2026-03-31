# Analytics Service API Documentation

Base URL: `http://localhost:4005/api/v1`

All authenticated endpoints require the `Authorization` header with a valid JWT token:
```
Authorization: Bearer <token>
```

---

## Analytics

### Track Event

Track a user activity or interaction.

```http
POST /events
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "eventType": "challenge_completed",
  "eventCategory": "challenge",
  "eventAction": "submit_solution",
  "resourceType": "challenge",
  "resourceId": "challenge-uuid",
  "metadata": {
    "difficulty": "intermediate",
    "category": "sql-injection",
    "xp_earned": 150,
    "time_taken": 1200,
    "hints_used": 2
  },
  "sessionId": "session-uuid",
  "durationSeconds": 1200
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "activity-uuid",
    "user_id": "user-uuid",
    "event_type": "challenge_completed",
    "event_category": "challenge",
    "timestamp": "2024-01-15T10:00:00Z"
  }
}
```

### Get User Activity

Get activity history for current or specific user.

```http
GET /activity?eventType=challenge_completed&startDate=2024-01-01&endDate=2024-01-31&limit=100&offset=0
Authorization: Bearer <token>
```

**Query Parameters:**
- `eventType`: Filter by event type
- `eventCategory`: Filter by category
- `startDate`: Start date (ISO 8601)
- `endDate`: End date (ISO 8601)
- `limit`: Items per page (default: 100)
- `offset`: Pagination offset (default: 0)

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "activity-uuid",
      "event_type": "challenge_completed",
      "event_category": "challenge",
      "resource_type": "challenge",
      "resource_id": "challenge-uuid",
      "metadata": {
        "xp_earned": 150,
        "difficulty": "intermediate"
      },
      "duration_seconds": 1200,
      "timestamp": "2024-01-15T10:00:00Z"
    }
  ],
  "pagination": {
    "total": 250,
    "limit": 100,
    "offset": 0,
    "hasMore": true
  }
}
```

### Get User Activity by ID (Admin)

```http
GET /activity/:userId
Authorization: Bearer <admin-token>
```

---

## Sessions

### Start Session

Start a new learning session.

```http
POST /sessions/start
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "sessionId": "session-uuid"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "user_id": "user-uuid",
    "session_id": "session-uuid",
    "status": "active",
    "started_at": "2024-01-15T10:00:00Z",
    "pages_viewed": 0,
    "challenges_attempted": 0,
    "challenges_completed": 0,
    "xp_earned": 0
  }
}
```

### End Session

End an active learning session.

```http
POST /sessions/:sessionId/end
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "status": "completed"
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "session_id": "session-uuid",
    "status": "completed",
    "started_at": "2024-01-15T10:00:00Z",
    "ended_at": "2024-01-15T11:30:00Z",
    "duration_minutes": 90
  }
}
```

### Update Session Activity

Update activity counters for a session.

```http
PATCH /sessions/:sessionId
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "pagesViewed": 1,
  "challengesAttempted": 1,
  "challengesCompleted": 1,
  "xpEarned": 150
}
```

**Response:**

```json
{
  "success": true,
  "data": {
    "id": "uuid",
    "session_id": "session-uuid",
    "pages_viewed": 5,
    "challenges_attempted": 3,
    "challenges_completed": 2,
    "xp_earned": 300
  }
}
```

### Get Active Sessions

Get all active sessions for current user.

```http
GET /sessions/active
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "session_id": "session-uuid",
      "status": "active",
      "started_at": "2024-01-15T10:00:00Z",
      "pages_viewed": 5,
      "challenges_completed": 2
    }
  ]
}
```

### Get Event Statistics

Get event statistics for a time period.

```http
GET /events/statistics?startDate=2024-01-01&endDate=2024-01-31&userId=user-uuid
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "total": 1250,
    "byType": [
      { "eventType": "challenge_completed", "count": 450 },
      { "eventType": "page_view", "count": 600 },
      { "eventType": "video_watched", "count": 200 }
    ],
    "byCategory": [
      { "category": "challenge", "count": 500 },
      { "category": "course", "count": 400 },
      { "category": "gamification", "count": 350 }
    ]
  }
}
```

---

## Metrics

### Get User Metrics

Get aggregated metrics for current or specific user.

```http
GET /metrics/users
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "user_id": "user-uuid",
    "total_sessions": 45,
    "total_time_minutes": 2400,
    "average_session_minutes": 53.3,
    "last_active_at": "2024-01-15T10:00:00Z",
    "challenges_attempted": 75,
    "challenges_completed": 60,
    "challenge_success_rate": 80.0,
    "average_challenge_time": 1200,
    "courses_enrolled": 5,
    "courses_completed": 2,
    "modules_completed": 25,
    "videos_watched": 40,
    "total_xp_earned": 15000,
    "current_level": 12,
    "badges_earned": 8,
    "achievements_unlocked": 15,
    "current_streak_days": 7,
    "longest_streak_days": 21,
    "total_active_days": 45,
    "xp_per_day": 333.3,
    "challenges_per_week": 9.3,
    "categories_mastered": ["sql-injection", "xss"],
    "skills_acquired": ["sql", "javascript", "security"]
  }
}
```

### Get User Metrics by ID

```http
GET /metrics/users/:userId
Authorization: Bearer <token>
```

### Update User Metrics (Admin)

Recalculate and update user metrics.

```http
POST /metrics/users/:userId/update
Authorization: Bearer <admin-token>
```

**Response:**

```json
{
  "success": true,
  "data": { /* updated metrics */ },
  "message": "User metrics updated successfully"
}
```

### Get Daily Metrics (Admin)

Get platform-wide daily metrics.

```http
GET /metrics/daily?startDate=2024-01-01&endDate=2024-01-31
Authorization: Bearer <admin-token>
```

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "date": "2024-01-15",
      "daily_active_users": 1250,
      "new_users": 45,
      "returning_users": 1205,
      "total_sessions": 2100,
      "total_time_minutes": 105000,
      "average_session_minutes": 50.0,
      "challenges_started": 3500,
      "challenges_completed": 2800,
      "courses_enrolled": 120,
      "videos_watched": 1500,
      "total_xp_earned": 280000,
      "badges_awarded": 65,
      "achievements_unlocked": 180
    }
  ]
}
```

### Update Daily Metrics (Admin)

Calculate and update daily metrics.

```http
POST /metrics/daily/update
Authorization: Bearer <admin-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "date": "2024-01-15"
}
```

### Get Challenge Metrics

Get performance metrics for a challenge.

```http
GET /metrics/challenges/:challengeId
```

**Response:**

```json
{
  "success": true,
  "data": {
    "challenge_id": "challenge-uuid",
    "total_attempts": 1250,
    "unique_users": 850,
    "completions": 780,
    "completion_rate": 62.4,
    "average_attempts": 1.6,
    "average_time_minutes": 45,
    "difficulty_rating": 3.8,
    "hints_unlocked": 450,
    "hints_per_completion": 0.58,
    "fastest_time_minutes": 12,
    "slowest_time_minutes": 180,
    "median_time_minutes": 42
  }
}
```

### Update Challenge Metrics (Admin)

```http
POST /metrics/challenges/:challengeId/update
Authorization: Bearer <admin-token>
```

### Get Top Challenges

Get top performing challenges.

```http
GET /metrics/challenges/top?limit=10&sortBy=completions
```

**Query Parameters:**
- `limit`: Number of results (default: 10)
- `sortBy`: Sort by `completions`, `attempts`, or `completion_rate` (default: completions)

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "challenge_id": "challenge-uuid",
      "total_attempts": 2500,
      "completions": 2100,
      "completion_rate": 84.0,
      "average_time_minutes": 30
    }
  ]
}
```

### Get Streak Metrics

Get streak metrics for current or specific user.

```http
GET /metrics/streaks
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "currentStreak": 7,
    "longestStreak": 21,
    "totalActiveDays": 45
  }
}
```

---

## Reporting

### Generate User Progress Report

Generate comprehensive user progress report.

```http
GET /reports/user-progress?startDate=2024-01-01&endDate=2024-01-31&save=true
Authorization: Bearer <token>
```

**Query Parameters:**
- `startDate`: Report start date
- `endDate`: Report end date
- `save`: Save report to database (true/false)

**Response:**

```json
{
  "success": true,
  "data": {
    "userId": "user-uuid",
    "period": {
      "startDate": "2024-01-01T00:00:00Z",
      "endDate": "2024-01-31T23:59:59Z"
    },
    "metrics": { /* UserMetrics object */ },
    "activitySummary": {
      "totalEvents": 1250,
      "byType": { "challenge_completed": 450, "page_view": 600 },
      "dailyActivity": { "2024-01-15": 45, "2024-01-16": 52 }
    },
    "sessionSummary": {
      "totalSessions": 30,
      "totalMinutes": 1500,
      "averageMinutes": 50,
      "statusBreakdown": { "completed": 25, "abandoned": 3, "timeout": 2 }
    },
    "challengeSummary": {
      "attempts": 60,
      "completions": 48,
      "successRate": 80.0
    },
    "xpSummary": {
      "totalEarned": 4800,
      "bySource": { "challenge": 4000, "streak": 500, "daily_login": 300 }
    },
    "recentActivities": [ /* Last 50 activities */ ]
  },
  "reportId": "report-uuid"
}
```

### Generate User Progress Report by ID (Admin)

```http
GET /reports/user-progress/:userId
Authorization: Bearer <admin-token>
```

### Generate Platform Metrics Report (Admin)

Generate platform-wide metrics report.

```http
GET /reports/platform-metrics?startDate=2024-01-01&endDate=2024-01-31&save=true
Authorization: Bearer <admin-token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "period": { "startDate": "2024-01-01", "endDate": "2024-01-31" },
    "aggregates": {
      "totalUsers": 5000,
      "totalEvents": 250000,
      "totalChallenges": 150,
      "totalCourses": 20,
      "dailyMetricsSummary": {
        "avgDailyActiveUsers": 1200,
        "totalSessions": 45000,
        "totalTimeMinutes": 2250000,
        "totalChallengesCompleted": 85000,
        "totalXpEarned": 8500000
      }
    },
    "dailyMetrics": [ /* Daily metrics array */ ],
    "topChallenges": [ /* Top 10 challenges */ ],
    "topCourses": [ /* Top 10 courses */ ]
  },
  "reportId": "report-uuid"
}
```

### Generate Challenge Analytics Report (Admin)

Generate detailed challenge analytics.

```http
GET /reports/challenge-analytics
GET /reports/challenge-analytics/:challengeId
Authorization: Bearer <admin-token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "challengeId": "challenge-uuid",
    "period": { "startDate": null, "endDate": null },
    "aggregates": {
      "totalChallenges": 150,
      "totalAttempts": 125000,
      "totalCompletions": 95000,
      "avgCompletionRate": 76.0,
      "avgTimeMinutes": 42
    },
    "challengeMetrics": [ /* All challenge metrics */ ],
    "difficultyDistribution": {
      "beginner": 35000,
      "intermediate": 50000,
      "advanced": 30000,
      "expert": 10000
    },
    "categoryDistribution": {
      "sql-injection": 25000,
      "xss": 20000,
      "auth": 18000
    },
    "topChallenges": [ /* Top 20 */ ],
    "strugglingChallenges": [ /* Bottom 10 by completion rate */ ]
  }
}
```

### Generate Retention Report (Admin)

Generate cohort retention analysis.

```http
GET /reports/retention?save=true
Authorization: Bearer <admin-token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "cohorts": [
      {
        "cohort_name": "2024-01-W1",
        "cohort_start_date": "2024-01-01",
        "initial_users": 250,
        "day_1_retention": 85.2,
        "day_7_retention": 62.4,
        "day_14_retention": 48.8,
        "day_30_retention": 35.6,
        "day_60_retention": 28.4,
        "day_90_retention": 22.0,
        "average_sessions_per_user": 12.5,
        "average_xp_per_user": 3500.0
      }
    ],
    "avgRetention": {
      "day1": 83.5,
      "day7": 60.2,
      "day14": 46.8,
      "day30": 33.2,
      "day60": 26.5,
      "day90": 20.8
    },
    "totalCohorts": 12,
    "totalUsers": 3000
  }
}
```

### List Reports

List saved reports.

```http
GET /reports?reportType=user_progress&limit=50&offset=0
Authorization: Bearer <token>
```

**Query Parameters:**
- `reportType`: Filter by report type
- `limit`: Items per page (default: 50)
- `offset`: Pagination offset

**Response:**

```json
{
  "success": true,
  "data": [
    {
      "id": "report-uuid",
      "name": "User Progress Report",
      "description": "Comprehensive user progress",
      "report_type": "user_progress",
      "filters": { "startDate": "2024-01-01", "endDate": "2024-01-31" },
      "summary": null,
      "generated_by": "user-uuid",
      "generated_at": "2024-01-31T10:00:00Z",
      "file_url": null,
      "file_format": null
    }
  ],
  "pagination": {
    "total": 45,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  }
}
```

### Get Report by ID

```http
GET /reports/:reportId
Authorization: Bearer <token>
```

### Export Report

Export a saved report to file.

```http
POST /reports/:reportId/export?format=csv
Authorization: Bearer <token>
```

**Query Parameters:**
- `format`: Export format (`csv` or `json`, default: json)

**Response:**

```json
{
  "success": true,
  "data": {
    "filePath": "/tmp/exports/report_User_Progress_Report_1642243200000.json",
    "format": "json",
    "reportId": "report-uuid"
  }
}
```

---

## Export

### Export User Activities

Export user activities to CSV.

```http
POST /export/activities?startDate=2024-01-01&endDate=2024-01-31&limit=10000
Authorization: Bearer <token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "filePath": "/tmp/exports/user_activities_user-uuid_1642243200000.csv",
    "recordCount": 1250,
    "format": "csv"
  }
}
```

### Export User Activities by ID (Admin)

```http
POST /export/activities/:userId
Authorization: Bearer <admin-token>
```

### Export User Metrics (Admin)

Export all user metrics.

```http
POST /export/user-metrics?format=csv
Authorization: Bearer <admin-token>
```

**Response:**

```json
{
  "success": true,
  "data": {
    "filePath": "/tmp/exports/user_metrics_1642243200000.csv",
    "recordCount": 5000,
    "format": "csv"
  }
}
```

### Export Daily Metrics (Admin)

Export daily platform metrics.

```http
POST /export/daily-metrics?startDate=2024-01-01&endDate=2024-01-31&format=csv
Authorization: Bearer <admin-token>
```

### Export Challenge Metrics (Admin)

Export all challenge metrics.

```http
POST /export/challenge-metrics?format=csv
Authorization: Bearer <admin-token>
```

### Export Learning Sessions

Export learning session data.

```http
POST /export/sessions?userId=user-uuid&startDate=2024-01-01&endDate=2024-01-31&format=csv
Authorization: Bearer <token>
```

### Export Custom Data (Admin)

Export custom data array.

```http
POST /export/custom
Authorization: Bearer <admin-token>
Content-Type: application/json
```

**Request Body:**

```json
{
  "data": [
    { "field1": "value1", "field2": "value2" },
    { "field1": "value3", "field2": "value4" }
  ],
  "filename": "custom_export",
  "format": "csv"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "success": false,
  "error": {
    "message": "Start date and end date are required",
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
    "message": "Not authorized to view this user's data",
    "code": "FORBIDDEN"
  }
}
```

### 404 Not Found

```json
{
  "success": false,
  "error": {
    "message": "Report not found",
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
    "service": "analytics-service",
    "version": "1.0.0"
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
- `sub`: User ID
- `email`: User email
- `role`: User role (user, admin)
