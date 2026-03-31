import { PrismaClient } from '@prisma/client';
import logger from './logger';

class Database {
  private static instance: PrismaClient;

  private constructor() {}

  public static getInstance(): PrismaClient {
    if (!Database.instance) {
      Database.instance = new PrismaClient({
        log: [
          { emit: 'event', level: 'query' },
          { emit: 'event', level: 'error' },
          { emit: 'event', level: 'warn' },
        ],
      });

      // Log queries in development
      if (process.env.NODE_ENV === 'development') {
        Database.instance.$on('query', (e: any) => {
          logger.debug('Prisma Query', {
            query: e.query,
            params: e.params,
            duration: `${e.duration}ms`,
          });
        });
      }

      // Log errors
      Database.instance.$on('error', (e: any) => {
        logger.error('Prisma Error', { message: e.message });
      });

      // Log warnings
      Database.instance.$on('warn', (e: any) => {
        logger.warn('Prisma Warning', { message: e.message });
      });

      logger.info('Database connection established');
    }

    return Database.instance;
  }

  public static async disconnect(): Promise<void> {
    if (Database.instance) {
      await Database.instance.$disconnect();
      logger.info('Database connection closed');
    }
  }

  public static async healthCheck(): Promise<boolean> {
    try {
      const db = Database.getInstance();
      await db.$queryRaw`SELECT 1`;
      return true;
    } catch (error) {
      logger.error('Database health check failed', { error });
      return false;
    }
  }
}

export const prisma = Database.getInstance();
export default Database;
