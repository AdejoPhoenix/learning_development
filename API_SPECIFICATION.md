# SecureCode Academy - API Specification

**Version**: v1  
**Base URL**: `https://api.securecode.academy/v1`  
**Authentication**: Bearer Token (JWT)

---

## Authentication

All API requests (except `/auth/register`, `/auth/login`) require authentication via JWT token in the Authorization header:

```
Authorization: Bearer <jwt_token>
```

---

## API Endpoints

### Authentication Service

#### Register User
```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "username": "johndoe",
  "password": "SecureP@ssw0rd!",
  "organization_code": "ACME-2024" // optional
}

Response 201:
{
  "user_id": "uuid-123",
  "email": "user@example.com",
  "username": "johndoe",
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc...",
  "expires_in": 3600
}
```

#### Login
```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecureP@ssw0rd!"
}

Response 200:
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc...",
  "expires_in": 3600,
  "user": {
    "id": "uuid-123",
    "email": "user@example.com",
    "username": "johndoe",
    "role": "learner"
  }
}
```

#### SSO Login
```http
POST /auth/sso/{provider}
Provider: google | github | microsoft | okta

{
  "code": "oauth_authorization_code",
  "redirect_uri": "https://app.securecode.academy/callback"
}

Response 200:
{
  "access_token": "eyJhbGc...",
  "refresh_token": "eyJhbGc...",
  "user": { ... }
}
```

---

### Content Service

#### List Courses
```http
GET /content/courses?page=1&limit=20&difficulty=intermediate&technology=javascript

Response 200:
{
  "courses": [
    {
      "id": "uuid-course-1",
      "title": "Secure JavaScript Development",
      "description": "Learn to write secure JavaScript code",
      "difficulty": "intermediate",
      "technology_stack": "javascript",
      "estimated_hours": 10,
      "modules_count": 8,
      "enrollment_count": 1234,
      "rating": 4.7,
      "thumbnail_url": "https://cdn.securecode.academy/courses/js-secure.jpg"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 45,
    "total_pages": 3
  }
}
```

#### Get Course Details
```http
GET /content/courses/{course_id}

Response 200:
{
  "id": "uuid-course-1",
  "title": "Secure JavaScript Development",
  "description": "...",
  "difficulty": "intermediate",
  "modules": [
    {
      "id": "uuid-module-1",
      "title": "Introduction to XSS",
      "order_index": 1,
      "duration_minutes": 45,
      "content_type": "video",
      "is_completed": false
    },
    {
      "id": "uuid-module-2",
      "title": "XSS Prevention Challenge",
      "order_index": 2,
      "duration_minutes": 60,
      "content_type": "challenge",
      "challenge_id": "uuid-challenge-1",
      "is_completed": false
    }
  ],
  "user_progress": {
    "completed_modules": 0,
    "completion_percentage": 0,
    "started_at": null
  }
}
```

#### Enroll in Course
```http
POST /content/courses/{course_id}/enroll

Response 201:
{
  "enrollment_id": "uuid-enrollment-1",
  "course_id": "uuid-course-1",
  "enrolled_at": "2026-03-31T10:00:00Z",
  "status": "active"
}
```

---

### Challenge Service

#### List Challenges
```http
GET /challenges?category=injection&difficulty=intermediate&technology=nodejs&page=1

Response 200:
{
  "challenges": [
    {
      "id": "uuid-challenge-1",
      "title": "SQL Injection in Authentication",
      "description": "Find and exploit SQL injection vulnerability",
      "difficulty": "intermediate",
      "category": "injection",
      "owasp_category": "A03:2021-Injection",
      "technology": "nodejs",
      "points": 500,
      "estimated_time_minutes": 45,
      "completion_rate": 0.68,
      "attempts_count": 1234,
      "success_count": 840,
      "tags": ["sql-injection", "authentication", "owasp-top-10"],
      "is_completed": false,
      "user_best_score": null
    }
  ],
  "filters": {
    "categories": ["injection", "xss", "broken-auth", ...],
    "difficulties": ["beginner", "intermediate", "advanced"],
    "technologies": ["nodejs", "python", "java", ...]
  },
  "pagination": { ... }
}
```

