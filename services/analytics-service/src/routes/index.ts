import { Router } from 'express';
import analyticsController from '../controllers/analytics.controller';
import metricsController from '../controllers/metrics.controller';
import reportingController from '../controllers/reporting.controller';
import exportController from '../controllers/export.controller';
import { authenticateToken, authorizeRoles, optionalAuth } from '../middleware/auth.middleware';

const router = Router();

// ==================== ANALYTICS ROUTES ====================

// Track event (authenticated)
router.post('/events', authenticateToken, analyticsController.trackEvent);

// Get user activity
router.get('/activity', authenticateToken, analyticsController.getUserActivity);
router.get('/activity/:userId', authenticateToken, analyticsController.getUserActivity);

// Session management
router.post('/sessions/start', authenticateToken, analyticsController.startSession);
router.post('/sessions/:sessionId/end', authenticateToken, analyticsController.endSession);
router.patch('/sessions/:sessionId', authenticateToken, analyticsController.updateSessionActivity);
router.get('/sessions/active', authenticateToken, analyticsController.getUserActiveSessions);

// Event statistics (admin or own data)
router.get('/events/statistics', authenticateToken, analyticsController.getEventStatistics);

// ==================== METRICS ROUTES ====================

// User metrics
router.get('/metrics/users', authenticateToken, metricsController.getUserMetrics);
router.get('/metrics/users/:userId', authenticateToken, metricsController.getUserMetrics);
router.post('/metrics/users/:userId/update', authenticateToken, authorizeRoles('admin'), metricsController.updateUserMetrics);

// Daily metrics (admin only for viewing, anyone for updates via cron)
router.get('/metrics/daily', authenticateToken, authorizeRoles('admin'), metricsController.getDailyMetrics);
router.post('/metrics/daily/update', authenticateToken, authorizeRoles('admin'), metricsController.updateDailyMetrics);

// Challenge metrics
router.get('/metrics/challenges/:challengeId', optionalAuth, metricsController.getChallengeMetrics);
router.post('/metrics/challenges/:challengeId/update', authenticateToken, authorizeRoles('admin'), metricsController.updateChallengeMetrics);
router.get('/metrics/challenges/top', optionalAuth, metricsController.getTopChallenges);

// Streak metrics
router.get('/metrics/streaks', authenticateToken, metricsController.getStreakMetrics);
router.get('/metrics/streaks/:userId', authenticateToken, metricsController.getStreakMetrics);

// ==================== REPORTING ROUTES ====================

// Generate reports
router.get('/reports/user-progress', authenticateToken, reportingController.generateUserProgressReport);
router.get('/reports/user-progress/:userId', authenticateToken, reportingController.generateUserProgressReport);
router.get('/reports/platform-metrics', authenticateToken, authorizeRoles('admin'), reportingController.generatePlatformMetricsReport);
router.get('/reports/challenge-analytics', authenticateToken, authorizeRoles('admin'), reportingController.generateChallengeAnalyticsReport);
router.get('/reports/challenge-analytics/:challengeId', authenticateToken, authorizeRoles('admin'), reportingController.generateChallengeAnalyticsReport);
router.get('/reports/retention', authenticateToken, authorizeRoles('admin'), reportingController.generateRetentionReport);

// Saved reports
router.get('/reports', authenticateToken, reportingController.listReports);
router.get('/reports/:reportId', authenticateToken, reportingController.getReport);
router.post('/reports/:reportId/export', authenticateToken, reportingController.exportReport);

// ==================== EXPORT ROUTES ====================

// Export data (admin only except user's own data)
router.post('/export/activities', authenticateToken, exportController.exportUserActivities);
router.post('/export/activities/:userId', authenticateToken, exportController.exportUserActivities);
router.post('/export/user-metrics', authenticateToken, authorizeRoles('admin'), exportController.exportUserMetrics);
router.post('/export/daily-metrics', authenticateToken, authorizeRoles('admin'), exportController.exportDailyMetrics);
router.post('/export/challenge-metrics', authenticateToken, authorizeRoles('admin'), exportController.exportChallengeMetrics);
router.post('/export/sessions', authenticateToken, exportController.exportLearningSessions);
router.post('/export/custom', authenticateToken, authorizeRoles('admin'), exportController.exportCustomData);

export default router;
