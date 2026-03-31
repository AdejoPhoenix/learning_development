import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';
import xpService from './xp.service';

export interface AchievementFilters {
  type?: string;
  rarity?: string;
  category?: string;
  isSecret?: boolean;
  limit?: number;
  offset?: number;
}

export class AchievementService {
  /**
   * Get all achievements
   */
  async getAchievements(filters: AchievementFilters = {}, userId?: string) {
    const { type, rarity, category, isSecret, limit = 100, offset = 0 } = filters;

    const where: Prisma.AchievementWhereInput = {};

    if (type) where.type = type as any;
    if (rarity) where.rarity = rarity as any;
    if (category) where.category = category;

    // Only show non-secret achievements unless user has earned them
    if (!userId || isSecret === false) {
      where.is_secret = false;
    }

    const [achievements, total] = await Promise.all([
      prisma.achievement.findMany({
        where,
        orderBy: [
          { category: 'asc' },
          { display_order: 'asc' },
        ],
        take: limit,
        skip: offset,
      }),
      prisma.achievement.count({ where }),
    ]);

    // If userId provided, include progress
    if (userId) {
      const userAchievements = await prisma.userAchievement.findMany({
        where: { user_id: userId },
      });

      const progressMap = new Map(
        userAchievements.map(ua => [ua.achievement_id, ua])
      );

      return {
        achievements: achievements.map(achievement => ({
          ...achievement,
          userProgress: progressMap.get(achievement.id) || null,
        })),
        pagination: { limit, offset, total },
      };
    }

    return {
      achievements,
      pagination: { limit, offset, total },
    };
  }

  /**
   * Get achievement by ID
   */
  async getAchievementById(id: string, userId?: string) {
    const achievement = await prisma.achievement.findUnique({
      where: { id },
    });

    if (!achievement) {
      throw new AppError(404, 'Achievement not found');
    }

    // Get user progress if userId provided
    if (userId) {
      const userAchievement = await prisma.userAchievement.findUnique({
        where: {
          user_id_achievement_id: {
            user_id: userId,
            achievement_id: id,
          },
        },
      });

      return {
        ...achievement,
        userProgress: userAchievement,
      };
    }

    return achievement;
  }

  /**
   * Get user achievements
   */
  async getUserAchievements(userId: string, includeIncomplete = false) {
    const where: Prisma.UserAchievementWhereInput = {
      user_id: userId,
    };

    if (!includeIncomplete) {
      where.is_completed = true;
    }

    const userAchievements = await prisma.userAchievement.findMany({
      where,
      include: {
        achievement: true,
      },
      orderBy: {
        completed_at: 'desc',
      },
    });

    return userAchievements;
  }

  /**
   * Track progress towards an achievement
   */
  async trackProgress(userId: string, achievementId: string, progressData: any) {
    const achievement = await prisma.achievement.findUnique({
      where: { id: achievementId },
    });

    if (!achievement) {
      throw new AppError(404, 'Achievement not found');
    }

    // Get or create user achievement
    let userAchievement = await prisma.userAchievement.findUnique({
      where: {
        user_id_achievement_id: {
          user_id: userId,
          achievement_id: achievementId,
        },
      },
    });

    if (!userAchievement) {
      // Initialize tracking
      const target = this.extractTarget(achievement.criteria);
      userAchievement = await prisma.userAchievement.create({
        data: {
          user_id: userId,
          achievement_id: achievementId,
          progress_target: target,
          progress_current: 0,
          progress_percentage: 0,
          progress_data: progressData,
        },
      });
    }

    // Check if already completed
    if (userAchievement.is_completed) {
      return { completed: true, userAchievement };
    }

    // Update progress
    const newProgress = await this.calculateProgress(
      userId,
      achievement,
      userAchievement,
      progressData
    );

    const progressPercentage = Math.min(
      100,
      (newProgress.current / newProgress.target) * 100
    );

    const isCompleted = newProgress.current >= newProgress.target;

    // Update user achievement
    const updatedAchievement = await prisma.userAchievement.update({
      where: { id: userAchievement.id },
      data: {
        progress_current: newProgress.current,
        progress_percentage: progressPercentage,
        is_completed: isCompleted,
        completed_at: isCompleted ? new Date() : null,
        progress_data: newProgress.data,
      },
    });

    // If completed, award XP and create notification
    if (isCompleted && !userAchievement.is_completed) {
      await this.completeAchievement(userId, achievement);
    }

    logger.info('Achievement progress updated', {
      userId,
      achievementId,
      progress: `${newProgress.current}/${newProgress.target}`,
      completed: isCompleted,
    });

    return {
      completed: isCompleted,
      userAchievement: updatedAchievement,
      progress: newProgress,
    };
  }

