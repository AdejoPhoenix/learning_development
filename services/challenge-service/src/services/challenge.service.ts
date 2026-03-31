import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export interface ChallengeFilters {
  difficulty?: string;
  challengeType?: string;
  categoryId?: string;
  tags?: string[];
  owaspCategory?: string;
  isPublished?: boolean;
  isFeatured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt' | 'points' | 'difficulty' | 'attemptCount';
  sortOrder?: 'asc' | 'desc';
}

export class ChallengeService {
  /**
   * Get all challenges with filters
   */
  async getChallenges(filters: ChallengeFilters, userId?: string) {
    const {
      difficulty,
      challengeType,
      categoryId,
      tags,
      owaspCategory,
      isPublished,
      isFeatured,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = filters;

    const where: Prisma.ChallengeWhereInput = {};

    if (difficulty) where.difficulty = difficulty as any;
    if (challengeType) where.challenge_type = challengeType as any;
    if (categoryId) where.category_id = categoryId;
    if (tags && tags.length > 0) where.tags = { hasSome: tags };
    if (owaspCategory) where.owasp_category = owaspCategory;
    if (typeof isPublished === 'boolean') where.is_published = isPublished;
    if (typeof isFeatured === 'boolean') where.is_featured = isFeatured;

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } },
      ];
    }

    const total = await prisma.challenge.count({ where });

    const challenges = await prisma.challenge.findMany({
      where,
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        _count: {
          select: {
            flags: true,
            hints: true,
          },
        },
      },
      orderBy: {
        [sortBy === 'attemptCount' ? 'attempt_count' : sortBy]: sortOrder,
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    // If userId provided, include user progress
    if (userId) {
      const progressMap = await this.getUserProgressMap(userId, challenges.map(c => c.id));

      return {
        challenges: challenges.map(challenge => ({
          ...challenge,
          userProgress: progressMap[challenge.id],
        })),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    }

    return {
      challenges,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get challenge by ID
   */
  async getChallengeById(id: string, userId?: string) {
    const cacheKey = `challenge:${id}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      logger.debug('Challenge retrieved from cache', { id });
      const challenge = JSON.parse(cached);

      if (userId) {
        const progress = await this.getUserProgress(userId, id);
        return { ...challenge, userProgress: progress };
      }

      return challenge;
    }

    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        category: true,
        flags: {
          select: {
            id: true,
            name: true,
            points: true,
            order_index: true,
            description: true,
            is_required: true,
          },
          orderBy: { order_index: 'asc' },
        },
        hints: {
          select: {
            id: true,
            content: true,
            order_index: true,
            point_cost: true,
            unlock_count: true,
          },
          orderBy: { order_index: 'asc' },
        },
      },
    });

    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(challenge));

    if (userId) {
      const progress = await this.getUserProgress(userId, id);
      return { ...challenge, userProgress: progress };
    }

    return challenge;
  }

  /**
   * Get challenge by slug
   */
  async getChallengeBySlug(slug: string, userId?: string) {
    const challenge = await prisma.challenge.findUnique({
      where: { slug },
      include: {
        category: true,
        flags: {
          select: {
            id: true,
            name: true,
            points: true,
            order_index: true,
            description: true,
            is_required: true,
          },
          orderBy: { order_index: 'asc' },
        },
        hints: {
          select: {
            id: true,
            order_index: true,
            point_cost: true,
            unlock_count: true,
          },
          orderBy: { order_index: 'asc' },
        },
      },
    });

    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    if (userId) {
      const progress = await this.getUserProgress(userId, challenge.id);

      // Get unlocked hints for this user
      const unlockedHints = await prisma.hintUnlock.findMany({
        where: {
          user_id: userId,
          challenge_id: challenge.id,
        },
        include: {
          hint: {
            select: {
              id: true,
              content: true,
              order_index: true,
              point_cost: true,
            },
          },
        },
      });

      return {
        ...challenge,
        userProgress: progress,
        unlockedHints: unlockedHints.map(uh => uh.hint),
      };
    }

    return challenge;
  }

  /**
   * Create a new challenge
   */
  async createChallenge(data: Prisma.ChallengeCreateInput) {
    const slug = data.slug || data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const challenge = await prisma.challenge.create({
      data: {
        ...data,
        slug,
      },
      include: {
        category: true,
      },
    });

    logger.info('Challenge created', { id: challenge.id, title: challenge.title });

    return challenge;
  }

  /**
   * Update a challenge
   */
  async updateChallenge(id: string, data: Prisma.ChallengeUpdateInput) {
    const existingChallenge = await prisma.challenge.findUnique({ where: { id } });

    if (!existingChallenge) {
      throw new AppError(404, 'Challenge not found');
    }

    const challenge = await prisma.challenge.update({
      where: { id },
      data,
      include: {
        category: true,
      },
    });

    // Invalidate cache
    await redis.del(`challenge:${id}`);

    logger.info('Challenge updated', { id: challenge.id });

    return challenge;
  }

  /**
   * Delete a challenge
   */
  async deleteChallenge(id: string) {
    const challenge = await prisma.challenge.findUnique({ where: { id } });

    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    // Check if challenge has attempts
    const attemptCount = await prisma.challengeAttempt.count({
      where: { challenge_id: id },
    });

    if (attemptCount > 0) {
      throw new AppError(400, 'Cannot delete challenge with existing attempts');
    }

    await prisma.challenge.delete({ where: { id } });

    // Invalidate cache
    await redis.del(`challenge:${id}`);

    logger.info('Challenge deleted', { id });

    return { success: true, message: 'Challenge deleted successfully' };
  }

  /**
   * Publish a challenge
   */
  async publishChallenge(id: string) {
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: { flags: true },
    });

    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    if (challenge.flags.length === 0) {
      throw new AppError(400, 'Cannot publish challenge without flags');
    }

    const updatedChallenge = await prisma.challenge.update({
      where: { id },
      data: {
        is_published: true,
        published_at: new Date(),
      },
    });

    await redis.del(`challenge:${id}`);

    logger.info('Challenge published', { id });

    return updatedChallenge;
  }

  /**
   * Get featured challenges
   */
  async getFeaturedChallenges(limit = 6) {
    const cacheKey = `challenges:featured:${limit}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const challenges = await prisma.challenge.findMany({
      where: {
        is_published: true,
        is_featured: true,
      },
      include: {
        category: {
          select: {
            name: true,
            slug: true,
          },
        },
        _count: {
          select: {
            flags: true,
          },
        },
      },
      orderBy: {
        attempt_count: 'desc',
      },
      take: limit,
    });

    await redis.setex(cacheKey, 600, JSON.stringify(challenges));

    return challenges;
  }

  /**
   * Get user progress for a challenge
   */
  async getUserProgress(userId: string, challengeId: string) {
    const progress = await prisma.userProgress.findUnique({
      where: {
        user_id_challenge_id: {
          user_id: userId,
          challenge_id: challengeId,
        },
      },
    });

    return progress;
  }

  /**
   * Get user progress map for multiple challenges
   */
  async getUserProgressMap(userId: string, challengeIds: string[]) {
    const progressList = await prisma.userProgress.findMany({
      where: {
        user_id: userId,
        challenge_id: { in: challengeIds },
      },
    });

    const progressMap: Record<string, any> = {};
    progressList.forEach(progress => {
      progressMap[progress.challenge_id] = progress;
    });

    return progressMap;
  }

  /**
   * Get challenge statistics
   */
  async getChallengeStatistics(id: string) {
    const challenge = await prisma.challenge.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            attempts: true,
            submissions: true,
          },
        },
        attempts: {
          where: {
            status: 'completed',
          },
          select: {
            points_earned: true,
            time_spent_minutes: true,
          },
        },
      },
    });

    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    const completedAttempts = challenge.attempts.length;
    const averageScore = completedAttempts > 0
      ? challenge.attempts.reduce((sum, a) => sum + a.points_earned, 0) / completedAttempts
      : 0;

    const averageTime = completedAttempts > 0
      ? challenge.attempts.reduce((sum, a) => sum + a.time_spent_minutes, 0) / completedAttempts
      : 0;

    return {
      totalAttempts: challenge._count.attempts,
      completedAttempts,
      successRate: challenge.attempt_count > 0
        ? (challenge.success_count / challenge.attempt_count) * 100
        : 0,
      averageScore,
      averageTimeMinutes: averageTime,
      totalSubmissions: challenge._count.submissions,
    };
  }
}

export default new ChallengeService();
