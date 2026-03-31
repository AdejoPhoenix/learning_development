import { Router } from 'express';
import sandboxController from '../controllers/sandbox.controller';

const router = Router();

/**
 * User sandbox routes (require auth middleware)
 */
router.get('/attempt/:attemptId/status', sandboxController.getSandboxStatus);
router.get('/attempt/:attemptId/logs', sandboxController.getSandboxLogs);
router.post('/attempt/:attemptId/stop', sandboxController.stopSandbox);

/**
 * Admin routes (require admin middleware)
 */
router.get('/list', sandboxController.listSandboxes);
router.get('/system-info', sandboxController.getSystemInfo);
router.post('/cleanup/expired', sandboxController.cleanupExpired);
router.post('/cleanup/user/:userId', sandboxController.cleanupUserContainers);

export default router;
