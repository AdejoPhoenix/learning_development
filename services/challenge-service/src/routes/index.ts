import { Router } from 'express';
import challengeRoutes from './challenge.routes';
import categoryRoutes from './category.routes';
import hintRoutes from './hint.routes';
import progressRoutes from './progress.routes';
import sandboxRoutes from './sandbox.routes';

const router = Router();

// Mount routes
router.use('/challenges', challengeRoutes);
router.use('/categories', categoryRoutes);
router.use('/hints', hintRoutes);
router.use('/progress', progressRoutes);
router.use('/sandbox', sandboxRoutes);

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'challenge-service',
    timestamp: new Date().toISOString(),
  });
});

export default router;
