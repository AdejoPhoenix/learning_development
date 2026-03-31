import { Router } from 'express';
import challengeController from '../controllers/challenge.controller';

const router = Router();

/**
 * Public routes
 */
router.get('/', challengeController.getChallenges);
router.get('/featured', challengeController.getFeaturedChallenges);
router.get('/:id', challengeController.getChallengeById);
router.get('/slug/:slug', challengeController.getChallengeBySlug);
router.get('/:id/statistics', challengeController.getChallengeStatistics);

/**
 * Authenticated routes (require auth middleware)
 */
router.post('/:id/start', challengeController.startChallenge);
router.post('/:id/submit', challengeController.submitFlag);
router.get('/:id/submissions', challengeController.getUserSubmissions);
router.get('/:id/attempt', challengeController.getActiveAttempt);
router.post('/:id/complete', challengeController.completeAttempt);
router.post('/:id/abandon', challengeController.abandonAttempt);
router.get('/:id/flags/status', challengeController.getFlagCompletionStatus);

/**
 * Admin routes (require admin middleware)
 */
router.post('/', challengeController.createChallenge);
router.patch('/:id', challengeController.updateChallenge);
router.delete('/:id', challengeController.deleteChallenge);
router.post('/:id/publish', challengeController.publishChallenge);

export default router;
