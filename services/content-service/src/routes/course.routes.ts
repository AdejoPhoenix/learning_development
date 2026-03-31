import { Router } from 'express';
import courseController from '../controllers/course.controller';

const router = Router();

// Public routes
router.get('/featured', courseController.getFeaturedCourses.bind(courseController));
router.get('/slug/:slug', courseController.getCourseBySlug.bind(courseController));
router.get('/:id', courseController.getCourseById.bind(courseController));
router.get('/:id/statistics', courseController.getCourseStatistics.bind(courseController));
router.get('/', courseController.getCourses.bind(courseController));

// Admin routes (would need authentication middleware in production)
router.post('/', courseController.createCourse.bind(courseController));
router.patch('/:id', courseController.updateCourse.bind(courseController));
router.delete('/:id', courseController.deleteCourse.bind(courseController));
router.post('/:id/publish', courseController.publishCourse.bind(courseController));
router.post('/:id/unpublish', courseController.unpublishCourse.bind(courseController));

export default router;
