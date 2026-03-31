import { Request, Response, NextFunction } from 'express';
import challengeService from '../services/challenge.service';
import submissionService from '../services/submission.service';
import attemptService from '../services/attempt.service';
import { AppError } from '../middleware/error.middleware';

export class ChallengeController {
  /**
   * Get all challenges with filters
   */
  async getChallenges(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        difficulty: req.query.difficulty as string,
        challengeType: req.query.challengeType as string,
        categoryId: req.query.categoryId as string,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        owaspCategory: req.query.owaspCategory as string,
        isPublished: req.query.isPublished === 'true',
        isFeatured: req.query.isFeatured === 'true',
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        sortBy: req.query.sortBy as any,
        sortOrder: req.query.sortOrder as 'asc' | 'desc',
      };

      const userId = (req as any).user?.id;
      const result = await challengeService.getChallenges(filters, userId);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get challenge by ID
   */
  async getChallengeById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      const challenge = await challengeService.getChallengeById(id, userId);

      res.json(challenge);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get challenge by slug
   */
  async getChallengeBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const userId = (req as any).user?.id;

      const challenge = await challengeService.getChallengeBySlug(slug, userId);

      res.json(challenge);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a new challenge (admin only)
   */
  async createChallenge(req: Request, res: Response, next: NextFunction) {
    try {
      const challenge = await challengeService.createChallenge(req.body);

      res.status(201).json(challenge);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a challenge (admin only)
   */
  async updateChallenge(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const challenge = await challengeService.updateChallenge(id, req.body);

      res.json(challenge);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a challenge (admin only)
   */
  async deleteChallenge(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await challengeService.deleteChallenge(id);

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Publish a challenge (admin only)
   */
  async publishChallenge(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const challenge = await challengeService.publishChallenge(id);

      res.json(challenge);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get featured challenges
   */
  async getFeaturedChallenges(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 6;
      const challenges = await challengeService.getFeaturedChallenges(limit);

      res.json(challenges);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get challenge statistics
   */
  async getChallengeStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const stats = await challengeService.getChallengeStatistics(id);

      res.json(stats);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Start a challenge
   */
  async startChallenge(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const attempt = await attemptService.startAttempt({
        userId,
        challengeId: id,
      });

      res.status(201).json(attempt);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Submit a flag
   */
  async submitFlag(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { flagId, value, attemptId } = req.body;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      if (!flagId || !value) {
        throw new AppError(400, 'Flag ID and value are required');
      }

      const result = await submissionService.submitFlag({
        userId,
        challengeId: id,
        flagId,
        submittedValue: value,
        attemptId,
      });

      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user submissions for a challenge
   */
  async getUserSubmissions(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const submissions = await submissionService.getUserSubmissions(userId, id);

      res.json(submissions);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get active attempt for a challenge
   */
  async getActiveAttempt(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const attempt = await attemptService.getActiveAttempt(userId, id);

      if (!attempt) {
        return res.status(404).json({ message: 'No active attempt found' });
      }

      res.json(attempt);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Complete a challenge attempt
   */
  async completeAttempt(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const activeAttempt = await attemptService.getActiveAttempt(userId, id);

      if (!activeAttempt) {
        throw new AppError(404, 'No active attempt found');
      }

      const attempt = await attemptService.completeAttempt(activeAttempt.id, userId);

      res.json(attempt);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Abandon a challenge attempt
   */
  async abandonAttempt(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const activeAttempt = await attemptService.getActiveAttempt(userId, id);

      if (!activeAttempt) {
        throw new AppError(404, 'No active attempt found');
      }

      const attempt = await attemptService.abandonAttempt(activeAttempt.id, userId);

      res.json(attempt);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get flag completion status
   */
  async getFlagCompletionStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const status = await submissionService.getFlagCompletionStatus(userId, id);

      res.json(status);
    } catch (error) {
      next(error);
    }
  }
}

export default new ChallengeController();
