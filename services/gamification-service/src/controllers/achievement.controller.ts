import { Request, Response, NextFunction } from 'express';
import achievementService from '../services/achievement.service';
import { AppError } from '../middleware/error.middleware';

export class AchievementController {
  async getAchievements(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        type: req.query.type as string,
        rarity: req.query.rarity as string,
        category: req.query.category as string,
        limit: parseInt(req.query.limit as string) || 100,
        offset: parseInt(req.query.offset as string) || 0,
      };

      const userId = (req as any).user?.id;
      const result = await achievementService.getAchievements(filters, userId);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getAchievementById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      const achievement = await achievementService.getAchievementById(id, userId);

      res.json(achievement);
    } catch (error) {
      next(error);
    }
  }

  async getUserAchievements(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const includeIncomplete = req.query.includeIncomplete === 'true';

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const achievements = await achievementService.getUserAchievements(userId, includeIncomplete);

      res.json(achievements);
    } catch (error) {
      next(error);
    }
  }

  async getUserAchievementSummary(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const summary = await achievementService.getUserAchievementSummary(userId);

      res.json(summary);
    } catch (error) {
      next(error);
    }
  }

  async trackProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const { achievementId } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const result = await achievementService.trackProgress(userId, achievementId, req.body);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async createAchievement(req: Request, res: Response, next: NextFunction) {
    try {
      const achievement = await achievementService.createAchievement(req.body);

      res.status(201).json(achievement);
    } catch (error) {
      next(error);
    }
  }

  async updateAchievement(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const achievement = await achievementService.updateAchievement(id, req.body);

      res.json(achievement);
    } catch (error) {
      next(error);
    }
  }

  async deleteAchievement(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await achievementService.deleteAchievement(id);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }
}

export default new AchievementController();
