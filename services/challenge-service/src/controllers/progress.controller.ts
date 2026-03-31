import { Request, Response, NextFunction } from 'express';
import progressService from '../services/progress.service';
import attemptService from '../services/attempt.service';
import submissionService from '../services/submission.service';
import { AppError } from '../middleware/error.middleware';

export class ProgressController {
  /**
   * Get user progress for all challenges
   */
  async getUserProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const progress = await progressService.getUserProgress(userId);
      res.json(progress);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user progress for a specific challenge
   */
  async getUserChallengeProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const { challengeId } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const progress = await progressService.getUserChallengeProgress(userId, challengeId);

      if (!progress) {
        return res.status(404).json({ message: 'No progress found' });
      }

      res.json(progress);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user statistics
   */
  async getUserStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const stats = await progressService.getUserStatistics(userId);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user progress by difficulty
   */
  async getUserProgressByDifficulty(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const progress = await progressService.getUserProgressByDifficulty(userId);
      res.json(progress);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user progress by category
   */
  async getUserProgressByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const progress = await progressService.getUserProgressByCategory(userId);
      res.json(progress);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get recent activity
   */
  async getUserRecentActivity(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const activity = await progressService.getUserRecentActivity(userId, limit);
      res.json(activity);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user attempts
   */
  async getUserAttempts(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const status = req.query.status as any;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 50;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const attempts = await attemptService.getUserAttempts(userId, { status, limit });
      res.json(attempts);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user submissions
   */
  async getUserSubmissions(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const submissions = await submissionService.getRecentSubmissions(userId, limit);
      res.json(submissions);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user submission statistics
   */
  async getUserSubmissionStats(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const stats = await submissionService.getUserSubmissionStats(userId);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get attempt statistics
   */
  async getAttemptStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const stats = await attemptService.getAttemptStatistics(userId);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get leaderboard
   */
  async getLeaderboard(req: Request, res: Response, next: NextFunction) {
    try {
      const period = (req.query.period as any) || 'all_time';
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 100;
      const offset = req.query.offset ? parseInt(req.query.offset as string) : 0;

      const leaderboard = await progressService.getLeaderboard({ period, limit, offset });
      res.json(leaderboard);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user rank
   */
  async getUserRank(req: Request, res: Response, next: NextFunction) {
    try {
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const rank = await progressService.getUserRank(userId);

      if (!rank) {
        return res.status(404).json({ message: 'User not ranked yet' });
      }

      res.json(rank);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get top performers by category
   */
  async getTopPerformersByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { categoryId } = req.params;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;

      const topPerformers = await progressService.getTopPerformersByCategory(categoryId, limit);
      res.json(topPerformers);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get platform statistics (admin only)
   */
  async getPlatformStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await progressService.getPlatformStatistics();
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }
}

export default new ProgressController();
