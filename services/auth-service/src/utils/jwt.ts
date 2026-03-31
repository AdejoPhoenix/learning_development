import jwt from 'jsonwebtoken';

import { JwtPayload, User } from '@securecode/types';

import { config } from '../config/env';

/**
 * Generate access token
 */
export function generateAccessToken(user: User): string {
  const payload: Omit<JwtPayload, 'iat' | 'exp'> = {
    sub: user.id,
    email: user.email,
    role: user.role,
  };

  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

/**
 * Generate refresh token
 */
export function generateRefreshToken(user: User): string {
  return jwt.sign(
    {
      sub: user.id,
      type: 'refresh',
    },
    config.jwt.refreshSecret,
    {
      expiresIn: config.jwt.refreshExpiresIn,
    }
  );
}

/**
 * Verify access token
 */
export function verifyAccessToken(token: string): JwtPayload {
  return jwt.verify(token, config.jwt.secret) as JwtPayload;
}

/**
 * Verify refresh token
 */
export function verifyRefreshToken(token: string): jwt.JwtPayload {
  return jwt.verify(token, config.jwt.refreshSecret) as jwt.JwtPayload;
}

/**
 * Generate password reset token
 */
export function generatePasswordResetToken(userId: string): string {
  return jwt.sign({ sub: userId, type: 'password_reset' }, config.jwt.secret, {
    expiresIn: '1h',
  });
}

/**
 * Generate email verification token
 */
export function generateEmailVerificationToken(email: string): string {
  return jwt.sign({ email, type: 'email_verification' }, config.jwt.secret, {
    expiresIn: '24h',
  });
}

/**
 * Decode token without verification (for extracting expired token data)
 */
export function decodeToken(token: string): JwtPayload | null {
  return jwt.decode(token) as JwtPayload | null;
}
