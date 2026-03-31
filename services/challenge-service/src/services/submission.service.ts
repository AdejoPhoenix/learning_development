import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import { verifyHash } from '../utils/hash';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export interface SubmitFlagData {
  userId: string;
  challengeId: string;
  flagId: string;
  submittedValue: string;
  attemptId?: string;
}

export interface SubmissionResult {
  isCorrect: boolean;
  pointsEarned: number;
  feedback: string;
  submission: any;
}

export class SubmissionService {
  /**
   * Submit a flag for validation
   */
  async submitFlag(data: SubmitFlagData): Promise<SubmissionResult> {
    const { userId, challengeId, flagId, submittedValue, attemptId } = data;

    // Get the flag
    const flag = await prisma.flag.findUnique({
      where: { id: flagId },
      include: {
        challenge: true,
      },
    });

    if (!flag) {
      throw new AppError(404, 'Flag not found');
    }

    if (flag.challenge_id !== challengeId) {
      throw new AppError(400, 'Flag does not belong to this challenge');
    }

    // Check if user already submitted this flag correctly
    const existingCorrectSubmission = await prisma.submission.findFirst({
      where: {
        user_id: userId,
        flag_id: flagId,
        is_correct: true,
      },
    });

    if (existingCorrectSubmission) {
      return {
        isCorrect: true,
        pointsEarned: 0,
        feedback: 'You have already submitted this flag correctly.',
        submission: existingCorrectSubmission,
      };
    }

    // Validate the submitted value
    const isCorrect = verifyHash(submittedValue.trim(), flag.flag_hash);

    // Calculate points
    let pointsEarned = 0;
    let feedback = '';

    if (isCorrect) {
      pointsEarned = flag.points;

      // Apply bonus for first submission
      const submissionCount = await prisma.submission.count({
        where: {
          flag_id: flagId,
          is_correct: true,
        },
      });

      if (submissionCount === 0) {
        pointsEarned = Math.floor(pointsEarned * 1.2); // 20% bonus for first blood
        feedback = `🎉 Correct! First blood bonus: +${Math.floor(flag.points * 0.2)} points`;
      } else {
        feedback = '✅ Correct flag!';
      }

      // Check if attempt exists and calculate time bonus
      if (attemptId) {
        const attempt = await prisma.challengeAttempt.findUnique({
          where: { id: attemptId },
        });

        if (attempt) {
          const timeSpent = Math.floor((Date.now() - attempt.started_at.getTime()) / 60000);

          // Time bonus: 10% if completed in less than 10 minutes
          if (timeSpent < 10) {
            const timeBonus = Math.floor(pointsEarned * 0.1);
            pointsEarned += timeBonus;
            feedback += ` | ⚡ Speed bonus: +${timeBonus} points`;
          }
        }
      }
    } else {
      feedback = '❌ Incorrect flag. Try again!';
    }

    // Create submission record
    const submission = await prisma.submission.create({
      data: {
        user_id: userId,
        challenge_id: challengeId,
        flag_id: flagId,
        attempt_id: attemptId,
        submitted_value: submittedValue,
        status: isCorrect ? 'correct' : 'incorrect',
        is_correct: isCorrect,
        points_earned: pointsEarned,
        feedback,
        evaluated_at: new Date(),
      },
    });

    // Update challenge stats if correct
    if (isCorrect) {
      await this.updateChallengeStats(challengeId);

      // Invalidate cache
      await redis.del(`challenge:${challengeId}`);
    }

    logger.info('Flag submitted', {
      userId,
      challengeId,
      flagId,
      isCorrect,
      pointsEarned,
    });

    return {
      isCorrect,
      pointsEarned,
      feedback,
      submission,
    };
  }

  /**
   * Get user submissions for a challenge
   */
  async getUserSubmissions(userId: string, challengeId: string) {
    const submissions = await prisma.submission.findMany({
      where: {
        user_id: userId,
        challenge_id: challengeId,
      },
      include: {
        flag: {
          select: {
            id: true,
            name: true,
            points: true,
            description: true,
          },
        },
      },
      orderBy: {
        submitted_at: 'desc',
      },
    });

    return submissions;
  }

  /**
   * Get submission by ID
   */
  async getSubmissionById(id: string, userId?: string) {
    const submission = await prisma.submission.findUnique({
      where: { id },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
        flag: {
          select: {
            id: true,
            name: true,
            points: true,
            description: true,
          },
        },
      },
    });

