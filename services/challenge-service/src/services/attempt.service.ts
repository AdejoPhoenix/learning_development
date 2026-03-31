import { Prisma, AttemptStatus } from '@prisma/client';
import { prisma } from '../utils/database';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';
import dockerService from './docker.service';

export interface StartAttemptData {
  userId: string;
  challengeId: string;
}

export interface UpdateAttemptData {
  status?: AttemptStatus;
  sandboxId?: string;
  sandboxUrl?: string;
  flagsFound?: number;
  hintsUsed?: number;
  pointsEarned?: number;
  bonusPoints?: number;
}

export class AttemptService {
  /**
   * Start a new challenge attempt
   */
  async startAttempt(data: StartAttemptData) {
    const { userId, challengeId } = data;

    // Get challenge
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        flags: {
          where: { is_required: true },
        },
      },
    });

    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    if (!challenge.is_published) {
      throw new AppError(400, 'Challenge is not published');
    }

    // Check if user has an active attempt
    const activeAttempt = await prisma.challengeAttempt.findFirst({
      where: {
        user_id: userId,
        challenge_id: challengeId,
        status: 'in_progress',
      },
    });

    if (activeAttempt) {
      logger.info('User already has active attempt', { userId, challengeId, attemptId: activeAttempt.id });
      return activeAttempt;
    }

    // Create new attempt
    const attempt = await prisma.challengeAttempt.create({
      data: {
        user_id: userId,
        challenge_id: challengeId,
        status: 'in_progress',
        total_flags: challenge.flags.length,
        flags_found: 0,
        hints_used: 0,
        points_earned: 0,
        bonus_points: 0,
      },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            difficulty: true,
            points: true,
            requires_sandbox: true,
            docker_image: true,
          },
        },
      },
    });

    // Create Docker container if challenge requires sandbox
    if (challenge.requires_sandbox && challenge.docker_image) {
      try {
        const containerInfo = await dockerService.createContainer({
          image: challenge.docker_image,
          port: challenge.docker_port || 3000,
          challengeId: challenge.id,
          userId,
          attemptId: attempt.id,
          timeoutMinutes: challenge.time_limit_minutes || undefined,
        });

        // Update attempt with sandbox info
        await prisma.challengeAttempt.update({
          where: { id: attempt.id },
          data: {
            sandbox_id: containerInfo.containerId,
            sandbox_url: containerInfo.url,
          },
        });

        attempt.sandbox_id = containerInfo.containerId;
        attempt.sandbox_url = containerInfo.url;

        logger.info('Sandbox created for attempt', {
          attemptId: attempt.id,
          containerId: containerInfo.containerId.slice(0, 12),
          url: containerInfo.url,
        });
      } catch (error: any) {
        logger.error('Failed to create sandbox', {
          error: error.message,
          attemptId: attempt.id,
        });
        // Don't fail the attempt creation, but log the error
        // User can still attempt non-sandbox aspects
      }
    }

    // Update user progress
    await this.updateUserProgress(userId, challengeId);

    logger.info('Challenge attempt started', { userId, challengeId, attemptId: attempt.id });

    return attempt;
  }

  /**
   * Get attempt by ID
   */
  async getAttemptById(id: string, userId?: string) {
    const attempt = await prisma.challengeAttempt.findUnique({
      where: { id },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            slug: true,
            difficulty: true,
            points: true,
            time_limit_minutes: true,
          },
        },
        submissions: {
          orderBy: { submitted_at: 'desc' },
          take: 10,
        },
      },
    });

    if (!attempt) {
      throw new AppError(404, 'Attempt not found');
    }

    // Verify ownership if userId provided
    if (userId && attempt.user_id !== userId) {
      throw new AppError(403, 'Access denied');
    }

    return attempt;
  }

  /**
   * Get user's active attempt for a challenge
   */
  async getActiveAttempt(userId: string, challengeId: string) {
    const attempt = await prisma.challengeAttempt.findFirst({
      where: {
        user_id: userId,
        challenge_id: challengeId,
        status: 'in_progress',
      },
      include: {
        challenge: true,
        submissions: {
          orderBy: { submitted_at: 'desc' },
        },
      },
    });

    return attempt;
  }

  /**
   * Get all attempts for a user
   */
  async getUserAttempts(userId: string, filters?: { status?: AttemptStatus; limit?: number }) {
    const { status, limit = 50 } = filters || {};

    const where: Prisma.ChallengeAttemptWhereInput = {
      user_id: userId,
    };

    if (status) {
      where.status = status;
    }

    const attempts = await prisma.challengeAttempt.findMany({
      where,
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
        started_at: 'desc',
      },
      take: limit,
    });

    return attempts;
  }

  /**
   * Get all attempts for a challenge
   */
  async getChallengeAttempts(challengeId: string, limit = 100) {
    const attempts = await prisma.challengeAttempt.findMany({
      where: { challenge_id: challengeId },
      orderBy: {
        started_at: 'desc',
      },
      take: limit,
    });

    return attempts;
  }

  /**
   * Update an attempt
   */
  async updateAttempt(id: string, data: UpdateAttemptData) {
    const existingAttempt = await prisma.challengeAttempt.findUnique({
      where: { id },
    });

    if (!existingAttempt) {
      throw new AppError(404, 'Attempt not found');
    }

    const updateData: Prisma.ChallengeAttemptUpdateInput = {};

    if (data.status) updateData.status = data.status;
    if (data.sandboxId) updateData.sandbox_id = data.sandboxId;
    if (data.sandboxUrl) updateData.sandbox_url = data.sandboxUrl;
    if (typeof data.flagsFound === 'number') updateData.flags_found = data.flagsFound;
    if (typeof data.hintsUsed === 'number') updateData.hints_used = data.hintsUsed;
    if (typeof data.pointsEarned === 'number') updateData.points_earned = data.pointsEarned;
    if (typeof data.bonusPoints === 'number') updateData.bonus_points = data.bonusPoints;

    // Calculate time spent
    if (data.status === 'completed' || data.status === 'abandoned') {
      const timeSpent = Math.floor((Date.now() - existingAttempt.started_at.getTime()) / 60000);
      updateData.time_spent_minutes = timeSpent;
      updateData.completed_at = new Date();
    }

    const attempt = await prisma.challengeAttempt.update({
      where: { id },
      data: updateData,
    });

    logger.info('Attempt updated', { attemptId: id, updates: data });

    return attempt;
  }

  /**
   * Complete an attempt
   */
  async completeAttempt(id: string, userId?: string) {
    const attempt = await prisma.challengeAttempt.findUnique({
      where: { id },
      include: {
        challenge: true,
      },
    });

    if (!attempt) {
      throw new AppError(404, 'Attempt not found');
    }

    if (userId && attempt.user_id !== userId) {
      throw new AppError(403, 'Access denied');
    }

    if (attempt.status !== 'in_progress') {
      throw new AppError(400, 'Attempt is not in progress');
    }

    // Calculate time spent
    const timeSpent = Math.floor((Date.now() - attempt.started_at.getTime()) / 60000);

    // Update attempt
    const completedAttempt = await prisma.challengeAttempt.update({
      where: { id },
      data: {
        status: 'completed',
        completed_at: new Date(),
        time_spent_minutes: timeSpent,
      },
    });

    // Cleanup Docker container if exists
    if (attempt.sandbox_id) {
      try {
        await dockerService.removeContainer(attempt.sandbox_id);
        logger.info('Sandbox cleaned up', { attemptId: id, containerId: attempt.sandbox_id.slice(0, 12) });
      } catch (error: any) {
        logger.error('Failed to cleanup sandbox', { error: error.message, attemptId: id });
      }
    }

    // Update user progress
    await this.updateUserProgress(attempt.user_id, attempt.challenge_id);

    logger.info('Attempt completed', {
      attemptId: id,
      userId: attempt.user_id,
      challengeId: attempt.challenge_id,
      timeSpent,
      pointsEarned: attempt.points_earned,
    });

    return completedAttempt;
  }

  /**
   * Abandon an attempt
   */
  async abandonAttempt(id: string, userId?: string) {
    const attempt = await prisma.challengeAttempt.findUnique({
      where: { id },
    });

    if (!attempt) {
      throw new AppError(404, 'Attempt not found');
    }

    if (userId && attempt.user_id !== userId) {
      throw new AppError(403, 'Access denied');
    }

    if (attempt.status !== 'in_progress') {
      throw new AppError(400, 'Attempt is not in progress');
    }

    const timeSpent = Math.floor((Date.now() - attempt.started_at.getTime()) / 60000);

    const abandonedAttempt = await prisma.challengeAttempt.update({
      where: { id },
      data: {
        status: 'abandoned',
        completed_at: new Date(),
        time_spent_minutes: timeSpent,
      },
    });

    // Cleanup Docker container if exists
    if (attempt.sandbox_id) {
      try {
        await dockerService.removeContainer(attempt.sandbox_id);
        logger.info('Sandbox cleaned up', { attemptId: id, containerId: attempt.sandbox_id.slice(0, 12) });
      } catch (error: any) {
        logger.error('Failed to cleanup sandbox', { error: error.message, attemptId: id });
      }
    }

    logger.info('Attempt abandoned', { attemptId: id, userId: attempt.user_id });

    return abandonedAttempt;
  }

  /**
   * Increment flags found in an attempt
   */
  async incrementFlagsFound(attemptId: string) {
    const attempt = await prisma.challengeAttempt.findUnique({
      where: { id: attemptId },
    });

    if (!attempt) {
      throw new AppError(404, 'Attempt not found');
    }

    const updatedAttempt = await prisma.challengeAttempt.update({
      where: { id: attemptId },
      data: {
        flags_found: {
          increment: 1,
        },
      },
    });

    // Check if all flags found
    if (updatedAttempt.flags_found >= updatedAttempt.total_flags) {
      await this.completeAttempt(attemptId);
    }

    return updatedAttempt;
  }

  /**
   * Add points to an attempt
   */
  async addPoints(attemptId: string, points: number, isBonus = false) {
    const field = isBonus ? 'bonus_points' : 'points_earned';

    const attempt = await prisma.challengeAttempt.update({
      where: { id: attemptId },
      data: {
        [field]: {
          increment: points,
        },
      },
    });

    return attempt;
  }

  /**
   * Increment hints used in an attempt
   */
  async incrementHintsUsed(attemptId: string) {
    const attempt = await prisma.challengeAttempt.update({
      where: { id: attemptId },
      data: {
        hints_used: {
          increment: 1,
        },
      },
    });

    return attempt;
  }

  /**
   * Get attempt statistics
   */
  async getAttemptStatistics(userId: string) {
    const [totalAttempts, completedAttempts, totalPoints, totalTime] = await Promise.all([
      prisma.challengeAttempt.count({
        where: { user_id: userId },
      }),
      prisma.challengeAttempt.count({
        where: {
          user_id: userId,
          status: 'completed',
        },
      }),
      prisma.challengeAttempt.aggregate({
        where: {
          user_id: userId,
          status: 'completed',
        },
        _sum: {
          points_earned: true,
          bonus_points: true,
        },
      }),
      prisma.challengeAttempt.aggregate({
        where: {
          user_id: userId,
          status: 'completed',
        },
        _sum: {
          time_spent_minutes: true,
        },
      }),
    ]);

    const completionRate = totalAttempts > 0
      ? (completedAttempts / totalAttempts) * 100
      : 0;

    return {
      totalAttempts,
      completedAttempts,
      completionRate,
      totalPointsEarned: (totalPoints._sum.points_earned || 0) + (totalPoints._sum.bonus_points || 0),
      totalTimeSpentMinutes: totalTime._sum.time_spent_minutes || 0,
    };
  }

  /**
   * Update user progress for a challenge
   */
  private async updateUserProgress(userId: string, challengeId: string) {
    const [completedAttempts, bestAttempt, totalAttempts] = await Promise.all([
      prisma.challengeAttempt.count({
        where: {
          user_id: userId,
          challenge_id: challengeId,
          status: 'completed',
        },
      }),
      prisma.challengeAttempt.findFirst({
        where: {
          user_id: userId,
          challenge_id: challengeId,
          status: 'completed',
        },
        orderBy: {
          points_earned: 'desc',
        },
      }),
      prisma.challengeAttempt.count({
        where: {
          user_id: userId,
          challenge_id: challengeId,
        },
      }),
    ]);

    const isCompleted = completedAttempts > 0;
    const bestScore = bestAttempt ? bestAttempt.points_earned + bestAttempt.bonus_points : 0;
    const bestTime = bestAttempt ? bestAttempt.time_spent_minutes : null;

    // Get total flags for completion percentage
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
      include: {
        flags: {
          where: { is_required: true },
        },
      },
    });

    const totalRequiredFlags = challenge?.flags.length || 1;
    const completedFlags = await prisma.submission.count({
      where: {
        user_id: userId,
        challenge_id: challengeId,
        is_correct: true,
      },
    });

    const completionPercentage = (completedFlags / totalRequiredFlags) * 100;

    // Upsert user progress
    await prisma.userProgress.upsert({
      where: {
        user_id_challenge_id: {
          user_id: userId,
          challenge_id: challengeId,
        },
      },
      create: {
        user_id: userId,
        challenge_id: challengeId,
        is_completed: isCompleted,
        completion_percentage: completionPercentage,
        best_score: bestScore,
        best_time_minutes: bestTime,
        total_attempts: totalAttempts,
        successful_attempts: completedAttempts,
        first_completed_at: isCompleted ? new Date() : null,
        last_attempt_at: new Date(),
      },
      update: {
        is_completed: isCompleted,
        completion_percentage: completionPercentage,
        best_score: bestScore,
        best_time_minutes: bestTime,
        total_attempts: totalAttempts,
        successful_attempts: completedAttempts,
        last_attempt_at: new Date(),
      },
    });
  }

  /**
   * Clean up expired attempts
   */
  async cleanupExpiredAttempts(maxAgeMinutes: number) {
    const cutoffDate = new Date(Date.now() - maxAgeMinutes * 60000);

    const expiredAttempts = await prisma.challengeAttempt.findMany({
      where: {
        status: 'in_progress',
        started_at: {
          lt: cutoffDate,
        },
      },
    });

    for (const attempt of expiredAttempts) {
      await this.updateAttempt(attempt.id, { status: 'timeout' });

      // Cleanup Docker container if exists
      if (attempt.sandbox_id) {
        try {
          await dockerService.removeContainer(attempt.sandbox_id);
          logger.info('Expired sandbox cleaned up', {
            attemptId: attempt.id,
            containerId: attempt.sandbox_id.slice(0, 12),
          });
        } catch (error: any) {
          logger.error('Failed to cleanup expired sandbox', {
            error: error.message,
            attemptId: attempt.id,
          });
        }
      }
    }

    // Also cleanup expired Docker containers directly
    await dockerService.cleanupExpiredContainers();

    logger.info('Expired attempts cleaned up', { count: expiredAttempts.length });

    return expiredAttempts.length;
  }
}

export default new AttemptService();
