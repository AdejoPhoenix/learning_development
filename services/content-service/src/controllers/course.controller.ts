import { Request, Response, NextFunction } from 'express';
import courseService from '../services/course.service';
import { AppError } from '../middleware/error.middleware';

export class CourseController {
  /**
   * GET /api/v1/courses
   * Get all courses with filters
   */
  async getCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const filters = {
        difficulty: req.query.difficulty as string,
        technologyStack: req.query.technologyStack as string,
        tags: req.query.tags ? (req.query.tags as string).split(',') : undefined,
        isPublished: req.query.isPublished === 'true',
        isFeatured: req.query.isFeatured === 'true',
        search: req.query.search as string,
        page: req.query.page ? parseInt(req.query.page as string) : undefined,
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        sortBy: req.query.sortBy as any,
        sortOrder: req.query.sortOrder as any,
      };

      const result = await courseService.getCourses(filters);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/courses/featured
   * Get featured courses
   */
  async getFeaturedCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 6;
      const courses = await courseService.getFeaturedCourses(limit);

      res.json({
        success: true,
        data: courses,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/courses/:id
   * Get course by ID
   */
  async getCourseById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const course = await courseService.getCourseById(id);

      res.json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/courses/slug/:slug
   * Get course by slug
   */
  async getCourseBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const course = await courseService.getCourseBySlug(slug);

      res.json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/courses
   * Create a new course
   */
  async createCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const {
        title,
        description,
        shortDescription,
        difficulty,
        technologyStack,
        estimatedHours,
        objectives,
        prerequisites,
        tags,
        instructorId,
        instructorName,
        instructorBio,
      } = req.body;

      // Validate required fields
      if (!title || !description || !difficulty || !technologyStack) {
        throw new AppError(400, 'Missing required fields');
      }

      // Generate slug
      const slug = title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');

      const course = await courseService.createCourse({
        title,
        slug,
        description,
        short_description: shortDescription,
        difficulty,
        technology_stack: technologyStack,
        estimated_hours: estimatedHours || 0,
        objectives: objectives || [],
        prerequisites: prerequisites || [],
        tags: tags || [],
        instructor_id: instructorId,
        instructor_name: instructorName,
        instructor_bio: instructorBio,
      });

      res.status(201).json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * PATCH /api/v1/courses/:id
   * Update a course
   */
  async updateCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const course = await courseService.updateCourse(id, req.body);

      res.json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/courses/:id
   * Delete a course
   */
  async deleteCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await courseService.deleteCourse(id);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/courses/:id/publish
   * Publish a course
   */
  async publishCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const course = await courseService.publishCourse(id);

      res.json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/courses/:id/unpublish
   * Unpublish a course
   */
  async unpublishCourse(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const course = await courseService.unpublishCourse(id);

      res.json({
        success: true,
        data: course,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/courses/:id/statistics
   * Get course statistics
   */
  async getCourseStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const stats = await courseService.getCourseStatistics(id);

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new CourseController();
