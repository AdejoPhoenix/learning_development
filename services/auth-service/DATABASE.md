# Auth Service - Database Guide

Complete guide for database migrations, seeding, and management.

## Quick Start

```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev

# Seed database with sample data
npx prisma db seed

# Open Prisma Studio (GUI)
npx prisma studio
```

## Database Schema

### Tables Overview

| Table | Purpose | Records |
|-------|---------|---------|
| **users** | User accounts and profiles | ~8 (seeded) |
| **sessions** | Active user sessions | 2 (seeded) |
| **oauth_providers** | OAuth connections (Google, GitHub) | 0 |
| **refresh_tokens** | JWT refresh tokens | 0 |
| **password_resets** | Password reset tokens | 0 |
| **email_verifications** | Email verification tokens | 1 (seeded) |

### User Roles

- **ADMIN**: Full system access
- **INSTRUCTOR**: Can create and manage content
- **TEAM_LEAD**: Can manage teams and view analytics
- **LEARNER**: Standard user (default)

## Migrations

### Creating a New Migration

```bash
# Create migration with a descriptive name
npx prisma migrate dev --name add_user_preferences

# This will:
# 1. Generate the migration SQL
# 2. Apply it to the database
# 3. Regenerate the Prisma Client
```

### Applying Migrations

```bash
# Development
npx prisma migrate dev

# Production (do not use in dev)
npx prisma migrate deploy

# View migration status
npx prisma migrate status

# Resolve migration issues
npx prisma migrate resolve
```

### Reset Database

```bash
# ⚠️ WARNING: This will DELETE ALL DATA!
npx prisma migrate reset

# What it does:
# 1. Drops the database
# 2. Creates a new database
# 3. Applies all migrations
# 4. Runs the seed script
```

## Seed Data

### What's Included

The seed script creates:

**8 Users** across all roles:
1. **Admin** - admin@securecode.academy
2. **Instructor** - instructor@securecode.academy
3. **Team Lead** - teamlead@securecode.academy
4. **5 Learners** - alice@example.com, bob@example.com, etc.

**Sample Data**:
- 2 active sessions
- 1 email verification (for unverified user)
- User profiles with avatars
- Social links (GitHub, Twitter, LinkedIn)

### Running Seed Script

```bash
# Run seed script
npx prisma db seed

# Or manually
npm run prisma:seed
# or
npx tsx prisma/seed.ts
```

### Test Credentials

All passwords follow the pattern: `[Name]@123456`

| Email | Password | Role | Verified |
|-------|----------|------|----------|
| admin@securecode.academy | Admin@123456 | Admin | ✅ |
| instructor@securecode.academy | Instructor@123 | Instructor | ✅ |
| teamlead@securecode.academy | TeamLead@123 | Team Lead | ✅ |
| alice@example.com | Alice@123456 | Learner | ✅ |
| bob@example.com | Bob@123456 | Learner | ✅ |
| charlie@example.com | Charlie@123456 | Learner | ✅ |
| diana@example.com | Diana@123456 | Learner | ❌ |
| eve@example.com | Eve@123456 | Learner | ✅ |

## Prisma Studio

Visual database browser at http://localhost:5555

```bash
# Open Prisma Studio
npx prisma studio

# Features:
# - View all tables and records
# - Edit data inline
# - Filter and search
# - View relationships
```

## Common Tasks

### View All Users

```bash
# Using Prisma Studio
npx prisma studio

# Using PostgreSQL client
psql securecode_dev -c "SELECT id, email, username, role, email_verified FROM users;"

# Using Adminer (web UI)
# Visit http://localhost:8080
# Server: postgres
# Username: securecode
# Password: password
# Database: securecode_dev
```

### Create a New User Manually

```typescript
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

const user = await prisma.user.create({
  data: {
    email: 'newuser@example.com',
    username: 'newuser',
    passwordHash: await bcrypt.hash('password123', 12),
    role: 'LEARNER',
    emailVerified: true,
  },
});
```

### Update User Role

```typescript
await prisma.user.update({
  where: { email: 'user@example.com' },
  data: { role: 'TEAM_LEAD' },
});
```

### Delete User (and cascade delete related records)

