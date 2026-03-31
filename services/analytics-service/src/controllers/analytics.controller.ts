import { Request, Response, NextFunction } from 'express';
import { EventType } from '@prisma/client';
import analyticsService from '../services/analytics.service';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

class AnalyticsController {
  /**
   * Track an event
   */
  async trackEvent(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      const {
        eventType,
        eventCategory,
        eventAction,
        resourceType,
        resourceId,
        metadata,
        sessionId,
        durationSeconds,
      } = req.body;

      if (!eventType || !eventCategory) {
        throw new AppError(400, 'Event type and category are required');
      }

      const activity = await analyticsService.trackEvent({
        userId,
        eventType: eventType as EventType,
        eventCategory,
        eventAction,
        resourceType,
        resourceId,
        metadata,
        sessionId,
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
        durationSeconds,
      });

      res.status(201).json({
        success: true,
        data: activity,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user activity history
   */
  async getUserActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.userId || req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      // Check authorization
      if (req.params.userId && req.user?.role !== 'admin' && req.params.userId !== req.user?.id) {
        throw new AppError(403, 'Not authorized to view this user\'s activity');
      }

      const {
        eventType,
        eventCategory,
        startDate,
        endDate,
        limit,
        offset,
      } = req.query;

      const result = await analyticsService.getUserActivity(userId, {
        eventType: eventType as EventType | undefined,
        eventCategory: eventCategory as string | undefined,
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        limit: limit ? parseInt(limit as string) : undefined,
        offset: offset ? parseInt(offset as string) : undefined,
      });

      res.json({
        success: true,
        data: result.activities,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Start a learning session
   */
  async startSession(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      const { sessionId } = req.body;

      if (!sessionId) {
        throw new AppError(400, 'Session ID is required');
      }

      const session = await analyticsService.startSession({
        userId,
        sessionId,
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      });

      res.status(201).json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * End a learning session
   */
  async endSession(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const { status } = req.body;

      const session = await analyticsService.endSession(sessionId, status);

      res.json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update session activity
   */
  async updateSessionActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const { sessionId } = req.params;
      const {
        pagesViewed,
        challengesAttempted,
        challengesCompleted,
        xpEarned,
      } = req.body;

      const session = await analyticsService.updateSessionActivity(sessionId, {
        pagesViewed,
        challengesAttempted,
        challengesCompleted,
        xpEarned,
      });

      res.json({
        success: true,
        data: session,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user active sessions
   */
  async getUserActiveSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      const sessions = await analyticsService.getUserActiveSessions(userId);

      res.json({
        success: true,
        data: sessions,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get event statistics
   */
  async getEventStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate, userId } = req.query;

      if (!startDate || !endDate) {
        throw new AppError(400, 'Start date and end date are required');
      }

      // Check authorization for user-specific stats
      if (userId && req.user?.role !== 'admin' && userId !== req.user?.id) {
        throw new AppError(403, 'Not authorized to view this user\'s statistics');
      }

      const stats = await analyticsService.getEventStatistics(
        new Date(startDate as string),
        new Date(endDate as string),
        userId as string | undefined
      );

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AnalyticsController();