#### Get Challenge Details
```http
GET /challenges/{challenge_id}

Response 200:
{
  "id": "uuid-challenge-1",
  "title": "SQL Injection in Authentication",
  "description": "Your task is to...",
  "difficulty": "intermediate",
  "category": "injection",
  "points": 500,
  "time_limit_minutes": 60,
  
  "learning_objectives": [
    "Identify SQL injection vulnerabilities",
    "Exploit SQL injection to bypass authentication",
    "Understand parameterized queries"
  ],
  
  "prerequisites": [
    {
      "challenge_id": "uuid-prerequisite-1",
      "title": "Introduction to SQL Injection"
    }
  ],
  
  "hints": [
    {
      "order": 1,
      "cost_xp": 50,
      "text": "Look at how user input is used in the login query"
    },
    {
      "order": 2,
      "cost_xp": 100,
      "text": "Try using SQL comments to bypass the password check"
    }
  ],
  
  "resources": [
    {
      "title": "OWASP SQL Injection Guide",
      "url": "https://owasp.org/...",
      "type": "documentation"
    }
  ],
  
  "user_stats": {
    "attempts": 2,
    "best_score": 450,
    "completion_status": "in_progress",
    "time_spent_minutes": 35
  }
}
```

#### Start Challenge
```http
POST /challenges/{challenge_id}/start

Response 201:
{
  "attempt_id": "uuid-attempt-1",
  "challenge_id": "uuid-challenge-1",
  "environment": {
    "status": "provisioning", // provisioning | ready | failed
    "url": "https://sandbox-abc123.securecode.io",
    "credentials": {
      "username": "user",
      "password": "temp-pass-abc123"
    },
    "expires_at": "2026-03-31T12:00:00Z"
  },
  "started_at": "2026-03-31T10:00:00Z",
  "time_limit_minutes": 60
}
```

#### Get Challenge Environment Status
```http
GET /challenges/{challenge_id}/environment/{attempt_id}

Response 200:
{
  "status": "ready",
  "url": "https://sandbox-abc123.securecode.io",
  "uptime_seconds": 456,
  "remaining_time_minutes": 52
}
```

#### Submit Solution
```http
POST /challenges/{challenge_id}/submit
Content-Type: application/json

{
  "attempt_id": "uuid-attempt-1",
  "solution_type": "exploitation", // exploitation | remediation | both
  "answers": {
    "flag": "SECURECODE{sql_1nj3ct10n_found}",
    "vulnerability_location": "server.js:45",
    "remediation_code": "const query = 'SELECT * FROM users WHERE id = ?';\ndb.query(query, [userId]);"
  }
}

Response 200:
{
  "correct": true,
  "score": 500,
  "breakdown": {
    "exploitation": {
      "correct": true,
      "points": 300
    },
    "remediation": {
      "correct": true,
      "points": 200
    }
  },
  "time_taken_seconds": 1234,
  "performance_rank": "top 15%",
  "xp_earned": 500,
  "bonus_xp": 50, // speed bonus
  "badges_earned": [
    {
      "id": "first-sql-injection",
      "name": "SQL Slayer",
      "icon": "shield-check"
    }
  ],
  "feedback": "Excellent work! You correctly identified the SQL injection...",
  "next_recommended_challenge": {
    "id": "uuid-challenge-2",
    "title": "Blind SQL Injection"
  }
}
```

#### Get Hint
```http
POST /challenges/{challenge_id}/hints/{hint_number}

Response 200:
{
  "hint_number": 1,
  "text": "Look at how user input is used in the login query",
  "xp_cost": 50,
  "remaining_xp": 1450
}
```

#### Stop Challenge
```http
DELETE /challenges/{challenge_id}/environment/{attempt_id}

Response 204: No Content
```

---

### Gamification Service

#### Get User Profile
```http
GET /gamification/profile/{user_id}

Response 200:
{
  "user_id": "uuid-123",
  "username": "johndoe",
  "level": 5,
  "current_xp": 2500,
  "xp_to_next_level": 500,
  "total_xp": 2500,
  "title": "Senior Developer",
  "
_completed": 15,
  "challenges_attempted": 18,
  "success_rate": 0.83,
  
  "streaks": {
    "current_streak_days": 7,
    "longest_streak_days": 21,
    "last_activity_date": "2026-03-31"
  },
  
  "badges": [
    {
      "id": "owasp-beginner",
      "name": "OWASP Novice",
      "description": "Complete 5 OWASP Top 10 challenges",
      "icon": "shield",
      "rarity": "common",
      "earned_at": "2026-03-20T10:00:00Z"
    }
  ],
  
  "skill_levels": {
    "injection": 8,
    "xss": 6,
    "broken_auth": 7,
    "data_exposure": 5
  }
}
```

