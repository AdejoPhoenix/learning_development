import crypto from 'crypto';

import { User, UserLoginRequest, UserLoginResponse, UserRegistrationRequest } from '@securecode/types';

import { comparePassword, hashPassword, validatePasswordStrength } from '../utils/password';
import { prisma } from '../utils/database';
import { generateAccessToken, generateRefreshToken } from '../utils/jwt';
import logger from '../utils/logger';

/**
 * Auth Service
 * Handles user authentication and registration
 */
export class AuthService {
  /**
   * Register a new user
   */
  async register(data: UserRegistrationRequest): Promise<User> {
    logger.info(`Registering new user: ${data.email}`);

    // Validate password strength
    const passwordValidation = validatePasswordStrength(data.password);
    if (!passwordValidation.valid) {
      throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
    }

    // Check if user already exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { username: data.username }],
      },
    });

    if (existingUser) {
      if (existingUser.email === data.email) {
        throw new Error('Email already registered');
      }
      throw new Error('Username already taken');
    }

    // Hash password
    const passwordHash = await hashPassword(data.password);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        username: data.username,
        passwordHash,
        role: 'LEARNER',
        emailVerified: false,
      },
    });

    logger.info(`User registered successfully: ${user.id}`);

    // Map database user to API user type
    return this.mapUserToApiType(user);
  }

  /**
   * Login user
   */
  async login(data: UserLoginRequest): Promise<UserLoginResponse> {
    logger.info(`User login attempt: ${data.email}`);

    // Find user by email
    const user = await prisma.user.findUnique({
      where: { email: data.email },
    });

    if (!user || !user.passwordHash) {
      throw new Error('Invalid credentials');
    }

    // Verify password
    const isPasswordValid = await comparePassword(data.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new Error('Invalid credentials');
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLogin: new Date() },
    });

    // Generate tokens
    const accessToken = generateAccessToken(this.mapUserToApiType(user));
    const refreshToken = generateRefreshToken(this.mapUserToApiType(user));

    // Store refresh token in database
    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    logger.info(`User logged in successfully: ${user.id}`);

    return {
      accessToken,
      refreshToken,
      expiresIn: 3600, // 1 hour in seconds
      user: this.mapUserToApiType(user),
    };
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken: string): Promise<{ accessToken: string }> {
    // Find refresh token in database
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!tokenRecord || tokenRecord.isRevoked || tokenRecord.expiresAt < new Date()) {
      throw new Error('Invalid or expired refresh token');
    }

    // Generate new access token
    const accessToken = generateAccessToken(this.mapUserToApiType(tokenRecord.user));

    return { accessToken };
  }

  /**
   * Logout user (revoke refresh token)
   */
  async logout(refreshToken: string): Promise<void> {
    await prisma.refreshToken.updateMany({
      where: { token: refreshToken },
      data: {
        isRevoked: true,
        revokedAt: new Date(),
      },
    });

    logger.info('User logged out successfully');
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email: string): Promise<void> {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Don't reveal if user exists
      logger.warn(`Password reset requested for non-existent email: ${email}`);
      return;
    }

    // Generate reset token
    const token = crypto.randomBytes(32).toString('hex');

    // Store reset token
    await prisma.passwordReset.create({
      data: {
        userId: user.id,
        token,
        expiresAt: new Date(Date.now() + 60 * 60 * 1000), // 1 hour
      },
    });

    logger.info(`Password reset token generated for user: ${user.id}`);

    // TODO: Send email with reset link
    // await emailService.sendPasswordResetEmail(user.email, token);
  }

  /**
   * Reset password
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    // Find password reset record
    const resetRecord = await prisma.passwordReset.findUnique({
      where: { token },
      include: { user: true },
    });

    if (!resetRecord || resetRecord.used || resetRecord.expiresAt < new Date()) {
      throw new Error('Invalid or expired reset token');
    }

    // Validate new password
    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.valid) {
      throw new Error(`Password validation failed: ${passwordValidation.errors.join(', ')}`);
    }

    // Hash new password
    const passwordHash = await hashPassword(newPassword);

    // Update user password
    await prisma.user.update({
      where: { id: resetRecord.userId },
      data: { passwordHash },
    });

    // Mark reset token as used
    await prisma.passwordReset.update({
      where: { id: resetRecord.id },
      data: {
        used: true,
        usedAt: new Date(),
      },
    });

    logger.info(`Password reset successfully for user: ${resetRecord.userId}`);
  }

  /**
   * Verify email
   */
  async verifyEmail(token: string): Promise<void> {
    const verification = await prisma.emailVerification.findUnique({
      where: { token },
    });

    if (!verification || verification.verified || verification.expiresAt < new Date()) {
      throw new Error('Invalid or expired verification token');
    }

    // Update user email verification status
    await prisma.user.update({
      where: { email: verification.email },
      data: { emailVerified: true },
    });

    // Mark verification as completed
    await prisma.emailVerification.update({
      where: { id: verification.id },
      data: {
        verified: true,
        verifiedAt: new Date(),
      },
    });

    logger.info(`Email verified successfully: ${verification.email}`);
  }

  /**
   * Map Prisma user to API user type
   */
  private mapUserToApiType(user: {
    id: string;
    email: string;
    username: string;
    role: string;
    organizationId: string | null;
    emailVerified: boolean;
    avatarUrl: string | null;
    createdAt: Date;
    updatedAt: Date;
    lastLogin: Date | null;
  }): User {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      role: user.role.toLowerCase() as User['role'],
      organizationId: user.organizationId ?? undefined,
      emailVerified: user.emailVerified,
      avatarUrl: user.avatarUrl ?? undefined,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      lastLogin: user.lastLogin ?? undefined,
    };
  }
}

// Export singleton instance
export const authService = new AuthService();
