import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';
import xpService from './xp.service';

export interface BadgeFilters {
  rarity?: string;
  isSecret?: boolean;
  limit?: number;
  offset?: number;
}

export class BadgeService {
  /**
   * Get all badges
   */
  async getBadges(filters: BadgeFilters = {}, userId?: string) {
    const { rarity, isSecret, limit = 100, offset = 0 } = filters;

    const where: Prisma.BadgeWhereInput = {};

    if (rarity) where.rarity = rarity as any;

    // Only show non-secret badges unless user has earned them
    if (!userId || isSecret === false) {
      where.is_secret = false;
    }

    const [badges, total] = await Promise.all([
      prisma.badge.findMany({
        where,
        orderBy: [
          { display_order: 'asc' },
          { rarity: 'desc' },
        ],
        take: limit,
        skip: offset,
      }),
      prisma.badge.count({ where }),
    ]);

    // If userId provided, check which badges user has earned
    if (userId) {
      const earnedBadges = await prisma.userBadge.findMany({
        where: { user_id: userId },
        select: { badge_id: true },
      });

      const earnedSet = new Set(earnedBadges.map(ub => ub.badge_id));

      return {
        badges: badges.map(badge => ({
          ...badge,
          isEarned: earnedSet.has(badge.id),
        })),
        pagination: { limit, offset, total },
      };
    }

    return {
      badges,
      pagination: { limit, offset, total },
    };
  }

