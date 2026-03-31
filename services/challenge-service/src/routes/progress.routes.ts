import { Router } from 'express';
import progressController from '../controllers/progress.controller';

const router = Router();

/**
 * User progress routes (require auth middleware)
 */
router.get('/user', progressController.getUserProgress);
router.get('/user/statistics', progressController.getUserStatistics);
router.get('/user/difficulty', progressController.getUserProgressByDifficulty);
router.get('/user/category', progressController.getUserProgressByCategory);
router.get('/user/activity', progressController.getUserRecentActivity);
router.get('/user/attempts', progressController.getUserAttempts);
router.get('/user/submissions', progressController.getUserSubmissions);
router.get('/user/submissions/statistics', progressController.getUserSubmissionStats);
router.get('/user/attempts/statistics', progressController.getAttemptStatistics);
router.get('/user/rank', progressController.getUserRank);

/**
 * Challenge-specific progress routes
 */
router.get('/challenge/:challengeId', progressController.getUserChallengeProgress);

/**
 * Leaderboard routes (public)
 */
router.get('/leaderboard', progressController.getLeaderboard);
router.get('/leaderboard/category/:categoryId', progressController.getTopPerformersByCategory);

/**
 * Admin routes
 */
router.get('/platform/statistics', progressController.getPlatformStatistics);

export default router;
