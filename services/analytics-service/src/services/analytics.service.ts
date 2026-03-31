import { EventType, SessionStatus } from '@prisma/client';
import { startOfDay, subDays, differenceInMinutes } from 'date-fns';
import prisma from '../utils/database';
import logger from '../utils/logger';
import config from '../config/env';

export interface TrackEventData {
  userId: string;
  eventType: EventType;
  eventCategory: string;
  eventAction?: string;
  resourceType?: string;
  resourceId?: string;
  metadata?: any;
  sessionId?: string;
  userAgent?: string;
  ipAddress?: string;
  durationSeconds?: number;
}

export interface SessionData {
  userId: string;
  sessionId: string;
  userAgent?: string;
  ipAddress?: string;
}

class AnalyticsService {
  /**
   * Track a user event
   */
  async trackEvent(data: TrackEventData) {
    try {
      const activity = await prisma.userActivity.create({
        data: {
          user_id: data.userId,
          event_type: data.eventType,
          event_category: data.eventCategory,
          event_action: data.eventAction,
          resource_type: data.resourceType,
          resource_id: data.resourceId,
          metadata: data.metadata,
          session_id: data.sessionId,
          user_agent: data.userAgent,
          ip_address: data.ipAddress,
          duration_seconds: data.durationSeconds,
        },
      });

      logger.info('Event tracked', {
        userId: data.userId,
        eventType: data.eventType,
        eventId: activity.id,
      });

      return activity;
    } catch (error) {
      logger.error('Failed to track event', { error, data });
      throw error;
    }
  }

  /**
   * Get user activity history
   */
  async getUserActivity(
    userId: string,
    options: {
      eventType?: EventType;
      eventCategory?: string;
      startDate?: Date;
      endDate?: Date;
      limit?: number;
      offset?: number;
    } = {}
  ) {
    const {
      eventType,
      eventCategory,
      startDate,
      endDate,
      limit = 100,
      offset = 0,
    } = options;

    const where: any = { user_id: userId };

    if (eventType) where.event_type = eventType;
    if (eventCategory) where.event_category = eventCategory;
    if (startDate || endDate) {
      where.timestamp = {};
      if (startDate) where.timestamp.gte = startDate;
      if (endDate) where.timestamp.lte = endDate;
    }

    const [activities, total] = await Promise.all([
      prisma.userActivity.findMany({
        where,
        orderBy: { timestamp: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.userActivity.count({ where }),
    ]);

    return {
      activities,
      pagination: {
        total,
        limit,
        offset,
        hasMore: offset + limit < total,
      },
    };
  }

  /**
   * Start a learning session
   */
  async startSession(data: SessionData) {
    try {
      const session = await prisma.learningSession.create({
        data: {
          user_id: data.userId,
          session_id: data.sessionId,
          status: 'active',
          user_agent: data.userAgent,
          ip_address: data.ipAddress,
        },
      });

      logger.info('Session started', {
        userId: data.userId,
        sessionId: data.sessionId,
      });

      return session;
    } catch (error) {
      logger.error('Failed to start session', { error, data });
      throw error;
    }
  }

  /**
   * End a learning session
   */
  async endSession(sessionId: string, status: SessionStatus = 'completed') {
    try {
      const session = await prisma.learningSession.findUnique({
        where: { session_id: sessionId },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      const endedAt = new Date();
      const durationMinutes = differenceInMinutes(endedAt, session.started_at);

      const updatedSession = await prisma.learningSession.update({
        where: { session_id: sessionId },
        data: {
          status,
          ended_at: endedAt,
          duration_minutes: durationMinutes,
        },
      });

      logger.info('Session ended', {
        sessionId,
        status,
        duration: durationMinutes,
      });

      return updatedSession;
    } catch (error) {
      logger.error('Failed to end session', { error, sessionId });
      throw error;
    }
  }

  /**
   * Update session activity
   */
  async updateSessionActivity(
    sessionId: string,
    data: {
      pagesViewed?: number;
      challengesAttempted?: number;
      challengesCompleted?: number;
      xpEarned?: number;
    }
  ) {
    try {
      const session = await prisma.learningSession.findUnique({
        where: { session_id: sessionId },
      });

      if (!session) {
        throw new Error('Session not found');
      }

      const updates: any = {};
      if (data.pagesViewed !== undefined) {
        updates.pages_viewed = session.pages_viewed + data.pagesViewed;
      }
      if (data.challengesAttempted !== undefined) {
        updates.challenges_attempted = session.challenges_attempted + data.challengesAttempted;
      }
      if (data.challengesCompleted !== undefined) {
        updates.challenges_completed = session.challenges_completed + data.challengesCompleted;
      }
      if (data.xpEarned !== undefined) {
        updates.xp_earned = session.xp_earned + data.xpEarned;
      }

      const updatedSession = await prisma.learningSession.update({
        where: { session_id: sessionId },
        data: updates,
      });

      return updatedSession;
    } catch (error) {
      logger.error('Failed to update session activity', { error, sessionId });
      throw error;
    }
  }

  /**
   * Get active sessions for a user
   */
  async getUserActiveSessions(userId: string) {
    const sessions = await prisma.learningSession.findMany({
      where: {
        user_id: userId,
        status: 'active',
      },
      orderBy: { started_at: 'desc' },
    });

    return sessions;
  }

  /**
   * Timeout stale sessions
   */
  async timeoutStaleSessions() {
    const timeoutThreshold = subDays(new Date(), 0);
    timeoutThreshold.setMinutes(
      timeoutThreshold.getMinutes() - config.analytics.sessionTimeoutMinutes
    );

    const result = await prisma.learningSession.updateMany({
      where: {
        status: 'active',
        updated_at: {
          lt: timeoutThreshold,
        },
      },
      data: {
        status: 'timeout',
      },
    });

    if (result.count > 0) {
      logger.info(`Timed out ${result.count} stale sessions`);
    }

    return result.count;
  }

  /**
   * Get event statistics for a time period
   */
  async getEventStatistics(
    startDate: Date,
    endDate: Date,
    userId?: string
  ) {
    const where: any = {
      timestamp: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (userId) where.user_id = userId;

    const [total, byType, byCategory] = await Promise.all([
      prisma.userActivity.count({ where }),
      prisma.userActivity.groupBy({
        by: ['event_type'],
        where,
        _count: { id: true },
      }),
      prisma.userActivity.groupBy({
        by: ['event_category'],
        where,
        _count: { id: true },
      }),
    ]);

    return {
      total,
      byType: byType.map(item => ({
        eventType: item.event_type,
        count: item._count.id,
      })),
      byCategory: byCategory.map(item => ({
        category: item.event_category,
        count: item._count.id,
      })),
    };
  }

  /**
   * Clean up old activity data
   */
  async cleanupOldData() {
    const cutoffDate = subDays(new Date(), config.analytics.retentionDays);

    const result = await prisma.userActivity.deleteMany({
      where: {
        timestamp: {
          lt: cutoffDate,
        },
      },
    });

    logger.info(`Cleaned up ${result.count} old activity records`);
    return result.count;
  }
}

export default new AnalyticsService();