  /**
   * Get badge by ID
   */
  async getBadgeById(id: string, userId?: string) {
    const badge = await prisma.badge.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            user_badges: true,
          },
        },
      },
    });

    if (!badge) {
      throw new AppError(404, 'Badge not found');
    }

    // Check if user has earned this badge
    if (userId) {
      const userBadge = await prisma.userBadge.findUnique({
        where: {
          user_id_badge_id: {
            user_id: userId,
            badge_id: id,
          },
        },
      });

      return {
        ...badge,
        isEarned: !!userBadge,
        earnedAt: userBadge?.earned_at,
      };
    }

    return badge;
  }

  /**
   * Get user's badges
   */
  async getUserBadges(userId: string) {
    const userBadges = await prisma.userBadge.findMany({
      where: { user_id: userId },
      include: {
        badge: true,
      },
      orderBy: {
        earned_at: 'desc',
      },
    });

    return userBadges.map(ub => ({
      ...ub.badge,
      earnedAt: ub.earned_at,
      progressData: ub.progress_data,
    }));
  }

  /**
   * Award badge to user
   */
  async awardBadge(userId: string, badgeId: string, progressData?: any) {
    // Check if badge exists
    const badge = await prisma.badge.findUnique({
      where: { id: badgeId },
    });

    if (!badge) {
      throw new AppError(404, 'Badge not found');
    }

    // Check if user already has this badge
    const existingBadge = await prisma.userBadge.findUnique({
      where: {
        user_id_badge_id: {
          user_id: userId,
          badge_id: badgeId,
        },
      },
    });

    if (existingBadge) {
      return {
        alreadyEarned: true,
        badge,
        userBadge: existingBadge,
      };
    }

    // Award the badge
    const userBadge = await prisma.userBadge.create({
      data: {
        user_id: userId,
        badge_id: badgeId,
        progress_data: progressData,
      },
    });

    // Update badge times_earned count
    await prisma.badge.update({
      where: { id: badgeId },
      data: {
        times_earned: {
          increment: 1,
        },
      },
    });

    // Award XP for earning badge
    if (badge.points > 0) {
      await xpService.awardXP({
        userId,
        amount: badge.points,
        sourceType: 'badge_earned',
        sourceId: badgeId,
        description: `Earned badge: ${badge.name}`,
      });
    }

    // Create notification
    await this.createBadgeNotification(userId, badge);

    logger.info('Badge awarded', { userId, badgeId, badgeName: badge.name });

    return {
      alreadyEarned: false,
      badge,
      userBadge,
    };
  }

  /**
   * Check badge criteria and award if met
   */
  async checkAndAwardBadge(userId: string, badgeId: string, context: any) {
    const badge = await prisma.badge.findUnique({
      where: { id: badgeId },
    });

    if (!badge) {
      throw new AppError(404, 'Badge not found');
    }

    // Check if user already has badge
    const existingBadge = await prisma.userBadge.findUnique({
      where: {
        user_id_badge_id: {
          user_id: userId,
          badge_id: badgeId,
        },
      },
    });

    if (existingBadge) {
      return { awarded: false, reason: 'Already earned' };
    }

    // Evaluate criteria
    const criteriamet = await this.evaluateCriteria(userId, badge.criteria, context);

    if (criteriaMet) {
      await this.awardBadge(userId, badgeId);
      return { awarded: true };
    }

    return { awarded: false, reason: 'Criteria not met' };
  }

  /**
   * Evaluate badge criteria
   */
  private async evaluateCriteria(userId: string, criteria: any, context: any): Promise<boolean> {
    // This is a flexible criteria evaluation system
    // Criteria can be defined in various formats

    if (!criteria || typeof criteria !== 'object') {
      return false;
    }

    const { type, ...params } = criteria;

    switch (type) {
      case 'challenges_completed':
        return await this.checkChallengesCompleted(userId, params);

      case 'category_completion':
        return await this.checkCategoryCompletion(userId, params);

      case 'streak_days':
        return await this.checkStreak(userId, params);

      case 'xp_threshold':
        return await this.checkXPThreshold(userId, params);

      case 'level_reached':
        return await this.checkLevelReached(userId, params);

      default:
        logger.warn('Unknown badge criteria type', { type });
        return false;
    }
  }

  /**
   * Check challenges completed criteria
   */
  private async checkChallengesCompleted(userId: string, params: any): Promise<boolean> {
    const userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) return false;

    return userProgress.challenges_completed >= (params.count || 0);
  }

  /**
   * Check category completion criteria
   */
  private async checkCategoryCompletion(userId: string, params: any): Promise<boolean> {
    // This would require cross-service call to challenge-service
    // For now, return false and implement later with proper service integration
    logger.debug('Category completion check requires challenge-service integration', { userId, params });
    return false;
  }

  /**
   * Check streak criteria
   */
  private async checkStreak(userId: string, params: any): Promise<boolean> {
    const userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) return false;

    const requiredDays = params.days || 0;
    return (
      userProgress.current_streak_days >= requiredDays ||
      userProgress.longest_streak_days >= requiredDays
    );
  }

  /**
   * Check XP threshold criteria
   */
  private async checkXPThreshold(userId: string, params: any): Promise<boolean> {
    const userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) return false;

    return userProgress.total_xp >= (params.xp || 0);
  }

  /**
   * Check level reached criteria
   */
  private async checkLevelReached(userId: string, params: any): Promise<boolean> {
    const userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) return false;

    return userProgress.current_level >= (params.level || 0);
  }

  /**
   * Create badge (admin)
   */
  async createBadge(data: {
    slug: string;
    name: string;
    description: string;
    icon: string;
    imageUrl?: string;
    rarity?: string;
    points?: number;
    criteria: any;
    isSecret?: boolean;
    displayOrder?: number;
  }) {
    const badge = await prisma.badge.create({
      data: {
        slug: data.slug,
        name: data.name,
        description: data.description,
        icon: data.icon,
        image_url: data.imageUrl,
        rarity: data.rarity as any || 'common',
        points: data.points || 0,
        criteria: data.criteria,
        is_secret: data.isSecret || false,
        display_order: data.displayOrder || 0,
      },
    });

    logger.info('Badge created', { badgeId: badge.id, name: badge.name });

    return badge;
  }

  /**
   * Update badge (admin)
   */
  async updateBadge(id: string, data: Partial<Prisma.BadgeUpdateInput>) {
    const badge = await prisma.badge.findUnique({
      where: { id },
    });

    if (!badge) {
      throw new AppError(404, 'Badge not found');
    }

    const updatedBadge = await prisma.badge.update({
      where: { id },
      data,
    });

    logger.info('Badge updated', { badgeId: id });

    return updatedBadge;
  }

  /**
   * Delete badge (admin)
   */
  async deleteBadge(id: string) {
    const badge = await prisma.badge.findUnique({
      where: { id },
    });

    if (!badge) {
      throw new AppError(404, 'Badge not found');
    }

    await prisma.badge.delete({
      where: { id },
    });

    logger.info('Badge deleted', { badgeId: id });

    return { success: true, message: 'Badge deleted successfully' };
  }

  /**
   * Get badge statistics
   */
  async getBadgeStatistics() {
    const [totalBadges, totalAwarded, byRarity] = await Promise.all([
      prisma.badge.count(),
      prisma.userBadge.count(),
      prisma.badge.groupBy({
        by: ['rarity'],
        _count: {
          id: true,
        },
      }),
    ]);

    return {
      totalBadges,
      totalAwarded,
      byRarity,
    };
  }

  /**
   * Create badge notification
   */
  private async createBadgeNotification(userId: string, badge: any) {
    await prisma.notification.create({
      data: {
        user_id: userId,
        type: 'badge_earned',
        title: `New Badge Earned: ${badge.name}!`,
        message: badge.description,
        metadata: {
          badgeId: badge.id,
          badgeName: badge.name,
          rarity: badge.rarity,
          points: badge.points,
        },
        action_url: `/profile/badges/${badge.id}`,
      },
    });
  }
}

export default new BadgeService();
