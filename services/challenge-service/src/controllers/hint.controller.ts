import { Request, Response, NextFunction } from 'express';
import hintService from '../services/hint.service';
import { AppError } from '../middleware/error.middleware';

export class HintController {
  /**
   * Get hints for a challenge
   */
  async getChallengeHints(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;
      const userId = (req as any).user?.id;

      const hints = await hintService.getChallengeHints(challengeId, userId);
      res.json(hints);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get hint by ID
   */
  async getHintById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      const hint = await hintService.getHintById(id, userId);
      res.json(hint);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Unlock a hint
   */
  async unlockHint(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId, hintId } = req.params;
      const { attemptId } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const result = await hintService.unlockHint({
        userId,
        challengeId,
        hintId,
        attemptId,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get unlocked hints for a user in a challenge
   */
  async getUnlockedHints(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const hints = await hintService.getUnlockedHints(userId, challengeId);
      res.json(hints);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user's hint statistics
   */
  async getUserHintStats(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const stats = await hintService.getUserHintStats(userId);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get challenge hint statistics
   */
  async getChallengeHintStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;
      const stats = await hintService.getChallengeHintStats(challengeId);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a hint (admin only)
   */
  async createHint(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;
      const { content, orderIndex, pointCost } = req.body;

      if (!content) {
        throw new AppError(400, 'Hint content is required');
      }

      const hint = await hintService.createHint({
        challengeId,
        content,
        orderIndex,
        pointCost,
      });

      res.status(201).json(hint);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a hint (admin only)
   */
  async updateHint(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const hint = await hintService.updateHint(id, req.body);
      res.json(hint);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a hint (admin only)
   */
  async deleteHint(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await hintService.deleteHint(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get next hint to unlock
   */
  async getNextHintToUnlock(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const hint = await hintService.getNextHintToUnlock(userId, challengeId);

      if (!hint) {
        return res.status(404).json({ message: 'No more hints available' });
      }

      res.json(hint);
    } catch (error) {
      next(error);
    }
  }
}

export default new HintController();
