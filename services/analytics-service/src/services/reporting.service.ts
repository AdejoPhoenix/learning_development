import { startOfDay, endOfDay, subDays, startOfWeek, endOfWeek, startOfMonth, endOfMonth } from 'date-fns';
import prisma from '../utils/database';
import logger from '../utils/logger';
import config from '../config/env';

export interface ReportFilters {
  userId?: string;
  startDate?: Date;
  endDate?: Date;
  challengeId?: string;
  courseId?: string;
  categoryId?: string;
  eventType?: string;
}

export interface CreateReportData {
  name: string;
  description?: string;
  reportType: string;
  filters?: ReportFilters;
  generatedBy: string;
}

class ReportingService {
  /**
   * Generate user progress report
   */
  async generateUserProgressReport(userId: string, filters: ReportFilters = {}) {
    try {
      const startDate = filters.startDate || subDays(new Date(), 30);
      const endDate = filters.endDate || new Date();

      const [metrics, activities, sessions] = await Promise.all([
        prisma.userMetrics.findUnique({
          where: { user_id: userId },
        }),
        prisma.userActivity.findMany({
          where: {
            user_id: userId,
            timestamp: {
              gte: startDate,
              lte: endDate,
            },
          },
          orderBy: { timestamp: 'desc' },
        }),
        prisma.learningSession.findMany({
          where: {
            user_id: userId,
            started_at: {
              gte: startDate,
              lte: endDate,
            },
          },
          orderBy: { started_at: 'desc' },
        }),
      ]);

      // Calculate activity by type
      const activityByType: Record<string, number> = {};
      activities.forEach(a => {
        activityByType[a.event_type] = (activityByType[a.event_type] || 0) + 1;
      });

      // Calculate daily activity
      const dailyActivity: Record<string, number> = {};
      activities.forEach(a => {
        const date = startOfDay(a.timestamp).toISOString().split('T')[0];
        dailyActivity[date] = (dailyActivity[date] || 0) + 1;
      });

      // Session summary
      const sessionSummary = {
        totalSessions: sessions.length,
        totalMinutes: sessions.reduce((sum, s) => sum + s.duration_minutes, 0),
        averageMinutes: sessions.length > 0
          ? sessions.reduce((sum, s) => sum + s.duration_minutes, 0) / sessions.length
          : 0,
        statusBreakdown: {
          completed: sessions.filter(s => s.status === 'completed').length,
          abandoned: sessions.filter(s => s.status === 'abandoned').length,
          timeout: sessions.filter(s => s.status === 'timeout').length,
        },
      };

      // Challenge summary
      const challengeAttempts = activities.filter(
        a => a.event_type === 'challenge_started'
      ).length;
      const challengeCompletions = activities.filter(
        a => a.event_type === 'challenge_completed'
      ).length;

      const challengeSummary = {
        attempts: challengeAttempts,
        completions: challengeCompletions,
        successRate: challengeAttempts > 0
          ? (challengeCompletions / challengeAttempts) * 100
          : 0,
      };

      // XP summary
      const xpEvents = activities.filter(a => a.metadata && a.metadata.xp_earned);
      const xpSummary = {
        totalEarned: xpEvents.reduce((sum, a) => sum + (a.metadata.xp_earned || 0), 0),
        bySource: {} as Record<string, number>,
      };

      xpEvents.forEach(a => {
        const source = a.event_category;
        xpSummary.bySource[source] = (xpSummary.bySource[source] || 0) + a.metadata.xp_earned;
      });

      return {
        userId,
        period: { startDate, endDate },
        metrics,
        activitySummary: {
          totalEvents: activities.length,
          byType: activityByType,
          dailyActivity,
        },
        sessionSummary,
        challengeSummary,
        xpSummary,
        recentActivities: activities.slice(0, 50),
      };
    } catch (error) {
      logger.error('Failed to generate user progress report', { error, userId });
      throw error;
    }
  }

