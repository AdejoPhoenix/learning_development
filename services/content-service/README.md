# Content Service

Course and learning content management service for SecureCode Academy.

## Features

- **Course Management**: Create, update, and publish courses
- **Module Management**: Organize course content into modules
- **Enrollment System**: Track user enrollments and progress
- **Progress Tracking**: Monitor module completion and learning progress
- **Course Ratings**: User reviews and ratings for courses
- **Learning Paths**: Curated sequences of courses
- **Content Assets**: Video and document storage integration
- **Search**: Full-text search for courses (Elasticsearch)
- **Caching**: Redis-based caching for performance

## Tech Stack

- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis
- **Storage**: MinIO/S3 for video content
- **Search**: Elasticsearch for full-text search
- **Validation**: Express Validator & Zod

## API Endpoints

### Courses

```
GET    /api/v1/courses                 - List all courses
GET    /api/v1/courses/featured       - Get featured courses
GET    /api/v1/courses/:id            - Get course by ID
GET    /api/v1/courses/slug/:slug     - Get course by slug
POST   /api/v1/courses                - Create course
PATCH  /api/v1/courses/:id            - Update course
DELETE /api/v1/courses/:id            - Delete course
POST   /api/v1/courses/:id/publish    - Publish course
POST   /api/v1/courses/:id/unpublish  - Unpublish course
GET    /api/v1/courses/:id/statistics - Get course statistics
```

### Modules

```
GET    /api/v1/courses/:courseId/modules       - List course modules
POST   /api/v1/courses/:courseId/modules/reorder - Reorder modules
GET    /api/v1/modules/:id                     - Get module by ID
POST   /api/v1/modules                         - Create module
PATCH  /api/v1/modules/:id                     - Update module
DELETE /api/v1/modules/:id                     - Delete module
POST   /api/v1/modules/:id/publish             - Publish module
POST   /api/v1/modules/:id/unpublish           - Unpublish module
GET    /api/v1/modules/:id/next                - Get next module
GET    /api/v1/modules/:id/previous            - Get previous module
```

### Enrollments

```
POST   /api/v1/enrollments                                    - Enroll in course
GET    /api/v1/enrollments/user/:userId                      - Get user enrollments
GET    /api/v1/enrollments/user/:userId/statistics           - Get user statistics
GET    /api/v1/enrollments/:id                               - Get enrollment details
PATCH  /api/v1/enrollments/:id/status                        - Update enrollment status
POST   /api/v1/enrollments/:id/drop                          - Drop enrollment
PATCH  /api/v1/enrollments/:enrollmentId/modules/:moduleId/progress - Update module progress
```

## Database Schema

### Main Models

- **Course**: Course information, metadata, and stats
- **Module**: Course modules with content
- **Enrollment**: User enrollment in courses
- **ModuleProgress**: User progress on individual modules
- **CourseRating**: User ratings and reviews
- **LearningPath**: Curated course sequences
- **ContentAsset**: Uploaded media files

## Setup

### Prerequisites

- Node.js 20+
- PostgreSQL 16
- Redis 7
- MinIO (for local development)
- Elasticsearch 8 (optional)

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
- `PORT`: Server port (default: 4002)
- `DATABASE_URL`: PostgreSQL connection string
- `REDIS_HOST`: Redis server host
- `S3_ENDPOINT`: MinIO/S3 endpoint for video storage
- `ELASTICSEARCH_NODE`: Elasticsearch server (optional)

## Development Workflow

### Creating a Course

1. Create course with metadata
2. Add modules to the course
3. Upload content (videos, documents)
4. Publish course

### User Enrollment Flow

1. User enrolls in a course
2. System tracks module progress
3. User completes modules
4. System updates overall progress
5. Course marked as completed

## Testing

```bash
# Run API tests
./scripts/test-api.sh

# Test specific endpoints
curl http://localhost:4002/health
curl http://localhost:4002/api/v1/courses
```

## Production Considerations

- Enable authentication middleware on admin routes
- Configure proper CORS origins
- Set up CDN for video content
- Enable Elasticsearch for search
- Configure backup strategy for PostgreSQL
- Monitor Redis cache hit rates
- Set up rate limiting per user

## Related Services

- **Auth Service**: User authentication (port 4001)
- **Challenge Service**: Hands-on challenges
- **Gamification Service**: XP, badges, achievements
- **Analytics Service**: Learning analytics

---

**Service**: Content Service  
**Port**: 4002  
**Status**: ✅ Complete (Core functionality)
