import { Router } from 'express';
import { body, param } from 'express-validator';
import {
  getChallengeByIdOrSlug,
  getChallenges,
  submitChallenge,
} from '../controllers/challengeController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';
import { validateMiddleware } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getChallenges);
router.get('/:idOrSlug', optionalAuth, getChallengeByIdOrSlug);

router.post(
  '/:id/submit',
  requireAuth,
  [
    param('id').isInt({ min: 1 }).withMessage('Challenge ID must be a positive integer.'),
    body('submittedCode')
      .isString()
      .isLength({ min: 1, max: 50000 })
      .withMessage('Submitted code is required.'),
    body('testsPassed')
      .isInt({ min: 0 })
      .withMessage('testsPassed must be a non-negative integer.'),
  ],
  validateMiddleware,
  submitChallenge,
);

export default router;
