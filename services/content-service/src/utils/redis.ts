import Redis from 'ioredis';
import { config } from '../config/env';
import logger from './logger';

class RedisClient {
  private static instance: Redis;

  private constructor() {}

  public static getInstance(): Redis {
    if (!RedisClient.instance) {
      RedisClient.instance = new Redis({
        host: config.redisHost,
        port: config.redisPort,
        password: config.redisPassword,
        retryStrategy: (times: number) => {
          const delay = Math.min(times * 50, 2000);
          return delay;
        },
        maxRetriesPerRequest: 3,
      });

      RedisClient.instance.on('connect', () => {
        logger.info('Redis connection established');
      });

      RedisClient.instance.on('error', (error) => {
        logger.error('Redis connection error', { error: error.message });
      });

      RedisClient.instance.on('close', () => {
        logger.warn('Redis connection closed');
      });
    }

    return RedisClient.instance;
  }

  public static async disconnect(): Promise<void> {
    if (RedisClient.instance) {
      await RedisClient.instance.quit();
      logger.info('Redis connection closed gracefully');
    }
  }

  public static async healthCheck(): Promise<boolean> {
    try {
      const redis = RedisClient.getInstance();
      const result = await redis.ping();
      return result === 'PONG';
    } catch (error) {
      logger.error('Redis health check failed', { error });
      return false;
    }
  }
}

export const redis = RedisClient.getInstance();
export default RedisClient;
