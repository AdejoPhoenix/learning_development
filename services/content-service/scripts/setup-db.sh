#!/bin/bash

# Database Setup Script for Content Service
# Sets up the database with migrations and seed data

set -e  # Exit on error

echo "🗄️  Content Service - Database Setup"
echo "======================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is running
echo -e "${BLUE}Checking Docker...${NC}"
if ! docker ps > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running!${NC}"
    echo "Please start Docker Desktop and try again."
    exit 1
fi
echo -e "${GREEN}✓ Docker is running${NC}"
echo ""

# Check if PostgreSQL container is running
echo -e "${BLUE}Checking PostgreSQL...${NC}"
if ! docker ps | grep -q securecode-postgres; then
    echo -e "${RED}❌ PostgreSQL container is not running!${NC}"
    echo "Run: make docker-up"
    exit 1
fi
echo -e "${GREEN}✓ PostgreSQL is running${NC}"
echo ""

# Wait for PostgreSQL to be ready
echo -e "${BLUE}Waiting for PostgreSQL to be ready...${NC}"
max_attempts=30
attempt=0
while ! docker exec securecode-postgres pg_isready -U securecode > /dev/null 2>&1; do
    attempt=$((attempt + 1))
    if [ $attempt -ge $max_attempts ]; then
        echo -e "${RED}❌ PostgreSQL did not become ready in time${NC}"
        exit 1
    fi
    echo "Waiting... ($attempt/$max_attempts)"
    sleep 1
done
echo -e "${GREEN}✓ PostgreSQL is ready${NC}"
echo ""

# Generate Prisma Client
echo -e "${BLUE}Generating Prisma Client...${NC}"
npx prisma generate
echo -e "${GREEN}✓ Prisma Client generated${NC}"
echo ""

# Run migrations
echo -e "${BLUE}Running database migrations...${NC}"
npx prisma migrate deploy
echo -e "${GREEN}✓ Migrations applied${NC}"
echo ""

# Seed database
echo -e "${BLUE}Seeding database...${NC}"
npx prisma db seed
echo ""

echo -e "${GREEN}======================================"
echo "✅ Content service database setup complete!"
echo "======================================${NC}"
echo ""
echo "📚 Sample Data:"
echo "   5 courses (Web Security, API Security, SQL Injection, Cloud Security, Code Review)"
echo "   12+ modules across courses"
echo "   3 sample enrollments"
echo "   1 learning path"
echo ""
echo "🚀 Next steps:"
echo "   1. Start the content service: npm run dev"
echo "   2. Test API: curl http://localhost:4002/api/v1/courses"
echo "   3. View in browser: http://localhost:4002/health"
echo ""
