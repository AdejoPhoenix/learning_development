import { Request, Response, NextFunction } from 'express';
import dockerService from '../services/docker.service';
import attemptService from '../services/attempt.service';
import { AppError } from '../middleware/error.middleware';

export class SandboxController {
  /**
   * Get sandbox status for an attempt
   */
  async getSandboxStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { attemptId } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const attempt = await attemptService.getAttemptById(attemptId, userId);

      if (!attempt.sandbox_id) {
        return res.status(404).json({ message: 'No sandbox for this attempt' });
      }

      const status = await dockerService.getContainerStatus(attempt.sandbox_id);

      res.json({
        sandboxId: attempt.sandbox_id,
        url: attempt.sandbox_url,
        status: status.status,
        running: status.running,
        startedAt: status.startedAt,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get sandbox logs
   */
  async getSandboxLogs(req: Request, res: Response, next: NextFunction) {
    try {
      const { attemptId } = req.params;
      const tail = req.query.tail ? parseInt(req.query.tail as string) : 100;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const attempt = await attemptService.getAttemptById(attemptId, userId);

      if (!attempt.sandbox_id) {
        throw new AppError(404, 'No sandbox for this attempt');
      }

      const logs = await dockerService.getContainerLogs(attempt.sandbox_id, tail);

      res.json({
        logs,
        sandboxId: attempt.sandbox_id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Stop sandbox for an attempt
   */
  async stopSandbox(req: Request, res: Response, next: NextFunction) {
    try {
      const { attemptId } = req.params;
      const userId = (req as any).user?.id;

      if (!userId) {
        throw new AppError(401, 'Authentication required');
      }

      const attempt = await attemptService.getAttemptById(attemptId, userId);

      if (!attempt.sandbox_id) {
        throw new AppError(404, 'No sandbox for this attempt');
      }

      await dockerService.stopContainer(attempt.sandbox_id);

      res.json({
        message: 'Sandbox stopped successfully',
        sandboxId: attempt.sandbox_id,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * List all user sandboxes (admin)
   */
  async listSandboxes(req: Request, res: Response, next: NextFunction) {
    try {
      const containers = await dockerService.listChallengeContainers();

      res.json({
        containers,
        total: containers.length,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get Docker system info (admin)
   */
  async getSystemInfo(req: Request, res: Response, next: NextFunction) {
    try {
      const info = await dockerService.getSystemInfo();

      res.json(info);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cleanup expired containers (admin)
   */
  async cleanupExpired(req: Request, res: Response, next: NextFunction) {
    try {
      const cleaned = await dockerService.cleanupExpiredContainers();

      res.json({
        message: `Cleaned up ${cleaned} expired containers`,
        count: cleaned,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Cleanup user containers (admin)
   */
  async cleanupUserContainers(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;

      const cleaned = await dockerService.cleanupUserContainers(userId);

      res.json({
        message: `Cleaned up ${cleaned} containers for user ${userId}`,
        count: cleaned,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new SandboxController();
