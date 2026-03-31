import { Router } from 'express';

import { authController } from '../controllers/auth.controller';
import { authenticateToken } from '../middleware/auth.middleware';
import { validate, schemas } from '../middleware/validate.middleware';

const router = Router();

/**
 * @route   POST /api/v1/auth/register
 * @desc    Register a new user
 * @access  Public
 */
router.post(
  '/register',
  validate(schemas.register),
  authController.register.bind(authController)
);

/**
 * @route   POST /api/v1/auth/login
 * @desc    Login user
 * @access  Public
 */
router.post('/login', validate(schemas.login), authController.login.bind(authController));

/**
 * @route   POST /api/v1/auth/refresh
 * @desc    Refresh access token
 * @access  Public
 */
router.post(
  '/refresh',
  validate(schemas.refreshToken),
  authController.refreshToken.bind(authController)
);

/**
 * @route   POST /api/v1/auth/logout
 * @desc    Logout user (revoke refresh token)
 * @access  Public
 */
router.post(
  '/logout',
  validate(schemas.refreshToken),
  authController.logout.bind(authController)
);

/**
 * @route   POST /api/v1/auth/password-reset
 * @desc    Request password reset
 * @access  Public
 */
router.post(
  '/password-reset',
  validate(schemas.passwordResetRequest),
  authController.requestPasswordReset.bind(authController)
);

/**
 * @route   POST /api/v1/auth/password-reset/confirm
 * @desc    Reset password with token
 * @access  Public
 */
router.post(
  '/password-reset/confirm',
  validate(schemas.passwordResetConfirm),
  authController.resetPassword.bind(authController)
);

/**
 * @route   GET /api/v1/auth/verify-email/:token
 * @desc    Verify email address
 * @access  Public
 */
router.get('/verify-email/:token', authController.verifyEmail.bind(authController));

/**
 * @route   GET /api/v1/auth/verify
 * @desc    Verify JWT token (for other services)
 * @access  Protected
 */
router.get('/verify', authenticateToken, authController.verifyToken.bind(authController));

export default router;
