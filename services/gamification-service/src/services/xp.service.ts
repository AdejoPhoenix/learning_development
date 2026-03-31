import { prisma } from '../utils/database';
import { config } from '../config/env';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export interface AwardXPData {
  userId: string;
  amount: number;
  sourceType: string;
  sourceId?: string;
  description: string;
  multiplier?: number;
  bonusAmount?: number;
}

export class XPService {
  /**
   * Award XP to a user
   */
  async awardXP(data: AwardXPData) {
    const {
      userId,
      amount,
      sourceType,
      sourceId,
      description,
      multiplier = 1.0,
      bonusAmount = 0,
    } = data;

    const totalAmount = Math.floor(amount * multiplier) + bonusAmount;

    // Get or create user progress
    let userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) {
      userProgress = await this.initializeUserProgress(userId);
    }

    // Calculate new XP total
    const newTotalXP = userProgress.total_xp + totalAmount;

    // Check for level up
    const levelInfo = await this.calculateLevel(newTotalXP);
    const didLevelUp = levelInfo.level > userProgress.current_level;

    // Create XP transaction
    const transaction = await prisma.xPTransaction.create({
      data: {
        user_id: userId,
        amount: totalAmount,
        source_type: sourceType,
        source_id: sourceId,
        description,
        multiplier,
        bonus_amount: bonusAmount,
      },
    });

    // Update user progress
    const updatedProgress = await prisma.userProgress.update({
      where: { user_id: userId },
      data: {
        total_xp: newTotalXP,
        current_level: levelInfo.level,
        xp_to_next_level: levelInfo.xpToNext,
        level_title: levelInfo.title,
      },
    });

    logger.info('XP awarded', {
      userId,
      amount: totalAmount,
      sourceType,
      newLevel: levelInfo.level,
      didLevelUp,
    });

    // Create level up notification if applicable
    if (didLevelUp) {
      await this.createLevelUpNotification(userId, levelInfo.level, levelInfo.title);
    }

