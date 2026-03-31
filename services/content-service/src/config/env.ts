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

  // S3/MinIO
  s3Endpoint: string;
  s3AccessKeyId: string;
  s3SecretAccessKey: string;
  s3BucketName: string;
  s3Region: string;
  s3ForcePathStyle: boolean;

  // Elasticsearch
  elasticsearchNode: string;
  elasticsearchUsername?: string;
  elasticsearchPassword?: string;

  // CORS
  corsOrigin: string;

  // Rate Limiting
  rateLimitWindowMs: number;
  rateLimitMaxRequests: number;
}

export const config: Config = {
  port: parseInt(process.env.PORT || '4002', 10),
  nodeEnv: process.env.NODE_ENV || 'development',

  databaseUrl: process.env.DATABASE_URL || '',

  redisHost: process.env.REDIS_HOST || 'localhost',
  redisPort: parseInt(process.env.REDIS_PORT || '6379', 10),
  redisPassword: process.env.REDIS_PASSWORD,

  s3Endpoint: process.env.S3_ENDPOINT || 'http://localhost:9000',
  s3AccessKeyId: process.env.S3_ACCESS_KEY_ID || 'minioadmin',
  s3SecretAccessKey: process.env.S3_SECRET_ACCESS_KEY || 'minioadmin',
  s3BucketName: process.env.S3_BUCKET_NAME || 'securecode-content',
  s3Region: process.env.S3_REGION || 'us-east-1',
  s3ForcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',

  elasticsearchNode: process.env.ELASTICSEARCH_NODE || 'http://localhost:9200',
  elasticsearchUsername: process.env.ELASTICSEARCH_USERNAME,
  elasticsearchPassword: process.env.ELASTICSEARCH_PASSWORD,

  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:3000',

  rateLimitWindowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000', 10),
  rateLimitMaxRequests: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100', 10),
};

export function validateConfig(): void {
  const requiredVars = [
    'DATABASE_URL',
    'S3_ACCESS_KEY_ID',
    'S3_SECRET_ACCESS_KEY',
  ];

  const missing = requiredVars.filter(varName => !process.env[varName]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
