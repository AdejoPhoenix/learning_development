import logger from './logger';
import attemptService from '../services/attempt.service';
import dockerService from '../services/docker.service';
import { config } from '../config/env';

class Scheduler {
  private intervals: NodeJS.Timeout[] = [];

  /**
   * Start all scheduled jobs
   */
  start() {
    logger.info('Starting scheduled jobs...');

    // Cleanup expired attempts and containers every 5 minutes
    const cleanupInterval = setInterval(async () => {
      try {
        logger.debug('Running cleanup job...');

        // Cleanup expired attempts
        const expiredAttempts = await attemptService.cleanupExpiredAttempts(
          config.maxContainerLifetime
        );

        if (expiredAttempts > 0) {
          logger.info('Cleanup job completed', {
            expiredAttempts,
          });
        }
      } catch (error: any) {
        logger.error('Cleanup job failed', { error: error.message });
      }
    }, 5 * 60 * 1000); // Every 5 minutes

    this.intervals.push(cleanupInterval);

    // Health check for Docker every 1 minute
    const dockerHealthInterval = setInterval(async () => {
      try {
        const healthy = await dockerService.healthCheck();
        if (!healthy) {
          logger.warn('Docker health check failed');
        }
      } catch (error: any) {
        logger.error('Docker health check error', { error: error.message });
      }
    }, 60 * 1000); // Every 1 minute

    this.intervals.push(dockerHealthInterval);

    logger.info('Scheduled jobs started', {
      cleanupInterval: '5 minutes',
      dockerHealthCheck: '1 minute',
    });
  }

  /**
   * Stop all scheduled jobs
   */
  stop() {
    logger.info('Stopping scheduled jobs...');

    this.intervals.forEach(interval => clearInterval(interval));
    this.intervals = [];

    logger.info('Scheduled jobs stopped');
  }
}

export default new Scheduler();