  /**
   * Generate platform metrics report
   */
  async generatePlatformMetricsReport(filters: ReportFilters = {}) {
    try {
      const startDate = filters.startDate || subDays(new Date(), 30);
      const endDate = filters.endDate || new Date();

      const [dailyMetrics, totalUsers, activities, challenges, courses] =
        await Promise.all([
          prisma.dailyMetrics.findMany({
            where: {
              date: {
                gte: startOfDay(startDate),
                lte: startOfDay(endDate),
              },
            },
            orderBy: { date: 'asc' },
          }),
          prisma.userMetrics.count(),
          prisma.userActivity.count({
            where: {
              timestamp: {
                gte: startDate,
                lte: endDate,
              },
            },
          }),
          prisma.challengeMetrics.findMany(),
          prisma.courseMetrics.findMany(),
        ]);

      // Calculate aggregates
      const aggregates = {
        totalUsers,
        totalEvents: activities,
        totalChallenges: challenges.length,
        totalCourses: courses.length,
        dailyMetricsSummary: {
          avgDailyActiveUsers:
            dailyMetrics.reduce((sum, m) => sum + m.daily_active_users, 0) /
            (dailyMetrics.length || 1),
          totalSessions: dailyMetrics.reduce((sum, m) => sum + m.total_sessions, 0),
          totalTimeMinutes: dailyMetrics.reduce(
            (sum, m) => sum + m.total_time_minutes,
            0
          ),
          totalChallengesCompleted: dailyMetrics.reduce(
            (sum, m) => sum + m.challenges_completed,
            0
          ),
          totalXpEarned: dailyMetrics.reduce((sum, m) => sum + m.total_xp_earned, 0),
        },
      };

      // Top challenges
      const topChallenges = challenges
        .sort((a, b) => b.completions - a.completions)
        .slice(0, 10);

      // Top courses
      const topCourses = courses
        .sort((a, b) => b.completions - a.completions)
        .slice(0, 10);

      return {
        period: { startDate, endDate },
        aggregates,
        dailyMetrics,
        topChallenges,
        topCourses,
      };
    } catch (error) {
      logger.error('Failed to generate platform metrics report', { error });
      throw error;
    }
  }

  /**
   * Generate challenge analytics report
   */
  async generateChallengeAnalyticsReport(challengeId?: string, filters: ReportFilters = {}) {
    try {
      const whereClause: any = {};

      if (challengeId) {
        whereClause.challenge_id = challengeId;
      }

      const challengeMetrics = await prisma.challengeMetrics.findMany({
        where: whereClause,
        orderBy: { completions: 'desc' },
      });

      // Get activity data for challenges
      const activityWhere: any = {
        resource_type: 'challenge',
      };

      if (challengeId) {
        activityWhere.resource_id = challengeId;
      }

      if (filters.startDate || filters.endDate) {
        activityWhere.timestamp = {};
        if (filters.startDate) activityWhere.timestamp.gte = filters.startDate;
        if (filters.endDate) activityWhere.timestamp.lte = filters.endDate;
      }

      const activities = await prisma.userActivity.findMany({
        where: activityWhere,
      });

      // Calculate aggregates
      const aggregates = {
        totalChallenges: challengeMetrics.length,
        totalAttempts: challengeMetrics.reduce((sum, m) => sum + m.total_attempts, 0),
        totalCompletions: challengeMetrics.reduce((sum, m) => sum + m.completions, 0),
        avgCompletionRate:
          challengeMetrics.reduce((sum, m) => sum + m.completion_rate, 0) /
          (challengeMetrics.length || 1),
        avgTimeMinutes:
          challengeMetrics.reduce((sum, m) => sum + m.average_time_minutes, 0) /
          (challengeMetrics.length || 1),
      };

      // Difficulty distribution
      const difficultyDistribution: Record<string, number> = {};
      activities.forEach(a => {
        if (a.metadata?.difficulty) {
          difficultyDistribution[a.metadata.difficulty] =
            (difficultyDistribution[a.metadata.difficulty] || 0) + 1;
        }
      });

      // Category distribution
      const categoryDistribution: Record<string, number> = {};
      activities.forEach(a => {
        if (a.metadata?.category) {
          categoryDistribution[a.metadata.category] =
            (categoryDistribution[a.metadata.category] || 0) + 1;
        }
      });

      return {
        challengeId: challengeId || 'all',
        period: {
          startDate: filters.startDate,
          endDate: filters.endDate,
        },
        aggregates,
        challengeMetrics,
        difficultyDistribution,
        categoryDistribution,
        topChallenges: challengeMetrics.slice(0, 20),
        strugglingChallenges: challengeMetrics
          .sort((a, b) => a.completion_rate - b.completion_rate)
          .slice(0, 10),
      };
    } catch (error) {
      logger.error('Failed to generate challenge analytics report', {
        error,
        challengeId,
      });
      throw error;
    }
  }

