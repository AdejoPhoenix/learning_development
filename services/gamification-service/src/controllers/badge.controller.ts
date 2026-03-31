import { Request, Response, NextFunction } from 'express';
import badgeService from '../services/badge.service';
import { AppError } from '../middleware/error.middleware';

export class BadgeController {
  async getBadges(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        rarity: req.query.rarity as string,
        isSecret: req.query.isSecret === 'true',
        limit: parseInt(req.query.limit as string) || 100,
        offset: parseInt(req.query.offset as string) || 0,
      };

      const userId = (req as any).user?.id;
      const result = await badgeService.getBadges(filters, userId);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getBadgeById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      const badge = await badgeService.getBadgeById(id, userId);

      res.json(badge);
    } catch (error) {
      next(error);
    }
  }

  async getUserBadges(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const badges = await badgeService.getUserBadges(userId);

      res.json(badges);
    } catch (error) {
      next(error);
    }
  }

  async createBadge(req: Request, res: Response, next: NextFunction) {
    try {
      const badge = await badgeService.createBadge(req.body);

      res.status(201).json(badge);
    } catch (error) {
      next(error);
    }
  }

  async updateBadge(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const badge = await badgeService.updateBadge(id, req.body);

      res.json(badge);
    } catch (error) {
      next(error);
    }
  }

  async deleteBadge(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await badgeService.deleteBadge(id);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  async getBadgeStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await badgeService.getBadgeStatistics();

      res.json(stats);
    } catch (error) {
      next(error);
    }
  }
}

export default new BadgeController();
