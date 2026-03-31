import { Parser } from 'json2csv';
import { writeFile, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import logger from '../utils/logger';
import config from '../config/env';

export type ExportFormat = 'csv' | 'json';

interface ExportOptions {
  format: ExportFormat;
  filename: string;
  fields?: string[];
}

class ExportService {
  private exportDir: string;

  constructor() {
    this.exportDir = config.export.tempDir;
    this.ensureExportDir();
  }

  /**
   * Ensure export directory exists
   */
  private async ensureExportDir() {
    try {
      if (!existsSync(this.exportDir)) {
        await mkdir(this.exportDir, { recursive: true });
      }
    } catch (error) {
      logger.error('Failed to create export directory', { error });
    }
  }

  /**
   * Export data to file
   */
  async exportData(data: any[], options: ExportOptions): Promise<string> {
    try {
      await this.ensureExportDir();

      const filePath = join(
        this.exportDir,
        `${options.filename}.${options.format}`
      );

      if (options.format === 'csv') {
        await this.exportToCSV(data, filePath, options.fields);
      } else {
        await this.exportToJSON(data, filePath);
      }

      logger.info('Data exported successfully', {
        format: options.format,
        filename: options.filename,
        recordCount: data.length,
      });

      return filePath;
    } catch (error) {
      logger.error('Failed to export data', { error, options });
      throw error;
    }
  }

  /**
   * Export to CSV
   */
  private async exportToCSV(
    data: any[],
    filePath: string,
    fields?: string[]
  ) {
    try {
      // Flatten nested objects for CSV
      const flattenedData = data.map(item => this.flattenObject(item));

      // Use provided fields or extract from data
      const csvFields = fields || this.extractFields(flattenedData);

      const parser = new Parser({ fields: csvFields });
      const csv = parser.parse(flattenedData);

      await writeFile(filePath, csv, 'utf-8');
    } catch (error) {
      logger.error('Failed to export to CSV', { error, filePath });
      throw error;
    }
  }

  /**
   * Export to JSON
   */
  private async exportToJSON(data: any[], filePath: string) {
    try {
      const json = JSON.stringify(data, null, 2);
      await writeFile(filePath, json, 'utf-8');
    } catch (error) {
      logger.error('Failed to export to JSON', { error, filePath });
      throw error;
    }
  }

  /**
   * Flatten nested object for CSV export
   */
  private flattenObject(obj: any, prefix = ''): any {
    const flattened: any = {};

    for (const key in obj) {
      if (obj[key] === null || obj[key] === undefined) {
        flattened[prefix + key] = '';
        continue;
      }

      const value = obj[key];
      const newKey = prefix ? `${prefix}.${key}` : key;

      if (value instanceof Date) {
        flattened[newKey] = value.toISOString();
      } else if (Array.isArray(value)) {
        flattened[newKey] = JSON.stringify(value);
      } else if (typeof value === 'object' && !(value instanceof Date)) {
        Object.assign(flattened, this.flattenObject(value, newKey + '.'));
      } else {
        flattened[newKey] = value;
      }
    }

    return flattened;
  }

  /**
   * Extract field names from data
   */
  private extractFields(data: any[]): string[] {
    if (data.length === 0) return [];

    const fields = new Set<string>();

    data.forEach(item => {
      Object.keys(item).forEach(key => fields.add(key));
    });

    return Array.from(fields);
  }

  /**
   * Export user activities to CSV
   */
  async exportUserActivities(activities: any[], userId: string) {
    const filename = `user_activities_${userId}_${Date.now()}`;

    const fields = [
      'id',
      'event_type',
      'event_category',
      'event_action',
      'resource_type',
      'resource_id',
      'session_id',
      'duration_seconds',
      'timestamp',
    ];

    return await this.exportData(activities, {
      format: 'csv',
      filename,
      fields,
    });
  }

  /**
   * Export user metrics
   */
  async exportUserMetrics(metrics: any[], format: ExportFormat = 'csv') {
    const filename = `user_metrics_${Date.now()}`;

    const fields = [
      'user_id',
      'total_sessions',
      'total_time_minutes',
      'challenges_completed',
      'challenge_success_rate',
      'total_xp_earned',
      'current_level',
      'current_streak_days',
      'longest_streak_days',
      'last_active_at',
    ];

    return await this.exportData(metrics, {
      format,
      filename,
      fields,
    });
  }

  /**
   * Export daily metrics
   */
  async exportDailyMetrics(metrics: any[], format: ExportFormat = 'csv') {
    const filename = `daily_metrics_${Date.now()}`;

    const fields = [
      'date',
      'daily_active_users',
      'new_users',
      'returning_users',
      'total_sessions',
      'total_time_minutes',
      'average_session_minutes',
      'challenges_started',
      'challenges_completed',
      'total_xp_earned',
    ];

    return await this.exportData(metrics, {
      format,
      filename,
      fields,
    });
  }

  /**
   * Export challenge metrics
   */
  async exportChallengeMetrics(metrics: any[], format: ExportFormat = 'csv') {
    const filename = `challenge_metrics_${Date.now()}`;

    const fields = [
      'challenge_id',
      'total_attempts',
      'unique_users',
      'completions',
      'completion_rate',
      'average_attempts',
      'average_time_minutes',
      'hints_unlocked',
      'hints_per_completion',
      'fastest_time_minutes',
      'slowest_time_minutes',
      'median_time_minutes',
    ];

    return await this.exportData(metrics, {
      format,
      filename,
      fields,
    });
  }

  /**
   * Export learning sessions
   */
  async exportLearningSessions(sessions: any[], format: ExportFormat = 'csv') {
    const filename = `learning_sessions_${Date.now()}`;

    const fields = [
      'id',
      'user_id',
      'session_id',
      'status',
      'started_at',
      'ended_at',
      'duration_minutes',
      'pages_viewed',
      'challenges_attempted',
      'challenges_completed',
      'xp_earned',
    ];

    return await this.exportData(sessions, {
      format,
      filename,
      fields,
    });
  }

  /**
   * Export report data
   */
  async exportReport(reportData: any, reportName: string, format: ExportFormat = 'json') {
    const filename = `report_${reportName}_${Date.now()}`;

    return await this.exportData([reportData], {
      format,
      filename,
    });
  }

  /**
   * Get file size
   */
  async getFileSize(filePath: string): Promise<number> {
    try {
      const fs = await import('fs/promises');
      const stats = await fs.stat(filePath);
      return stats.size;
    } catch (error) {
      logger.error('Failed to get file size', { error, filePath });
      return 0;
    }
  }

  /**
   * Validate export size
   */
  async validateExportSize(data: any[]): Promise<boolean> {
    const estimatedSize = JSON.stringify(data).length;
    const maxSize = config.export.maxFileSizeMB * 1024 * 1024;

    if (estimatedSize > maxSize) {
      logger.warn('Export size exceeds maximum', {
        estimatedSize,
        maxSize,
        recordCount: data.length,
      });
      return false;
    }

    return true;
  }
}

export default new ExportService();
