import { Request, Response, NextFunction } from 'express';
import enrollmentService from '../services/enrollment.service';
import { AppError } from '../middleware/error.middleware';

export class EnrollmentController {
  /**
   * POST /api/v1/enrollments
   * Enroll in a course
   */
  async enrollInCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId, courseId } = req.body;

      if (!userId || !courseId) {
        throw new AppError(400, 'userId and courseId are required');
      }

      const enrollment = await enrollmentService.enrollUser(userId, courseId);

      res.status(201).json({
        success: true,
        data: enrollment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/enrollments/user/:userId
   * Get user enrollments
   */
  async getUserEnrollments(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const { status } = req.query;

      const enrollments = await enrollmentService.getUserEnrollments(userId, status as string);

      res.json({
        success: true,
        data: enrollments,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/enrollments/:id
   * Get enrollment by ID
   */
  async getEnrollmentById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const enrollment = await enrollmentService.getEnrollmentById(id);

      res.json({
        success: true,
        data: enrollment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/enrollments/:id/status
   * Update enrollment status
   */
  async updateEnrollmentStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status) {
        throw new AppError(400, 'Status is required');
      }

      const enrollment = await enrollmentService.updateEnrollmentStatus(id, status);

      res.json({
        success: true,
        data: enrollment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/enrollments/:id/drop
   * Drop enrollment
   */
  async dropEnrollment(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const enrollment = await enrollmentService.dropEnrollment(id);

      res.json({
        success: true,
        data: enrollment,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/enrollments/:enrollmentId/modules/:moduleId/progress
   * Update module progress
   */
  async updateModuleProgress(req: Request, res: Response, next: NextFunction) {
    try {
      const { enrollmentId, moduleId } = req.params;
      const data = req.body;

      const progress = await enrollmentService.updateModuleProgress(enrollmentId, moduleId, data);

      res.json({
        success: true,
        data: progress,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/enrollments/user/:userId/statistics
   * Get user enrollment statistics
   */
  async getUserStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const { userId } = req.params;
      const stats = await enrollmentService.getUserStatistics(userId);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new EnrollmentController();
