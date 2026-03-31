import { Request, Response, NextFunction } from 'express';
import categoryService from '../services/category.service';

export class CategoryController {
  /**
   * Get all categories
   */
  async getCategories(req: Request, res: Response, next: NextFunction) {
    try {
      const categories = await categoryService.getCategories();
      res.json(categories);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get category by ID
   */
  async getCategoryById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const category = await categoryService.getCategoryById(id);
      res.json(category);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get category by slug
   */
  async getCategoryBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;
      const category = await categoryService.getCategoryBySlug(slug);
      res.json(category);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get challenges by category
   */
  async getCategoryChallenges(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const filters = {
        difficulty: req.query.difficulty as string,
        isPublished: req.query.isPublished === 'true',
        limit: req.query.limit ? parseInt(req.query.limit as string) : undefined,
        offset: req.query.offset ? parseInt(req.query.offset as string) : undefined,
      };

      const result = await categoryService.getCategoryChallenges(id, filters);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Create a category (admin only)
   */
  async createCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const category = await categoryService.createCategory(req.body);
      res.status(201).json(category);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update a category (admin only)
   */
  async updateCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const category = await categoryService.updateCategory(id, req.body);
      res.json(category);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete a category (admin only)
   */
  async deleteCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await categoryService.deleteCategory(id);
      res.json(result);
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get category statistics
   */
  async getCategoryStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const stats = await categoryService.getCategoryStatistics(id);
      res.json(stats);
    } catch (error) {
      next(error);
    }
  }
}

export default new CategoryController();
