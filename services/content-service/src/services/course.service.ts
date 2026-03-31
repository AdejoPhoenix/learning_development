import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export interface CourseFilters {
  difficulty?: string;
  technologyStack?: string;
  tags?: string[];
  isPublished?: boolean;
  isFeatured?: boolean;
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt' | 'enrolledCount' | 'ratingAverage';
  sortOrder?: 'asc' | 'desc';
}

export class CourseService {
  /**
   * Get all courses with optional filters and pagination
   */
  async getCourses(filters: CourseFilters) {
    const {
      difficulty,
      technologyStack,
      tags,
      isPublished,
      isFeatured,
      search,
      page = 1,
      limit = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = filters;

    // Build where clause
    const where: Prisma.CourseWhereInput = {};

    if (difficulty) where.difficulty = difficulty as any;
    if (technologyStack) where.technology_stack = { contains: technologyStack, mode: 'insensitive' };
    if (tags && tags.length > 0) where.tags = { hasSome: tags };
    if (typeof isPublished === 'boolean') where.is_published = isPublished;
    if (typeof isFeatured === 'boolean') where.is_featured = isFeatured;
    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { tags: { hasSome: [search] } },
      ];
    }

    // Get total count
    const total = await prisma.course.count({ where });

    // Get courses
    const courses = await prisma.course.findMany({
      where,
      include: {
        modules: {
          select: {
            id: true,
            title: true,
            order_index: true,
            is_published: true,
          },
          orderBy: { order_index: 'asc' },
        },
        _count: {
          select: {
            modules: true,
            enrollments: true,
          },
        },
      },
      orderBy: {
        [sortBy === 'enrolledCount' ? 'enrolled_count' : sortBy === 'ratingAverage' ? 'rating_average' : sortBy]: sortOrder,
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      courses: courses.map(course => ({
        ...course,
        moduleCount: course._count.modules,
      })),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get course by ID
   */
  async getCourseById(id: string) {
    // Try to get from cache first
    const cacheKey = `course:${id}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      logger.debug('Course retrieved from cache', { id });
      return JSON.parse(cached);
    }

    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        modules: {
          orderBy: { order_index: 'asc' },
        },
        ratings: {
          where: { is_featured: true },
          take: 5,
          orderBy: { created_at: 'desc' },
        },
        _count: {
          select: {
            modules: true,
            enrollments: true,
          },
        },
      },
    });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    // Cache for 5 minutes
    await redis.setex(cacheKey, 300, JSON.stringify(course));

    return course;
  }

  /**
   * Get course by slug
   */
  async getCourseBySlug(slug: string) {
    const cacheKey = `course:slug:${slug}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const course = await prisma.course.findUnique({
      where: { slug },
      include: {
        modules: {
          where: { is_published: true },
          orderBy: { order_index: 'asc' },
        },
        ratings: {
          where: { is_featured: true },
          take: 5,
          orderBy: { created_at: 'desc' },
        },
      },
    });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    await redis.setex(cacheKey, 300, JSON.stringify(course));

    return course;
  }

  /**
   * Create a new course
   */
  async createCourse(data: Prisma.CourseCreateInput) {
    const course = await prisma.course.create({
      data,
      include: {
        modules: true,
      },
    });

    logger.info('Course created', { id: course.id, title: course.title });

    return course;
  }

  /**
   * Update a course
   */
  async updateCourse(id: string, data: Prisma.CourseUpdateInput) {
    // Check if course exists
    const existingCourse = await prisma.course.findUnique({ where: { id } });

    if (!existingCourse) {
      throw new AppError(404, 'Course not found');
    }

    const course = await prisma.course.update({
      where: { id },
      data,
      include: {
        modules: true,
      },
    });

    // Invalidate cache
    await redis.del(`course:${id}`);
    await redis.del(`course:slug:${course.slug}`);

    logger.info('Course updated', { id: course.id });

    return course;
  }

  /**
   * Delete a course
   */
  async deleteCourse(id: string) {
    // Check if course exists
    const course = await prisma.course.findUnique({ where: { id } });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    // Check if course has enrollments
    const enrollmentCount = await prisma.enrollment.count({
      where: { course_id: id },
    });

    if (enrollmentCount > 0) {
      throw new AppError(400, 'Cannot delete course with active enrollments');
    }

    await prisma.course.delete({ where: { id } });

    // Invalidate cache
    await redis.del(`course:${id}`);
    await redis.del(`course:slug:${course.slug}`);

    logger.info('Course deleted', { id });

    return { success: true, message: 'Course deleted successfully' };
  }

  /**
   * Publish a course
   */
  async publishCourse(id: string) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: { modules: true },
    });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    if (course.modules.length === 0) {
      throw new AppError(400, 'Cannot publish course without modules');
    }

    const updatedCourse = await prisma.course.update({
      where: { id },
      data: {
        is_published: true,
        published_at: new Date(),
      },
    });

    await redis.del(`course:${id}`);
    await redis.del(`course:slug:${course.slug}`);

    logger.info('Course published', { id });

    return updatedCourse;
  }

  /**
   * Unpublish a course
   */
  async unpublishCourse(id: string) {
    const course = await prisma.course.findUnique({ where: { id } });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    const updatedCourse = await prisma.course.update({
      where: { id },
      data: {
        is_published: false,
      },
    });

    await redis.del(`course:${id}`);
    await redis.del(`course:slug:${course.slug}`);

    logger.info('Course unpublished', { id });

    return updatedCourse;
  }

  /**
   * Get featured courses
   */
  async getFeaturedCourses(limit = 6) {
    const cacheKey = `courses:featured:${limit}`;
    const cached = await redis.get(cacheKey);

    if (cached) {
      return JSON.parse(cached);
    }

    const courses = await prisma.course.findMany({
      where: {
        is_published: true,
        is_featured: true,
      },
      include: {
        modules: {
          select: {
            id: true,
            title: true,
          },
          take: 3,
        },
        _count: {
          select: {
            modules: true,
            enrollments: true,
          },
        },
      },
      orderBy: {
        enrolled_count: 'desc',
      },
      take: limit,
    });

    await redis.setex(cacheKey, 600, JSON.stringify(courses));

    return courses;
  }

  /**
   * Get course statistics
   */
  async getCourseStatistics(id: string) {
    const course = await prisma.course.findUnique({
      where: { id },
      include: {
        _count: {
          select: {
            modules: true,
            enrollments: true,
            ratings: true,
          },
        },
        enrollments: {
          select: {
            status: true,
            progress_percent: true,
          },
        },
      },
    });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    const stats = {
      totalModules: course._count.modules,
      totalEnrollments: course._count.enrollments,
      totalRatings: course._count.ratings,
      averageRating: course.rating_average,
      completedEnrollments: course.enrollments.filter(e => e.status === 'completed').length,
      activeEnrollments: course.enrollments.filter(e => e.status === 'active').length,
      averageProgress:
        course.enrollments.length > 0
          ? course.enrollments.reduce((sum, e) => sum + e.progress_percent, 0) / course.enrollments.length
          : 0,
    };

    return stats;
  }
}

export default new CourseService();
