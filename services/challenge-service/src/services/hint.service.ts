import { prisma } from '../utils/database';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';
import attemptService from './attempt.service';

export interface UnlockHintData {
  userId: string;
  challengeId: string;
  hintId: string;
  attemptId?: string;
}

export class HintService {
  /**
   * Get hints for a challenge
   */
  async getChallengeHints(challengeId: string, userId?: string) {
    const hints = await prisma.hint.findMany({
      where: { challenge_id: challengeId },
      select: {
        id: true,
        order_index: true,
        point_cost: true,
        unlock_count: true,
        created_at: true,
        // Don't include content - user must unlock first
      },
      orderBy: { order_index: 'asc' },
    });

    if (!userId) {
      return hints;
    }

    // Get unlocked hints for this user
    const unlockedHints = await prisma.hintUnlock.findMany({
      where: {
        user_id: userId,
        challenge_id: challengeId,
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

    const unlockedMap = new Map(
      unlockedHints.map(uh => [uh.hint_id, uh.hint])
    );

    return hints.map(hint => ({
      ...hint,
      isUnlocked: unlockedMap.has(hint.id),
      content: unlockedMap.get(hint.id)?.content,
      unlockedAt: unlockedHints.find(uh => uh.hint_id === hint.id)?.unlocked_at,
    }));
  }

  /**
   * Get hint by ID
   */
  async getHintById(id: string, userId?: string) {
    const hint = await prisma.hint.findUnique({
      where: { id },
      include: {
        challenge: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    if (!hint) {
      throw new AppError(404, 'Hint not found');
    }

    // Check if user has unlocked this hint
    if (userId) {
      const unlock = await prisma.hintUnlock.findUnique({
        where: {
          user_id_hint_id: {
            user_id: userId,
            hint_id: id,
          },
        },
      });

      return {
        ...hint,
        isUnlocked: !!unlock,
        unlockedAt: unlock?.unlocked_at,
      };
    }

    // Don't include content if not unlocked
    const { content, ...hintWithoutContent } = hint;
    return hintWithoutContent;
  }

  /**
   * Unlock a hint for a user
   */
  async unlockHint(data: UnlockHintData) {
    const { userId, challengeId, hintId, attemptId } = data;

    // Get hint
    const hint = await prisma.hint.findUnique({
      where: { id: hintId },
    });

    if (!hint) {
      throw new AppError(404, 'Hint not found');
    }

    if (hint.challenge_id !== challengeId) {
      throw new AppError(400, 'Hint does not belong to this challenge');
    }

    // Check if already unlocked
    const existingUnlock = await prisma.hintUnlock.findUnique({
      where: {
        user_id_hint_id: {
          user_id: userId,
          hint_id: hintId,
        },
      },
    });

    if (existingUnlock) {
      // Return the hint if already unlocked
      return {
        hint,
        alreadyUnlocked: true,
        pointCost: 0,
      };
    }

    // Check if user has enough points (this would be validated by gamification service)
    // For now, we just deduct points from the attempt

    // Create unlock record
    const unlock = await prisma.hintUnlock.create({
      data: {
        user_id: userId,
        hint_id: hintId,
        challenge_id: challengeId,
      },
    });

    // Update hint unlock count
    await prisma.hint.update({
      where: { id: hintId },
      data: {
        unlock_count: {
          increment: 1,
        },
      },
    });

    // Update attempt if provided
    if (attemptId) {
      await attemptService.incrementHintsUsed(attemptId);

      // Deduct points from attempt as penalty
      if (hint.point_cost > 0) {
        await prisma.challengeAttempt.update({
          where: { id: attemptId },
          data: {
            points_earned: {
              decrement: hint.point_cost,
            },
          },
        });
      }
    }

    logger.info('Hint unlocked', {
      userId,
      challengeId,
      hintId,
      pointCost: hint.point_cost,
    });

    return {
      hint,
      alreadyUnlocked: false,
      pointCost: hint.point_cost,
      unlock,
    };
  }

  /**
   * Get unlocked hints for a user in a challenge
   */
  async getUnlockedHints(userId: string, challengeId: string) {
    const unlockedHints = await prisma.hintUnlock.findMany({
      where: {
        user_id: userId,
        challenge_id: challengeId,
      },
      include: {
        hint: true,
      },
      orderBy: {
        unlocked_at: 'asc',
      },
    });

    return unlockedHints.map(uh => ({
      ...uh.hint,
      unlockedAt: uh.unlocked_at,
    }));
  }

  /**
   * Get all unlocked hints for a user
   */
  async getUserUnlockedHints(userId: string, limit = 100) {
    const unlockedHints = await prisma.hintUnlock.findMany({
      where: {
        user_id: userId,
      },
      include: {
        hint: {
          include: {
            challenge: {
              select: {
                id: true,
                title: true,
                slug: true,
              },
            },
          },
        },
      },
      orderBy: {
        unlocked_at: 'desc',
      },
      take: limit,
    });

    return unlockedHints;
  }

  /**
   * Get hint statistics for a user
   */
  async getUserHintStats(userId: string) {
    const [totalHintsUnlocked, totalPointsSpent] = await Promise.all([
      prisma.hintUnlock.count({
        where: { user_id: userId },
      }),
      prisma.hintUnlock.findMany({
        where: { user_id: userId },
        include: {
          hint: {
            select: {
              point_cost: true,
            },
          },
        },
      }),
    ]);

    const pointsSpent = totalPointsSpent.reduce(
      (sum, unlock) => sum + unlock.hint.point_cost,
      0
    );

    return {
      totalHintsUnlocked,
      totalPointsSpent: pointsSpent,
    };
  }

  /**
   * Get hint statistics for a challenge
   */
  async getChallengeHintStats(challengeId: string) {
    const hints = await prisma.hint.findMany({
      where: { challenge_id: challengeId },
      include: {
        _count: {
          select: {
            unlocked_by: true,
          },
        },
      },
    });

    const totalHints = hints.length;
    const totalUnlocks = hints.reduce((sum, hint) => sum + hint._count.unlocked_by, 0);

    return {
      totalHints,
      totalUnlocks,
      hints: hints.map(hint => ({
        id: hint.id,
        orderIndex: hint.order_index,
        pointCost: hint.point_cost,
        unlockCount: hint._count.unlocked_by,
      })),
    };
  }

  /**
   * Create a hint (admin)
   */
  async createHint(data: {
    challengeId: string;
    content: string;
    orderIndex?: number;
    pointCost?: number;
  }) {
    const { challengeId, content, orderIndex = 0, pointCost = 10 } = data;

    // Verify challenge exists
    const challenge = await prisma.challenge.findUnique({
      where: { id: challengeId },
    });

    if (!challenge) {
      throw new AppError(404, 'Challenge not found');
    }

    const hint = await prisma.hint.create({
      data: {
        challenge_id: challengeId,
        content,
        order_index: orderIndex,
        point_cost: pointCost,
      },
    });

    logger.info('Hint created', { hintId: hint.id, challengeId });

    return hint;
  }

  /**
   * Update a hint (admin)
   */
  async updateHint(
    id: string,
    data: {
      content?: string;
      orderIndex?: number;
      pointCost?: number;
    }
  ) {
    const hint = await prisma.hint.findUnique({
      where: { id },
    });

    if (!hint) {
      throw new AppError(404, 'Hint not found');
    }

    const updateData: any = {};
    if (data.content !== undefined) updateData.content = data.content;
    if (data.orderIndex !== undefined) updateData.order_index = data.orderIndex;
    if (data.pointCost !== undefined) updateData.point_cost = data.pointCost;

    const updatedHint = await prisma.hint.update({
      where: { id },
      data: updateData,
    });

    logger.info('Hint updated', { hintId: id });

    return updatedHint;
  }

  /**
   * Delete a hint (admin)
   */
  async deleteHint(id: string) {
    const hint = await prisma.hint.findUnique({
      where: { id },
    });

    if (!hint) {
      throw new AppError(404, 'Hint not found');
    }

    await prisma.hint.delete({
      where: { id },
    });

    logger.info('Hint deleted', { hintId: id });

    return { success: true, message: 'Hint deleted successfully' };
  }

  /**
   * Get next hint to unlock for a challenge
   */
  async getNextHintToUnlock(userId: string, challengeId: string) {
    const unlockedHintIds = await prisma.hintUnlock.findMany({
      where: {
        user_id: userId,
        challenge_id: challengeId,
      },
      select: {
        hint_id: true,
      },
    });

    const unlockedIds = unlockedHintIds.map(uh => uh.hint_id);

    const nextHint = await prisma.hint.findFirst({
      where: {
        challenge_id: challengeId,
        id: {
          notIn: unlockedIds,
        },
      },
      orderBy: {
        order_index: 'asc',
      },
    });

    if (!nextHint) {
      return null;
    }

    // Don't include content
    const { content, ...hintWithoutContent } = nextHint;
    return hintWithoutContent;
  }
}

export default new HintService();
