import Docker from 'dockerode';
import { config } from '../config/env';
import { AppError } from '../middleware/error.middleware';
import logger from '../utils/logger';

export interface ContainerConfig {
  image: string;
  port: number;
  challengeId: string;
  userId: string;
  attemptId: string;
  envVars?: Record<string, string>;
  timeoutMinutes?: number;
}

export interface ContainerInfo {
  containerId: string;
  url: string;
  expiresAt: Date;
  createdAt: Date;
}

export class DockerService {
  private docker: Docker;

  constructor() {
    this.docker = new Docker({
      host: config.dockerHost || undefined,
      socketPath: process.platform === 'win32' ? '//./pipe/docker_engine' : '/var/run/docker.sock',
    });
  }

  /**
   * Create and start a challenge container
   */
  async createContainer(containerConfig: ContainerConfig): Promise<ContainerInfo> {
    try {
      const {
        image,
        port,
        challengeId,
        userId,
        attemptId,
        envVars = {},
        timeoutMinutes = config.maxChallengeTime,
      } = containerConfig;

      logger.info('Creating challenge container', {
        image,
        challengeId,
        userId,
        attemptId,
      });

      // Pull image if not present
      await this.ensureImage(image);

      // Generate unique container name
      const containerName = `challenge-${challengeId.slice(0, 8)}-${userId.slice(0, 8)}-${Date.now()}`;

      // Find available host port
      const hostPort = await this.findAvailablePort(3000);

      // Create container with resource limits
      const container = await this.docker.createContainer({
        Image: image,
        name: containerName,
        Env: [
          `CHALLENGE_ID=${challengeId}`,
          `USER_ID=${userId}`,
          `ATTEMPT_ID=${attemptId}`,
          ...Object.entries(envVars).map(([key, value]) => `${key}=${value}`),
        ],
        ExposedPorts: {
          [`${port}/tcp`]: {},
        },
        HostConfig: {
          PortBindings: {
            [`${port}/tcp`]: [{ HostPort: hostPort.toString() }],
          },
          Memory: this.parseMemoryLimit(config.containerMemoryLimit),
          NanoCpus: this.parseCpuLimit(config.containerCpuLimit),
          NetworkMode: 'bridge',
          AutoRemove: false,
          RestartPolicy: {
            Name: 'on-failure',
            MaximumRetryCount: 2,
          },
          // Security options
          SecurityOpt: ['no-new-privileges'],
          ReadonlyRootfs: false,
          CapDrop: ['ALL'],
          CapAdd: ['NET_BIND_SERVICE'],
        },
        Labels: {
          'securecode.challenge': challengeId,
          'securecode.user': userId,
          'securecode.attempt': attemptId,
          'securecode.created': new Date().toISOString(),
          'securecode.expires': new Date(Date.now() + timeoutMinutes * 60000).toISOString(),
        },
      });

      // Start container
      await container.start();

      const containerId = container.id;
      const url = `http://localhost:${hostPort}`;
      const createdAt = new Date();
      const expiresAt = new Date(Date.now() + timeoutMinutes * 60000);

      logger.info('Container created and started', {
        containerId: containerId.slice(0, 12),
        url,
        expiresAt,
      });

      return {
        containerId,
        url,
        expiresAt,
        createdAt,
      };
    } catch (error: any) {
      logger.error('Failed to create container', {
        error: error.message,
        image: containerConfig.image,
      });
      throw new AppError(500, `Failed to create challenge environment: ${error.message}`);
    }
  }

  /**
   * Stop a container
   */
  async stopContainer(containerId: string): Promise<void> {
    try {
      const container = this.docker.getContainer(containerId);
      const info = await container.inspect();

      if (info.State.Running) {
        await container.stop({ t: 10 }); // 10 second graceful shutdown
        logger.info('Container stopped', { containerId: containerId.slice(0, 12) });
      }
    } catch (error: any) {
      if (error.statusCode === 404) {
        logger.warn('Container not found', { containerId: containerId.slice(0, 12) });
        return;
      }
      logger.error('Failed to stop container', {
        error: error.message,
        containerId: containerId.slice(0, 12),
      });
      throw new AppError(500, `Failed to stop container: ${error.message}`);
    }
  }

  /**
   * Remove a container
   */
  async removeContainer(containerId: string): Promise<void> {
    try {
      const container = this.docker.getContainer(containerId);

      // Stop if running
      try {
        await container.stop({ t: 5 });
      } catch (error: any) {
        // Ignore if already stopped
        if (error.statusCode !== 304) {
          logger.debug('Error stopping container before removal', {
            error: error.message,
          });
        }
      }

      // Remove container
      await container.remove({ force: true });
      logger.info('Container removed', { containerId: containerId.slice(0, 12) });
    } catch (error: any) {
      if (error.statusCode === 404) {
        logger.warn('Container not found', { containerId: containerId.slice(0, 12) });
        return;
      }
      logger.error('Failed to remove container', {
        error: error.message,
        containerId: containerId.slice(0, 12),
      });
      throw new AppError(500, `Failed to remove container: ${error.message}`);
    }
  }

  /**
   * Get container status
   */
  async getContainerStatus(containerId: string): Promise<{
    status: string;
    running: boolean;
    startedAt?: Date;
  }> {
    try {
      const container = this.docker.getContainer(containerId);
      const info = await container.inspect();

      return {
        status: info.State.Status,
        running: info.State.Running,
        startedAt: info.State.StartedAt ? new Date(info.State.StartedAt) : undefined,
      };
    } catch (error: any) {
      if (error.statusCode === 404) {
        throw new AppError(404, 'Container not found');
      }
      logger.error('Failed to get container status', {
        error: error.message,
        containerId: containerId.slice(0, 12),
      });
      throw new AppError(500, `Failed to get container status: ${error.message}`);
    }
  }