  /**
   * Calculate achievement progress
   */
  private async calculateProgress(
    userId: string,
    achievement: any,
    userAchievement: any,
    context: any
  ): Promise<{ current: number; target: number; data: any }> {
    const criteria = achievement.criteria;
    const { type, ...params } = criteria;

    let current = userAchievement.progress_current;
    let target = userAchievement.progress_target;
    let data = userAchievement.progress_data || {};

    switch (type) {
      case 'count':
        // Simple count increment
        current = context.count || current + 1;
        target = params.count || target;
        break;

      case 'challenges_completed':
        const userProgress = await prisma.userProgress.findUnique({
          where: { user_id: userId },
        });
        current = userProgress?.challenges_completed || 0;
        target = params.count || 0;
        break;

      case 'streak':
        const streakProgress = await prisma.userProgress.findUnique({
          where: { user_id: userId },
        });
        current = Math.max(
          streakProgress?.current_streak_days || 0,
          streakProgress?.longest_streak_days || 0
        );
        target = params.days || 0;
        break;

      case 'xp_total':
        const xpProgress = await prisma.userProgress.findUnique({
          where: { user_id: userId },
        });
        current = xpProgress?.total_xp || 0;
        target = params.xp || 0;
        break;

      case 'level_reached':
        const levelProgress = await prisma.userProgress.findUnique({
          where: { user_id: userId },
        });
        current = levelProgress?.current_level || 1;
        target = params.level || 0;
        break;

      default:
        logger.warn('Unknown achievement type', { type });
    }

    return { current, target, data };
  }

  /**
   * Extract target from criteria
   */
  private extractTarget(criteria: any): number {
    const { type, ...params } = criteria;

    switch (type) {
      case 'count':
      case 'challenges_completed':
        return params.count || 0;
      case 'streak':
        return params.days || 0;
      case 'xp_total':
        return params.xp || 0;
      case 'level_reached':
        return params.level || 0;
      default:
        return 100;
    }
  }

  /**
   * Complete achievement and award rewards
   */
  private async completeAchievement(userId: string, achievement: any) {
    // Award XP
    if (achievement.points > 0) {
      await xpService.awardXP({
        userId,
        amount: achievement.points,
        sourceType: 'achievement_completed',
        sourceId: achievement.id,
        description: `Completed achievement: ${achievement.name}`,
      });
    }

    // Update achievement stats
    await prisma.achievement.update({
      where: { id: achievement.id },
      data: {
        times_completed: {
          increment: 1,
        },
      },
    });

    // Create notification
    await this.createAchievementNotification(userId, achievement);

    logger.info('Achievement completed', {
      userId,
      achievementId: achievement.id,
      achievementName: achievement.name,
      points: achievement.points,
    });
  }

  /**
   * Create achievement (admin)
   */
  async createAchievement(data: {
    slug: string;
    name: string;
    description: string;
    icon: string;
    type: string;
    rarity?: string;
    points?: number;
    criteria: any;
    requiredLevel?: number;
    prerequisiteIds?: string[];
    isSecret?: boolean;
    category?: string;
    displayOrder?: number;
  }) {
    const achievement = await prisma.achievement.create({
      data: {
        slug: data.slug,
        name: data.name,
        description: data.description,
        icon: data.icon,
        type: data.type as any,
        rarity: data.rarity as any || 'common',
        points: data.points || 0,
        criteria: data.criteria,
        required_level: data.requiredLevel,
        prerequisite_ids: data.prerequisiteIds || [],
        is_secret: data.isSecret || false,
        category: data.category,
        display_order: data.displayOrder || 0,
      },
    });

    logger.info('Achievement created', { achievementId: achievement.id, name: achievement.name });

    return achievement;
  }

  /**
   * Update achievement (admin)
   */
  async updateAchievement(id: string, data: Partial<Prisma.AchievementUpdateInput>) {
    const achievement = await prisma.achievement.findUnique({
      where: { id },
    });

    if (!achievement) {
      throw new AppError(404, 'Achievement not found');
    }

    const updated = await prisma.achievement.update({
      where: { id },
      data,
    });

    logger.info('Achievement updated', { achievementId: id });

    return updated;
  }

  /**
   * Delete achievement (admin)
   */
  async deleteAchievement(id: string) {
    const achievement = await prisma.achievement.findUnique({
      where: { id },
    });

    if (!achievement) {
      throw new AppError(404, 'Achievement not found');
    }

    await prisma.achievement.delete({
      where: { id },
    });

    logger.info('Achievement deleted', { achievementId: id });

    return { success: true, message: 'Achievement deleted successfully' };
  }

  /**
   * Get achievement statistics
   */
  async getAchievementStatistics() {
    const [total, byType, byRarity] = await Promise.all([
      prisma.achievement.count(),
      prisma.achievement.groupBy({
        by: ['type'],
        _count: { id: true },
      }),
      prisma.achievement.groupBy({
        by: ['rarity'],
        _count: { id: true },
      }),
    ]);

    return {
      total,
      byType,
      byRarity,
    };
  }

  /**
   * Get user achievement summary
   */
  async getUserAchievementSummary(userId: string) {
    const [total, completed, inProgress] = await Promise.all([
      prisma.achievement.count(),
      prisma.userAchievement.count({
        where: {
          user_id: userId,
          is_completed: true,
        },
      }),
      prisma.userAchievement.count({
        where: {
          user_id: userId,
          is_completed: false,
        },
      }),
    ]);

    const completionRate = total > 0 ? (completed / total) * 100 : 0;

    return {
      total,
      completed,
      inProgress,
      notStarted: total - completed - inProgress,
      completionRate,
    };
  }

  /**
   * Create achievement notification
   */
  private async createAchievementNotification(userId: string, achievement: any) {
    await prisma.notification.create({
      data: {
        user_id: userId,
        type: 'achievement_unlocked',
        title: `Achievement Unlocked: ${achievement.name}!`,
        message: achievement.description,
        metadata: {
          achievementId: achievement.id,
          achievementName: achievement.name,
          rarity: achievement.rarity,
          points: achievement.points,
        },
        action_url: `/profile/achievements/${achievement.id}`,
      },
    });
  }
}

export default new AchievementService();
