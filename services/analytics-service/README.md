# Analytics Service

Comprehensive analytics, metrics tracking, and reporting for SecureCode Academy.

## Features

- **Event Tracking**: Track user activities, interactions, and behaviors
- **Session Management**: Monitor learning sessions with activity tracking
- **User Metrics**: Aggregate user-level metrics (engagement, progress, performance)
- **Platform Metrics**: Daily platform-wide statistics and trends
- **Challenge Analytics**: Per-challenge performance and difficulty metrics
- **Course Analytics**: Course completion and engagement tracking
- **Retention Analysis**: Cohort-based retention metrics
- **Comprehensive Reporting**: Generate custom reports with multiple filters
- **Data Export**: Export data to CSV/JSON formats

## Tech Stack

- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Export**: json2csv for CSV generation
- **Date Handling**: date-fns

## Architecture

### Service Layer

- **AnalyticsService**: Event tracking, session management, activity logging
- **MetricsService**: Calculate and update aggregated metrics
- **ReportingService**: Generate comprehensive reports
- **ExportService**: Export data to various formats

### Data Models

#### Core Tracking
- **UserActivity**: Individual event tracking with metadata
- **LearningSession**: Session tracking with activity summary

#### Aggregated Metrics
- **UserMetrics**: Per-user aggregated metrics
- **DailyMetrics**: Platform-wide daily statistics
- **ChallengeMetrics**: Per-challenge performance metrics
- **CourseMetrics**: Per-course engagement metrics
- **CategoryMetrics**: Category-level analytics
- **SkillMetrics**: Skill-level proficiency tracking

#### Analysis
- **RetentionCohort**: Cohort analysis with retention rates
- **Report**: Saved reports with flexible filters

## API Endpoints

### Analytics

```
POST   /api/v1/events                          - Track an event
GET    /api/v1/activity                        - Get user activity history
GET    /api/v1/activity/:userId                - Get specific user's activity (admin)
POST   /api/v1/sessions/start                  - Start learning session
POST   /api/v1/sessions/:sessionId/end         - End learning session
PATCH  /api/v1/sessions/:sessionId             - Update session activity
GET    /api/v1/sessions/active                 - Get active sessions
GET    /api/v1/events/statistics               - Get event statistics
```

### Metrics

```
GET    /api/v1/metrics/users                   - Get current user metrics
GET    /api/v1/metrics/users/:userId           - Get specific user metrics
POST   /api/v1/metrics/users/:userId/update    - Update user metrics (admin)
GET    /api/v1/metrics/daily                   - Get daily metrics (admin)
POST   /api/v1/metrics/daily/update            - Update daily metrics (admin)
GET    /api/v1/metrics/challenges/:id          - Get challenge metrics
POST   /api/v1/metrics/challenges/:id/update   - Update challenge metrics (admin)
GET    /api/v1/metrics/challenges/top          - Get top challenges
GET    /api/v1/metrics/streaks                 - Get streak metrics
GET    /api/v1/metrics/streaks/:userId         - Get user streak metrics
```

### Reporting

```
GET    /api/v1/reports/user-progress           - Generate user progress report
GET    /api/v1/reports/user-progress/:userId   - Generate specific user report
GET    /api/v1/reports/platform-metrics        - Generate platform metrics (admin)
GET    /api/v1/reports/challenge-analytics     - Generate challenge analytics (admin)
GET    /api/v1/reports/challenge-analytics/:id - Generate specific challenge report (admin)
GET    /api/v1/reports/retention               - Generate retention report (admin)
GET    /api/v1/reports                         - List saved reports
GET    /api/v1/reports/:reportId               - Get saved report
POST   /api/v1/reports/:reportId/export        - Export report
```

### Export

```
POST   /api/v1/export/activities               - Export user activities
POST   /api/v1/export/activities/:userId       - Export specific user activities
POST   /api/v1/export/user-metrics             - Export user metrics (admin)
POST   /api/v1/export/daily-metrics            - Export daily metrics (admin)
POST   /api/v1/export/challenge-metrics        - Export challenge metrics (admin)
POST   /api/v1/export/sessions                 - Export learning sessions
POST   /api/v1/export/custom                   - Export custom data (admin)
```

## Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 16
- Redis 7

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
- `PORT`: Server port (default: 4005)
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_HOST`: Redis server host
- `ANALYTICS_RETENTION_DAYS`: Days to keep raw activity data (default: 90)
- `DAILY_METRICS_RETENTION_DAYS`: Days to keep daily metrics (default: 365)
- `SESSION_TIMEOUT_MINUTES`: Session timeout duration (default: 30)
- `REPORT_MAX_RECORDS`: Maximum records per report (default: 10000)
- `EXPORT_TEMP_DIR`: Temporary directory for exports (default: ./tmp/exports)
- `EXPORT_MAX_FILE_SIZE_MB`: Maximum export file size (default: 50)

## Event Tracking

### Event Types

- `login` / `logout`: Authentication events
- `page_view`: Page navigation
- `challenge_started` / `challenge_completed` / `challenge_abandoned`: Challenge lifecycle
- `course_enrolled` / `course_completed`: Course lifecycle
- `module_completed`: Module progress
- `video_watched`: Video consumption
- `hint_unlocked`: Hint usage
- `badge_earned` / `achievement_unlocked`: Gamification
- `level_up`: Level progression

### Event Structure

```typescript
{
  eventType: EventType,
  eventCategory: string,      // "challenge", "course", "gamification"
  eventAction?: string,        // Additional action detail
  resourceType?: string,       // "challenge", "course", "module"
  resourceId?: string,         // Resource identifier
  metadata?: any,              // Flexible data storage
  sessionId?: string,          // Session tracking
  durationSeconds?: number     // Timed events
}
```

## Metrics Calculation

### User Metrics

Aggregated from UserActivity and LearningSession:
- Session statistics (count, duration, average)
- Challenge performance (attempts, completions, success rate)
- Course progress (enrollments, completions, modules)
- XP and gamification (total XP, level, badges, achievements)
- Streaks (current, longest, total active days)
- Learning velocity (XP per day, challenges per week)
- Skill coverage (categories mastered, skills acquired)

### Daily Metrics

Platform-wide aggregations per day:
- User metrics (DAU, new users, returning users)
- Engagement (sessions, time spent, average session)
- Content consumption (challenges, courses, videos)
- Gamification (XP earned, badges, achievements)

### Challenge Metrics

Per-challenge analytics:
- Attempt and completion metrics
- Completion rate and average attempts
- Time statistics (average, fastest, slowest, median)
- Hint usage patterns
- Difficulty assessment

## Reporting

### Available Reports

1. **User Progress Report**
   - Complete activity summary
   - Session statistics
   - Challenge performance
   - XP breakdown

2. **Platform Metrics Report**
   - Platform-wide statistics
   - Daily trends
   - Top content
   - Aggregate metrics

3. **Challenge Analytics Report**
   - Challenge performance
   - Difficulty distribution
   - Category breakdown
   - Struggling challenges

4. **Retention Report**
   - Cohort analysis
   - Retention rates (day 1, 7, 14, 30, 60, 90)
   - Average retention trends

### Report Filters

- `startDate` / `endDate`: Time range
- `userId`: User-specific filtering
- `challengeId` / `courseId` / `categoryId`: Resource filtering
- `eventType`: Event type filtering

## Data Export

### Export Formats

- **CSV**: Tabular data with automatic field extraction
- **JSON**: Structured data with full metadata

### Export Limitations

- Maximum file size: 50 MB (configurable)
- Maximum records: 10,000 per export
- Automatic size validation before export

## Background Tasks

### Automated Jobs

- **Session Timeout**: Every 5 minutes
  - Marks stale sessions (>30 minutes inactive) as timeout

### Recommended Cron Jobs

```bash
# Update daily metrics (run at 00:05 daily)
0 5 0 * * * curl -X POST http://localhost:4005/api/v1/metrics/daily/update

