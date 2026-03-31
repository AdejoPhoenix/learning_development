import { Router } from 'express';
import hintController from '../controllers/hint.controller';

const router = Router();

/**
 * Challenge hint routes (require auth middleware)
 */
router.get('/challenge/:challengeId', hintController.getChallengeHints);
router.get('/challenge/:challengeId/unlocked', hintController.getUnlockedHints);
router.get('/challenge/:challengeId/next', hintController.getNextHintToUnlock);
router.post('/challenge/:challengeId/:hintId/unlock', hintController.unlockHint);
router.get('/challenge/:challengeId/statistics', hintController.getChallengeHintStats);

/**
 * User hint routes (require auth middleware)
 */
router.get('/user/statistics', hintController.getUserHintStats);

/**
 * General hint routes
 */
router.get('/:id', hintController.getHintById);

/**
 * Admin routes (require admin middleware)
 */
router.post('/challenge/:challengeId', hintController.createHint);
router.patch('/:id', hintController.updateHint);
router.delete('/:id', hintController.deleteHint);

export default router;