  /**
   * Generate retention cohort report
   */
  async generateRetentionReport(filters: ReportFilters = {}) {
    try {
      const cohorts = await prisma.retentionCohort.findMany({
        orderBy: { cohort_start_date: 'desc' },
        take: 12, // Last 12 cohorts
      });

      // Calculate average retention rates
      const avgRetention = {
        day1: cohorts.reduce((sum, c) => sum + c.day_1_retention, 0) / (cohorts.length || 1),
        day7: cohorts.reduce((sum, c) => sum + c.day_7_retention, 0) / (cohorts.length || 1),
        day14: cohorts.reduce((sum, c) => sum + c.day_14_retention, 0) / (cohorts.length || 1),
        day30: cohorts.reduce((sum, c) => sum + c.day_30_retention, 0) / (cohorts.length || 1),
        day60: cohorts.reduce((sum, c) => sum + c.day_60_retention, 0) / (cohorts.length || 1),
        day90: cohorts.reduce((sum, c) => sum + c.day_90_retention, 0) / (cohorts.length || 1),
      };

      return {
        cohorts,
        avgRetention,
        totalCohorts: cohorts.length,
        totalUsers: cohorts.reduce((sum, c) => sum + c.initial_users, 0),
      };
    } catch (error) {
      logger.error('Failed to generate retention report', { error });
      throw error;
    }
  }

  /**
   * Save report to database
   */
  async saveReport(data: CreateReportData, reportData: any, summary?: any) {
    try {
      const report = await prisma.report.create({
        data: {
          name: data.name,
          description: data.description,
          report_type: data.reportType,
          filters: data.filters as any,
          data: reportData,
          summary: summary || null,
          generated_by: data.generatedBy,
        },
      });

      logger.info('Report saved', {
        reportId: report.id,
        reportType: data.reportType,
      });

      return report;
    } catch (error) {
      logger.error('Failed to save report', { error, data });
      throw error;
    }
  }

  /**
   * Get report by ID
   */
  async getReport(reportId: string) {
    return await prisma.report.findUnique({
      where: { id: reportId },
    });
  }

  /**
   * List reports
   */
  async listReports(filters: {
    reportType?: string;
    generatedBy?: string;
    limit?: number;
    offset?: number;
  } = {}) {
    const { reportType, generatedBy, limit = 50, offset = 0 } = filters;

    const where: any = {};
    if (reportType) where.report_type = reportType;
    if (generatedBy) where.generated_by = generatedBy;

    const [reports, total] = await Promise.all([
      prisma.report.findMany({
        where,
        orderBy: { generated_at: 'desc' },
        take: limit,
        skip: offset,
        select: {
          id: true,
          name: true,
          description: true,
          report_type: true,
          filters: true,
          summary: true,
          generated_by: true,
          generated_at: true,
          file_url: true,
          file_format: true,
        },
      }),
      prisma.report.count({ where }),
    ]);

    return {
      reports,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Delete old reports
   */
  async cleanupOldReports(retentionDays = 90) {
    const cutoffDate = subDays(new Date(), retentionDays);

    const result = await prisma.report.deleteMany({
      where: {
        generated_at: {
          lt: cutoffDate,
        },
      },
    });

    logger.info(`Cleaned up ${result.count} old reports`);
    return result.count;
  }
}

export default new ReportingService();
