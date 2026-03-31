import { Request, Response, NextFunction } from 'express';
import assetService from '../services/asset.service';
import { AppError } from '../middleware/error.middleware';

export class AssetController {
  /**
   * POST /api/v1/assets/upload-url
   * Generate presigned upload URL
   */
  async generateUploadUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const { filename, mimeType, sizeBytes, contentType, duration, dimensions } = req.body;

      if (!filename || !mimeType || !sizeBytes || !contentType) {
        throw new AppError(400, 'filename, mimeType, sizeBytes, and contentType are required');
      }

      const result = await assetService.generateUploadUrl({
        filename,
        mimeType,
        sizeBytes: parseInt(sizeBytes),
        contentType,
        duration: duration ? parseInt(duration) : undefined,
        dimensions,
      });

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/assets/:id
   * Get asset details
   */
  async getAsset(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const asset = await assetService.getAssetById(id);

      res.json({
        success: true,
        data: asset,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/assets/:id/download
   * Get presigned download URL
   */
  async getDownloadUrl(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const expiresIn = req.query.expiresIn ? parseInt(req.query.expiresIn as string) : 3600;

      const result = await assetService.getDownloadUrl(id, expiresIn);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * DELETE /api/v1/assets/:id
   * Delete asset
   */
  async deleteAsset(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const result = await assetService.deleteAsset(id);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/assets
   * Get assets by type
   */
  async getAssets(req: Request, res: Response, next: NextFunction) {
    try {
      const contentType = req.query.contentType as string;
      const page = req.query.page ? parseInt(req.query.page as string) : 1;
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 20;

      if (!contentType) {
        throw new AppError(400, 'contentType query parameter is required');
      }

      const result = await assetService.getAssetsByType(contentType, page, limit);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * GET /api/v1/assets/statistics
   * Get storage statistics
   */
  async getStatistics(req: Request, res: Response, next: NextFunction) {
    try {
      const stats = await assetService.getStorageStatistics();

      res.json({
        success: true,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * POST /api/v1/assets/cleanup
   * Cleanup unused assets
   */
  async cleanupUnused(req: Request, res: Response, next: NextFunction) {
    try {
      const daysOld = req.body.daysOld ? parseInt(req.body.daysOld) : 30;

      const result = await assetService.cleanupUnusedAssets(daysOld);

      res.json({
        success: true,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AssetController();
