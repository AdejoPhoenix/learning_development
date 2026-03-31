.PHONY: help install dev build test lint format clean docker-up docker-down docker-logs db-migrate db-seed

# Colors for output
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
NC := \033[0m # No Color

help: ## Show this help message
	@echo '$(BLUE)SecureCode Academy - Development Commands$(NC)'
	@echo ''
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "$(GREEN)%-20s$(NC) %s\n", $$1, $$2}'

install: ## Install all dependencies
	@echo '$(BLUE)Installing dependencies...$(NC)'
	npm install
	@echo '$(GREEN)Dependencies installed successfully!$(NC)'

dev: ## Start all services in development mode
	@echo '$(BLUE)Starting development services...$(NC)'
	npm run dev

build: ## Build all services
	@echo '$(BLUE)Building services...$(NC)'
	npm run build

test: ## Run all tests
	@echo '$(BLUE)Running tests...$(NC)'
	npm run test

test-watch: ## Run tests in watch mode
	@echo '$(BLUE)Running tests in watch mode...$(NC)'
	npm run test -- --watch

lint: ## Run linting
	@echo '$(BLUE)Running linters...$(NC)'
	npm run lint

lint-fix: ## Fix linting issues
	@echo '$(BLUE)Fixing linting issues...$(NC)'
	npm run lint:fix

format: ## Format code with Prettier
	@echo '$(BLUE)Formatting code...$(NC)'
	npm run format

format-check: ## Check code formatting
	@echo '$(BLUE)Checking code formatting...$(NC)'
	npm run format:check

typecheck: ## Run TypeScript type checking
	@echo '$(BLUE)Running type checking...$(NC)'
	npm run typecheck

clean: ## Clean all build artifacts and dependencies
	@echo '$(RED)Cleaning project...$(NC)'
	npm run clean
	rm -rf dist build coverage .next out

docker-up: ## Start Docker services (databases, etc.)
	@echo '$(BLUE)Starting Docker services...$(NC)'
	docker-compose up -d
	@echo '$(GREEN)Docker services started!$(NC)'
	@echo ''
	@echo '$(YELLOW)Services available at:$(NC)'
	@echo '  PostgreSQL:     localhost:5432'
	@echo '  MongoDB:        localhost:27017'
	@echo '  Redis:          localhost:6379'
	@echo '  Elasticsearch:  localhost:9200'
	@echo '  Kibana:         http://localhost:5601'
	@echo '  MailHog UI:     http://localhost:8025'
	@echo '  MinIO Console:  http://localhost:9001'
	@echo '  Adminer:        http://localhost:8080'

docker-down: ## Stop Docker services
	@echo '$(BLUE)Stopping Docker services...$(NC)'
	docker-compose down
	@echo '$(GREEN)Docker services stopped!$(NC)'

docker-down-volumes: ## Stop Docker services and remove volumes
	@echo '$(RED)Stopping Docker services and removing volumes...$(NC)'
	docker-compose down -v
	@echo '$(GREEN)Docker services and volumes removed!$(NC)'

docker-logs: ## View Docker service logs
	docker-compose logs -f

docker-restart: docker-down docker-up ## Restart Docker services

db-setup: ## Complete database setup (migrate + seed)
	@echo '$(BLUE)Setting up database...$(NC)'
	cd services/auth-service && ./scripts/setup-db.sh

db-migrate: ## Run database migrations
	@echo '$(BLUE)Running database migrations...$(NC)'
	cd services/auth-service && npx prisma migrate dev
	@echo '$(GREEN)Migrations completed!$(NC)'

db-migrate-deploy: ## Deploy migrations (production)
	@echo '$(BLUE)Deploying migrations...$(NC)'
	cd services/auth-service && npx prisma migrate deploy
	@echo '$(GREEN)Migrations deployed!$(NC)'

db-migrate-create: ## Create a new migration
	@echo '$(BLUE)Creating new migration...$(NC)'
	@read -p "Migration name: " name; \
	cd services/auth-service && npx prisma migrate dev --name $$name

db-seed: ## Seed the database with sample data
	@echo '$(BLUE)Seeding database...$(NC)'
	cd services/auth-service && npx prisma db seed
	@echo '$(GREEN)Database seeded!$(NC)'

db-generate: ## Generate Prisma client
	@echo '$(BLUE)Generating Prisma client...$(NC)'
	cd services/auth-service && npx prisma generate
	@echo '$(GREEN)Prisma client generated!$(NC)'

db-reset: ## Reset database (drop and recreate)
	@echo '$(RED)Resetting database...$(NC)'
	cd services/auth-service && npx prisma migrate reset --force
	@echo '$(GREEN)Database reset complete!$(NC)'

db-studio: ## Open Prisma Studio
	@echo '$(BLUE)Opening Prisma Studio...$(NC)'
	cd services/auth-service && npx prisma studio

setup: docker-up install db-setup ## Initial project setup (Docker + Install + Database)
	@echo ''
	@echo '$(GREEN)✓ Complete setup finished!$(NC)'
	@echo ''
	@echo '$(YELLOW)Next steps:$(NC)'
	@echo '  1. Run: make dev (to start all services)'
	@echo '  2. Visit: http://localhost:3000'
	@echo '  3. Login with: admin@securecode.academy / Admin@123456'

dev-full: docker-up dev ## Start Docker services and development servers

status: ## Check status of Docker services
	@echo '$(BLUE)Docker Services Status:$(NC)'
	@docker-compose ps

logs-postgres: ## View PostgreSQL logs
	@docker-compose logs -f postgres

logs-mongodb: ## View MongoDB logs
	@docker-compose logs -f mongodb

logs-redis: ## View Redis logs
	@docker-compose logs -f redis
