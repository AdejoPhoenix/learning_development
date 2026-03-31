import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export class CategoryService {
  /**
   * Get all categories
   */
  async getCategories() {
    const cacheKey = 'categories:all';
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const categories = await prisma.challengeCategory.findMany({
      include: {
        _count: {
          select: {
            challenges: {
              where: {
                is_published: true,
              },
            },
          },
        },
      },
      orderBy: {
        order_index: 'asc',
      },
    });

    // Cache for 10 minutes
    await redis.setex(cacheKey, 600, JSON.stringify(categories));

    return categories;
  }

  /**
   * Get category by ID
   */
  async getCategoryById(id: string) {
    const category = await prisma.challengeCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            challenges: {
              where: {
                is_published: true,
              },
            },
          },
        },
      },
    });

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    return category;
  }

  /**
   * Get category by slug
   */
  async getCategoryBySlug(slug: string) {
    const category = await prisma.challengeCategory.findUnique({
      where: { slug },
      include: {
        _count: {
          select: {
            challenges: {
              where: {
                is_published: true,
              },
            },
          },
        },
      },
    });

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    return category;
  }

  /**
   * Get challenges by category
   */
  async getCategoryChallenges(categoryId: string, filters?: {
    difficulty?: string;
    isPublished?: boolean;
    limit?: number;
    offset?: number;
  }) {
    const {
      difficulty,
      isPublished = true,
      limit = 20,
      offset = 0,
    } = filters || {};

    const where: Prisma.ChallengeWhereInput = {
      category_id: categoryId,
    };

    if (difficulty) {
      where.difficulty = difficulty as any;
    }

    if (typeof isPublished === 'boolean') {
      where.is_published = isPublished;
    }

    const [challenges, total] = await Promise.all([
      prisma.challenge.findMany({
        where,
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
              hints: true,
            },
          },
        },
        orderBy: {
          created_at: 'desc',
        },
        take: limit,
        skip: offset,
      }),
      prisma.challenge.count({ where }),
    ]);

    return {
      challenges,
      pagination: {
        limit,
        offset,
        total,
      },
    };
  }

  /**
   * Create a category
   */
  async createCategory(data: {
    name: string;
    slug?: string;
    description: string;
    icon?: string;
    color?: string;
    orderIndex?: number;
  }) {
    const { name, description, icon, color, orderIndex = 0 } = data;

    const slug = data.slug || name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Check if slug already exists
    const existing = await prisma.challengeCategory.findUnique({
      where: { slug },
    });

    if (existing) {
      throw new AppError(400, 'Category with this slug already exists');
    }

    const category = await prisma.challengeCategory.create({
      data: {
        name,
        slug,
        description,
        icon,
        color,
        order_index: orderIndex,
      },
    });

    // Invalidate cache
    await redis.del('categories:all');

    logger.info('Category created', { id: category.id, name: category.name });

    return category;
  }

  /**
   * Update a category
   */
  async updateCategory(
    id: string,
    data: {
      name?: string;
      slug?: string;
      description?: string;
      icon?: string;
      color?: string;
      orderIndex?: number;
    }
  ) {
    const category = await prisma.challengeCategory.findUnique({
      where: { id },
    });

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    const updateData: Prisma.ChallengeCategoryUpdateInput = {};

    if (data.name !== undefined) updateData.name = data.name;
    if (data.slug !== undefined) updateData.slug = data.slug;
    if (data.description !== undefined) updateData.description = data.description;
    if (data.icon !== undefined) updateData.icon = data.icon;
    if (data.color !== undefined) updateData.color = data.color;
    if (data.orderIndex !== undefined) updateData.order_index = data.orderIndex;

    const updatedCategory = await prisma.challengeCategory.update({
      where: { id },
      data: updateData,
    });

    // Invalidate cache
    await redis.del('categories:all');

    logger.info('Category updated', { id });

    return updatedCategory;
  }

  /**
   * Delete a category
   */
  async deleteCategory(id: string) {
    const category = await prisma.challengeCategory.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            challenges: true,
          },
        },
      },
    });

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    if (category._count.challenges > 0) {
      throw new AppError(400, 'Cannot delete category with existing challenges');
    }

    await prisma.challengeCategory.delete({
      where: { id },
    });

    // Invalidate cache
    await redis.del('categories:all');

    logger.info('Category deleted', { id });

    return { success: true, message: 'Category deleted successfully' };
  }

  /**
   * Get category statistics
   */
  async getCategoryStatistics(id: string) {
    const category = await prisma.challengeCategory.findUnique({
      where: { id },
      include: {
        challenges: {
          where: {
            is_published: true,
          },
          include: {
            _count: {
              select: {
                attempts: true,
                user_progress: true,
              },
            },
            user_progress: {
              where: {
                is_completed: true,
              },
            },
          },
        },
      },
    });

    if (!category) {
      throw new AppError(404, 'Category not found');
    }

    const totalChallenges = category.challenges.length;
    const totalAttempts = category.challenges.reduce(
      (sum, c) => sum + c._count.attempts,
      0
    );
    const totalCompletions = category.challenges.reduce(
      (sum, c) => sum + c.user_progress.length,
      0
    );

    const averageCompletionRate = totalAttempts > 0
      ? (totalCompletions / totalAttempts) * 100
      : 0;

    return {
      totalChallenges,
      totalAttempts,
      totalCompletions,
      averageCompletionRate,
    };
  }

  /**
   * Update category challenge count
   */
  async updateCategoryCount(categoryId: string) {
    const count = await prisma.challenge.count({
      where: {
        category_id: categoryId,
        is_published: true,
      },
    });

    await prisma.challengeCategory.update({
      where: { id: categoryId },
      data: {
        challenge_count: count,
      },
    });

    // Invalidate cache
    await redis.del('categories:all');
  }
}

export default new CategoryService();
