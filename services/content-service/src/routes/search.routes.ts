import { Router } from 'express';
import searchController from '../controllers/search.controller';

const router = Router();

// Public search routes
router.post('/courses', searchController.searchCourses.bind(searchController));
router.get('/autocomplete', searchController.autocomplete.bind(searchController));
router.get('/related/:courseId', searchController.getRelatedCourses.bind(searchController));

// Admin routes (would need authentication middleware in production)
router.post('/initialize', searchController.initializeIndex.bind(searchController));
router.post('/reindex', searchController.reindex.bind(searchController));

export default router;
