import { Router } from 'express';
import enrollmentController from '../controllers/enrollment.controller';

const router = Router();

// Enrollment routes
router.post('/', enrollmentController.enrollInCourse.bind(enrollmentController));
router.get('/user/:userId', enrollmentController.getUserEnrollments.bind(enrollmentController));
router.get('/user/:userId/statistics', enrollmentController.getUserStatistics.bind(enrollmentController));
router.get('/:id', enrollmentController.getEnrollmentById.bind(enrollmentController));
router.patch('/:id/status', enrollmentController.updateEnrollmentStatus.bind(enrollmentController));
router.post('/:id/drop', enrollmentController.dropEnrollment.bind(enrollmentController));

// Module progress routes
router.patch(
  '/:enrollmentId/modules/:moduleId/progress',
  enrollmentController.updateModuleProgress.bind(enrollmentController)
);

export default router;
