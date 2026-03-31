import { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { config } from '../config/env';
import logger from './logger';
import crypto from 'crypto';
import path from 'path';

class StorageClient {
  private static instance: S3Client;
  private static bucketName: string;

  private constructor() {}

  public static getInstance(): S3Client {
    if (!StorageClient.instance) {
      StorageClient.instance = new S3Client({
        endpoint: config.s3Endpoint,
        region: config.s3Region,
        credentials: {
          accessKeyId: config.s3AccessKeyId,
          secretAccessKey: config.s3SecretAccessKey,
        },
        forcePathStyle: config.s3ForcePathStyle,
      });

      StorageClient.bucketName = config.s3BucketName;

      logger.info('Storage client initialized', {
        endpoint: config.s3Endpoint,
        bucket: config.s3BucketName,
      });
    }

    return StorageClient.instance;
  }

  /**
   * Generate a unique file key
   */
  public static generateFileKey(filename: string, prefix?: string): string {
    const timestamp = Date.now();
    const randomString = crypto.randomBytes(8).toString('hex');
    const extension = path.extname(filename);
    const basename = path.basename(filename, extension);
    const sanitizedBasename = basename.replace(/[^a-zA-Z0-9-_]/g, '_');

    const key = prefix
      ? `${prefix}/${timestamp}-${randomString}-${sanitizedBasename}${extension}`
      : `${timestamp}-${randomString}-${sanitizedBasename}${extension}`;

    return key;
  }

  /**
   * Upload a file to S3
   */
  public static async uploadFile(
    key: string,
    body: Buffer | Uint8Array | Blob | string,
    contentType: string
  ): Promise<string> {
    const client = StorageClient.getInstance();

    const command = new PutObjectCommand({
      Bucket: StorageClient.bucketName,
      Key: key,
      Body: body,
      ContentType: contentType,
    });

    try {
      await client.send(command);

      const url = `${config.s3Endpoint}/${StorageClient.bucketName}/${key}`;

      logger.info('File uploaded to storage', { key, contentType });

      return url;
    } catch (error) {
      logger.error('Failed to upload file', { error, key });
      throw new Error('File upload failed');
    }
  }

  /**
   * Generate a presigned URL for uploading
   */
  public static async getPresignedUploadUrl(
    key: string,
    contentType: string,
    expiresIn: number = 3600
  ): Promise<string> {
    const client = StorageClient.getInstance();

    const command = new PutObjectCommand({
      Bucket: StorageClient.bucketName,
      Key: key,
      ContentType: contentType,
    });

    try {
      const url = await getSignedUrl(client, command, { expiresIn });

      logger.debug('Generated presigned upload URL', { key, expiresIn });

      return url;
    } catch (error) {
      logger.error('Failed to generate presigned URL', { error, key });
      throw new Error('Failed to generate upload URL');
    }
  }

  /**
   * Generate a presigned URL for downloading
   */
  public static async getPresignedDownloadUrl(
    key: string,
    expiresIn: number = 3600
  ): Promise<string> {
    const client = StorageClient.getInstance();

    const command = new GetObjectCommand({
      Bucket: StorageClient.bucketName,
      Key: key,
    });

    try {
      const url = await getSignedUrl(client, command, { expiresIn });

      logger.debug('Generated presigned download URL', { key, expiresIn });

      return url;
    } catch (error) {
      logger.error('Failed to generate presigned download URL', { error, key });
      throw new Error('Failed to generate download URL');
    }
  }

  /**
   * Delete a file from S3
   */
  public static async deleteFile(key: string): Promise<void> {
    const client = StorageClient.getInstance();

    const command = new DeleteObjectCommand({
      Bucket: StorageClient.bucketName,
      Key: key,
    });

    try {
      await client.send(command);

      logger.info('File deleted from storage', { key });
    } catch (error) {
      logger.error('Failed to delete file', { error, key });
      throw new Error('File deletion failed');
    }
  }

  /**
   * Check if a file exists
   */
  public static async fileExists(key: string): Promise<boolean> {
    const client = StorageClient.getInstance();

    const command = new HeadObjectCommand({
      Bucket: StorageClient.bucketName,
      Key: key,
    });

    try {
      await client.send(command);
      return true;
    } catch (error: any) {
      if (error.name === 'NotFound') {
        return false;
      }
      logger.error('Failed to check file existence', { error, key });
      throw new Error('Failed to check file existence');
    }
  }

  /**
   * Get file metadata
   */
  public static async getFileMetadata(key: string): Promise<{
    size: number;
    contentType: string;
    lastModified: Date;
  }> {
    const client = StorageClient.getInstance();

    const command = new HeadObjectCommand({
      Bucket: StorageClient.bucketName,
      Key: key,
    });

    try {
      const response = await client.send(command);

      return {
        size: response.ContentLength || 0,
        contentType: response.ContentType || 'application/octet-stream',
        lastModified: response.LastModified || new Date(),
      };
    } catch (error) {
      logger.error('Failed to get file metadata', { error, key });
      throw new Error('Failed to get file metadata');
    }
  }

  /**
   * Health check
   */
  public static async healthCheck(): Promise<boolean> {
    try {
      const client = StorageClient.getInstance();
      // Try to list objects (just checking connection)
      const command = new HeadObjectCommand({
        Bucket: StorageClient.bucketName,
        Key: 'health-check-test',
      });

      await client.send(command).catch(() => {
        // It's okay if the file doesn't exist, we're just checking connectivity
      });

      return true;
    } catch (error) {
      logger.error('Storage health check failed', { error });
      return false;
    }
  }
}

export const storage = StorageClient;
export default StorageClient;
