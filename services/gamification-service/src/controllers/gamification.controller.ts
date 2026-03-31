import { Request, Response, NextFunction } from 'express';
import xpService from '../services/xp.service';
import badgeService from '../services/badge.service';
import achievementService from '../services/achievement.service';
import streakService from '../services/streak.service';
import leaderboardService from '../services/leaderboard.service';
import notificationService from '../services/notification.service';
import { AppError } from '../middleware/error.middleware';

export class GamificationController {
  /**
   * Get user gamification profile
   */
  async getUserProfile(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id || req.params.userId;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const [userProgress, badges, achievements, streak, notifications] = await Promise.all([
        xpService.getUserProgress(userId),
        badgeService.getUserBadges(userId),
        achievementService.getUserAchievements(userId),
        streakService.getUserStreak(userId),
        notificationService.getUnreadCount(userId),
      ]);

      res.json({
        userProgress,
        badges: badges.slice(0, 10), // Last 10 badges
        achievements: achievements.slice(0, 10), // Last 10 achievements
        streak,
        unreadNotifications: notifications,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Award XP (internal/admin)
   */
  async awardXP(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, amount, sourceType, sourceId, description, multiplier, bonusAmount } = req.body;

      if (!userId || !amount || !sourceType || !description) {
        throw new AppError(400, 'Missing required fields');
      }

      const result = await xpService.awardXP({
        userId,
        amount,
        sourceType,
        sourceId,
        description,
        multiplier,
        bonusAmount,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get XP history
   */
  async getXPHistory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const limit = parseInt(req.query.limit as string) || 50;
      const offset = parseInt(req.query.offset as string) || 0;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const history = await xpService.getXPHistory(userId, limit, offset);

      res.json(history);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Award daily login XP
   */
  async awardDailyLoginXP(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const result = await xpService.awardDailyLoginXP(userId);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get XP statistics
   */
  async getXPStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const stats = await xpService.getXPStatistics(userId);

      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get XP leaderboard
   */
  async getXPLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;

      const leaderboard = await xpService.getXPLeaderboard(limit, offset);

      res.json(leaderboard);
    } catch (error) {
      next(error);
    }
  }
}

export default new GamificationController();
