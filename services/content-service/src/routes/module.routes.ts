import { Router } from 'express';
import moduleController from '../controllers/module.controller';

const router = Router();

// Module routes
router.get('/:id', moduleController.getModuleById.bind(moduleController));
router.get('/:id/next', moduleController.getNextModule.bind(moduleController));
router.get('/:id/previous', moduleController.getPreviousModule.bind(moduleController));

// Admin routes (would need authentication middleware in production)
router.post('/', moduleController.createModule.bind(moduleController));
router.patch('/:id', moduleController.updateModule.bind(moduleController));
router.delete('/:id', moduleController.deleteModule.bind(moduleController));
router.post('/:id/publish', moduleController.publishModule.bind(moduleController));
router.post('/:id/unpublish', moduleController.unpublishModule.bind(moduleController));

export default router;