  /**
   * Get container logs
   */
  async getContainerLogs(containerId: string, tail: number = 100): Promise<string> {
    try {
      const container = this.docker.getContainer(containerId);
      const logs = await container.logs({
        stdout: true,
        stderr: true,
        tail,
        timestamps: true,
      });

      return logs.toString();
    } catch (error: any) {
      if (error.statusCode === 404) {
        throw new AppError(404, 'Container not found');
      }
      logger.error('Failed to get container logs', {
        error: error.message,
        containerId: containerId.slice(0, 12),
      });
      throw new AppError(500, `Failed to get container logs: ${error.message}`);
    }
  }

  /**
   * List all challenge containers
   */
  async listChallengeContainers(): Promise<any[]> {
    try {
      const containers = await this.docker.listContainers({
        all: true,
        filters: {
          label: ['securecode.challenge'],
        },
      });

      return containers.map(container => ({
        id: container.Id,
        name: container.Names[0]?.replace('/', ''),
        image: container.Image,
        status: container.State,
        created: new Date(container.Created * 1000),
        labels: container.Labels,
      }));
    } catch (error: any) {
      logger.error('Failed to list containers', { error: error.message });
      throw new AppError(500, `Failed to list containers: ${error.message}`);
    }
  }

  /**
   * Clean up expired containers
   */
  async cleanupExpiredContainers(): Promise<number> {
    try {
      const containers = await this.listChallengeContainers();
      const now = Date.now();
      let cleaned = 0;

      for (const container of containers) {
        const expiresAt = container.labels['securecode.expires'];
        if (expiresAt && new Date(expiresAt).getTime() < now) {
          try {
            await this.removeContainer(container.id);
            cleaned++;
          } catch (error) {
            logger.error('Failed to clean up expired container', {
              containerId: container.id.slice(0, 12),
            });
          }
        }
      }

      if (cleaned > 0) {
        logger.info('Expired containers cleaned up', { count: cleaned });
      }

      return cleaned;
    } catch (error: any) {
      logger.error('Failed to cleanup expired containers', { error: error.message });
      return 0;
    }
  }

  /**
   * Clean up containers for a specific user
   */
  async cleanupUserContainers(userId: string): Promise<number> {
    try {
      const containers = await this.listChallengeContainers();
      let cleaned = 0;

      for (const container of containers) {
        if (container.labels['securecode.user'] === userId) {
          try {
            await this.removeContainer(container.id);
            cleaned++;
          } catch (error) {
            logger.error('Failed to clean up user container', {
              containerId: container.id.slice(0, 12),
            });
          }
        }
      }

      logger.info('User containers cleaned up', { userId, count: cleaned });
      return cleaned;
    } catch (error: any) {
      logger.error('Failed to cleanup user containers', { error: error.message, userId });
      return 0;
    }
  }

  /**
   * Ensure Docker image is available
   */
  private async ensureImage(imageName: string): Promise<void> {
    try {
      // Check if image exists
      await this.docker.getImage(imageName).inspect();
      logger.debug('Image already exists', { image: imageName });
    } catch (error: any) {
      if (error.statusCode === 404) {
        logger.info('Pulling image', { image: imageName });

        // Pull image
        const stream = await this.docker.pull(imageName);

        // Wait for pull to complete
        await new Promise((resolve, reject) => {
          this.docker.modem.followProgress(stream, (err, output) => {
            if (err) {
              reject(err);
            } else {
              resolve(output);
            }
          });
        });

        logger.info('Image pulled successfully', { image: imageName });
      } else {
        throw error;
      }
    }
  }

  /**
   * Find an available port
   */
  private async findAvailablePort(startPort: number): Promise<number> {
    // In production, use a proper port allocation strategy
    // For now, use a random port in range
    return startPort + Math.floor(Math.random() * 10000);
  }

  /**
   * Parse memory limit string to bytes
   */
  private parseMemoryLimit(limit: string): number {
    const units: Record<string, number> = {
      'b': 1,
      'k': 1024,
      'm': 1024 * 1024,
      'g': 1024 * 1024 * 1024,
    };

    const match = limit.toLowerCase().match(/^(\d+)([bkmg])$/);
    if (!match) {
      return 512 * 1024 * 1024; // Default 512MB
    }

    const value = parseInt(match[1]);
    const unit = match[2];
    return value * units[unit];
  }

  /**
   * Parse CPU limit string to nanocpus
   */
  private parseCpuLimit(limit: string): number {
    // Convert from CPU count to nanocpus (1 CPU = 1e9 nanocpus)
    const cpuCount = parseFloat(limit);
    if (isNaN(cpuCount) || cpuCount <= 0) {
      return 1e9; // Default 1 CPU
    }
    return Math.floor(cpuCount * 1e9);
  }

  /**
   * Health check for Docker daemon
   */
  async healthCheck(): Promise<boolean> {
    try {
      await this.docker.ping();
      return true;
    } catch (error) {
      logger.error('Docker health check failed', { error });
      return false;
    }
  }

  /**
   * Get Docker system info
   */
  async getSystemInfo(): Promise<any> {
    try {
      const info = await this.docker.info();
      return {
        containers: info.Containers,
        containersRunning: info.ContainersRunning,
        containersPaused: info.ContainersPaused,
        containersStopped: info.ContainersStopped,
        images: info.Images,
        memTotal: info.MemTotal,
        cpus: info.NCPU,
      };
    } catch (error: any) {
      logger.error('Failed to get Docker system info', { error: error.message });
      return null;
    }
  }
}

export default new DockerService();