    return {
      transaction,
      userProgress: updatedProgress,
      didLevelUp,
      newLevel: levelInfo.level,
      levelTitle: levelInfo.title,
    };
  }

  /**
   * Calculate user level based on total XP
   */
  async calculateLevel(totalXP: number): Promise<{
    level: number;
    title: string;
    xpToNext: number;
    xpRequired: number;
  }> {
    // Get level definitions from database
    const levels = await prisma.levelDefinition.findMany({
      orderBy: { level: 'asc' },
    });

    if (levels.length === 0) {
      // Fallback: calculate level dynamically
      return this.calculateLevelDynamic(totalXP);
    }

    // Find current level
    let currentLevel = levels[0];
    for (const level of levels) {
      if (totalXP >= level.xp_required) {
        currentLevel = level;
      } else {
        break;
      }
    }

    const nextLevel = levels.find(l => l.level === currentLevel.level + 1);
    const xpToNext = nextLevel ? nextLevel.xp_required - totalXP : 0;

    return {
      level: currentLevel.level,
      title: currentLevel.title,
      xpToNext: Math.max(0, xpToNext),
      xpRequired: currentLevel.xp_required,
    };
  }

  /**
   * Calculate level dynamically using exponential curve
   */
  private calculateLevelDynamic(totalXP: number): {
    level: number;
    title: string;
    xpToNext: number;
    xpRequired: number;
  } {
    const { maxLevel, xpCurveFactor } = config;

    // Calculate level using exponential formula
    let level = 1;
    let xpRequired = 0;

    for (let i = 1; i <= maxLevel; i++) {
      const xpForLevel = Math.floor(100 * Math.pow(i, xpCurveFactor));
      if (totalXP >= xpForLevel) {
        level = i;
        xpRequired = xpForLevel;
      } else {
        break;
      }
    }

    const nextLevelXP = Math.floor(100 * Math.pow(level + 1, xpCurveFactor));
    const xpToNext = nextLevelXP - totalXP;

    return {
      level,
      title: this.getLevelTitle(level),
      xpToNext: Math.max(0, xpToNext),
      xpRequired,
    };
  }

  /**
   * Get level title based on level number
   */
  private getLevelTitle(level: number): string {
    if (level >= 50) return 'Security Legend';
    if (level >= 40) return 'Elite Hacker';
    if (level >= 30) return 'Security Architect';
    if (level >= 25) return 'Security Champion';
    if (level >= 20) return 'Principal Engineer';
    if (level >= 15) return 'Senior Developer';
    if (level >= 10) return 'Developer';
    if (level >= 5) return 'Junior Developer';
    if (level >= 3) return 'Apprentice';
    return 'Script Kiddie';
  }

  /**
   * Initialize user progress
   */
  async initializeUserProgress(userId: string) {
    const userProgress = await prisma.userProgress.create({
      data: {
        user_id: userId,
        total_xp: 0,
        current_level: 1,
        xp_to_next_level: 100,
        level_title: 'Script Kiddie',
      },
    });

    logger.info('User progress initialized', { userId });

    return userProgress;
  }

  /**
   * Get user progress
   */
  async getUserProgress(userId: string) {
    let userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
      include: {
        user_badges: {
          include: {
            badge: true,
          },
          orderBy: {
            earned_at: 'desc',
          },
          take: 10,
        },
        user_achievements: {
          where: {
            is_completed: true,
          },
          include: {
            achievement: true,
          },
          orderBy: {
            completed_at: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!userProgress) {
      userProgress = await this.initializeUserProgress(userId);
    }

    return userProgress;
  }

  /**
   * Get XP transaction history
   */
  async getXPHistory(userId: string, limit = 50, offset = 0) {
    const [transactions, total] = await Promise.all([
      prisma.xPTransaction.findMany({
        where: { user_id: userId },
        orderBy: { created_at: 'desc' },
        take: limit,
        skip: offset,
      }),
      prisma.xPTransaction.count({
        where: { user_id: userId },
      }),
    ]);

    return {
      transactions,
      pagination: {
        limit,
        offset,
        total,
      },
    };
  }

  /**
   * Calculate XP for challenge completion
   */
  calculateChallengeXP(
    basePoints: number,
    difficulty: string,
    speedBonus = false,
    firstAttempt = false
  ): { baseXP: number; multiplier: number; bonusXP: number; totalXP: number } {
    const multipliers = config.xpMultipliers;
    const difficultyMap: Record<string, number> = {
      beginner: multipliers.beginner,
      intermediate: multipliers.intermediate,
      advanced: multipliers.advanced,
      expert: multipliers.expert,
    };

    const multiplier = difficultyMap[difficulty.toLowerCase()] || 1.0;
    const baseXP = Math.floor(basePoints * multiplier);

    let bonusXP = 0;
    if (speedBonus) {
      bonusXP += Math.floor(baseXP * (config.speedBonusPercentage / 100));
    }
    if (firstAttempt) {
      bonusXP += config.firstAttemptBonus;
    }

    const totalXP = baseXP + bonusXP;

    return { baseXP, multiplier, bonusXP, totalXP };
  }

  /**
   * Award daily login XP
   */
  async awardDailyLoginXP(userId: string) {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const userProgress = await prisma.userProgress.findUnique({
      where: { user_id: userId },
    });

    if (!userProgress) {
      await this.initializeUserProgress(userId);
    }

    // Check if already awarded today
    const lastActivity = userProgress?.last_activity_date;
    if (lastActivity) {
      const lastActivityDate = new Date(lastActivity);
      lastActivityDate.setHours(0, 0, 0, 0);

      if (lastActivityDate.getTime() === today.getTime()) {
        return { awarded: false, message: 'Already awarded today' };
      }
    }

    // Award daily login XP
    const result = await this.awardXP({
      userId,
      amount: config.dailyLoginXp,
      sourceType: 'daily_login',
      description: 'Daily login bonus',
    });

    // Update last activity date
    await prisma.userProgress.update({
      where: { user_id: userId },
      data: {
        last_activity_date: today,
      },
    });

    return { awarded: true, ...result };
  }

  /**
   * Get XP leaderboard
   */
  async getXPLeaderboard(limit = 100, offset = 0) {
    const users = await prisma.userProgress.findMany({
      orderBy: {
        total_xp: 'desc',
      },
      take: limit,
      skip: offset,
    });

    return users.map((user, index) => ({
      rank: offset + index + 1,
      userId: user.user_id,
      totalXP: user.total_xp,
      level: user.current_level,
      levelTitle: user.level_title,
    }));
  }

  /**
   * Create level up notification
   */
  private async createLevelUpNotification(userId: string, level: number, levelTitle: string) {
    await prisma.notification.create({
      data: {
        user_id: userId,
        type: 'level_up',
        title: `Level Up! You're now Level ${level}`,
        message: `Congratulations! You've reached ${levelTitle}!`,
        metadata: {
          level,
          levelTitle,
        },
      },
    });
  }

  /**
   * Get XP statistics
   */
  async getXPStatistics(userId: string) {
    const [userProgress, transactions] = await Promise.all([
      this.getUserProgress(userId),
      prisma.xPTransaction.findMany({
        where: { user_id: userId },
        orderBy: { created_at: 'desc' },
      }),
    ]);

    const totalEarned = transactions
      .filter(t => t.amount > 0)
      .reduce((sum, t) => sum + t.amount, 0);

    const totalSpent = Math.abs(
      transactions
        .filter(t => t.amount < 0)
        .reduce((sum, t) => sum + t.amount, 0)
    );

    const sourceBreakdown: Record<string, number> = {};
    transactions.forEach(t => {
      sourceBreakdown[t.source_type] = (sourceBreakdown[t.source_type] || 0) + t.amount;
    });

    return {
      currentXP: userProgress.total_xp,
      currentLevel: userProgress.current_level,
      xpToNextLevel: userProgress.xp_to_next_level,
      totalEarned,
      totalSpent,
      netXP: totalEarned - totalSpent,
      sourceBreakdown,
      transactionCount: transactions.length,
    };
  }
}

export default new XPService();
