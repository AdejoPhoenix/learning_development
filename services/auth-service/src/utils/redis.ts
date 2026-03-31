import { createClient, RedisClientType } from 'redis';

import { config } from '../config/env';

import logger from './logger';

/**
 * Redis Client singleton
 */
class RedisClient {
  private static instance: RedisClientType;
  private static isConnected = false;

  public static getInstance(): RedisClientType {
    if (!RedisClient.instance) {
      RedisClient.instance = createClient({
        url: config.redisUrl,
      });

      // Error handling
      RedisClient.instance.on('error', (err) => {
        logger.error('Redis Client Error:', err);
      });

      RedisClient.instance.on('connect', () => {
        logger.info('Redis client connected');
        RedisClient.isConnected = true;
      });

      RedisClient.instance.on('disconnect', () => {
        logger.warn('Redis client disconnected');
        RedisClient.isConnected = false;
      });

      RedisClient.instance.on('reconnecting', () => {
        logger.info('Redis client reconnecting...');
      });
    }

    return RedisClient.instance;
  }

  /**
   * Connect to Redis
   */
  public static async connect(): Promise<void> {
    if (RedisClient.isConnected) {
      return;
    }

    try {
      const client = RedisClient.getInstance();
      await client.connect();
      logger.info('Redis connected successfully');
    } catch (error) {
      logger.error('Failed to connect to Redis:', error);
      throw error;
    }
  }

  /**
   * Disconnect from Redis
   */
  public static async disconnect(): Promise<void> {
    if (!RedisClient.isConnected) {
      return;
    }

    try {
      await RedisClient.getInstance().quit();
      logger.info('Redis disconnected');
    } catch (error) {
      logger.error('Failed to disconnect from Redis:', error);
      throw error;
    }
  }

  /**
   * Health check
   */
  public static async healthCheck(): Promise<boolean> {
    try {
      const response = await RedisClient.getInstance().ping();
      return response === 'PONG';
    } catch (error) {
      logger.error('Redis health check failed:', error);
      return false;
    }
  }

  /**
   * Set value with expiration
   */
  public static async set(key: string, value: string, expiresInSeconds?: number): Promise<void> {
    const client = RedisClient.getInstance();
    if (expiresInSeconds) {
      await client.setEx(key, expiresInSeconds, value);
    } else {
      await client.set(key, value);
    }
  }

  /**
   * Get value
   */
  public static async get(key: string): Promise<string | null> {
    return RedisClient.getInstance().get(key);
  }

  /**
   * Delete key
   */
  public static async del(key: string): Promise<number> {
    return RedisClient.getInstance().del(key);
  }

  /**
   * Check if key exists
   */
  public static async exists(key: string): Promise<boolean> {
    const result = await RedisClient.getInstance().exists(key);
    return result === 1;
  }
}

// Export Redis client instance
export const redis = RedisClient.getInstance();
export default RedisClient;
