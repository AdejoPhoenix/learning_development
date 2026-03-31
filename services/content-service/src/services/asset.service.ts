import { prisma } from '../utils/database';
import { storage } from '../utils/storage';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';
import path from 'path';

export interface UploadRequest {
  filename: string;
  mimeType: string;
  sizeBytes: number;
  contentType: 'video' | 'image' | 'document' | 'audio' | 'other';
  duration?: number;
  dimensions?: string;
}

export class AssetService {
  /**
   * Generate presigned upload URL for direct client upload
   */
  async generateUploadUrl(request: UploadRequest) {
    const { filename, mimeType, sizeBytes, contentType, duration, dimensions } = request;

    // Validate file size (max 500MB)
    const maxSize = 500 * 1024 * 1024;
    if (sizeBytes > maxSize) {
      throw new AppError(400, 'File size exceeds maximum allowed (500MB)');
    }

    // Validate content type
    const allowedTypes = {
      video: ['video/mp4', 'video/webm', 'video/ogg'],
      image: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
      document: ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
      audio: ['audio/mpeg', 'audio/wav', 'audio/ogg'],
      other: [],
    };

    if (contentType !== 'other' && !allowedTypes[contentType].includes(mimeType)) {
      throw new AppError(400, `Invalid MIME type for ${contentType}: ${mimeType}`);
    }

    // Generate unique S3 key
    const prefix = contentType === 'video' ? 'videos' : contentType === 'image' ? 'images' : contentType;
    const s3Key = storage.generateFileKey(filename, prefix);
    const s3Url = `${process.env.S3_ENDPOINT}/${process.env.S3_BUCKET_NAME}/${s3Key}`;

    // Create asset record
    const asset = await prisma.contentAsset.create({
      data: {
        filename,
        original_name: filename,
        mime_type: mimeType,
        size_bytes: sizeBytes,
        s3_key: s3Key,
        s3_url: s3Url,
        content_type: contentType,
        duration,
        dimensions,
      },
    });

    // Generate presigned URL (valid for 1 hour)
    const uploadUrl = await storage.getPresignedUploadUrl(s3Key, mimeType, 3600);

    logger.info('Generated upload URL', {
      assetId: asset.id,
      contentType,
      filename,
    });

    return {
      assetId: asset.id,
      uploadUrl,
      s3Key,
      expiresIn: 3600,
    };
  }

  /**
   * Upload file directly (server-side)
   */
  async uploadFile(
    file: Buffer,
    filename: string,
    mimeType: string,
    contentType: 'video' | 'image' | 'document' | 'audio' | 'other',
    options?: {
      duration?: number;
      dimensions?: string;
    }
  ) {
    const sizeBytes = file.length;

    // Generate unique S3 key
    const prefix = contentType === 'video' ? 'videos' : contentType === 'image' ? 'images' : contentType;
    const s3Key = storage.generateFileKey(filename, prefix);

    // Upload to S3
    const s3Url = await storage.uploadFile(s3Key, file, mimeType);

    // Create asset record
    const asset = await prisma.contentAsset.create({
      data: {
        filename: path.basename(s3Key),
        original_name: filename,
        mime_type: mimeType,
        size_bytes: sizeBytes,
        s3_key: s3Key,
        s3_url: s3Url,
        content_type: contentType,
        duration: options?.duration,
        dimensions: options?.dimensions,
      },
    });

    logger.info('File uploaded', {
      assetId: asset.id,
      contentType,
      filename,
      sizeBytes,
    });

    return asset;
  }

  /**
   * Get asset by ID
   */
  async getAssetById(id: string) {
    const asset = await prisma.contentAsset.findUnique({
      where: { id },
    });

    if (!asset) {
      throw new AppError(404, 'Asset not found');
    }

    return asset;
  }

