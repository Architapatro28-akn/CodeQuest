import { Router } from 'express';
import { param } from 'express-validator';
import { completeLesson, getLessonById } from '../controllers/lessonController.js';
import { requireAuth } from '../middleware/authMiddleware.js';
import { validateMiddleware } from '../middleware/validateMiddleware.js';

const router = Router();

const lessonIdValidation = [
  param('id').isInt({ min: 1 }).withMessage('Lesson ID must be a positive integer.'),
];

router.get('/:id', requireAuth, lessonIdValidation, validateMiddleware, getLessonById);
router.post('/:id/complete', requireAuth, lessonIdValidation, validateMiddleware, completeLesson);

export default router;
