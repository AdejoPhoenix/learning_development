import { LeaderboardPeriod } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import logger from '../utils/logger';

export interface LeaderboardEntry {
  rank: number;
  userId: string;
  username: string;
  score: number;
  challengesCompleted: number;
  totalXp: number;
  streakDays: number;
}

export class LeaderboardService {
  /**
   * Get leaderboard for a specific period
   */
  async getLeaderboard(
    period: LeaderboardPeriod = 'all_time',
    limit = 100,
    offset = 0
  ): Promise<{ entries: LeaderboardEntry[]; total: number }> {
    const cacheKey = `leaderboard:${period}:${limit}:${offset}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const { periodStart, periodEnd } = this.getPeriodDates(period);

    const [entries, total] = await Promise.all([
      prisma.leaderboard.findMany({
        where: {
          period,
          period_start: periodStart,
        },
        orderBy: {
          rank: 'asc',
        },
        take: limit,
        skip: offset,
      }),
      prisma.leaderboard.count({
        where: {
          period,
          period_start: periodStart,
        },
      }),
    ]);

    const result = {
      entries: entries.map(entry => ({
        rank: entry.rank,
        userId: entry.user_id,
        username: entry.username,
        score: entry.score,
        challengesCompleted: entry.challenges_completed,
        totalXp: entry.total_xp,
        streakDays: entry.streak_days,
      })),
      total,
    };

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(result));

    return result;
  }

  /**
   * Get user's rank in leaderboard
   */
  async getUserRank(userId: string, period: LeaderboardPeriod = 'all_time'): Promise<{
    rank: number | null;
    score: number;
    percentile: number;
  }> {
    const { periodStart } = this.getPeriodDates(period);

    const entry = await prisma.leaderboard.findUnique({
      where: {
        period_period_start_user_id: {
          period,
          period_start: periodStart,
          user_id: userId,
        },
      },
    });

    if (!entry) {
      return {
        rank: null,
        score: 0,
        percentile: 0,
      };
    }

    const total = await prisma.leaderboard.count({
      where: {
        period,
        period_start: periodStart,
      },
    });

    const percentile = total > 0 ? ((total - entry.rank + 1) / total) * 100 : 0;

    return {
      rank: entry.rank,
      score: entry.score,
      percentile: Math.round(percentile),
    };
  }

  /**
   * Update leaderboard for a user
   */
  async updateUserLeaderboard(userId: string, username: string) {
    const userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) {
      logger.warn('User progress not found for leaderboard update', { userId });
      return;
    }

    const periods: LeaderboardPeriod[] = ['daily', 'weekly', 'monthly', 'all_time'];

    for (const period of periods) {
      await this.updatePeriodLeaderboard(period, userId, username, userProgress);
    }

    logger.debug('User leaderboard updated', { userId });
  }

  /**
   * Update leaderboard for a specific period
   */
  private async updatePeriodLeaderboard(
    period: LeaderboardPeriod,
    userId: string,
    username: string,
    userProgress: any
  ) {
    const { periodStart, periodEnd } = this.getPeriodDates(period);

    // Calculate score based on period
    const score = this.calculateScore(userProgress, period);

    // Upsert leaderboard entry
    await prisma.leaderboard.upsert({
      where: {
        period_period_start_user_id: {
          period,
          period_start: periodStart,
          user_id: userId,
        },
      },
      create: {
        period,
        period_start: periodStart,
        period_end: periodEnd,
        user_id: userId,
        username,
        rank: 0, // Will be updated in recalculation
        score,
        challenges_completed: userProgress.challenges_completed,
        total_xp: userProgress.total_xp,
        streak_days: userProgress.current_streak_days,
      },
      update: {
        username,
        score,
        challenges_completed: userProgress.challenges_completed,
        total_xp: userProgress.total_xp,
        streak_days: userProgress.current_streak_days,
      },
    });

    // Invalidate cache
    const keys = await redis.keys(`leaderboard:${period}:*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  }

