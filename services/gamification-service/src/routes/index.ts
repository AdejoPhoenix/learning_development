import { Router } from 'express';
import gamificationController from '../controllers/gamification.controller';
import badgeController from '../controllers/badge.controller';
import achievementController from '../controllers/achievement.controller';
import leaderboardController from '../controllers/leaderboard.controller';
import notificationController from '../controllers/notification.controller';

const router = Router();

// ==================== GAMIFICATION PROFILE ====================
router.get('/profile', gamificationController.getUserProfile);
router.get('/profile/:userId', gamificationController.getUserProfile);

// ==================== XP ====================
router.post('/xp/award', gamificationController.awardXP); // Admin/Internal
router.get('/xp/history', gamificationController.getXPHistory);
router.post('/xp/daily-login', gamificationController.awardDailyLoginXP);
router.get('/xp/statistics', gamificationController.getXPStatistics);
router.get('/xp/leaderboard', gamificationController.getXPLeaderboard);

// ==================== BADGES ====================
router.get('/badges', badgeController.getBadges);
router.get('/badges/user', badgeController.getUserBadges);
router.get('/badges/statistics', badgeController.getBadgeStatistics);
router.get('/badges/:id', badgeController.getBadgeById);

// Admin routes
router.post('/badges', badgeController.createBadge);
router.patch('/badges/:id', badgeController.updateBadge);
router.delete('/badges/:id', badgeController.deleteBadge);

// ==================== ACHIEVEMENTS ====================
router.get('/achievements', achievementController.getAchievements);
router.get('/achievements/user', achievementController.getUserAchievements);
router.get('/achievements/user/summary', achievementController.getUserAchievementSummary);
router.get('/achievements/:id', achievementController.getAchievementById);
router.post('/achievements/:achievementId/track', achievementController.trackProgress);

// Admin routes
router.post('/achievements', achievementController.createAchievement);
router.patch('/achievements/:id', achievementController.updateAchievement);
router.delete('/achievements/:id', achievementController.deleteAchievement);

// ==================== LEADERBOARD ====================
router.get('/leaderboard', leaderboardController.getLeaderboard);
router.get('/leaderboard/rank', leaderboardController.getUserRank);
router.get('/leaderboard/streaks', leaderboardController.getStreakLeaderboard);

// ==================== STREAKS ====================
router.get('/streaks', leaderboardController.getUserStreak);
router.post('/streaks/activity', leaderboardController.updateActivity);

// ==================== NOTIFICATIONS ====================
router.get('/notifications', notificationController.getNotifications);
router.get('/notifications/unread-count', notificationController.getUnreadCount);
router.post('/notifications/mark-all-read', notificationController.markAllAsRead);
router.patch('/notifications/:id/read', notificationController.markAsRead);
router.delete('/notifications/:id', notificationController.deleteNotification);

// ==================== HEALTH CHECK ====================
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'gamification-service',
    timestamp: new Date().toISOString(),
  });
});

export default router;
