# Gamification Service

XP, badges, achievements, leaderboards, and streaks for SecureCode Academy.

## Features

- **XP & Leveling**: Dynamic level progression with 50 levels
- **Badges**: Collectible badges with 5 rarity tiers
- **Achievements**: 16+ achievements across multiple categories
- **Leaderboards**: Daily, weekly, monthly, and all-time rankings
- **Streaks**: Daily activity tracking with bonuses
- **Notifications**: Real-time gamification updates

## Tech Stack

- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Validation**: Zod

## Game Mechanics

### XP System

**XP Sources**:
- Challenge completion: `base_points × difficulty_multiplier`
- Speed bonus: +20% for fast completions
- First attempt bonus: +50 XP
- Daily login: +10 XP
- Streak bonus: +5 XP per day in streak

**Difficulty Multipliers**:
- Beginner: 1.0x
- Intermediate: 1.5x
- Advanced: 2.0x
- Expert: 3.0x

**Level Progression**:
- 50 levels total
- Exponential XP curve
- Level 1: 0 XP (Script Kiddie)
- Level 10: 5,000 XP (Senior Developer)
- Level 25: 50,000 XP (Security Architect)
- Level 50: 300,000 XP (Grand Master)

### Badges

**Rarity Tiers**:
- Common (gray): Beginner achievements
- Uncommon (green): Regular accomplishments
- Rare (blue): Significant milestones
- Epic (purple): Major achievements
- Legendary (gold): Ultimate accomplishments

**Example Badges**:
- 🎯 First Steps: Complete first challenge
- 🔥 7-Day Streak: Maintain 7-day streak
- 🗄️ SQL Master: Complete all SQL challenges
- 💯 Century: Complete 100 challenges
- 👑 Perfect Year: 365-day streak

### Achievements

**Categories**:
- **Challenges**: Completion-based
- **Streaks**: Consistency-based
- **XP**: Total XP milestones
- **Skills**: Category mastery

**Progress Tracking**:
- Real-time progress updates
- Percentage completion
- Automatic unlocking
- XP rewards on completion

### Streaks

**Mechanics**:
- Daily activity tracking
- Consecutive day counting
- Automatic bonus XP
- Milestone notifications

**Milestones**:
- 3 days, 7 days, 14 days
- 30 days, 60 days, 90 days
- 180 days, 365 days

### Leaderboards

**Periods**:
- Daily: Resets at midnight
- Weekly: Resets on Sunday
- Monthly: Resets on 1st
- All-time: Permanent

**Ranking Metrics**:
- Total XP earned
- Challenges completed
- Current streak
- Performance scores

## API Endpoints

### Profile
```
GET    /api/v1/profile                     - Get user gamification profile
GET    /api/v1/profile/:userId             - Get user profile by ID
```

### XP
```
POST   /api/v1/xp/award                    - Award XP (internal/admin)
GET    /api/v1/xp/history                  - Get XP transaction history
POST   /api/v1/xp/daily-login              - Award daily login XP
GET    /api/v1/xp/statistics               - Get XP statistics
GET    /api/v1/xp/leaderboard              - Get XP leaderboard
```

### Badges
```
GET    /api/v1/badges                      - List all badges
GET    /api/v1/badges/user                 - Get user's badges
GET    /api/v1/badges/statistics           - Get badge statistics
GET    /api/v1/badges/:id                  - Get badge by ID
POST   /api/v1/badges                      - Create badge (admin)
PATCH  /api/v1/badges/:id                  - Update badge (admin)
DELETE /api/v1/badges/:id                  - Delete badge (admin)
```

### Achievements
```
GET    /api/v1/achievements                - List all achievements
GET    /api/v1/achievements/user           - Get user's achievements
GET    /api/v1/achievements/user/summary   - Get achievement summary
GET    /api/v1/achievements/:id            - Get achievement by ID
POST   /api/v1/achievements/:id/track      - Track achievement progress
POST   /api/v1/achievements                - Create achievement (admin)
PATCH  /api/v1/achievements/:id            - Update achievement (admin)
DELETE /api/v1/achievements/:id            - Delete achievement (admin)
```

