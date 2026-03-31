import { Request, Response, NextFunction } from 'express';
import reportingService, { ReportFilters } from '../services/reporting.service';
import exportService, { ExportFormat } from '../services/export.service';
import { AppError } from '../middleware/error.middleware';

class ReportingController {
  /**
   * Generate user progress report
   */
  async generateUserProgressReport(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = req.params.userId || req.user?.id;

      if (!userId) {
        throw new AppError(401, 'User not authenticated');
      }

      // Check authorization
      if (req.params.userId && req.user?.role !== 'admin' && req.params.userId !== req.user?.id) {
        throw new AppError(403, 'Not authorized to view this user\'s report');
      }

      const { startDate, endDate, save } = req.query;

      const filters: ReportFilters = {};
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const reportData = await reportingService.generateUserProgressReport(
        userId,
        filters
      );

      // Optionally save the report
      let savedReport = null;
      if (save === 'true') {
        savedReport = await reportingService.saveReport(
          {
            name: `User Progress Report - ${userId}`,
            description: 'Comprehensive user progress and activity report',
            reportType: 'user_progress',
            filters,
            generatedBy: req.user?.id || 'system',
          },
          reportData
        );
      }

      res.json({
        success: true,
        data: reportData,
        reportId: savedReport?.id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate platform metrics report
   */
  async generatePlatformMetricsReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { startDate, endDate, save } = req.query;

      const filters: ReportFilters = {};
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const reportData = await reportingService.generatePlatformMetricsReport(
        filters
      );

      // Optionally save the report
      let savedReport = null;
      if (save === 'true') {
        savedReport = await reportingService.saveReport(
          {
            name: 'Platform Metrics Report',
            description: 'Platform-wide metrics and statistics',
            reportType: 'platform_metrics',
            filters,
            generatedBy: req.user?.id || 'system',
          },
          reportData
        );
      }

      res.json({
        success: true,
        data: reportData,
        reportId: savedReport?.id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate challenge analytics report
   */
  async generateChallengeAnalyticsReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;
      const { startDate, endDate, save } = req.query;

      const filters: ReportFilters = {};
      if (startDate) filters.startDate = new Date(startDate as string);
      if (endDate) filters.endDate = new Date(endDate as string);

      const reportData = await reportingService.generateChallengeAnalyticsReport(
        challengeId,
        filters
      );

      // Optionally save the report
      let savedReport = null;
      if (save === 'true') {
        savedReport = await reportingService.saveReport(
          {
            name: `Challenge Analytics Report${challengeId ? ` - ${challengeId}` : ''}`,
            description: 'Detailed challenge performance analytics',
            reportType: 'challenge_analytics',
            filters,
            generatedBy: req.user?.id || 'system',
          },
          reportData
        );
      }

      res.json({
        success: true,
        data: reportData,
        reportId: savedReport?.id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Generate retention report
   */
  async generateRetentionReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { save } = req.query;

      const reportData = await reportingService.generateRetentionReport();

      // Optionally save the report
      let savedReport = null;
      if (save === 'true') {
        savedReport = await reportingService.saveReport(
          {
            name: 'User Retention Report',
            description: 'Cohort analysis and retention metrics',
            reportType: 'retention',
            generatedBy: req.user?.id || 'system',
          },
          reportData
        );
      }

      res.json({
        success: true,
        data: reportData,
        reportId: savedReport?.id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get report by ID
   */
  async getReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { reportId } = req.params;

      const report = await reportingService.getReport(reportId);

      if (!report) {
        throw new AppError(404, 'Report not found');
      }

      // Check authorization
      if (req.user?.role !== 'admin' && report.generated_by !== req.user?.id) {
        throw new AppError(403, 'Not authorized to view this report');
      }

      res.json({
        success: true,
        data: report,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List reports
   */
  async listReports(req: Request, res: Response, next: NextFunction) {
    try {
      const { reportType, limit, offset } = req.query;

      const filters: any = {
        reportType: reportType as string | undefined,
        limit: limit ? parseInt(limit as string) : 50,
        offset: offset ? parseInt(offset as string) : 0,
      };

      // Non-admin users can only see their own reports
      if (req.user?.role !== 'admin') {
        filters.generatedBy = req.user?.id;
      }

      const result = await reportingService.listReports(filters);

      res.json({
        success: true,
        data: result.reports,
        pagination: result.pagination,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Export report
   */
  async exportReport(req: Request, res: Response, next: NextFunction) {
    try {
      const { reportId } = req.params;
      const { format } = req.query;

      const report = await reportingService.getReport(reportId);

      if (!report) {
        throw new AppError(404, 'Report not found');
      }

      // Check authorization
      if (req.user?.role !== 'admin' && report.generated_by !== req.user?.id) {
        throw new AppError(403, 'Not authorized to export this report');
      }

      const exportFormat = (format as ExportFormat) || 'json';
      const filePath = await exportService.exportReport(
        report.data,
        report.name,
        exportFormat
      );

      res.json({
        success: true,
        data: {
          filePath,
          format: exportFormat,
          reportId: report.id,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ReportingController();