# Clean up old activity data (run weekly)
0 0 0 * * 0 curl -X POST http://localhost:4005/api/v1/cleanup/activity

# Generate daily platform report (run at 01:00 daily)
0 0 1 * * * curl -X GET "http://localhost:4005/api/v1/reports/platform-metrics?save=true"
```

## Integration Examples

### Track Challenge Completion

```typescript
// When user completes a challenge
await fetch('http://localhost:4005/api/v1/events', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    eventType: 'challenge_completed',
    eventCategory: 'challenge',
    resourceType: 'challenge',
    resourceId: challenge.id,
    metadata: {
      difficulty: challenge.difficulty,
      category: challenge.category,
      xp_earned: 150,
      time_taken: 1200, // seconds
      hints_used: 2
    },
    sessionId: currentSessionId,
    durationSeconds: 1200
  })
});

// Update session activity
await fetch(`http://localhost:4005/api/v1/sessions/${sessionId}`, {
  method: 'PATCH',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    challengesCompleted: 1,
    xpEarned: 150
  })
});
```

### Start Learning Session

```typescript
// When user starts a session
const sessionId = uuid();

await fetch('http://localhost:4005/api/v1/sessions/start', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    sessionId
  })
});
```

### Generate User Report

```typescript
// Get user progress report for last 30 days
const response = await fetch(
  'http://localhost:4005/api/v1/reports/user-progress?startDate=2024-01-01&endDate=2024-01-31',
  {
    headers: { 'Authorization': `Bearer ${token}` }
  }
);

const report = await response.json();
// Contains: metrics, activitySummary, sessionSummary, challengeSummary, xpSummary
```

### Export User Activities

```typescript
// Export user's activities to CSV
const response = await fetch(
  'http://localhost:4005/api/v1/export/activities?startDate=2024-01-01&endDate=2024-01-31',
  {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${token}` }
  }
);

const result = await response.json();
// result.data.filePath contains the exported CSV file path
```

## Database Schema

### Key Indexes

- `user_id` on all user-related tables
- `timestamp` on UserActivity for time-range queries
- `session_id` on UserActivity and LearningSession
- `resource_type`, `resource_id` on UserActivity
- `date` on DailyMetrics
- `challenge_id`, `course_id`, `category_id` on metrics tables

## Performance Considerations

- Redis caching for frequently accessed metrics (5-minute TTL)
- Indexed queries for time-range filters
- Pagination for large result sets
- Background jobs for heavy calculations
- Data retention policies to limit database size

## Security Features

- JWT authentication on all endpoints
- Role-based access control (user/admin)
- User can only access own data (except admins)
- Rate limiting (100 req/15min)
- Input validation with Zod
- Helmet security headers
- CORS configuration

## Monitoring

### Key Metrics to Track

- Event tracking volume
- Session creation rate
- Metrics calculation time
- Export generation time
- Database query performance
- Redis cache hit rate

### Logging

- Event tracking confirmations
- Metrics update completions
- Report generation
- Export operations
- Background task execution

## Data Retention

- **UserActivity**: 90 days (configurable)
- **DailyMetrics**: 365 days (configurable)
- **Reports**: 90 days (automatic cleanup)
- **Aggregated metrics**: Permanent

## Production Considerations

- Enable authentication on all endpoints
- Set up Redis cluster for high availability
- Configure proper CORS origins
- Set up automated metrics update jobs
- Monitor export directory size
- Configure S3 for long-term report storage
- Set up database backup strategy
- Monitor query performance and optimize indexes

## Related Services

- **Auth Service**: User authentication (port 4001)
- **Challenge Service**: Challenge submissions trigger analytics (port 4003)
- **Gamification Service**: XP/level events tracked (port 4004)
- **Content Service**: Course/module progress tracked (port 4002)

---

**Service**: Analytics Service  
**Port**: 4005  
**Status**: ✅ Complete
