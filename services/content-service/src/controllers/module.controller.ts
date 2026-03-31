import { Request, Response, NextFunction } from 'express';
import moduleService from '../services/module.service';
import { AppError } from '../middleware/error.middleware';

export class ModuleController {
  /**
   * GET /api/v1/courses/:courseId/modules
   * Get all modules for a course
   */
  async getCourseModules(req: Request, res: Response, next: NextFunction) {
    try {
      const { courseId } = req.params;
      const includeUnpublished = req.query.includeUnpublished === 'true';

      const modules = await moduleService.getCourseModules(courseId, includeUnpublished);

      res.json({
        success: true,
        data: modules,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:id
   * Get module by ID
   */
  async getModuleById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const module = await moduleService.getModuleById(id);

      res.json({
        success: true,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/modules
   * Create a new module
   */
  async createModule(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        courseId,
        title,
        description,
        orderIndex,
        contentType,
        contentUrl,
        durationMinutes,
        videoDuration,
        textContent,
        externalUrl,
        isOptional,
      } = req.body;

      if (!courseId || !title || !contentType) {
        throw new AppError(400, 'courseId, title, and contentType are required');
      }

      const module = await moduleService.createModule({
        course: { connect: { id: courseId } },
        title,
        description,
        order_index: orderIndex || 0,
        content_type: contentType,
        content_url: contentUrl,
        duration_minutes: durationMinutes || 0,
        video_duration: videoDuration,
        text_content: textContent,
        external_url: externalUrl,
        is_optional: isOptional || false,
      });

      res.status(201).json({
        success: true,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/modules/:id
   * Update a module
   */
  async updateModule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const module = await moduleService.updateModule(id, req.body);

      res.json({
        success: true,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/modules/:id
   * Delete a module
   */
  async deleteModule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await moduleService.deleteModule(id);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/courses/:courseId/modules/reorder
   * Reorder modules
   */
  async reorderModules(req: Request, res: Response, next: NextFunction) {
    try {
      const { courseId } = req.params;
      const { moduleOrders } = req.body;

      if (!moduleOrders || !Array.isArray(moduleOrders)) {
        throw new AppError(400, 'moduleOrders array is required');
      }

      const modules = await moduleService.reorderModules(courseId, moduleOrders);

      res.json({
        success: true,
        data: modules,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/modules/:id/publish
   * Publish a module
   */
  async publishModule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const module = await moduleService.publishModule(id);

      res.json({
        success: true,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/modules/:id/unpublish
   * Unpublish a module
   */
  async unpublishModule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const module = await moduleService.unpublishModule(id);

      res.json({
        success: true,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:id/next
   * Get next module
   */
  async getNextModule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const module = await moduleService.getNextModule(id);

      res.json({
        success: true,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/modules/:id/previous
   * Get previous module
   */
  async getPreviousModule(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const module = await moduleService.getPreviousModule(id);

      res.json({
        success: true,
        data: module,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new ModuleController();