  /**
   * Get presigned download URL
   */
  async getDownloadUrl(id: string, expiresIn: number = 3600) {
    const asset = await this.getAssetById(id);

    const downloadUrl = await storage.getPresignedDownloadUrl(asset.s3_key, expiresIn);

    // Update last accessed timestamp
    await prisma.contentAsset.update({
      where: { id },
      data: { last_accessed_at: new Date() },
    });

    logger.debug('Generated download URL', { assetId: id });

    return {
      url: downloadUrl,
      expiresIn,
      asset: {
        id: asset.id,
        filename: asset.filename,
        mimeType: asset.mime_type,
        sizeBytes: asset.size_bytes,
        contentType: asset.content_type,
      },
    };
  }

  /**
   * Delete asset
   */
  async deleteAsset(id: string) {
    const asset = await this.getAssetById(id);

    // Check if asset is being used
    if (asset.reference_count > 0) {
      throw new AppError(400, 'Cannot delete asset that is being referenced');
    }

    // Delete from S3
    try {
      await storage.deleteFile(asset.s3_key);
    } catch (error) {
      logger.error('Failed to delete file from storage', { error, assetId: id });
      // Continue with database deletion even if S3 deletion fails
    }

    // Delete from database
    await prisma.contentAsset.delete({
      where: { id },
    });

    logger.info('Asset deleted', { assetId: id });

    return { success: true, message: 'Asset deleted successfully' };
  }

  /**
   * Increment reference count
   */
  async incrementReferenceCount(id: string) {
    await prisma.contentAsset.update({
      where: { id },
      data: {
        reference_count: {
          increment: 1,
        },
      },
    });

    logger.debug('Asset reference count incremented', { assetId: id });
  }

  /**
   * Decrement reference count
   */
  async decrementReferenceCount(id: string) {
    const asset = await this.getAssetById(id);

    if (asset.reference_count > 0) {
      await prisma.contentAsset.update({
        where: { id },
        data: {
          reference_count: {
            decrement: 1,
          },
        },
      });

      logger.debug('Asset reference count decremented', { assetId: id });
    }
  }

  /**
   * Get assets by content type
   */
  async getAssetsByType(contentType: string, page: number = 1, limit: number = 20) {
    const skip = (page - 1) * limit;

    const [assets, total] = await Promise.all([
      prisma.contentAsset.findMany({
        where: { content_type: contentType },
        orderBy: { uploaded_at: 'desc' },
        skip,
        take: limit,
      }),
      prisma.contentAsset.count({
        where: { content_type: contentType },
      }),
    ]);

    return {
      assets,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get storage statistics
   */
  async getStorageStatistics() {
    const stats = await prisma.contentAsset.groupBy({
      by: ['content_type'],
      _count: {
        id: true,
      },
      _sum: {
        size_bytes: true,
      },
    });

    const total = await prisma.contentAsset.aggregate({
      _count: {
        id: true,
      },
      _sum: {
        size_bytes: true,
      },
    });

    return {
      byType: stats.map(stat => ({
        contentType: stat.content_type,
        count: stat._count.id,
        totalSize: stat._sum.size_bytes || 0,
        averageSize: stat._sum.size_bytes ? stat._sum.size_bytes / stat._count.id : 0,
      })),
      total: {
        count: total._count.id,
        totalSize: total._sum.size_bytes || 0,
        averageSize: total._sum.size_bytes && total._count.id ? total._sum.size_bytes / total._count.id : 0,
      },
    };
  }

  /**
   * Cleanup unused assets
   */
  async cleanupUnusedAssets(daysOld: number = 30) {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    const unusedAssets = await prisma.contentAsset.findMany({
      where: {
        reference_count: 0,
        uploaded_at: {
          lt: cutoffDate,
        },
      },
    });

    logger.info(`Found ${unusedAssets.length} unused assets older than ${daysOld} days`);

    for (const asset of unusedAssets) {
      try {
        await this.deleteAsset(asset.id);
      } catch (error) {
        logger.error('Failed to delete unused asset', { error, assetId: asset.id });
      }
    }

    return {
      cleaned: unusedAssets.length,
      daysOld,
    };
  }
}

export default new AssetService();
