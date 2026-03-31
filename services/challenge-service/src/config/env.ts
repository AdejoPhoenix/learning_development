import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.join(__dirname, '../../.env') });

export interface Config {
  // Server
  port: number;
  nodeEnv: string;

  // Database
  databaseUrl: string;

  // Redis
  redisHost: string;
  redisPort: number;
  redisPassword?: string;

  // Docker
  dockerHost?: string;
  dockerPort?: number;
  dockerCertPath?: string;

  // Challenge Configuration
  maxChallengeTime: number; // Maximum time for a challenge in minutes
  maxContainerLifetime: number; // Maximum container lifetime in hours
  containerCpuLimit: string;
  containerMemoryLimit: string;

  // CORS
  corsOrigin: string;

  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

export const config: Config = {
  port: parseInt(process.env.PORT || '4003', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  databaseUrl: process.env.DATABASE_URL || '',

  redisHost: process.env.REDIS_HOST || 'localhost',
  redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
  redisPassword: process.env.REDIS_PASSWORD,

  dockerHost: process.env.DOCKER_HOST,
  dockerPort: process.env.DOCKER_PORT ? parseInt(process.env.DOCKER_PORT) : undefined,
  dockerCertPath: process.env.DOCKER_CERT_PATH,

  maxChallengeTime: parseInt(process.env.MAX_CHALLENGE_TIME || '120', 10),
  maxContainerLifetime: parseInt(process.env.MAX_CONTAINER_LIFETIME || '4', 10),
  containerCpuLimit: process.env.CONTAINER_CPU_LIMIT || '1',
  containerMemoryLimit: process.env.CONTAINER_MEMORY_LIMIT || '512m',

  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',

  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
};

export function validateConfig(): void {
  const requiredVars = ['DATABASE_URL'];

  const missing = requiredVars.filter(varName => !process.env[varName]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