  /**
   * Recalculate all ranks for a period
   */
  async recalculateRanks(period: LeaderboardPeriod) {
    const { periodStart } = this.getPeriodDates(period);

    const entries = await prisma.leaderboard.findMany({
      where: {
        period,
        period_start: periodStart,
      },
      orderBy: {
        score: 'desc',
      },
    });

    // Update ranks
    const updates = entries.map((entry, index) =>
      prisma.leaderboard.update({
        where: { id: entry.id },
        data: { rank: index + 1 },
      })
    );

    await Promise.all(updates);

    // Invalidate cache
    const keys = await redis.keys(`leaderboard:${period}:*`);
    if (keys.length > 0) {
      await redis.del(...keys);
    }

    logger.info('Leaderboard ranks recalculated', { period, entries: entries.length });
  }

  /**
   * Calculate score based on period
   */
  private calculateScore(userProgress: any, period: LeaderboardPeriod): number {
    // For all_time, use total XP
    // For other periods, would need time-based XP tracking
    // For now, use total_xp for all periods
    return userProgress.total_xp;
  }

  /**
   * Get period dates
   */
  private getPeriodDates(period: LeaderboardPeriod): {
    periodStart: Date;
    periodEnd: Date | null;
  } {
    const now = new Date();

    switch (period) {
      case 'daily':
        const today = new Date(now);
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        return { periodStart: today, periodEnd: tomorrow };

      case 'weekly':
        const weekStart = new Date(now);
        weekStart.setDate(now.getDate() - now.getDay()); // Start of week (Sunday)
        weekStart.setHours(0, 0, 0, 0);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 7);
        return { periodStart: weekStart, periodEnd: weekEnd };

      case 'monthly':
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 1);
        return { periodStart: monthStart, periodEnd: monthEnd };

      case 'all_time':
      default:
        const allTimeStart = new Date(2020, 0, 1); // Arbitrary start date
        return { periodStart: allTimeStart, periodEnd: null };
    }
  }

  /**
   * Get leaderboard statistics
   */
  async getLeaderboardStatistics(period: LeaderboardPeriod = 'all_time') {
    const { periodStart } = this.getPeriodDates(period);

    const entries = await prisma.leaderboard.findMany({
      where: {
        period,
        period_start: periodStart,
      },
    });

    const avgScore = entries.reduce((sum, e) => sum + e.score, 0) / entries.length || 0;
    const maxScore = Math.max(...entries.map(e => e.score), 0);
    const minScore = entries.length > 0 ? Math.min(...entries.map(e => e.score)) : 0;

    return {
      totalEntries: entries.length,
      averageScore: Math.round(avgScore),
      maxScore,
      minScore,
    };
  }

  /**
   * Get users near a specific rank
   */
  async getUsersNearRank(userId: string, period: LeaderboardPeriod = 'all_time', range = 5) {
    const userRankInfo = await this.getUserRank(userId, period);

    if (!userRankInfo.rank) {
      return { users: [], userRank: null };
    }

    const startRank = Math.max(1, userRankInfo.rank - range);
    const endRank = userRankInfo.rank + range;

    const { periodStart } = this.getPeriodDates(period);

    const users = await prisma.leaderboard.findMany({
      where: {
        period,
        period_start: periodStart,
        rank: {
          gte: startRank,
          lte: endRank,
        },
      },
      orderBy: {
        rank: 'asc',
      },
    });

    return {
      users,
      userRank: userRankInfo.rank,
    };
  }

  /**
   * Reset period leaderboards (scheduled job)
   */
  async resetPeriodLeaderboards() {
    const now = new Date();

    // Check if we need to reset daily
    if (now.getHours() === 0) {
      await this.recalculateRanks('daily');
    }

    // Check if we need to reset weekly (Sunday)
    if (now.getDay() === 0 && now.getHours() === 0) {
      await this.recalculateRanks('weekly');
    }

    // Check if we need to reset monthly (1st of month)
    if (now.getDate() === 1 && now.getHours() === 0) {
      await this.recalculateRanks('monthly');
    }

    logger.info('Period leaderboards checked for reset');
  }
}

export default new LeaderboardService();