#### Get Leaderboard
```http
GET /gamification/leaderboard?period=monthly&category=all&limit=100

Response 200:
{
  "period": "monthly",
  "period_start": "2026-03-01",
  "period_end": "2026-03-31",
  "leaderboard": [
    {
      "rank": 1,
      "user_id": "uuid-456",
      "username": "security_ninja",
      "score": 5420,
      "challenges_completed": 24,
      "level": 8,
      "avatar_url": "https://cdn.securecode.academy/avatars/..."
    },
    {
      "rank": 2,
      "user_id": "uuid-123",
      "username": "johndoe",
      "score": 4850,
      "challenges_completed": 21,
      "level": 5
    }
  ],
  "user_position": {
    "rank": 15,
    "score": 2500
  }
}
```

#### Get Achievements
```http
GET /gamification/achievements?filter=available

Response 200:
{
  "achievements": [
    {
      "id": "owasp-master",
      "name": "OWASP Master",
      "description": "Complete all OWASP Top 10 challenges",
      "icon": "trophy",
      "rarity": "legendary",
      "xp_reward": 1000,
      "status": "locked",
      "progress": {
        "current": 8,
        "required": 10,
        "percentage": 80
      }
    },
    {
      "id": "speed-demon",
      "name": "Speed Demon",
      "description": "Complete 10 challenges in top 10% time",
      "icon": "lightning",
      "rarity": "rare",
      "xp_reward": 500,
      "status": "in_progress",
      "progress": {
        "current": 7,
        "required": 10,
        "percentage": 70
      }
    }
  ]
}
```

---

### Analytics Service

#### Get User Progress
```http
GET /analytics/user/{user_id}/progress

Response 200:
{
  "user_id": "uuid-123",
  "overall_progress": {
    "total_challenges": 150,
    "completed_challenges": 15,
    "in_progress": 3,
    "completion_percentage": 10
  },
  
  "category_breakdown": [
    {
      "category": "injection",
      "total": 25,
      "completed": 5,
      "mastery_level": "intermediate",
      "average_score": 85
    }
  ],
  
  "learning_velocity": {
    "challenges_per_week": 2.5,
    "xp_per_week": 450,
    "trend": "increasing"
  },
  
  "skill_matrix": {
    "injection": {
      "level": 8,
      "proficiency": "advanced",
      "recent_trend": "improving"
    },
    "xss": {
      "level": 6,
      "proficiency": "intermediate",
      "recent_trend": "stable"
    }
  },
  
  "recommendations": [
    {
      "type": "skill_gap",
      "message": "Focus on 'Broken Authentication' to improve overall security knowledge",
      "suggested_challenges": ["uuid-challenge-x", "uuid-challenge-y"]
    }
  ]
}
```

#### Get Organization Dashboard
```http
GET /analytics/organization/{org_id}/dashboard

Response 200:
{
  "organization_id": "uuid-org-1",
  "period": "last_30_days",
  
  "summary": {
    "total_users": 150,
    "active_users": 98,
    "challenges_completed": 1240,
    "average_completion_rate": 0.72
  },
  
  "team_proficiency": {
    "overall_score": 7.2,
    "by_category": {
      "injection": 8.1,
      "xss": 7.5,
      "broken_auth": 6.8
    }
  },
  
  "at_risk_users": [
    {
      "user_id": "uuid-789",
      "username": "user789",
      "reason": "No activity in 14 days",
      "last_active": "2026-03-17"
    }
  ],
  
  "skill_gaps": [
    {
      "category": "cryptographic_failures",
      "team_average": 4.2,
      "recommended_actions": "Assign cryptography fundamentals course"
    }
  ],
  
  "top_performers": [
    {
      "user_id": "uuid-456",
      "username": "security_ninja",
      "xp": 5420,
      "rank": 1
    }
  ]
}
```

---

### Social Service

#### List Teams
```http
GET /social/teams?organization_id=uuid-org-1

Response 200:
{
  "teams": [
    {
      "id": "uuid-team-1",
      "name": "Red Team",
      "member_count": 12,
      "total_xp": 15420,
      "rank": 1,
      "captain": {
        "user_id": "uuid-456",
        "username": "security_ninja"
      }
    }
  ]
}
```

