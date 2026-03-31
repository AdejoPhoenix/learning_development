# CI/CD Pipeline Documentation

Complete guide for the Continuous Integration and Continuous Deployment setup.

## Overview

Our CI/CD pipeline uses GitHub Actions to automate:
- Code quality checks (linting, formatting, type checking)
- Automated testing (unit, integration, API tests)
- Security scanning (dependencies, secrets, code vulnerabilities)
- Docker image building and publishing
- Deployment to staging and production
- Performance monitoring

## Workflows

### 1. CI Workflow (`ci.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main` or `develop`

**Jobs:**
- **lint**: ESLint and Prettier formatting checks
- **typecheck**: TypeScript compilation and type checking
- **test-auth-service**: Auth service API tests with PostgreSQL and Redis
- **test-frontend**: Frontend build and tests
- **build**: Build all services and upload artifacts

**Services Used:**
- PostgreSQL 16 (for database tests)
- Redis 7 (for session/cache tests)

**Environment Variables:**
```yaml
DATABASE_URL: postgresql://securecode:password@localhost:5432/securecode_test
JWT_SECRET: test-jwt-secret-for-ci-pipeline
REFRESH_TOKEN_SECRET: test-refresh-secret-for-ci-pipeline
NODE_ENV: test
```

### 2. Docker Build Workflow (`build-docker.yml`)

**Triggers:**
- Push to `main` or `develop` branches
- Pull requests to `main`
- Version tags (e.g., `v1.0.0`)

**Jobs:**
- **build-auth-service**: Build and push auth service Docker image
- **build-frontend**: Build and push frontend Docker image

**Images Published:**
- `ghcr.io/<org>/auth-service:latest`
- `ghcr.io/<org>/frontend:latest`

**Multi-platform Support:**
- linux/amd64
- linux/arm64

**Image Tags:**
- Branch name (e.g., `main`, `develop`)
- PR number (e.g., `pr-123`)
- Semantic version (e.g., `v1.2.3`, `1.2`)
- Git SHA (e.g., `main-abc1234`)

### 3. Deployment Workflow (`deploy.yml`)

**Triggers:**
- Push to `main` (production)
- Push to `develop` (staging)
- Version tags (production)
- Manual trigger via workflow_dispatch

**Environments:**

#### Staging
- **URL**: https://staging.securecode.academy
- **Trigger**: Push to `develop` branch
- **Database**: Staging database
- **Approval**: Not required

#### Production
- **URL**: https://securecode.academy
- **Trigger**: Push to `main` or version tag
- **Database**: Production database
- **Approval**: Required via GitHub environment protection

**Deployment Steps:**
1. Checkout and build
2. Create database backup (production only)
3. Deploy services
4. Run database migrations
5. Health check verification
6. Smoke tests (production only)
7. Notify deployment status

**Rollback:**
- Automatic rollback on deployment failure
- Manual rollback via workflow_dispatch

### 4. Security Workflow (`security.yml`)

**Triggers:**
- Push to `main` or `develop`
- Pull requests
- Daily at 2 AM UTC
- Manual trigger

**Security Scans:**

#### Dependency Review
- Reviews dependency changes in PRs
- Fails on moderate+ vulnerabilities
- Uses GitHub Dependency Review API

#### NPM Audit
- Scans all npm packages for vulnerabilities
- Generates audit report artifact
- Alerts on moderate+ severity issues

#### CodeQL Analysis
- Static code analysis for JavaScript/TypeScript
- Detects security vulnerabilities and code quality issues
- Results uploaded to GitHub Security tab

#### Trivy Scanning
- Filesystem vulnerability scanning
- Docker image vulnerability scanning
- Detects OS packages and application dependencies
- SARIF format for GitHub integration

#### Secret Scanning
- TruffleHog OSS for secret detection
- Scans entire git history
- Detects API keys, tokens, credentials
- Only alerts on verified secrets

#### Prisma Security
- Validates Prisma schema
- Checks for Prisma version vulnerabilities

#### ESLint Security
- Runs ESLint with security rules
- Detects common security anti-patterns

### 5. Performance Workflow (`performance.yml`)

**Triggers:**
- Weekly on Sundays at 3 AM UTC
- Push to `main` (for critical paths)
- Manual trigger

