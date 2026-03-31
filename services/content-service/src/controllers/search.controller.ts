import { Request, Response, NextFunction } from 'express';
import searchService from '../services/search.service';

export class SearchController {
  /**
   * POST /api/v1/search/courses
   * Search courses
   */
  async searchCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const { query, filters, page, limit } = req.body;

      const result = await searchService.searchCourses({
        query,
        filters,
        page: page ? parseInt(page) : undefined,
        limit: limit ? parseInt(limit) : undefined,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/search/autocomplete
   * Autocomplete search
   */
  async autocomplete(req: Request, res: Response, next: NextFunction) {
    try {
      const { q, limit } = req.query;

      if (!q) {
        return res.json({
          success: true,
          data: [],
        });
      }

      const suggestions = await searchService.autocompleteCourses(
        q as string,
        limit ? parseInt(limit as string) : 5
      );

      res.json({
        success: true,
        data: suggestions,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/search/related/:courseId
   * Get related courses
   */
  async getRelatedCourses(req: Request, res: Response, next: NextFunction) {
    try {
      const { courseId } = req.params;
      const { limit } = req.query;

      const relatedCourses = await searchService.getRelatedCourses(
        courseId,
        limit ? parseInt(limit as string) : 5
      );

      res.json({
        success: true,
        data: relatedCourses,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/search/reindex
   * Reindex all courses (admin only)
   */
  async reindex(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await searchService.reindexAllCourses();

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/search/initialize
   * Initialize search index (admin only)
   */
  async initializeIndex(req: Request, res: Response, next: NextFunction) {
    try {
      await searchService.initializeIndex();

      res.json({
        success: true,
        message: 'Search index initialized successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new SearchController();