```typescript
await prisma.user.delete({
  where: { id: 'user-uuid-here' },
  // This will automatically delete:
  // - sessions
  // - oauth_providers
  // - refresh_tokens
  // - password_resets
});
```

## Troubleshooting

### Migration Failed

```bash
# Check what's wrong
npx prisma migrate status

# If stuck, reset and try again
npx prisma migrate reset

# Or manually fix and resolve
npx prisma migrate resolve --applied "migration_name"
```

### "Prisma Client not generated"

```bash
# Regenerate Prisma Client
npx prisma generate
```

### Database Connection Issues

```bash
# Check DATABASE_URL in .env
echo $DATABASE_URL

# Test connection
npx prisma db execute --stdin <<< "SELECT 1;"

# Verify Docker is running
docker ps | grep postgres
```

### Schema Out of Sync

```bash
# Pull schema from database
npx prisma db pull

# Push schema to database
npx prisma db push

# Note: db push is for prototyping
# Always use migrations in production!
```

## Database Schema Diagram

```
┌─────────────────┐
│     users       │
├─────────────────┤
│ id (PK)         │
│ email (unique)  │
│ username        │
│ password_hash   │
│ role (enum)     │
│ ...profile data │
└────────┬────────┘
         │
         ├──────────────┐
         │              │
         ▼              ▼
┌──────────────┐  ┌────────────────┐
│  sessions    │  │ oauth_providers│
├──────────────┤  ├────────────────┤
│ id (PK)      │  │ id (PK)        │
│ user_id (FK) │  │ user_id (FK)   │
│ token        │  │ provider       │
│ expires_at   │  │ access_token   │
└──────────────┘  └────────────────┘
         │
         │
         ▼
┌──────────────────┐
│ refresh_tokens   │
├──────────────────┤
│ id (PK)          │
│ user_id (FK)     │
│ token            │
│ expires_at       │
│ is_revoked       │
└──────────────────┘
```

## Best Practices

### Development

1. **Always use migrations** - Don't use `db push` except for prototyping
2. **Run seed script** - After resetting database
3. **Use Prisma Studio** - For quick data inspection
4. **Keep migrations small** - One logical change per migration
5. **Name migrations clearly** - Describe what changed

### Production

1. **Review migrations** - Before applying to production
2. **Backup database** - Before running migrations
3. **Use `migrate deploy`** - Not `migrate dev`
4. **Monitor migrations** - Check for errors
5. **Never seed production** - Only development data

### Security

1. **Protect credentials** - Never commit `.env` files
2. **Use strong passwords** - In production
3. **Rotate secrets** - Regularly
4. **Limit database access** - Use proper roles
5. **Audit sensitive changes** - Track who does what

## Environment Variables

Required in `.env`:

```env
# Database
DATABASE_URL="postgresql://securecode:password@localhost:5432/securecode_dev"

# For production, use connection pooling
# DATABASE_URL="postgresql://user:pass@host:5432/db?pgbouncer=true"
```

## Useful Queries

### Count Users by Role

```sql
SELECT role, COUNT(*) as count
FROM users
GROUP BY role
ORDER BY count DESC;
```

### Active Sessions

```sql
SELECT u.email, s.created_at, s.expires_at
FROM sessions s
JOIN users u ON s.user_id = u.id
WHERE s.expires_at > NOW()
ORDER BY s.created_at DESC;
```

### Unverified Emails

```sql
SELECT email, username, created_at
FROM users
WHERE email_verified = false
ORDER BY created_at DESC;
```

### Recent Signups

```sql
SELECT email, username, role, created_at
FROM users
ORDER BY created_at DESC
LIMIT 10;
```

## Resources

- **Prisma Docs**: https://www.prisma.io/docs
- **PostgreSQL Docs**: https://www.postgresql.org/docs/
- **Schema Reference**: See `prisma/schema.prisma`
- **Migration Files**: See `prisma/migrations/`

## Support

For database issues:
1. Check this guide
2. Review Prisma documentation
3. Check application logs
4. Use Prisma Studio for debugging
5. Check PostgreSQL logs in Docker

---

**Last Updated**: 2026-03-31  
**Schema Version**: 20260331000000_initial_migration
