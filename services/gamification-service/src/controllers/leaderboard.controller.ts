import { Request, Response, NextFunction } from 'express';
import leaderboardService from '../services/leaderboard.service';
import streakService from '../services/streak.service';
import { LeaderboardPeriod } from '@prisma/client';
import { AppError } from '../middleware/error.middleware';

export class LeaderboardController {
  async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const period = (req.query.period as LeaderboardPeriod) || 'all_time';
      const limit = parseInt(req.query.limit as string) || 100;
      const offset = parseInt(req.query.offset as string) || 0;

      const result = await leaderboardService.getLeaderboard(period, limit, offset);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getUserRank(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const period = (req.query.period as LeaderboardPeriod) || 'all_time';

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const rank = await leaderboardService.getUserRank(userId, period);

      res.json(rank);
    } catch (error) {
      next(error);
    }
  }

  async getStreakLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = parseInt(req.query.limit as string) || 100;

      const leaderboard = await streakService.getStreakLeaderboard(limit);

      res.json(leaderboard);
    } catch (error) {
      next(error);
    }
  }

  async getUserStreak(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const streak = await streakService.getUserStreak(userId);

      res.json(streak);
    } catch (error) {
      next(error);
    }
  }

  async updateActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const result = await streakService.updateActivity(userId);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default new LeaderboardController();
