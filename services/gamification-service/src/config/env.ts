import dotenv from 'dotenv';
import path from 'path';

// Load environment variables
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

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

  // XP Configuration
  baseXpChallenge: number;
  xpMultipliers: {
    beginner: number;
    intermediate: number;
    advanced: number;
    expert: number;
  };
  speedBonusPercentage: number;
  firstAttemptBonus: number;
  dailyLoginXp: number;
  streakBonusPerDay: number;

  // Leveling
  maxLevel: number;
  xpCurveFactor: number;

  // CORS
  corsOrigin: string;

  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

export const config: Config = {
  port: parseInt(process.env.PORT || '4004'),
  nodeEnv: process.env.NODE_ENV || 'development',

  databaseUrl: process.env.DATABASE_URL || '',

  redisHost: process.env.REDIS_HOST || 'localhost',
  redisPort: parseInt(process.env.REDIS_PORT || '6379'),
  redisPassword: process.env.REDIS_PASSWORD,

  baseXpChallenge: parseInt(process.env.BASE_XP_CHALLENGE || '100'),
  xpMultipliers: {
    beginner: parseFloat(process.env.XP_MULTIPLIER_BEGINNER || '1.0'),
    intermediate: parseFloat(process.env.XP_MULTIPLIER_INTERMEDIATE || '1.5'),
    advanced: parseFloat(process.env.XP_MULTIPLIER_ADVANCED || '2.0'),
    expert: parseFloat(process.env.XP_MULTIPLIER_EXPERT || '3.0'),
  },
  speedBonusPercentage: parseInt(process.env.SPEED_BONUS_PERCENTAGE || '20'),
  firstAttemptBonus: parseInt(process.env.FIRST_ATTEMPT_BONUS || '50'),
  dailyLoginXp: parseInt(process.env.DAILY_LOGIN_XP || '10'),
  streakBonusPerDay: parseInt(process.env.STREAK_BONUS_PER_DAY || '5'),

  maxLevel: parseInt(process.env.MAX_LEVEL || '50'),
  xpCurveFactor: parseFloat(process.env.XP_CURVE_FACTOR || '1.5'),

  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',

  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100'),
};

export function validateConfig(): void {
  const required = ['DATABASE_URL'];

  for (const key of required) {
    if (!process.env[key]) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }
}
