import { Router } from 'express';
import categoryController from '../controllers/category.controller';

const router = Router();

/**
 * Public routes
 */
router.get('/', categoryController.getCategories);
router.get('/:id', categoryController.getCategoryById);
router.get('/slug/:slug', categoryController.getCategoryBySlug);
router.get('/:id/challenges', categoryController.getCategoryChallenges);
router.get('/:id/statistics', categoryController.getCategoryStatistics);

/**
 * Admin routes (require admin middleware)
 */
router.post('/', categoryController.createCategory);
router.patch('/:id', categoryController.updateCategory);
router.delete('/:id', categoryController.deleteCategory);

export default router;
