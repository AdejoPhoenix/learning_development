import { Router } from 'express';
import courseRoutes from './course.routes';
import enrollmentRoutes from './enrollment.routes';
import moduleRoutes from './module.routes';
import assetRoutes from './asset.routes';
import searchRoutes from './search.routes';
import moduleController from '../controllers/module.controller';

const router = Router();

// API version 1
const v1Router = Router();

// Mount routes
v1Router.use('/courses', courseRoutes);
v1Router.use('/enrollments', enrollmentRoutes);
v1Router.use('/modules', moduleRoutes);
v1Router.use('/assets', assetRoutes);
v1Router.use('/search', searchRoutes);

// Course modules route (separate from module routes for clarity)
v1Router.get('/courses/:courseId/modules', moduleController.getCourseModules.bind(moduleController));
v1Router.post('/courses/:courseId/modules/reorder', moduleController.reorderModules.bind(moduleController));

// Mount v1 routes
router.use('/v1', v1Router);

export default router;
