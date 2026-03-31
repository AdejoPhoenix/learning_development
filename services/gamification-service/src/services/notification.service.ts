import { NotificationType } from '@prisma/client';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export class NotificationService {
  /**
   * Get user notifications
   */
  async getUserNotifications(
    userId: string,
    filters?: {
      isRead?: boolean;
      type?: NotificationType;
      limit?: number;
      offset?: number;
    }
  ) {
    const { isRead, type, limit = 50, offset = 0 } = filters || {};

    const where: any = { user_id: userId };

    if (typeof isRead === 'boolean') {
      where.is_read = isRead;
    }

    if (type) {
      where.type = type;
    }

    const [notifications, total, unreadCount] = await Promise.all([
      prisma.notification.findMany({
        where,
        orderBy: {
          created_at: 'desc',
        },
        take: limit,
        skip: offset,
      }),
      prisma.notification.count({ where }),
      prisma.notification.count({
        where: {
          user_id: userId,
          is_read: false,
        },
      }),
    ]);

    return {
      notifications,
      pagination: {
        limit,
        offset,
        total,
      },
      unreadCount,
    };
  }

  /**
   * Get notification by ID
   */
  async getNotificationById(id: string, userId?: string) {
    const notification = await prisma.notification.findUnique({
      where: { id },
    });

    if (!notification) {
      throw new AppError(404, 'Notification not found');
    }

    // Verify ownership
    if (userId && notification.user_id !== userId) {
      throw new AppError(403, 'Access denied');
    }

    return notification;
  }

  /**
   * Mark notification as read
   */
  async markAsRead(id: string, userId?: string) {
    const notification = await this.getNotificationById(id, userId);

    if (notification.is_read) {
      return notification;
    }

    const updated = await prisma.notification.update({
      where: { id },
      data: {
        is_read: true,
        read_at: new Date(),
      },
    });

    logger.debug('Notification marked as read', { notificationId: id, userId });

    return updated;
  }

  /**
   * Mark all notifications as read
   */
  async markAllAsRead(userId: string) {
    const result = await prisma.notification.updateMany({
      where: {
        user_id: userId,
        is_read: false,
      },
      data: {
        is_read: true,
        read_at: new Date(),
      },
    });

    logger.info('All notifications marked as read', { userId, count: result.count });

    return { count: result.count };
  }

  /**
   * Delete notification
   */
  async deleteNotification(id: string, userId?: string) {
    const notification = await this.getNotificationById(id, userId);

    await prisma.notification.delete({
      where: { id },
    });

    logger.debug('Notification deleted', { notificationId: id, userId });

    return { success: true };
  }

  /**
   * Delete all read notifications
   */
  async deleteReadNotifications(userId: string) {
    const result = await prisma.notification.deleteMany({
      where: {
        user_id: userId,
        is_read: true,
      },
    });

    logger.info('Read notifications deleted', { userId, count: result.count });

    return { count: result.count };
  }

  /**
   * Create notification
   */
  async createNotification(data: {
    userId: string;
    type: NotificationType;
    title: string;
    message: string;
    metadata?: any;
    actionUrl?: string;
  }) {
    const notification = await prisma.notification.create({
      data: {
        user_id: data.userId,
        type: data.type,
        title: data.title,
        message: data.message,
        metadata: data.metadata,
        action_url: data.actionUrl,
      },
    });

    logger.debug('Notification created', {
      notificationId: notification.id,
      userId: data.userId,
      type: data.type,
    });

    return notification;
  }

  /**
   * Get unread count
   */
  async getUnreadCount(userId: string): Promise<number> {
    return await prisma.notification.count({
      where: {
        user_id: userId,
        is_read: false,
      },
    });
  }

  /**
   * Get notifications by type
   */
  async getNotificationsByType(userId: string, type: NotificationType, limit = 20) {
    const notifications = await prisma.notification.findMany({
      where: {
        user_id: userId,
        type,
      },
      orderBy: {
        created_at: 'desc',
      },
      take: limit,
    });

    return notifications;
  }

  /**
   * Get recent notifications (last 24 hours)
   */
  async getRecentNotifications(userId: string) {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const notifications = await prisma.notification.findMany({
      where: {
        user_id: userId,
        created_at: {
          gte: oneDayAgo,
        },
      },
      orderBy: {
        created_at: 'desc',
      },
    });

    return notifications;
  }

  /**
   * Clean up old notifications (scheduled job)
   */
  async cleanupOldNotifications(daysToKeep = 30) {
    const cutoffDate = new Date(Date.now() - daysToKeep * 24 * 60 * 60 * 1000);

    const result = await prisma.notification.deleteMany({
      where: {
        created_at: {
          lt: cutoffDate,
        },
        is_read: true,
      },
    });

    logger.info('Old notifications cleaned up', { count: result.count, daysToKeep });

    return { count: result.count };
  }

  /**
   * Get notification preferences (stub for future implementation)
   */
  async getNotificationPreferences(userId: string) {
    // This would be extended with a separate NotificationPreferences table
    return {
      userId,
      emailNotifications: true,
      pushNotifications: true,
      types: {
        level_up: true,
        badge_earned: true,
        achievement_unlocked: true,
        streak_milestone: true,
        leaderboard_rank: true,
        xp_bonus: true,
      },
    };
  }

  /**
   * Send batch notifications (for admin/system notifications)
   */
  async sendBatchNotifications(
    userIds: string[],
    data: {
      type: NotificationType;
      title: string;
      message: string;
      metadata?: any;
      actionUrl?: string;
    }
  ) {
    const notifications = userIds.map(userId => ({
      user_id: userId,
      type: data.type,
      title: data.title,
      message: data.message,
      metadata: data.metadata,
      action_url: data.actionUrl,
    }));

    const result = await prisma.notification.createMany({
      data: notifications,
    });

    logger.info('Batch notifications sent', { count: result.count });

    return { count: result.count };
  }
}

export default new NotificationService();
