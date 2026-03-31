# Challenge Service Testing Guide

This guide covers testing the Challenge Service locally and in CI/CD.

## Prerequisites

- Node.js 20+
- Docker Desktop running
- PostgreSQL 16
- Redis 7

## Setup for Testing

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Test Database

Create a `.env.test` file:

```env
NODE_ENV=test
PORT=4003
DATABASE_URL="postgresql://securecode:password@localhost:5432/securecode_challenge_test"
REDIS_HOST=localhost
REDIS_PORT=6379
JWT_SECRET=test-secret-key-change-in-production
CORS_ORIGIN=http://localhost:3000
```

### 3. Create Test Database

```bash
# Using Docker
docker run --name securecode-test-db \
  -e POSTGRES_USER=securecode \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=securecode_challenge_test \
  -p 5432:5432 \
  -d postgres:16-alpine

# Or using local PostgreSQL
createdb securecode_challenge_test
```

### 4. Run Migrations

```bash
npm run prisma:migrate
```

### 5. Seed Test Data

```bash
npm run prisma:seed
```

## Manual Testing

### Start the Service

```bash
npm run dev
```

The service will start on `http://localhost:4003`.

### Test Health Check

```bash
curl http://localhost:4003/health
```

Expected response:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2024-01-15T10:00:00.000Z",
    "uptime": 10.5,
    "environment": "development",
    "services": {
      "database": "healthy",
      "redis": "healthy"
    }
  }
}
```

### Test Public Endpoints

#### List Challenges

```bash
curl http://localhost:4003/api/v1/challenges
```

#### Get Challenge by ID

```bash
# Replace {id} with actual challenge ID from seed data
curl http://localhost:4003/api/v1/challenges/{id}
```

#### List Categories

```bash
curl http://localhost:4003/api/v1/categories
```

#### Get Leaderboard

```bash
curl http://localhost:4003/api/v1/progress/leaderboard
```

### Test Authenticated Endpoints

First, get a JWT token from the Auth Service:

```bash
# Login to get token
curl -X POST http://localhost:4001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Use the token in subsequent requests:

```bash
TOKEN="your-jwt-token-here"

# Start a challenge
curl -X POST http://localhost:4003/api/v1/challenges/{id}/start \
  -H "Authorization: Bearer $TOKEN"

# Submit a flag
curl -X POST http://localhost:4003/api/v1/challenges/{id}/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "flagId": "{flag-id}",
    "value": "FLAG{test_flag_value}",
    "attemptId": "{attempt-id}"
  }'

# Unlock a hint
curl -X POST http://localhost:4003/api/v1/hints/challenge/{challengeId}/{hintId}/unlock \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "attemptId": "{attempt-id}"
  }'

# Get user progress
curl http://localhost:4003/api/v1/progress/user \
  -H "Authorization: Bearer $TOKEN"
```

## Testing Scenarios

### Scenario 1: Complete a Challenge

1. **List challenges and select one:**
   ```bash
   curl http://localhost:4003/api/v1/challenges?difficulty=beginner
   ```

2. **Get challenge details:**
   ```bash
   curl http://localhost:4003/api/v1/challenges/{id}
   ```

3. **Start the challenge:**
   ```bash
   curl -X POST http://localhost:4003/api/v1/challenges/{id}/start \
     -H "Authorization: Bearer $TOKEN"
   ```
   Save the `attemptId` from the response.

4. **Get flag status:**
   ```bash
   curl http://localhost:4003/api/v1/challenges/{id}/flags/status \
     -H "Authorization: Bearer $TOKEN"
   ```

5. **Submit correct flag:**
   ```bash
   # Use the actual flag value from seed data
   curl -X POST http://localhost:4003/api/v1/challenges/{id}/submit \
     -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "flagId": "{flag-id}",
       "value": "FLAG{...}",
       "attemptId": "{attempt-id}"
     }'
   ```

6. **Verify progress:**
   ```bash
   curl http://localhost:4003/api/v1/progress/challenge/{id} \
     -H "Authorization: Bearer $TOKEN"
   ```

### Scenario 2: Use Hints

1. **Get available hints:**
   ```bash
   curl http://localhost:4003/api/v1/hints/challenge/{challengeId} \
     -H "Authorization: Bearer $TOKEN"
   ```

2. **Unlock first hint:**
   ```bash
   curl -X POST http://localhost:4003/api/v1/hints/challenge/{challengeId}/{hintId}/unlock \
     -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" \
     -d '{"attemptId": "{attempt-id}"}'
   ```

3. **Get unlocked hints:**
   ```bash
   curl http://localhost:4003/api/v1/hints/challenge/{challengeId}/unlocked \
     -H "Authorization: Bearer $TOKEN"
   ```

### Scenario 3: Track Progress

1. **Get overall statistics:**
   ```bash
   curl http://localhost:4003/api/v1/progress/user/statistics \
     -H "Authorization: Bearer $TOKEN"
   ```

2. **Get progress by difficulty:**
   ```bash
   curl http://localhost:4003/api/v1/progress/user/difficulty \
     -H "Authorization: Bearer $TOKEN"
   ```

3. **Get recent activity:**
   ```bash
   curl http://localhost:4003/api/v1/progress/user/activity?limit=5 \
     -H "Authorization: Bearer $TOKEN"
   ```