#### Create Team
```http
POST /social/teams
Content-Type: application/json

{
  "name": "Red Team",
  "description": "Offensive security specialists",
  "organization_id": "uuid-org-1",
  "is_public": true
}

Response 201:
{
  "id": "uuid-team-1",
  "name": "Red Team",
  "captain_user_id": "uuid-123",
  "created_at": "2026-03-31T10:00:00Z",
  "join_code": "RED-2024-ABCD"
}
```

#### Join Team
```http
POST /social/teams/{team_id}/join
Content-Type: application/json

{
  "join_code": "RED-2024-ABCD" // optional if public team
}

Response 200:
{
  "team_id": "uuid-team-1",
  "user_id": "uuid-123",
  "role": "member",
  "joined_at": "2026-03-31T10:00:00Z"
}
```

#### Get Discussion Forum
```http
GET /social/forums/{challenge_id}/posts?page=1&sort=top

Response 200:
{
  "challenge_id": "uuid-challenge-1",
  "posts": [
    {
      "id": "uuid-post-1",
      "user_id": "uuid-456",
      "username": "security_ninja",
      "content": "Great challenge! Here's a hint without spoilers...",
      "upvotes": 15,
      "downvotes": 1,
      "is_solution": false,
      "created_at": "2026-03-30T14:00:00Z",
      "replies_count": 3
    }
  ]
}
```

#### Create Post
```http
POST /social/forums/{challenge_id}/posts
Content-Type: application/json

{
  "content": "I'm stuck on this part...",
  "parent_post_id": null // or uuid for reply
}

Response 201:
{
  "id": "uuid-post-2",
  "challenge_id": "uuid-challenge-1",
  "user_id": "uuid-123",
  "content": "I'm stuck on this part...",
  "created_at": "2026-03-31T10:00:00Z"
}
```

---

## Error Responses

All errors follow this format:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request parameters",
    "details": [
      {
        "field": "email",
        "message": "Email format is invalid"
      }
    ],
    "request_id": "req-abc123"
  }
}
```

### HTTP Status Codes

- `200 OK` - Success
- `201 Created` - Resource created
- `204 No Content` - Success with no response body
- `400 Bad Request` - Invalid request
- `401 Unauthorized` - Authentication required
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `409 Conflict` - Resource conflict
- `422 Unprocessable Entity` - Validation error
- `429 Too Many Requests` - Rate limit exceeded
- `500 Internal Server Error` - Server error
- `503 Service Unavailable` - Service temporarily unavailable

### Error Codes

- `AUTHENTICATION_FAILED` - Invalid credentials
- `TOKEN_EXPIRED` - JWT token expired
- `INSUFFICIENT_PERMISSIONS` - User lacks required permissions
- `VALIDATION_ERROR` - Request validation failed
- `RESOURCE_NOT_FOUND` - Requested resource not found
- `RATE_LIMIT_EXCEEDED` - Too many requests
- `CHALLENGE_ALREADY_STARTED` - Challenge environment already active
- `INSUFFICIENT_XP` - Not enough XP for action
- `ENVIRONMENT_PROVISIONING_FAILED` - Failed to create sandbox

---

## Rate Limiting

- **Default**: 1000 requests per hour per user
- **Challenge Start**: 10 per hour per user
- **Submission**: 100 per hour per user

Rate limit headers:
```
X-RateLimit-Limit: 1000
X-RateLimit-Remaining: 995
X-RateLimit-Reset: 1648728000
```

---

## Pagination

All list endpoints support pagination:

```
GET /challenges?page=1&limit=20

Response headers:
X-Total-Count: 150
X-Page: 1
X-Per-Page: 20
X-Total-Pages: 8
```

---

## Webhooks (Enterprise Feature)

Organizations can configure webhooks for events:

```json
POST https://your-server.com/webhook
Content-Type: application/json
X-SecureCode-Signature: sha256=...

{
  "event": "challenge.completed",
  "timestamp": "2026-03-31T10:00:00Z",
  "data": {
    "user_id": "uuid-123",
    "challenge_id": "uuid-challenge-1",
    "score": 500,
    "time_taken_seconds": 1234
  }
}
```

Available events:
- `user.registered`
- `challenge.started`
- `challenge.completed`
- `badge.earned`
- `level.up`
- `team.created`

---

**API Documentation**: https://docs.securecode.academy/api  
**Support**: api-support@securecode.academy
