# Docker Sandbox Integration

The Challenge Service includes Docker integration for running isolated challenge environments. This allows hands-on security challenges with real vulnerable applications.

## Overview

When a user starts a challenge that requires a sandbox (`requires_sandbox: true`), the service:

1. Creates an isolated Docker container from the challenge's image
2. Applies resource limits (CPU, memory)
3. Exposes the application on a random host port
4. Returns the access URL to the user
5. Automatically cleans up expired containers

## Features

- **Automatic Container Lifecycle**: Containers are created on challenge start and cleaned up on completion
- **Resource Limits**: CPU and memory limits prevent resource exhaustion
- **Security Hardening**: No new privileges, dropped capabilities, read-only root (optional)
- **Automatic Cleanup**: Scheduled job cleans up expired and abandoned containers
- **Health Monitoring**: Docker daemon health checks
- **Port Management**: Dynamic port allocation for concurrent challenges

## Prerequisites

### Docker Installation

**Windows:**
1. Install [Docker Desktop for Windows](https://www.docker.com/products/docker-desktop)
2. Ensure Docker is running
3. Test: `docker ps`

**Linux:**
```bash
# Install Docker Engine
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Start Docker
sudo systemctl start docker
sudo systemctl enable docker

# Add user to docker group
sudo usermod -aG docker $USER
```

**macOS:**
1. Install [Docker Desktop for Mac](https://www.docker.com/products/docker-desktop)
2. Start Docker Desktop
3. Test: `docker ps`

### Verify Installation

```bash
docker --version
docker ps
docker info
```

## Configuration

### Environment Variables

```env
# Docker Host (optional - defaults to local socket)
DOCKER_HOST=

# Challenge Timeouts
MAX_CHALLENGE_TIME=120              # Max time per challenge (minutes)
MAX_CONTAINER_LIFETIME=240          # Max container lifetime (minutes)

# Resource Limits
CONTAINER_CPU_LIMIT=1.0             # CPU limit (1 = 1 core)
CONTAINER_MEMORY_LIMIT=512m         # Memory limit (512m, 1g, etc.)
```

### Docker Socket

The service connects to Docker via:

- **Windows**: `//./pipe/docker_engine`
- **Linux/Mac**: `/var/run/docker.sock`

For remote Docker hosts, set `DOCKER_HOST`:
```env
DOCKER_HOST=tcp://192.168.1.100:2375
```

## Creating Challenge Images

### Basic Dockerfile

```dockerfile
FROM node:20-alpine

WORKDIR /app

# Copy application files
COPY package*.json ./
RUN npm ci --production

COPY . .

# Expose application port
EXPOSE 3000

# Non-root user for security
USER node

CMD ["node", "server.js"]
```

### Security Best Practices

1. **Use Alpine-based images**: Smaller attack surface
2. **Run as non-root user**: Security isolation
3. **Minimize layers**: Faster builds, smaller images
4. **No secrets in images**: Use environment variables
5. **Scan for vulnerabilities**: `docker scan <image>`

### Example: SQL Injection Challenge

```dockerfile
FROM php:8.1-apache

# Install MySQL extension
RUN docker-php-ext-install mysqli pdo pdo_mysql

# Copy vulnerable application
COPY ./vulnerable-app /var/www/html/

# Set up database
COPY ./init-db.sh /docker-entrypoint-initdb.d/

# Apache configuration
RUN a2enmod rewrite

EXPOSE 80

CMD ["apache2-foreground"]
```

### Building and Pushing Images

```bash
# Build image
docker build -t securecode/sql-injection-basic:latest .

# Test locally
docker run -p 3000:80 securecode/sql-injection-basic:latest

# Push to registry (optional)
docker tag securecode/sql-injection-basic:latest registry.example.com/securecode/sql-injection-basic:latest
docker push registry.example.com/securecode/sql-injection-basic:latest
```

## Challenge Configuration

### Database Schema

```prisma
model Challenge {
  // ... other fields

  // Docker/Sandbox config
  docker_image      String?   // e.g., "securecode/sql-injection:latest"
  docker_port       Int?      // Port exposed by container (default: 3000)
  requires_sandbox  Boolean   @default(false)
}
```

### Creating a Challenge with Sandbox

```typescript
await prisma.challenge.create({
  data: {
    title: 'SQL Injection - Login Bypass',
    slug: 'sql-injection-login-bypass',
    difficulty: 'beginner',
    challenge_type: 'flag_based',
    points: 100,
    
    // Docker configuration
    docker_image: 'securecode/sql-injection-basic:latest',
    docker_port: 3000,
    requires_sandbox: true,
    
    // ... other fields
  },
});
```

## API Usage

### Start Challenge with Sandbox

```bash
POST /api/v1/challenges/:id/start
Authorization: Bearer <token>
```

Response:
```json
{
  "id": "uuid",
  "challenge_id": "uuid",
  "status": "in_progress",
  "sandbox_id": "abc123...",
  "sandbox_url": "http://localhost:35821",
  "started_at": "2024-01-15T10:00:00Z"
}
```

### Get Sandbox Status

```bash
GET /api/v1/sandbox/attempt/:attemptId/status
Authorization: Bearer <token>
```

Response:
```json
{
  "sandboxId": "abc123...",
  "url": "http://localhost:35821",
  "status": "running",
  "running": true,
  "startedAt": "2024-01-15T10:00:00Z"
}
```

### Get Sandbox Logs

```bash
GET /api/v1/sandbox/attempt/:attemptId/logs?tail=100
Authorization: Bearer <token>
```

### Stop Sandbox

```bash
POST /api/v1/sandbox/attempt/:attemptId/stop
Authorization: Bearer <token>
```

## Automatic Cleanup

The service automatically cleans up:

1. **Expired Attempts**: Containers older than `MAX_CONTAINER_LIFETIME`
2. **Completed Attempts**: Containers removed when challenge is completed/abandoned
3. **Orphaned Containers**: Containers without valid attempts

Cleanup runs every **5 minutes** via scheduled job.

### Manual Cleanup (Admin)

```bash
# Cleanup all expired containers
POST /api/v1/sandbox/cleanup/expired
Authorization: Bearer <admin-token>

# Cleanup specific user's containers
POST /api/v1/sandbox/cleanup/user/:userId
Authorization: Bearer <admin-token>

# List all challenge containers
GET /api/v1/sandbox/list
Authorization: Bearer <admin-token>
```

## Monitoring

### Docker System Info (Admin)

```bash
GET /api/v1/sandbox/system-info
Authorization: Bearer <admin-token>
```

Response:
```json
{
  "containers": 25,
  "containersRunning": 10,
  "containersPaused": 0,
  "containersStopped": 15,
  "images": 20,
  "memTotal": 16777216000,
  "cpus": 8
}
```

### Container Labels

All challenge containers are labeled:
```
securecode.challenge=<challenge-id>
securecode.user=<user-id>
securecode.attempt=<attempt-id>
securecode.created=<iso-timestamp>
securecode.expires=<iso-timestamp>
```

Query containers:
```bash
docker ps --filter "label=securecode.challenge"
```

## Security Considerations

### Container Isolation

Containers run with:
- **Limited CPU/Memory**: Prevents resource exhaustion
- **No New Privileges**: `--security-opt no-new-privileges`
- **Dropped Capabilities**: `--cap-drop ALL` + selective `--cap-add`
- **Network Isolation**: Bridge network, no direct host access
- **Restart Policy**: `on-failure` with max 2 retries

### Network Security

- Containers use **bridge network** (isolated from host)
- Only exposed ports are accessible
- No direct container-to-container communication
- Consider using **overlay networks** in production for multi-host

### Production Considerations

1. **Use container orchestration**: Kubernetes, Docker Swarm
2. **Implement rate limiting**: Prevent container spam
3. **Monitor resource usage**: Alert on high usage
4. **Scan images regularly**: `docker scan` or Trivy
5. **Use private registry**: Don't rely on Docker Hub
6. **Implement quotas**: Max containers per user
7. **Log aggregation**: Centralize container logs

## Troubleshooting

### Docker Connection Failed

**Error**: `Cannot connect to Docker daemon`

**Solution**:
```bash
# Check Docker is running
docker ps

# Check permissions (Linux)
sudo usermod -aG docker $USER
newgrp docker

# Restart Docker service
sudo systemctl restart docker
```

### Port Already in Use

**Error**: `Port already allocated`

**Solution**:
- Service uses dynamic port allocation
- Check for port conflicts: `netstat -tuln | grep <port>`
- Clean up old containers: `docker container prune`

### Container Fails to Start

**Error**: `Container exited with code 1`

**Solution**:
```bash
# Check container logs
docker logs <container-id>

# Inspect container
docker inspect <container-id>

# Test image locally
docker run -it <image> /bin/sh
```

### Image Pull Failed

**Error**: `Error pulling image`

**Solution**:
```bash
# Verify image exists
docker pull <image>

# Check registry auth
docker login <registry>

# Check image name/tag
docker search <image-name>
```

### High Resource Usage

**Solution**:
```bash
# Check container stats
docker stats

# Cleanup unused resources
docker system prune -a

# Reduce resource limits in .env
CONTAINER_CPU_LIMIT=0.5
CONTAINER_MEMORY_LIMIT=256m
```

### Containers Not Cleaning Up

**Solution**:
```bash
# Check scheduled jobs are running
# (Logs should show "Running cleanup job...")

# Manual cleanup
curl -X POST http://localhost:4003/api/v1/sandbox/cleanup/expired \
  -H "Authorization: Bearer <admin-token>"

# Force remove all challenge containers
docker ps -a --filter "label=securecode.challenge" -q | xargs docker rm -f
```

## Development Tips

### Local Testing

```bash
# Start service with Docker
npm run dev

# Create test container
docker run -d -p 3000:80 nginx:alpine

# Test Docker service
curl http://localhost:4003/api/v1/sandbox/system-info
```

### Debugging Containers

```bash
# Get shell in running container
docker exec -it <container-id> /bin/sh

# View container logs
docker logs -f <container-id>

# Copy files from container
docker cp <container-id>:/path/to/file ./local-file
```

### Performance Testing

```bash
# Test concurrent container creation
for i in {1..10}; do
  curl -X POST http://localhost:4003/api/v1/challenges/:id/start \
    -H "Authorization: Bearer $TOKEN" &
done
wait

# Monitor resources
docker stats
```

## Example Challenge Images

See `docker-images/` directory for example Dockerfiles:

- `sql-injection-basic/`: Basic SQL injection challenge
- `xss-reflected/`: Reflected XSS challenge
- `auth-jwt/`: JWT authentication challenge
- `idor-basic/`: IDOR vulnerability challenge

## Further Reading

- [Docker Security Best Practices](https://docs.docker.com/engine/security/)
- [Container Security](https://kubernetes.io/docs/concepts/security/pod-security-standards/)
- [Docker Resource Constraints](https://docs.docker.com/config/containers/resource_constraints/)
- [CTF Challenge Development](https://github.com/pwning/docs/blob/master/suggestions-for-running-a-ctf.markdown)
