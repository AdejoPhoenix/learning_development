import { prisma } from '../utils/database';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';
import xpService from './xp.service';
import { config } from '../config/env';

export class StreakService {
  /**
   * Get user streak information
   */
  async getUserStreak(userId: string) {
    let userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) {
      userProgress = await xpService.initializeUserProgress(userId);
    }

    return {
      currentStreak: userProgress.current_streak_days,
      longestStreak: userProgress.longest_streak_days,
      lastActivityDate: userProgress.last_activity_date,
      isActiveToday: this.isActiveToday(userProgress.last_activity_date),
    };
  }

  /**
   * Update user activity and streak
   */
  async updateActivity(userId: string) {
    let userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) {
      userProgress = await xpService.initializeUserProgress(userId);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastActivity = userProgress.last_activity_date;

    // Check if already updated today
    if (lastActivity && this.isActiveToday(lastActivity)) {
      return {
        updated: false,
        message: 'Activity already recorded today',
        streak: userProgress.current_streak_days,
      };
    }

    // Calculate new streak
    const { newStreak, wasYesterday } = this.calculateNewStreak(
      lastActivity,
      userProgress.current_streak_days
    );

    const longestStreak = Math.max(newStreak, userProgress.longest_streak_days);

    // Update user progress
    const updated = await prisma.userProgress.update({
      where: { user_id: userId },
      data: {
        current_streak_days: newStreak,
        longest_streak_days: longestStreak,
        last_activity_date: today,
      },
    });

    // Award streak bonus XP
    if (newStreak > 1) {
      const bonusXP = this.calculateStreakBonus(newStreak);
      if (bonusXP > 0) {
        await xpService.awardXP({
          userId,
          amount: bonusXP,
          sourceType: 'streak_bonus',
          description: `${newStreak}-day streak bonus`,
        });
      }
    }

    // Check for streak milestones
    await this.checkStreakMilestones(userId, newStreak, userProgress.current_streak_days);

    logger.info('User activity updated', {
      userId,
      newStreak,
      longestStreak,
      wasYesterday,
    });

    return {
      updated: true,
      streak: newStreak,
      longestStreak,
      streakIncreased: newStreak > userProgress.current_streak_days,
      bonusXP: newStreak > 1 ? this.calculateStreakBonus(newStreak) : 0,
    };
  }

  /**
   * Calculate new streak based on last activity
   */
  private calculateNewStreak(
    lastActivity: Date | null,
    currentStreak: number
  ): { newStreak: number; wasYesterday: boolean } {
    if (!lastActivity) {
      return { newStreak: 1, wasYesterday: false };
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastDate = new Date(lastActivity);
    lastDate.setHours(0, 0, 0, 0);

    const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (daysDiff === 0) {
      // Same day - no change
      return { newStreak: currentStreak, wasYesterday: false };
    } else if (daysDiff === 1) {
      // Yesterday - continue streak
      return { newStreak: currentStreak + 1, wasYesterday: true };
    } else {
      // Streak broken - start over
      return { newStreak: 1, wasYesterday: false };
    }
  }

  /**
   * Calculate streak bonus XP
   */
  private calculateStreakBonus(streakDays: number): number {
    const { streakBonusPerDay } = config;
    return Math.floor(streakBonusPerDay * streakDays);
  }

  /**
   * Check if user was active today
   */
  private isActiveToday(lastActivity: Date | null): boolean {
    if (!lastActivity) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastDate = new Date(lastActivity);
    lastDate.setHours(0, 0, 0, 0);

    return today.getTime() === lastDate.getTime();
  }

  /**
   * Check for streak milestones and create notifications
   */
  private async checkStreakMilestones(userId: string, newStreak: number, oldStreak: number) {
    const milestones = [3, 7, 14, 30, 60, 90, 180, 365];

    for (const milestone of milestones) {
      if (newStreak >= milestone && oldStreak < milestone) {
        await this.createStreakNotification(userId, milestone);
        logger.info('Streak milestone reached', { userId, milestone });
      }
    }
  }

  /**
   * Get streak leaderboard
   */
  async getStreakLeaderboard(limit = 100) {
    const users = await prisma.userProgress.findMany({
      where: {
        current_streak_days: {
          gt: 0,
        },
      },
      orderBy: {
        current_streak_days: 'desc',
      },
      take: limit,
    });

    return users.map((user, index) => ({
      rank: index + 1,
      userId: user.user_id,
      currentStreak: user.current_streak_days,
      longestStreak: user.longest_streak_days,
      lastActivity: user.last_activity_date,
    }));
  }

  /**
   * Get longest streaks leaderboard
   */
  async getLongestStreaksLeaderboard(limit = 100) {
    const users = await prisma.userProgress.findMany({
      orderBy: {
        longest_streak_days: 'desc',
      },
      take: limit,
    });

    return users.map((user, index) => ({
      rank: index + 1,
      userId: user.user_id,
      longestStreak: user.longest_streak_days,
      currentStreak: user.current_streak_days,
    }));
  }

  /**
   * Get streak statistics
   */
  async getStreakStatistics() {
    const users = await prisma.userProgress.findMany({
      select: {
        current_streak_days: true,
        longest_streak_days: true,
      },
    });

    const activeStreaks = users.filter(u => u.current_streak_days > 0).length;
    const avgCurrentStreak = users.reduce((sum, u) => sum + u.current_streak_days, 0) / users.length;
    const avgLongestStreak = users.reduce((sum, u) => sum + u.longest_streak_days, 0) / users.length;
    const maxStreak = Math.max(...users.map(u => u.longest_streak_days), 0);

    return {
      totalUsers: users.length,
      activeStreaks,
      averageCurrentStreak: Math.round(avgCurrentStreak),
      averageLongestStreak: Math.round(avgLongestStreak),
      maxStreak,
    };
  }

  /**
   * Recover broken streak (special feature - limited use)
   */
  async recoverStreak(userId: string) {
    const userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) {
      throw new AppError(404, 'User progress not found');
    }

    const lastActivity = userProgress.last_activity_date;
    if (!lastActivity) {
      throw new AppError(400, 'No streak to recover');
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const lastDate = new Date(lastActivity);
    lastDate.setHours(0, 0, 0, 0);

    const daysDiff = Math.floor((today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    // Only allow recovery if broken within last 2 days
    if (daysDiff <= 1) {
      throw new AppError(400, 'Streak is not broken');
    }

    if (daysDiff > 3) {
      throw new AppError(400, 'Streak broken too long ago to recover');
    }

    // Recover the streak (this would typically cost gems/premium currency)
    const updated = await prisma.userProgress.update({
      where: { user_id: userId },
      data: {
        last_activity_date: today,
        // Keep current streak
      },
    });

    logger.info('Streak recovered', { userId, streakDays: userProgress.current_streak_days });

    return {
      success: true,
      message: 'Streak recovered successfully',
      streak: updated.current_streak_days,
    };
  }

  /**
   * Create streak notification
   */
  private async createStreakNotification(userId: string, milestone: number) {
    await prisma.notification.create({
      data: {
        user_id: userId,
        type: 'streak_milestone',
        title: `${milestone}-Day Streak! 🔥`,
        message: `Amazing! You've maintained a ${milestone}-day learning streak!`,
        metadata: {
          milestone,
        },
      },
    });
  }
}

export default new StreakService();
