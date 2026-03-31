# Content Service API Documentation

Complete API reference for the SecureCode Content Service.

**Base URL**: `http://localhost:4002/api/v1`

## Table of Contents

- [Courses](#courses)
- [Modules](#modules)
- [Enrollments](#enrollments)
- [Assets](#assets)
- [Search](#search)

---

## Courses

### Get All Courses

```http
GET /courses
```

**Query Parameters:**
- `difficulty` (string, optional): Filter by difficulty (beginner, intermediate, advanced, expert)
- `technologyStack` (string, optional): Filter by technology
- `tags` (string, optional): Comma-separated list of tags
- `isPublished` (boolean, optional): Filter by published status
- `isFeatured` (boolean, optional): Filter by featured status
- `search` (string, optional): Search query
- `page` (number, optional): Page number (default: 1)
- `limit` (number, optional): Results per page (default: 20)
- `sortBy` (string, optional): Sort field (title, createdAt, enrolledCount, ratingAverage)
- `sortOrder` (string, optional): Sort order (asc, desc)

**Response:**
```json
{
  "success": true,
  "data": {
    "courses": [
      {
        "id": "uuid",
        "title": "Web Application Security Fundamentals",
        "slug": "web-application-security-fundamentals",
        "description": "...",
        "difficulty": "beginner",
        "technologyStack": "JavaScript, Node.js, Express",
        "estimatedHours": 12,
        "thumbnailUrl": "...",
        "rating": 4.8,
        "enrolledCount": 156,
        "modules": [...],
        "moduleCount": 5
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 45,
      "totalPages": 3
    }
  }
}
```

### Get Featured Courses

```http
GET /courses/featured?limit=6
```

### Get Course by ID

```http
GET /courses/:id
```

### Get Course by Slug

```http
GET /courses/slug/:slug
```

### Create Course

```http
POST /courses
```

**Request Body:**
```json
{
  "title": "New Security Course",
  "description": "Detailed course description",
  "shortDescription": "Brief summary",
  "difficulty": "intermediate",
  "technologyStack": "Python, Django",
  "estimatedHours": 10,
  "objectives": ["Learn X", "Master Y"],
  "prerequisites": ["Python basics"],
  "tags": ["security", "python", "web"],
  "instructorId": "instructor-id",
  "instructorName": "Jane Doe"
}
```

### Update Course

```http
PATCH /courses/:id
```

### Delete Course

```http
DELETE /courses/:id
```

### Publish Course

```http
POST /courses/:id/publish
```

### Get Course Statistics

```http
GET /courses/:id/statistics
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalModules": 8,
    "totalEnrollments": 142,
    "completedEnrollments": 89,
    "activeEnrollments": 53,
    "averageRating": 4.7,
    "totalRatings": 67,
    "averageProgress": 65.3
  }
}
```

---

## Modules

### Get Course Modules

```http
GET /courses/:courseId/modules?includeUnpublished=false
```

### Get Module by ID

```http
GET /modules/:id
```

### Create Module

```http
POST /modules
```

**Request Body:**
```json
{
  "courseId": "course-uuid",
  "title": "Introduction to SQL Injection",
  "description": "Learn about SQL injection vulnerabilities",
  "orderIndex": 0,
  "contentType": "video",
  "contentUrl": "https://...",
  "durationMinutes": 45,
  "videoDuration": 2700,
  "isOptional": false
}
```

### Update Module

```http
PATCH /modules/:id
```

### Delete Module

```http
DELETE /modules/:id
```

### Reorder Modules

```http
POST /courses/:courseId/modules/reorder
```

**Request Body:**
```json
{
  "moduleOrders": [
    { "moduleId": "uuid1", "orderIndex": 0 },
    { "moduleId": "uuid2", "orderIndex": 1 },
    { "moduleId": "uuid3", "orderIndex": 2 }
  ]
}
```

### Publish/Unpublish Module

```http
POST /modules/:id/publish
POST /modules/:id/unpublish
```

### Get Next/Previous Module

```http
GET /modules/:id/next
GET /modules/:id/previous
```

---

## Enrollments

### Enroll in Course

```http
POST /enrollments
```

**Request Body:**
```json
{
  "userId": "user-uuid",
  "courseId": "course-uuid"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "enrollment-uuid",
    "userId": "user-uuid",
    "courseId": "course-uuid",
    "status": "active",
    "progressPercent": 0,
    "modulesCompleted": 0,
    "totalModules": 8,
    "startedAt": "2026-03-31T10:00:00.000Z",
    "course": {...}
  }
}
```

### Get User Enrollments

```http
GET /enrollments/user/:userId?status=active
```

**Status Options:** active, completed, dropped, paused

### Get Enrollment by ID

```http
GET /enrollments/:id
```

**Response includes:**
- Enrollment details
- Course information with modules
- Progress for each module
- Next recommended module

### Update Module Progress

```http
PATCH /enrollments/:enrollmentId/modules/:moduleId/progress
```

**Request Body:**
```json
{
  "status": "completed",
  "progressPercent": 100,
  "timeSpentMinutes": 45,
  "score": 95,
  "passed": true
}
```

### Update Enrollment Status

```http
PATCH /enrollments/:id/status
```

**Request Body:**
```json
{
  "status": "paused"
}
```

### Drop Enrollment

```http
POST /enrollments/:id/drop
```

### Get User Statistics

```http
GET /enrollments/user/:userId/statistics
```

**Response:**
```json
{
  "success": true,
  "data": {
    "totalEnrollments": 5,
    "activeEnrollments": 3,
    "completedEnrollments": 2,
    "droppedEnrollments": 0,
    "totalTimeSpent": 1240,
    "averageProgress": 67.5
  }
}
```

---

## Assets

### Generate Upload URL

```http
POST /assets/upload-url
```

**Request Body:**
```json
{
  "filename": "lecture-video.mp4",
  "mimeType": "video/mp4",
  "sizeBytes": 52428800,
  "contentType": "video",
  "duration": 1800,
  "dimensions": "1920x1080"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "assetId": "asset-uuid",
    "uploadUrl": "https://s3.../presigned-url",
    "s3Key": "videos/...",
    "expiresIn": 3600
  }
}
```

**Upload Flow:**
1. Call `/assets/upload-url` to get presigned URL
2. Upload file directly to S3 using presigned URL
3. File is automatically tracked in database

### Get Asset

```http
GET /assets/:id
```

### Get Download URL

```http
GET /assets/:id/download?expiresIn=3600
```

**Response:**
```json
{
  "success": true,
  "data": {
    "url": "https://s3.../presigned-download-url",
    "expiresIn": 3600,
    "asset": {
      "id": "asset-uuid",
      "filename": "lecture-video.mp4",
      "mimeType": "video/mp4",
      "sizeBytes": 52428800,
      "contentType": "video"
    }
  }
}
```

### Delete Asset

```http
DELETE /assets/:id
```

### Get Assets by Type

```http
GET /assets?contentType=video&page=1&limit=20
```

**Content Types:** video, image, document, audio, other

### Get Storage Statistics

```http
GET /assets/statistics
```

**Response:**
```json
{
  "success": true,
  "data": {
    "byType": [
      {
        "contentType": "video",
        "count": 45,
        "totalSize": 2147483648,
        "averageSize": 47721435
      }
    ],
    "total": {
      "count": 67,
      "totalSize": 3221225472,
      "averageSize": 48078142
    }
  }
}
```

### Cleanup Unused Assets

```http
POST /assets/cleanup
```

**Request Body:**
```json
{
  "daysOld": 30
}
```

---

## Search

### Search Courses

```http
POST /search/courses
```

**Request Body:**
```json
{
  "query": "web security",
  "filters": {
    "difficulty": ["beginner", "intermediate"],
    "tags": ["javascript", "owasp"],
    "technologyStack": ["Node.js"]
  },
  "page": 1,
  "limit": 20
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "courses": [
      {
        "id": "uuid",
        "title": "Web Application Security Fundamentals",
        "score": 8.5,
        "highlights": {
          "title": ["<mark>Web</mark> Application <mark>Security</mark>"],
          "description": ["Learn <mark>web</mark> <mark>security</mark>..."]
        },
        ...
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 15,
      "totalPages": 1
    }
  }
}
```

### Autocomplete

```http
GET /search/autocomplete?q=web&limit=5
```

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "uuid",
      "title": "Web Application Security",
      "slug": "web-application-security",
      "technologyStack": "JavaScript",
      "difficulty": "beginner"
    }
  ]
}
```

### Get Related Courses

```http
GET /search/related/:courseId?limit=5
```

### Initialize Search Index

```http
POST /search/initialize
```

**Admin only** - Creates the Elasticsearch index with proper mappings.

### Reindex All Courses

```http
POST /search/reindex
```

**Admin only** - Reindexes all published courses into Elasticsearch.

**Response:**
```json
{
  "success": true,
  "data": {
    "indexed": 42
  }
}
```

---

## Error Responses

All endpoints return errors in a consistent format:

```json
{
  "success": false,
  "error": {
    "message": "Course not found",
    "code": "NOT_FOUND"
  }
}
```

**Common Error Codes:**
- `VALIDATION_ERROR` (400): Invalid input data
- `NOT_FOUND` (404): Resource not found
- `DUPLICATE_ENTRY` (409): Resource already exists
- `RATE_LIMIT_EXCEEDED` (429): Too many requests
- `INTERNAL_SERVER_ERROR` (500): Server error

---

## Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Headers**:
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when limit resets

---

## Authentication

Currently, the API does not require authentication for read operations. Write operations (create, update, delete) would require authentication in production.

**Future**: JWT token in `Authorization` header:
```
Authorization: Bearer <token>
```

---

## Pagination

All list endpoints support pagination:
- `page`: Page number (default: 1)
- `limit`: Results per page (default: 20, max: 100)

**Response includes:**
```json
{
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 156,
    "totalPages": 8
  }
}
```

---

## Testing

Run the automated test suite:

```bash
cd services/content-service
./scripts/test-api.sh
```

Or test against a different URL:

```bash
./scripts/test-api.sh https://api.securecode.academy
```

---

**API Version**: 1.0  
**Last Updated**: 2026-03-31  
**Service Port**: 4002