**Performance Tests:**

#### Lighthouse Audit
- Frontend performance metrics
- Accessibility scoring
- SEO analysis
- Best practices check
- Tests multiple pages
- Runs 3 times for consistency

#### Load Testing
- API endpoint stress testing
- Uses k6 for load generation
- Tests with PostgreSQL and Redis
- 10 virtual users, 30-second duration

#### Bundle Size Analysis
- Frontend bundle size tracking
- Compares against previous builds
- Alerts on size increases
- Uses size-limit tool

#### Database Performance
- Query performance benchmarking
- Index effectiveness checks
- Connection pooling tests

## Dependabot Configuration

Automated dependency updates via Dependabot.

**Update Schedule:**
- **npm packages**: Weekly on Mondays at 9 AM
- **Docker images**: Weekly on Tuesdays at 9 AM
- **GitHub Actions**: Weekly on Wednesdays at 9 AM

**Monitored Directories:**
- Root workspace (`/`)
- Auth service (`/services/auth-service`)
- Frontend (`/frontend/web-app`)
- Shared types (`/shared/types`)

**Update Strategy:**
- Max 10 open PRs for root dependencies
- Max 5 open PRs per service
- Auto-labels: `dependencies`, `automated`
- Auto-assignees: `securecode-team`

**Version Strategy:**
- Increase version strategy (prefer newer versions)
- Ignores major version updates for critical packages:
  - `next`, `react`, `prisma`

## Required Secrets

Configure these secrets in GitHub repository settings:

### Staging Environment
```
STAGING_API_URL=https://api-staging.securecode.academy
STAGING_DATABASE_URL=postgresql://...
NEXT_PUBLIC_API_URL=https://api-staging.securecode.academy
```

### Production Environment
```
PRODUCTION_API_URL=https://api.securecode.academy
PRODUCTION_DATABASE_URL=postgresql://...
NEXT_PUBLIC_API_URL=https://api.securecode.academy
```

### Container Registry
```
GITHUB_TOKEN=<auto-provided>
```

### Notifications (Optional)
```
SLACK_WEBHOOK_URL=https://hooks.slack.com/...
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/...
```

## Docker Images

### Auth Service Dockerfile

**Location**: `services/auth-service/Dockerfile`

**Features:**
- Multi-stage build (builder → production)
- Node.js 20 Alpine base
- Prisma client pre-generated
- Non-root user (nodejs:1001)
- dumb-init for signal handling
- Production dependencies only

**Build Command:**
```bash
docker build -t auth-service:latest -f services/auth-service/Dockerfile .
```

**Run Command:**
```bash
docker run -p 4001:4001 \
  -e DATABASE_URL="..." \
  -e JWT_SECRET="..." \
  -e REFRESH_TOKEN_SECRET="..." \
  auth-service:latest
```

### Frontend Dockerfile

**Location**: `frontend/web-app/Dockerfile`

**Features:**
- Multi-stage build (deps → builder → runner)
- Next.js standalone output
- Node.js 20 Alpine base
- Non-root user (nextjs:1001)
- Static files optimization
- dumb-init for signal handling

**Build Command:**
```bash
docker build -t frontend:latest \
  --build-arg NEXT_PUBLIC_API_URL="https://api.securecode.academy" \
  -f frontend/web-app/Dockerfile .
```

**Run Command:**
```bash
docker run -p 3000:3000 \
  -e NEXT_PUBLIC_API_URL="..." \
  frontend:latest
```

## Deployment Strategies

### Staging Deployment

**Strategy**: Rolling update
- Deploy to staging on every `develop` push
- No approval required
- Database migrations run automatically
- Health checks verify deployment
- Notifications sent to team

### Production Deployment

**Strategy**: Blue-Green deployment (recommended)
- Deploy to production on `main` push or version tag
- Requires manual approval (GitHub environment protection)
- Database backup before deployment
- Health checks and smoke tests
- Rollback capability
- Notifications sent to team and PagerDuty

### Rollback Procedure

**Automatic Rollback:**
- Triggers on deployment failure
- Reverts to previous Docker image
- No database changes (migrations are forward-only)

