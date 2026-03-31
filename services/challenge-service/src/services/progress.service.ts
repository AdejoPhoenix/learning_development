import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export interface LeaderboardFilters {
  period?: 'all_time' | 'weekly' | 'monthly';
  limit?: number;
  offset?: number;
}

export class ProgressService {
  /**
   * Get user progress for all challenges
   */
  async getUserProgress(userId: string) {
    const progress = await prisma.userProgress.findMany({
      where: { user_id: userId },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            slug: true,
            difficulty: true,
            points: true,
            category: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        last_attempt_at: 'desc',
      },
    });

    return progress;
  }

  /**
   * Get user progress for a specific challenge
   */
  async getUserChallengeProgress(userId: string, challengeId: string) {
    const progress = await prisma.userProgress.findUnique({
      where: {
        user_id_challenge_id: {
          user_id: userId,
          challenge_id: challengeId,
        },
      },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            points: true,
          },
        },
      },
    });

    return progress;
  }

  /**
   * Get user statistics
   */
  async getUserStatistics(userId: string) {
    const [
      totalChallengesStarted,
      completedChallenges,
      totalPoints,
      totalTimeSpent,
      bestScores,
    ] = await Promise.all([
      prisma.userProgress.count({
        where: { user_id: userId },
      }),
      prisma.userProgress.count({
        where: {
          user_id: userId,
          is_completed: true,
        },
      }),
      prisma.userProgress.aggregate({
        where: {
          user_id: userId,
          is_completed: true,
        },
        _sum: {
          best_score: true,
        },
      }),
      prisma.userProgress.aggregate({
        where: {
          user_id: userId,
          is_completed: true,
        },
        _sum: {
          best_time_minutes: true,
        },
      }),
      prisma.userProgress.findMany({
        where: {
          user_id: userId,
          is_completed: true,
        },
        orderBy: {
          best_score: 'desc',
        },
        take: 5,
        include: {
          challenge: {
            select: {
              title: true,
              difficulty: true,
            },
          },
        },
      }),
    ]);

    const completionRate = totalChallengesStarted > 0
      ? (completedChallenges / totalChallengesStarted) * 100
      : 0;

    const averageTime = completedChallenges > 0
      ? (totalTimeSpent._sum.best_time_minutes || 0) / completedChallenges
      : 0;

    return {
      totalChallengesStarted,
      completedChallenges,
      completionRate,
      totalPoints: totalPoints._sum.best_score || 0,
      totalTimeSpentMinutes: totalTimeSpent._sum.best_time_minutes || 0,
      averageTimeMinutes: averageTime,
      bestScores,
    };
  }

  /**
   * Get progress by difficulty
   */
  async getUserProgressByDifficulty(userId: string) {
    const progress = await prisma.userProgress.findMany({
      where: { user_id: userId },
      include: {
        challenge: {
          select: {
            difficulty: true,
          },
        },
      },
    });

    const byDifficulty = {
      beginner: { total: 0, completed: 0 },
      intermediate: { total: 0, completed: 0 },
      advanced: { total: 0, completed: 0 },
      expert: { total: 0, completed: 0 },
    };

    progress.forEach(p => {
      const diff = p.challenge.difficulty;
      byDifficulty[diff].total++;
      if (p.is_completed) {
        byDifficulty[diff].completed++;
      }
    });

    return byDifficulty;
  }

  /**
   * Get progress by category
   */
  async getUserProgressByCategory(userId: string) {
    const progress = await prisma.userProgress.findMany({
      where: { user_id: userId },
      include: {
        challenge: {
          select: {
            category: {
              select: {
                name: true,
                slug: true,
              },
            },
          },
        },
      },
    });

    const byCategory: Record<string, { total: number; completed: number }> = {};

    progress.forEach(p => {
      const categoryName = p.challenge.category.name;
      if (!byCategory[categoryName]) {
        byCategory[categoryName] = { total: 0, completed: 0 };
      }
      byCategory[categoryName].total++;
      if (p.is_completed) {
        byCategory[categoryName].completed++;
      }
    });

    return byCategory;
  }

  /**
   * Get recent activity for a user
   */
  async getUserRecentActivity(userId: string, limit = 10) {
    const recentProgress = await prisma.userProgress.findMany({
      where: { user_id: userId },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            slug: true,
            difficulty: true,
            points: true,
          },
        },
      },
      orderBy: {
        last_attempt_at: 'desc',
      },
      take: limit,
    });

    return recentProgress;
  }

  /**
   * Update or create leaderboard entry
   */
  async updateLeaderboard(userId: string, username: string) {
    const stats = await this.getUserStatistics(userId);

    const leaderboardEntry = await prisma.leaderboard.upsert({
      where: { user_id: userId },
      create: {
        user_id: userId,
        username,
        total_points: stats.totalPoints,
        challenges_completed: stats.completedChallenges,
        average_time_minutes: stats.averageTimeMinutes,
        last_activity_at: new Date(),
      },
      update: {
        username,
        total_points: stats.totalPoints,
        challenges_completed: stats.completedChallenges,
        average_time_minutes: stats.averageTimeMinutes,
        last_activity_at: new Date(),
      },
    });

    // Update rank
    await this.updateRankings();

    logger.info('Leaderboard updated', { userId, totalPoints: stats.totalPoints });

    return leaderboardEntry;
  }

  /**
   * Get leaderboard
   */
  async getLeaderboard(filters: LeaderboardFilters = {}) {
    const { period = 'all_time', limit = 100, offset = 0 } = filters;

    const cacheKey = `leaderboard:${period}:${limit}:${offset}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    let orderBy: Prisma.LeaderboardOrderByWithRelationInput = { total_points: 'desc' };

    if (period === 'weekly') {
      orderBy = { weekly_points: 'desc' };
    } else if (period === 'monthly') {
      orderBy = { monthly_points: 'desc' };
    }

    const [leaderboard, total] = await Promise.all([
      prisma.leaderboard.findMany({
        orderBy,
        take: limit,
        skip: offset,
      }),
      prisma.leaderboard.count(),
    ]);

    const result = {
      leaderboard,
      pagination: {
        limit,
        offset,
        total,
      },
    };

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(result));

    return result;
  }

  /**
   * Get user rank
   */
  async getUserRank(userId: string) {
    const userEntry = await prisma.leaderboard.findUnique({
      where: { user_id: userId },
    });

    if (!userEntry) {
      return null;
    }

    return {
      globalRank: userEntry.global_rank,
      totalPoints: userEntry.total_points,
      weeklyPoints: userEntry.weekly_points,
      monthlyPoints: userEntry.monthly_points,
      challengesCompleted: userEntry.challenges_completed,
    };
  }

  /**
   * Update rankings for all users
   */
  async updateRankings() {
    const users = await prisma.leaderboard.findMany({
      orderBy: {
        total_points: 'desc',
      },
    });

    const updates = users.map((user, index) =>
      prisma.leaderboard.update({
        where: { id: user.id },
        data: { global_rank: index + 1 },
      })
    );

    await Promise.all(updates);

    // Invalidate leaderboard cache
    const keys = await redis.keys('leaderboard:*');
    if (keys.length > 0) {
      await redis.del(...keys);
    }

    logger.info('Rankings updated', { totalUsers: users.length });
  }

  /**
   * Update streak for a user
   */
  async updateStreak(userId: string) {
    const leaderboard = await prisma.leaderboard.findUnique({
      where: { user_id: userId },
    });

    if (!leaderboard) {
      return null;
    }

    const lastActivity = leaderboard.last_activity_at;
    const now = new Date();
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    let currentStreak = leaderboard.current_streak;

    if (!lastActivity || lastActivity < twoDaysAgo) {
      // Streak broken
      currentStreak = 1;
    } else if (lastActivity >= oneDayAgo) {
      // Continue streak
      currentStreak += 1;
    }

    const longestStreak = Math.max(currentStreak, leaderboard.longest_streak);

    const updated = await prisma.leaderboard.update({
      where: { user_id: userId },
      data: {
        current_streak: currentStreak,
        longest_streak: longestStreak,
        last_activity_at: now,
      },
    });

    return updated;
  }

  /**
   * Reset weekly/monthly points (cron job)
   */
  async resetPeriodicPoints(period: 'weekly' | 'monthly') {
    const field = period === 'weekly' ? 'weekly_points' : 'monthly_points';

    await prisma.leaderboard.updateMany({
      data: {
        [field]: 0,
      },
    });

    logger.info(`${period} points reset`);
  }

  /**
   * Get top performers by category
   */
  async getTopPerformersByCategory(categoryId: string, limit = 10) {
    const topUsers = await prisma.userProgress.groupBy({
      by: ['user_id'],
      where: {
        challenge: {
          category_id: categoryId,
        },
        is_completed: true,
      },
      _sum: {
        best_score: true,
      },
      orderBy: {
        _sum: {
          best_score: 'desc',
        },
      },
      take: limit,
    });

    // Get user details from leaderboard
    const userIds = topUsers.map(u => u.user_id);
    const users = await prisma.leaderboard.findMany({
      where: {
        user_id: { in: userIds },
      },
    });

    const userMap = new Map(users.map(u => [u.user_id, u]));

    return topUsers.map(top => ({
      userId: top.user_id,
      username: userMap.get(top.user_id)?.username,
      categoryPoints: top._sum.best_score || 0,
    }));
  }

  /**
   * Get challenge completion statistics
   */
  async getChallengeCompletionStats() {
    const stats = await prisma.challenge.findMany({
      where: {
        is_published: true,
      },
      include: {
        _count: {
          select: {
            user_progress: true,
          },
        },
        user_progress: {
          where: {
            is_completed: true,
          },
        },
      },
    });

    return stats.map(challenge => ({
      id: challenge.id,
      title: challenge.title,
      totalAttempts: challenge._count.user_progress,
      completions: challenge.user_progress.length,
      completionRate: challenge._count.user_progress > 0
        ? (challenge.user_progress.length / challenge._count.user_progress) * 100
        : 0,
    }));
  }

  /**
   * Get platform-wide statistics
   */
  async getPlatformStatistics() {
    const [
      totalUsers,
      totalChallenges,
      totalCompletions,
      totalAttempts,
      totalSubmissions,
    ] = await Promise.all([
      prisma.leaderboard.count(),
      prisma.challenge.count({ where: { is_published: true } }),
      prisma.userProgress.count({ where: { is_completed: true } }),
      prisma.challengeAttempt.count(),
      prisma.submission.count(),
    ]);

    return {
      totalUsers,
      totalChallenges,
      totalCompletions,
      totalAttempts,
      totalSubmissions,
      averageCompletionsPerUser: totalUsers > 0 ? totalCompletions / totalUsers : 0,
      averageAttemptsPerChallenge: totalChallenges > 0 ? totalAttempts / totalChallenges : 0,
    };
  }
}

export default new ProgressService();
