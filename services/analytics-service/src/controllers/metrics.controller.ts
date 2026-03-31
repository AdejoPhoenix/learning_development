import { Request, Response, NextFunction } from 'express';
import metricsService from '../services/metrics.service';
import { AppError } from '../middleware/error.middleware';

class MetricsController {
  /**
   * Get user metrics
   */
  async getUserMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.userId || req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      // Check authorization
      if (req.params.userId && req.user?.role !== 'admin' && req.params.userId !== req.user?.id) {
        throw new AppError(403, 'Not authorized to view this user\'s metrics');
      }

      const metrics = await metricsService.getUserMetrics(userId);

      if (!metrics) {
        throw new AppError(404, 'User metrics not found');
      }

      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user metrics (Admin only)
   */
  async updateUserMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;

      const metrics = await metricsService.updateUserMetrics(userId);

      res.json({
        success: true,
        data: metrics,
        message: 'User metrics updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get daily metrics
   */
  async getDailyMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate } = req.query;

      if (!startDate || !endDate) {
        throw new AppError(400, 'Start date and end date are required');
      }

      const metrics = await metricsService.getDailyMetrics(
        new Date(startDate as string),
        new Date(endDate as string)
      );

      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update daily metrics (Admin only)
   */
  async updateDailyMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { date } = req.body;

      const metrics = await metricsService.updateDailyMetrics(
        date ? new Date(date) : new Date()
      );

      res.json({
        success: true,
        data: metrics,
        message: 'Daily metrics updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get challenge metrics
   */
  async getChallengeMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;

      const metrics = await metricsService.getChallengeMetrics(challengeId);

      if (!metrics) {
        throw new AppError(404, 'Challenge metrics not found');
      }

      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update challenge metrics (Admin only)
   */
  async updateChallengeMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;

      const metrics = await metricsService.updateChallengeMetrics(challengeId);

      res.json({
        success: true,
        data: metrics,
        message: 'Challenge metrics updated successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get top challenges
   */
  async getTopChallenges(req: Request, res: Response, next: NextFunction) {
    try {
      const { limit, sortBy } = req.query;

      const metrics = await metricsService.getTopChallenges(
        limit ? parseInt(limit as string) : 10,
        (sortBy as 'completions' | 'attempts' | 'completion_rate') || 'completions'
      );

      res.json({
        success: true,
        data: metrics,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get streak metrics for user
   */
  async getStreakMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.userId || req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      // Check authorization
      if (req.params.userId && req.user?.role !== 'admin' && req.params.userId !== req.user?.id) {
        throw new AppError(403, 'Not authorized to view this user\'s streak');
      }

      const streakMetrics = await metricsService.calculateStreakMetrics(userId);

      res.json({
        success: true,
        data: streakMetrics,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new MetricsController();