    if (!submission) {
      throw new AppError(404, 'Submission not found');
    }

    // Verify ownership if userId provided
    if (userId && submission.user_id !== userId) {
      throw new AppError(403, 'Access denied');
    }

    return submission;
  }

  /**
   * Get recent submissions for a user
   */
  async getRecentSubmissions(userId: string, limit = 20) {
    const submissions = await prisma.submission.findMany({
      where: {
        user_id: userId,
      },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
            slug: true,
            difficulty: true,
          },
        },
        flag: {
          select: {
            name: true,
            points: true,
          },
        },
      },
      orderBy: {
        submitted_at: 'desc',
      },
      take: limit,
    });

    return submissions;
  }

  /**
   * Get submission statistics for a user
   */
  async getUserSubmissionStats(userId: string) {
    const [totalSubmissions, correctSubmissions, totalPoints] = await Promise.all([
      prisma.submission.count({
        where: { user_id: userId },
      }),
      prisma.submission.count({
        where: {
          user_id: userId,
          is_correct: true,
        },
      }),
      prisma.submission.aggregate({
        where: {
          user_id: userId,
          is_correct: true,
        },
        _sum: {
          points_earned: true,
        },
      }),
    ]);

    const successRate = totalSubmissions > 0
      ? (correctSubmissions / totalSubmissions) * 100
      : 0;

    return {
      totalSubmissions,
      correctSubmissions,
      successRate,
      totalPoints: totalPoints._sum.points_earned || 0,
    };
  }

  /**
   * Get challenge submission stats
   */
  async getChallengeSubmissionStats(challengeId: string) {
    const [totalSubmissions, correctSubmissions, uniqueUsers] = await Promise.all([
      prisma.submission.count({
        where: { challenge_id: challengeId },
      }),
      prisma.submission.count({
        where: {
          challenge_id: challengeId,
          is_correct: true,
        },
      }),
      prisma.submission.findMany({
        where: {
          challenge_id: challengeId,
          is_correct: true,
        },
        select: {
          user_id: true,
        },
        distinct: ['user_id'],
      }),
    ]);

    const successRate = totalSubmissions > 0
      ? (correctSubmissions / totalSubmissions) * 100
      : 0;

    return {
      totalSubmissions,
      correctSubmissions,
      successRate,
      uniqueSolvers: uniqueUsers.length,
    };
  }

  /**
   * Update challenge statistics
   */
  private async updateChallengeStats(challengeId: string) {
    const stats = await this.getChallengeSubmissionStats(challengeId);

    await prisma.challenge.update({
      where: { id: challengeId },
      data: {
        attempt_count: stats.totalSubmissions,
        success_count: stats.correctSubmissions,
      },
    });
  }

  /**
   * Check if user has completed all required flags
   */
  async hasCompletedAllRequiredFlags(userId: string, challengeId: string): Promise<boolean> {
    const requiredFlags = await prisma.flag.findMany({
      where: {
        challenge_id: challengeId,
        is_required: true,
      },
      select: {
        id: true,
      },
    });

    if (requiredFlags.length === 0) {
      return false;
    }

    const completedFlags = await prisma.submission.findMany({
      where: {
        user_id: userId,
        challenge_id: challengeId,
        is_correct: true,
        flag_id: {
          in: requiredFlags.map(f => f.id),
        },
      },
      select: {
        flag_id: true,
      },
      distinct: ['flag_id'],
    });

    return completedFlags.length === requiredFlags.length;
  }

  /**
   * Get flag completion status for a challenge
   */
  async getFlagCompletionStatus(userId: string, challengeId: string) {
    const flags = await prisma.flag.findMany({
      where: { challenge_id: challengeId },
      orderBy: { order_index: 'asc' },
    });

    const completedFlagIds = await prisma.submission.findMany({
      where: {
        user_id: userId,
        challenge_id: challengeId,
        is_correct: true,
      },
      select: {
        flag_id: true,
      },
      distinct: ['flag_id'],
    });

    const completedSet = new Set(completedFlagIds.map(s => s.flag_id));

    return flags.map(flag => ({
      id: flag.id,
      name: flag.name,
      points: flag.points,
      isRequired: flag.is_required,
      isCompleted: completedSet.has(flag.id),
      description: flag.description,
    }));
  }
}

export default new SubmissionService();
