import { Prisma } from '@prisma/client';
import { prisma } from '../utils/database';
import { redis } from '../utils/redis';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export class ModuleService {
  /**
   * Get all modules for a course
   */
  async getCourseModules(courseId: string, includeUnpublished = false) {
    const where: Prisma.ModuleWhereInput = {
      course_id: courseId,
    };

    if (!includeUnpublished) {
      where.is_published = true;
    }

    const modules = await prisma.module.findMany({
      where,
      orderBy: {
        order_index: 'asc',
      },
    });

    return modules;
  }

  /**
   * Get module by ID
   */
  async getModuleById(id: string) {
    const module = await prisma.module.findUnique({
      where: { id },
      include: {
        course: {
          select: {
            id: true,
            title: true,
            slug: true,
          },
        },
      },
    });

    if (!module) {
      throw new AppError(404, 'Module not found');
    }

    return module;
  }

  /**
   * Create a new module
   */
  async createModule(data: Prisma.ModuleCreateInput) {
    // Verify course exists
    const course = await prisma.course.findUnique({
      where: { id: data.course.connect?.id },
    });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    // Generate slug from title
    const slug = data.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    const module = await prisma.module.create({
      data: {
        ...data,
        slug,
      },
    });

    // Invalidate course cache
    await redis.del(`course:${course.id}`);
    await redis.del(`course:slug:${course.slug}`);

    logger.info('Module created', { id: module.id, title: module.title, courseId: course.id });

    return module;
  }

  /**
   * Update a module
   */
  async updateModule(id: string, data: Prisma.ModuleUpdateInput) {
    const existingModule = await prisma.module.findUnique({
      where: { id },
      include: {
        course: true,
      },
    });

    if (!existingModule) {
      throw new AppError(404, 'Module not found');
    }

    // Update slug if title changes
    if (data.title && typeof data.title === 'string') {
      data.slug = data.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
    }

    const module = await prisma.module.update({
      where: { id },
      data,
    });

    // Invalidate course cache
    await redis.del(`course:${existingModule.course.id}`);
    await redis.del(`course:slug:${existingModule.course.slug}`);

    logger.info('Module updated', { id: module.id });

    return module;
  }

  /**
   * Delete a module
   */
  async deleteModule(id: string) {
    const module = await prisma.module.findUnique({
      where: { id },
      include: {
        course: true,
        progress: true,
      },
    });

    if (!module) {
      throw new AppError(404, 'Module not found');
    }

    // Check if module has progress records
    if (module.progress.length > 0) {
      throw new AppError(400, 'Cannot delete module with progress records');
    }

    await prisma.module.delete({ where: { id } });

    // Invalidate course cache
    await redis.del(`course:${module.course.id}`);
    await redis.del(`course:slug:${module.course.slug}`);

    logger.info('Module deleted', { id });

    return { success: true, message: 'Module deleted successfully' };
  }

  /**
   * Reorder modules
   */
  async reorderModules(courseId: string, moduleOrders: { moduleId: string; orderIndex: number }[]) {
    // Verify course exists
    const course = await prisma.course.findUnique({
      where: { id: courseId },
    });

    if (!course) {
      throw new AppError(404, 'Course not found');
    }

    // Update each module's order
    await Promise.all(
      moduleOrders.map(({ moduleId, orderIndex }) =>
        prisma.module.update({
          where: { id: moduleId },
          data: { order_index: orderIndex },
        })
      )
    );

    // Invalidate course cache
    await redis.del(`course:${courseId}`);
    await redis.del(`course:slug:${course.slug}`);

    logger.info('Modules reordered', { courseId, count: moduleOrders.length });

    const modules = await this.getCourseModules(courseId, true);

    return modules;
  }

  /**
   * Publish a module
   */
  async publishModule(id: string) {
    const module = await prisma.module.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!module) {
      throw new AppError(404, 'Module not found');
    }

    // Validate module has content
    if (!module.content_url && !module.text_content && !module.external_url) {
      throw new AppError(400, 'Cannot publish module without content');
    }

    const updated = await prisma.module.update({
      where: { id },
      data: { is_published: true },
    });

    // Invalidate course cache
    await redis.del(`course:${module.course.id}`);
    await redis.del(`course:slug:${module.course.slug}`);

    logger.info('Module published', { id });

    return updated;
  }

  /**
   * Unpublish a module
   */
  async unpublishModule(id: string) {
    const module = await prisma.module.findUnique({
      where: { id },
      include: { course: true },
    });

    if (!module) {
      throw new AppError(404, 'Module not found');
    }

    const updated = await prisma.module.update({
      where: { id },
      data: { is_published: false },
    });

    // Invalidate course cache
    await redis.del(`course:${module.course.id}`);
    await redis.del(`course:slug:${module.course.slug}`);

    logger.info('Module unpublished', { id });

    return updated;
  }

  /**
   * Get next module in sequence
   */
  async getNextModule(currentModuleId: string) {
    const currentModule = await prisma.module.findUnique({
      where: { id: currentModuleId },
    });

    if (!currentModule) {
      throw new AppError(404, 'Module not found');
    }

    const nextModule = await prisma.module.findFirst({
      where: {
        course_id: currentModule.course_id,
        order_index: {
          gt: currentModule.order_index,
        },
        is_published: true,
      },
      orderBy: {
        order_index: 'asc',
      },
    });

    return nextModule;
  }

  /**
   * Get previous module in sequence
   */
  async getPreviousModule(currentModuleId: string) {
    const currentModule = await prisma.module.findUnique({
      where: { id: currentModuleId },
    });

    if (!currentModule) {
      throw new AppError(404, 'Module not found');
    }

    const previousModule = await prisma.module.findFirst({
      where: {
        course_id: currentModule.course_id,
        order_index: {
          lt: currentModule.order_index,
        },
        is_published: true,
      },
      orderBy: {
        order_index: 'desc',
      },
    });

    return previousModule;
  }
}

export default new ModuleService();
