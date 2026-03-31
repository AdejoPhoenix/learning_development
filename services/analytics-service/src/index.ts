import app from './app';
import config from './config/env';
import logger from './utils/logger';
import prisma from './utils/database';
import redis from './utils/redis';
import analyticsService from './services/analytics.service';

const PORT = config.port;

// ==================== GRACEFUL SHUTDOWN ====================

async function gracefulShutdown(signal: string) {
  logger.info(`${signal} received. Starting graceful shutdown...`);

  // Close server
  server.close(() => {
    logger.info('HTTP server closed');
  });

  // Disconnect from database
  await prisma.$disconnect();
  logger.info('Database disconnected');

  // Disconnect from Redis
  redis.disconnect();
  logger.info('Redis disconnected');

  process.exit(0);
}

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// ==================== ERROR HANDLING ====================

process.on('unhandledRejection', (reason, promise) => {
  logger.error('Unhandled Rejection at:', { promise, reason });
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception:', error);
  process.exit(1);
});

// ==================== DATABASE CONNECTION ====================

async function connectDatabase() {
  try {
    await prisma.$connect();
    logger.info('Database connected successfully');
  } catch (error) {
    logger.error('Failed to connect to database:', error);
    process.exit(1);
  }
}

// ==================== BACKGROUND TASKS ====================

function setupBackgroundTasks() {
  // Timeout stale sessions every 5 minutes
  setInterval(async () => {
    try {
      await analyticsService.timeoutStaleSessions();
    } catch (error) {
      logger.error('Failed to timeout stale sessions:', error);
    }
  }, 5 * 60 * 1000);

  logger.info('Background tasks initialized');
}

// ==================== START SERVER ====================

async function startServer() {
  try {
    // Connect to database
    await connectDatabase();

    // Setup background tasks
    setupBackgroundTasks();

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`Analytics Service started`, {
        port: PORT,
        environment: config.nodeEnv,
        nodeVersion: process.version,
      });
    });

    return server;
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

const server = startServer();

export default server;
