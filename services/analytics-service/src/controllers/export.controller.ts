import { Request, Response, NextFunction } from 'express';
import exportService, { ExportFormat } from '../services/export.service';
import analyticsService from '../services/analytics.service';
import metricsService from '../services/metrics.service';
import prisma from '../utils/database';
import { AppError } from '../middleware/error.middleware';

class ExportController {
  /**
   * Export user activities
   */
  async exportUserActivities(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.userId || req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      // Check authorization
      if (req.params.userId && req.user?.role !== 'admin' && req.params.userId !== req.user?.id) {
        throw new AppError(403, 'Not authorized to export this user\'s activities');
      }

      const { startDate, endDate, limit } = req.query;

      const result = await analyticsService.getUserActivity(userId, {
        startDate: startDate ? new Date(startDate as string) : undefined,
        endDate: endDate ? new Date(endDate as string) : undefined,
        limit: limit ? parseInt(limit as string) : 10000,
      });

      // Validate export size
      const isValid = await exportService.validateExportSize(result.activities);
      if (!isValid) {
        throw new AppError(400, 'Export size exceeds maximum allowed size');
      }

      const filePath = await exportService.exportUserActivities(
        result.activities,
        userId
      );

      res.json({
        success: true,
        data: {
          filePath,
          recordCount: result.activities.length,
          format: 'csv',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export user metrics
   */
  async exportUserMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { format } = req.query;

      const metrics = await prisma.userMetrics.findMany({
        take: 10000, // Limit for safety
      });

      // Validate export size
      const isValid = await exportService.validateExportSize(metrics);
      if (!isValid) {
        throw new AppError(400, 'Export size exceeds maximum allowed size');
      }

      const filePath = await exportService.exportUserMetrics(
        metrics,
        (format as ExportFormat) || 'csv'
      );

      res.json({
        success: true,
        data: {
          filePath,
          recordCount: metrics.length,
          format: format || 'csv',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export daily metrics
   */
  async exportDailyMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate, format } = req.query;

      if (!startDate || !endDate) {
        throw new AppError(400, 'Start date and end date are required');
      }

      const metrics = await metricsService.getDailyMetrics(
        new Date(startDate as string),
        new Date(endDate as string)
      );

      // Validate export size
      const isValid = await exportService.validateExportSize(metrics);
      if (!isValid) {
        throw new AppError(400, 'Export size exceeds maximum allowed size');
      }

      const filePath = await exportService.exportDailyMetrics(
        metrics,
        (format as ExportFormat) || 'csv'
      );

      res.json({
        success: true,
        data: {
          filePath,
          recordCount: metrics.length,
          format: format || 'csv',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export challenge metrics
   */
  async exportChallengeMetrics(req: Request, res: Response, next: NextFunction) {
    try {
      const { format } = req.query;

      const metrics = await prisma.challengeMetrics.findMany();

      // Validate export size
      const isValid = await exportService.validateExportSize(metrics);
      if (!isValid) {
        throw new AppError(400, 'Export size exceeds maximum allowed size');
      }

      const filePath = await exportService.exportChallengeMetrics(
        metrics,
        (format as ExportFormat) || 'csv'
      );

      res.json({
        success: true,
        data: {
          filePath,
          recordCount: metrics.length,
          format: format || 'csv',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export learning sessions
   */
  async exportLearningSessions(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, startDate, endDate, format } = req.query;

      // Check authorization for user-specific export
      if (userId && req.user?.role !== 'admin' && userId !== req.user?.id) {
        throw new AppError(403, 'Not authorized to export this user\'s sessions');
      }

      const where: any = {};

      if (userId) where.user_id = userId;
      if (startDate || endDate) {
        where.started_at = {};
        if (startDate) where.started_at.gte = new Date(startDate as string);
        if (endDate) where.started_at.lte = new Date(endDate as string);
      }

      const sessions = await prisma.learningSession.findMany({
        where,
        take: 10000,
        orderBy: { started_at: 'desc' },
      });

      // Validate export size
      const isValid = await exportService.validateExportSize(sessions);
      if (!isValid) {
        throw new AppError(400, 'Export size exceeds maximum allowed size');
      }

      const filePath = await exportService.exportLearningSessions(
        sessions,
        (format as ExportFormat) || 'csv'
      );

      res.json({
        success: true,
        data: {
          filePath,
          recordCount: sessions.length,
          format: format || 'csv',
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export custom data
   */
  async exportCustomData(req: Request, res: Response, next: NextFunction) {
    try {
      const { data, filename, format } = req.body;

      if (!data || !Array.isArray(data)) {
        throw new AppError(400, 'Data must be an array');
      }

      if (!filename) {
        throw new AppError(400, 'Filename is required');
      }

      // Validate export size
      const isValid = await exportService.validateExportSize(data);
      if (!isValid) {
        throw new AppError(400, 'Export size exceeds maximum allowed size');
      }

      const filePath = await exportService.exportData(data, {
        filename,
        format: (format as ExportFormat) || 'json',
      });

      res.json({
        success: true,
        data: {
          filePath,
          recordCount: data.length,
          format: format || 'json',
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ExportController();