### Leaderboard
```
GET    /api/v1/leaderboard                 - Get leaderboard
GET    /api/v1/leaderboard/rank            - Get user's rank
GET    /api/v1/leaderboard/streaks         - Get streak leaderboard
```

### Streaks
```
GET    /api/v1/streaks                     - Get user streak
POST   /api/v1/streaks/activity            - Update activity
```

### Notifications
```
GET    /api/v1/notifications               - Get user notifications
GET    /api/v1/notifications/unread-count  - Get unread count
POST   /api/v1/notifications/mark-all-read - Mark all as read
PATCH  /api/v1/notifications/:id/read      - Mark notification as read
DELETE /api/v1/notifications/:id           - Delete notification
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
- `PORT`: Server port (default: 4004)
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_HOST`: Redis server host
- `BASE_XP_CHALLENGE`: Base XP per challenge (default: 100)
- `XP_MULTIPLIER_*`: Difficulty multipliers
- `STREAK_BONUS_PER_DAY`: XP per streak day (default: 5)
- `MAX_LEVEL`: Maximum level (default: 50)

## Integration

### Challenge Service Integration

When a user completes a challenge:

```typescript
// POST /api/v1/xp/award
{
  "userId": "user-id",
  "amount": 100,
  "sourceType": "challenge_completed",
  "sourceId": "challenge-id",
  "description": "Completed SQL Injection challenge",
  "multiplier": 1.5,
  "bonusAmount": 20
}
```

### Tracking Achievement Progress

```typescript
// POST /api/v1/achievements/:id/track
{
  "count": 1  // Increment by 1
}
```

### Daily Login Flow

```typescript
// POST /api/v1/xp/daily-login
// Returns: { awarded: true, xp: 10, streak: 5 }
```

## Database Schema

### Core Tables

- `user_progress`: User XP, level, streaks
- `xp_transactions`: XP audit log
- `badges`: Badge definitions
- `user_badges`: User's earned badges
- `achievements`: Achievement definitions
- `user_achievements`: User's achievement progress
- `leaderboards`: Ranking data
- `notifications`: User notifications
- `level_definitions`: Level progression data

## Seeded Data

### Levels
- 11 level definitions (1-50)
- Titles from "Script Kiddie" to "Grand Master"

### Badges
- 12 badges across 5 rarity tiers
- Common: First Steps, Getting Started
- Uncommon: 7-Day Streak
- Rare: SQL Master, XSS Hunter, 30-Day Warrior
- Epic: Century, OWASP Master, Quarter Century
- Legendary: Perfect Year, Grand Master, Speed Demon

### Achievements
- 16 achievements in 4 categories
- Challenges: 1, 10, 50, 100 completions
- Streaks: 3, 7, 30, 100 days
- XP: 1K, 10K, 50K, 100K milestones
- Skills: Category mastery

## Architecture

### Service Layer
- **XPService**: XP management and leveling
- **BadgeService**: Badge awarding and tracking
- **AchievementService**: Achievement progress
- **StreakService**: Daily activity streaks
- **LeaderboardService**: Rankings and leaderboards
- **NotificationService**: User notifications

### Caching Strategy
- Leaderboards: 5-minute cache
- User profiles: Real-time
- Badge/achievement lists: 10-minute cache

### Security Features
- Rate limiting (100 req/15min)
- Input validation with Zod
- JWT authentication (from Auth Service)
- CORS configuration
- Helmet security headers

## Monitoring

### Key Metrics
- XP awarded per day
- Active streaks
- Badge/achievement unlocks
- Leaderboard updates
- Notification delivery

### Logging
- XP transactions
- Badge awards
- Achievement unlocks
- Level ups
- Streak milestones

## Production Considerations

- Enable authentication on all endpoints
- Set up Redis cluster for caching
- Configure proper CORS origins
- Monitor XP transaction volume
- Set up leaderboard recalculation jobs
- Clean up old notifications (30-day retention)
- Back up user progress regularly

## Related Services

- **Auth Service**: User authentication (port 4001)
- **Challenge Service**: Challenges and submissions (port 4003)
- **Content Service**: Courses and modules (port 4002)
- **Analytics Service**: Learning analytics

---

**Service**: Gamification Service  
**Port**: 4004  
**Status**: ✅ Complete
