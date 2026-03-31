# CI/CD Quick Start Guide

Quick reference for developers working with our CI/CD pipeline.

## 🚀 Quick Commands

### Local Docker Builds

```bash
# Build auth service
docker build -t auth-service:local -f services/auth-service/Dockerfile .

# Build frontend
docker build -t frontend:local \
  --build-arg NEXT_PUBLIC_API_URL="http://localhost:4001" \
  -f frontend/web-app/Dockerfile .

# Run auth service
docker run -p 4001:4001 \
  -e DATABASE_URL="postgresql://..." \
  -e JWT_SECRET="your-secret" \
  -e REFRESH_TOKEN_SECRET="your-refresh-secret" \
  auth-service:local

# Run frontend
docker run -p 3000:3000 frontend:local
```

### Testing Locally

```bash
# Run linting
npm run lint

# Run type check
npm run typecheck

# Run build
npm run build

# Run API tests
cd services/auth-service
./scripts/test-api.sh
```

## 📋 Workflow Triggers

| Workflow | Trigger | Purpose |
|----------|---------|---------|
| **CI** | Push/PR to main/develop | Code quality, tests, builds |
| **Build Docker** | Push/PR/Tags | Docker image builds |
| **Deploy** | Push to main/develop | Staging/production deploy |
| **Security** | Push/PR/Daily/Manual | Security scanning |
| **Performance** | Weekly/Manual | Performance benchmarks |

## 🔑 Required Secrets

Configure in: **Settings → Secrets and variables → Actions**

### For All Environments
```
GITHUB_TOKEN (auto-provided)
```

### For Staging
```
STAGING_API_URL
STAGING_DATABASE_URL
NEXT_PUBLIC_API_URL (staging)
```

### For Production
```
PRODUCTION_API_URL
PRODUCTION_DATABASE_URL
NEXT_PUBLIC_API_URL (production)
```

### Optional Notifications
```
SLACK_WEBHOOK_URL
DISCORD_WEBHOOK_URL
```

## 🌊 Git Flow

### Feature Development
```bash
# Create feature branch
git checkout -b feature/my-feature develop

# Make changes and commit
git add .
git commit -m "feat: add new feature"

# Push and create PR
git push origin feature/my-feature
# Create PR to develop on GitHub
```

### Release to Staging
```bash
# Merge PR to develop
# Auto-deploys to staging

# Or push directly (not recommended)
git checkout develop
git merge feature/my-feature
git push origin develop
```

### Release to Production
```bash
# Create release PR
git checkout -b release/v1.0.0 develop

# Update version in package.json files
npm version minor

# Commit and push
git add .
git commit -m "chore: bump version to v1.0.0"
git push origin release/v1.0.0

# Create PR to main
# After approval, merge to main

# Tag the release
git checkout main
git pull
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

## ✅ PR Checklist

Before creating a PR, ensure:

- [ ] Code lints successfully (`npm run lint`)
- [ ] Types check successfully (`npm run typecheck`)
- [ ] Build completes (`npm run build`)
- [ ] Tests pass (if applicable)
- [ ] No security vulnerabilities introduced
- [ ] Environment variables documented
- [ ] Database migrations tested locally
- [ ] PR description filled out

## 🔍 Monitoring CI Status

### Check Workflow Status
1. Go to **Actions** tab
2. Select workflow from left sidebar
3. View run details and logs

### Check Security Alerts
1. Go to **Security** tab
2. View **Dependabot alerts**
3. View **Code scanning alerts**

### Check Deployments
1. Go to **Deployments** (in sidebar or via Environments)
2. View deployment history
3. Check health status

## 🐛 Troubleshooting

### Build Fails
```bash
# Check locally first
npm ci
npm run build

# Check Docker build
docker build -t test -f services/auth-service/Dockerfile .
```

### Tests Fail
```bash
# Run tests locally
cd services/auth-service
npm test

# Check database connection
npx prisma db execute --stdin <<< "SELECT 1;"
```

### Security Scan Fails
```bash
# Run npm audit locally
npm audit

# Fix vulnerabilities
npm audit fix

# Update specific package
npm update package-name
```

### Deploy Fails
1. Check workflow logs in Actions tab
2. Verify environment secrets are set
3. Check database connectivity
4. Review health check endpoint

## 🔄 Manual Workflows

### Trigger Manual Deploy
1. Go to **Actions** → **Deploy**
2. Click **Run workflow**
3. Select environment (staging/production)
4. Click **Run workflow**

### Trigger Security Scan
1. Go to **Actions** → **Security Scan**
2. Click **Run workflow**
3. Click **Run workflow**

### Trigger Performance Tests
1. Go to **Actions** → **Performance Tests**
2. Click **Run workflow**
3. Click **Run workflow**

## 📦 Docker Image Tags

Images are tagged with:
- `latest` - Most recent build
- `main` - Latest from main branch
- `develop` - Latest from develop branch
- `pr-123` - Pull request #123
- `v1.2.3` - Semantic version tag
- `main-abc1234` - Branch + git SHA

### Pull an Image
```bash
# Pull latest auth service
docker pull ghcr.io/your-org/auth-service:latest

# Pull specific version
docker pull ghcr.io/your-org/auth-service:v1.0.0

# Pull from PR
docker pull ghcr.io/your-org/auth-service:pr-123
```

## 🔐 Security Best Practices

1. **Never commit secrets** - Use GitHub Secrets
2. **Review dependencies** - Check Dependabot PRs
3. **Update regularly** - Keep packages up to date
4. **Scan locally** - Run security checks before pushing
5. **Use signed commits** - Enable GPG signing
6. **Enable 2FA** - On your GitHub account
7. **Review PRs carefully** - Check for security issues

## 📞 Getting Help

- **CI/CD Issues**: Check `.github/CICD.md` for detailed docs
- **Workflow Errors**: Review logs in Actions tab
- **Security Alerts**: Check Security tab
- **General Help**: Contact DevOps team

## 📚 Additional Resources

- [Full CI/CD Documentation](.github/CICD.md)
- [Testing Guide](../TESTING_GUIDE.md)
- [Database Guide](../services/auth-service/DATABASE.md)
- [Getting Started](../GETTING_STARTED.md)
- [Implementation Guide](../IMPLEMENTATION_GUIDE.md)

---

**Last Updated**: 2026-03-31  
**Quick Reference**: For detailed information, see `.github/CICD.md`