**Manual Rollback:**
1. Go to Actions → Deploy workflow
2. Click "Re-run failed jobs" on previous successful deployment
3. Or manually trigger with previous version tag

## Monitoring and Notifications

### GitHub Status Checks

All PRs must pass:
- ✅ Lint and format check
- ✅ TypeScript type check
- ✅ API tests
- ✅ Security scans
- ✅ Build process

### Deployment Notifications

Notify team on:
- Deployment started
- Deployment succeeded
- Deployment failed
- Rollback triggered

**Channels:**
- GitHub Deployments tab
- Slack (optional)
- Discord (optional)
- Email (GitHub notifications)

### Security Alerts

Automatic alerts for:
- High/critical vulnerabilities in dependencies
- Secrets detected in code
- Failed security scans
- CodeQL findings

**Response SLA:**
- Critical: 24 hours
- High: 7 days
- Medium: 30 days

## Best Practices

### Branch Protection

**Main branch:**
- Require PR reviews (2 approvers)
- Require status checks to pass
- Require up-to-date branches
- No direct pushes
- No force pushes

**Develop branch:**
- Require PR reviews (1 approver)
- Require status checks to pass
- Allow force pushes (with caution)

### Commit Messages

Follow Conventional Commits:
```
feat: add new authentication endpoint
fix: resolve token expiration bug
chore: update dependencies
docs: improve API documentation
test: add unit tests for user service
refactor: simplify password validation
perf: optimize database queries
```

### Version Tagging

Semantic Versioning (MAJOR.MINOR.PATCH):
```bash
git tag -a v1.2.3 -m "Release version 1.2.3"
git push origin v1.2.3
```

**Version Bump:**
- MAJOR: Breaking changes
- MINOR: New features (backward compatible)
- PATCH: Bug fixes

### Testing Before Deployment

**Pre-deployment checklist:**
1. All CI checks pass ✅
2. Code reviewed and approved ✅
3. Database migrations tested locally ✅
4. Environment variables configured ✅
5. Deployment plan reviewed ✅
6. Rollback plan prepared ✅

## Troubleshooting

### Build Failures

**Symptom**: Docker build fails
**Solutions:**
- Check Dockerfile syntax
- Verify all COPY paths exist
- Ensure dependencies are in package.json
- Check build logs for specific errors

### Test Failures

**Symptom**: Tests fail in CI but pass locally
**Solutions:**
- Verify environment variables match
- Check database service is healthy
- Ensure correct Node.js version
- Review test logs for timing issues

### Deployment Failures

**Symptom**: Deployment fails health check
**Solutions:**
- Check application logs
- Verify database connectivity
- Ensure environment variables are set
- Check service resource limits

### Security Scan Failures

**Symptom**: Security workflow detects vulnerabilities
**Solutions:**
- Review vulnerability details
- Update affected dependencies
- Apply security patches
- Document false positives

## Performance Optimization

### Caching Strategies

**GitHub Actions cache:**
- npm dependencies cached by `actions/setup-node`
- Docker layer caching via `cache-from: type=gha`

**Build optimization:**
- Multi-stage Docker builds
- Minimal base images (Alpine)
- .dockerignore to exclude unnecessary files

### Parallel Execution

**Concurrent jobs:**
- Linting, type checking, and tests run in parallel
- Auth service and frontend builds run independently
- Security scans run concurrently

## Cost Optimization

**GitHub Actions minutes:**
- Free for public repositories
- 2,000 minutes/month for private (Free plan)
- Use self-hosted runners for cost savings

**Container Registry:**
- Free for public images
- 500MB free for private images
- Cleanup old images regularly

**Scheduled Workflows:**
- Security scans: Daily
- Performance tests: Weekly
- Dependency updates: Weekly

## Support

**For CI/CD issues:**
1. Check workflow logs in Actions tab
2. Review this documentation
3. Check GitHub Actions status page
4. Contact DevOps team

**Useful Links:**
- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Documentation](https://docs.docker.com/)
- [Prisma Deployment](https://www.prisma.io/docs/guides/deployment)
- [Next.js Deployment](https://nextjs.org/docs/deployment)

---

**Last Updated**: 2026-03-31  
**Maintained By**: DevOps Team  
**Version**: 1.0
