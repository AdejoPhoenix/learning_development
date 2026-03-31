import { Router } from 'express';
import assetController from '../controllers/asset.controller';

const router = Router();

// Public routes
router.get('/statistics', assetController.getStatistics.bind(assetController));
router.get('/:id', assetController.getAsset.bind(assetController));
router.get('/:id/download', assetController.getDownloadUrl.bind(assetController));
router.get('/', assetController.getAssets.bind(assetController));

// Admin/upload routes (would need authentication middleware in production)
router.post('/upload-url', assetController.generateUploadUrl.bind(assetController));
router.delete('/:id', assetController.deleteAsset.bind(assetController));
router.post('/cleanup', assetController.cleanupUnused.bind(assetController));

export default router;