4. **Check rank:**
   ```bash
   curl http://localhost:4003/api/v1/progress/user/rank \
     -H "Authorization: Bearer $TOKEN"
   ```

## Flag Validation Testing

The seed script generates random flags. To test flag submission:

1. **Get the actual flag value from the database:**
   ```bash
   npx prisma studio
   # Navigate to Flag table and copy the flag_value
   ```

2. **Or query directly:**
   ```sql
   SELECT f.flag_value, c.title
   FROM flags f
   JOIN challenges c ON f.challenge_id = c.id
   WHERE c.slug = 'sql-injection-login-bypass';
   ```

3. **Test correct submission:**
   ```bash
   curl -X POST http://localhost:4003/api/v1/challenges/{id}/submit \
     -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "flagId": "{flag-id}",
       "value": "FLAG{actual_flag_from_db}",
       "attemptId": "{attempt-id}"
     }'
   ```
   Expected: `"isCorrect": true`

4. **Test incorrect submission:**
   ```bash
   curl -X POST http://localhost:4003/api/v1/challenges/{id}/submit \
     -H "Authorization: Bearer $TOKEN" \
     -H "Content-Type: application/json" \
     -d '{
       "flagId": "{flag-id}",
       "value": "FLAG{wrong_flag}",
       "attemptId": "{attempt-id}"
     }'
   ```
   Expected: `"isCorrect": false`

## Bonus System Testing

### First Blood Bonus (20%)

Submit a flag that has never been submitted before:
- Should receive 20% bonus points
- Feedback should mention "First blood bonus"

### Speed Bonus (10%)

Complete a flag in less than 10 minutes:
- Should receive 10% bonus points
- Feedback should mention "Speed bonus"

## Error Scenarios

### Test Rate Limiting

```bash
# Send 101 requests rapidly (rate limit is 100/15min)
for i in {1..101}; do
  curl http://localhost:4003/api/v1/challenges
done
```

Expected: 429 Too Many Requests after 100 requests

### Test Validation Errors

```bash
# Missing required fields
curl -X POST http://localhost:4003/api/v1/challenges/{id}/submit \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{}'
```

Expected: 400 Bad Request

### Test Authentication

```bash
# Without token
curl -X POST http://localhost:4003/api/v1/challenges/{id}/start
```

Expected: 401 Unauthorized

### Test Not Found

```bash
curl http://localhost:4003/api/v1/challenges/00000000-0000-0000-0000-000000000000
```

Expected: 404 Not Found

## Automated Testing

### Unit Tests

```bash
npm test
```

### Watch Mode

```bash
npm run test:watch
```

### Coverage Report

```bash
npm test -- --coverage
```

## Database Testing

### Verify Schema

```bash
npx prisma studio
```

### Check Indexes

```sql
SELECT
  tablename,
  indexname,
  indexdef
FROM
  pg_indexes
WHERE
  schemaname = 'public'
ORDER BY
  tablename,
  indexname;
```

### Verify Seed Data

```sql
SELECT
  c.name as category,
  COUNT(ch.id) as challenge_count,
  SUM(CASE WHEN ch.is_published THEN 1 ELSE 0 END) as published_count
FROM
  challenge_categories c
LEFT JOIN
  challenges ch ON c.id = ch.category_id
GROUP BY
  c.name
ORDER BY
  c.order_index;
```

Expected: 5 categories, 10 challenges, all published

## Performance Testing

### Load Testing with Apache Bench

```bash
# Test challenge listing
ab -n 1000 -c 10 http://localhost:4003/api/v1/challenges

# Test health check
ab -n 5000 -c 50 http://localhost:4003/health
```

### Redis Cache Testing

```bash
# First request (miss) - should be slower
time curl http://localhost:4003/api/v1/challenges/{id}

# Second request (hit) - should be faster
time curl http://localhost:4003/api/v1/challenges/{id}

# Verify cache in Redis
redis-cli
> KEYS challenge:*
> GET challenge:{id}
> TTL challenge:{id}
```

## Cleanup

### Stop Service

```bash
# Press Ctrl+C in terminal running npm run dev
```

### Clean Database

```bash
npx prisma migrate reset
```

### Remove Docker Containers

```bash
docker stop securecode-test-db
docker rm securecode-test-db
```

## CI/CD Testing

The service is tested in GitHub Actions with:

1. **Linting**: ESLint checks
2. **Type checking**: TypeScript compilation
3. **Unit tests**: Jest test suite
4. **Build**: Production build test

See `.github/workflows/ci.yml` for the complete CI pipeline.

## Common Issues

### Database Connection Failed

- Ensure PostgreSQL is running
- Check `DATABASE_URL` in `.env`
- Verify database exists

### Redis Connection Failed

- Ensure Redis is running
- Check `REDIS_HOST` and `REDIS_PORT`
- Test with: `redis-cli ping`

### Port Already in Use

```bash
# Find and kill process on port 4003
lsof -ti:4003 | xargs kill -9
```

### Prisma Client Out of Sync

```bash
npm run prisma:generate
```

## Next Steps

After manual testing, consider:

1. Writing Jest unit tests for services
2. Integration tests for API endpoints
3. E2E tests with Cypress/Playwright
4. Load testing with k6
5. Security testing with OWASP ZAP
