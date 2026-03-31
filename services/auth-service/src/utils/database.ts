import { PrismaClient } from '@prisma/client';

import logger from './logger';

/**
 * Prisma Client singleton instance
 */
class Database {
  private static instance: PrismaClient;

  public static getInstance(): PrismaClient {
    if (!Database.instance) {
      Database.instance = new PrismaClient({
        log: [
          {
            emit: 'event',
            level: 'query',
          },
          {
            emit: 'event',
            level: 'error',
          },
          {
            emit: 'event',
            level: 'info',
          },
          {
            emit: 'event',
            level: 'warn',
          },
        ],
      });

      // Log database queries in development
      if (process.env.NODE_ENV === 'development') {
        Database.instance.$on('query' as never, (e: unknown) => {
          const event = e as { query: string; duration: number };
          logger.debug(`Query: ${event.query} (${event.duration}ms)`);
        });
      }

      // Log database errors
      Database.instance.$on('error' as never, (e: unknown) => {
        const event = e as { message: string };
        logger.error(`Database error: ${event.message}`);
      });
    }

    return Database.instance;
  }

  /**
   * Connect to database
   */
  public static async connect(): Promise<void> {
    try {
      await Database.getInstance().$connect();
      logger.info('Database connected successfully');
    } catch (error) {
      logger.error('Failed to connect to database:', error);
      throw error;
    }
  }

  /**
   * Disconnect from database
   */
  public static async disconnect(): Promise<void> {
    await Database.getInstance().$disconnect();
    logger.info('Database disconnected');
  }

  /**
   * Health check for database
   */
  public static async healthCheck(): Promise<boolean> {
    try {
      await Database.getInstance().$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      logger.error('Database health check failed:', error);
      return false;
    }
  }
}

// Export singleton instance
export const prisma = Database.getInstance();
export default Database;
