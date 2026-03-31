import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export class EnrollmentService {
  /**
   * Enroll a user in a course
   */
  async enrollUser(userId: string, courseId: string) {
    // Check if course exists and is published
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        modules: {
          where: { is_published: true },
        },
      },
    });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    if (!course.is_published) {
      throw new AppError(400, 'Cannot enroll in unpublished course');
    }

    // Check if user is already enrolled
    const existingEnrollment = await prisma.enrollment.findUnique({
      where: {
        user_id_course_id: {
          user_id: userId,
          course_id: courseId,
        },
      },
    });

    if (existingEnrollment) {
      // Reactivate if dropped/paused
      if (existingEnrollment.status === 'dropped' || existingEnrollment.status === 'paused') {
        const enrollment = await prisma.enrollment.update({
          where: { id: existingEnrollment.id },
          data: {
            status: 'active',
            last_accessed_at: new Date(),
          },
          include: {
            course: true,
          },
        });

        logger.info('Enrollment reactivated', { userId, courseId });

        return enrollment;
      }

      throw new AppError(400, 'User is already enrolled in this course');
    }

    // Create enrollment
    const enrollment = await prisma.enrollment.create({
      data: {
        user_id: userId,
        course_id: courseId,
        total_modules: course.modules.length,
        status: 'active',
      },
      include: {
        course: {
          include: {
            modules: {
              where: { is_published: true },
              orderBy: { order_index: 'asc' },
            },
          },
        },
      },
    });

    // Update course enrolled count
    await prisma.course.update({
      where: { id: courseId },
      data: {
        enrolled_count: {
          increment: 1,
        },
      },
    });

    // Invalidate cache
    await redis.del(`course:${courseId}`);

    logger.info('User enrolled in course', { userId, courseId, enrollmentId: enrollment.id });

    return enrollment;
  }

  /**
   * Get user's enrollments
   */
  async getUserEnrollments(userId: string, status?: string) {
    const where: Prisma.EnrollmentWhereInput = {
      user_id: userId,
    };

    if (status) {
      where.status = status as any;
    }

    const enrollments = await prisma.enrollment.findMany({
      where,
      include: {
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
            thumbnail_url: true,
            difficulty: true,
            technology_stack: true,
            instructor_name: true,
            rating_average: true,
          },
        },
        module_progress: {
          include: {
            module: {
              select: {
                id: true,
                title: true,
                order_index: true,
              },
            },
          },
        },
      },
      orderBy: {
        last_accessed_at: 'desc',
      },
    });

    return enrollments;
  }

  /**
   * Get enrollment by ID
   */
  async getEnrollmentById(id: string) {
    const enrollment = await prisma.enrollment.findUnique({
      where: { id },
      include: {
        course: {
          include: {
            modules: {
              where: { is_published: true },
              orderBy: { order_index: 'asc' },
            },
          },
        },
        module_progress: {
          include: {
            module: true,
          },
          orderBy: {
            module: {
              order_index: 'asc',
            },
          },
        },
      },
    });

    if (!enrollment) {
      throw new AppError(404, 'Enrollment not found');
    }

    // Find next module to study
    const completedModuleIds = enrollment.module_progress
      .filter(p => p.status === 'completed')
      .map(p => p.module_id);

    const nextModule = enrollment.course.modules.find(m => !completedModuleIds.includes(m.id));

    return {
      ...enrollment,
      nextModule,
    };
  }

  /**
   * Update module progress
   */
  async updateModuleProgress(
    enrollmentId: string,
    moduleId: string,
    data: {
      status?: string;
      progressPercent?: number;
      timeSpentMinutes?: number;
      score?: number;
      passed?: boolean;
    }
  ) {
    // Verify enrollment exists
    const enrollment = await prisma.enrollment.findUnique({
      where: { id: enrollmentId },
      include: {
        course: {
          include: {
            modules: true,
          },
        },
      },
    });

    if (!enrollment) {
      throw new AppError(404, 'Enrollment not found');
    }

    // Verify module belongs to course
    const module = enrollment.course.modules.find(m => m.id === moduleId);
    if (!module) {
      throw new AppError(400, 'Module does not belong to this course');
    }

    // Upsert module progress
    const progress = await prisma.moduleProgress.upsert({
      where: {
        enrollment_id_module_id: {
          enrollment_id: enrollmentId,
          module_id: moduleId,
        },
      },
      create: {
        enrollment_id: enrollmentId,
        module_id: moduleId,
        status: (data.status as any) || 'in_progress',
        progress_percent: data.progressPercent || 0,
        time_spent_minutes: data.timeSpentMinutes || 0,
        score: data.score,
        passed: data.passed || false,
        started_at: new Date(),
        last_accessed_at: new Date(),
      },
      update: {
        ...data,
        status: data.status as any,
        last_accessed_at: new Date(),
        ...(data.status === 'completed' && !data.passed && { completed_at: new Date() }),
      },
    });

    // Update enrollment progress
    const moduleProgress = await prisma.moduleProgress.findMany({
      where: { enrollment_id: enrollmentId },
    });

    const completedModules = moduleProgress.filter(p => p.status === 'completed').length;
    const totalTimeSpent = moduleProgress.reduce((sum, p) => sum + p.time_spent_minutes, 0);
    const overallProgress = (completedModules / enrollment.total_modules) * 100;

    await prisma.enrollment.update({
      where: { id: enrollmentId },
      data: {
        modules_completed: completedModules,
        progress_percent: overallProgress,
        time_spent_minutes: totalTimeSpent,
        current_module_id: moduleId,
        last_accessed_at: new Date(),
        ...(completedModules === enrollment.total_modules && {
          status: 'completed',
          completed_at: new Date(),
        }),
      },
    });

    // Update course completion count if enrollment completed
    if (completedModules === enrollment.total_modules) {
      await prisma.course.update({
        where: { id: enrollment.course_id },
        data: {
          completed_count: {
            increment: 1,
          },
        },
      });

      await redis.del(`course:${enrollment.course_id}`);

      logger.info('User completed course', {
        userId: enrollment.user_id,
        courseId: enrollment.course_id,
      });
    }

    return progress;
  }

  /**
   * Update enrollment status
   */
  async updateEnrollmentStatus(id: string, status: string) {
    const enrollment = await prisma.enrollment.findUnique({ where: { id } });

    if (!enrollment) {
      throw new AppError(404, 'Enrollment not found');
    }

    const updated = await prisma.enrollment.update({
      where: { id },
      data: {
        status: status as any,
        ...(status === 'completed' && !enrollment.completed_at && { completed_at: new Date() }),
      },
    });

    logger.info('Enrollment status updated', { enrollmentId: id, status });

    return updated;
  }

  /**
   * Drop enrollment
   */
  async dropEnrollment(id: string) {
    const enrollment = await prisma.enrollment.findUnique({ where: { id } });

    if (!enrollment) {
      throw new AppError(404, 'Enrollment not found');
    }

    const updated = await prisma.enrollment.update({
      where: { id },
      data: {
        status: 'dropped',
      },
    });

    // Decrement enrolled count (only if not already dropped)
    if (enrollment.status !== 'dropped') {
      await prisma.course.update({
        where: { id: enrollment.course_id },
        data: {
          enrolled_count: {
            decrement: 1,
          },
        },
      });

      await redis.del(`course:${enrollment.course_id}`);
    }

    logger.info('Enrollment dropped', { enrollmentId: id });

    return updated;
  }

  /**
   * Get enrollment statistics for a user
   */
  async getUserStatistics(userId: string) {
    const enrollments = await prisma.enrollment.findMany({
      where: { user_id: userId },
    });

    const stats = {
      totalEnrollments: enrollments.length,
      activeEnrollments: enrollments.filter(e => e.status === 'active').length,
      completedEnrollments: enrollments.filter(e => e.status === 'completed').length,
      droppedEnrollments: enrollments.filter(e => e.status === 'dropped').length,
      totalTimeSpent: enrollments.reduce((sum, e) => sum + e.time_spent_minutes, 0),
      averageProgress:
        enrollments.length > 0
          ? enrollments.reduce((sum, e) => sum + e.progress_percent, 0) / enrollments.length
          : 0,
    };

    return stats;
  }
}

export default new EnrollmentService();
