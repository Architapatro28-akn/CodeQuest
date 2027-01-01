import { Router } from 'express';
import { param } from 'express-validator';
import {
  enrollInCourse,
  getCourseBySlug,
  getCourses,
  getMyEnrolledCourses,
} from '../controllers/courseController.js';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.js';
import { validateMiddleware } from '../middleware/validateMiddleware.js';

const router = Router();

router.get('/', optionalAuth, getCourses);
// Keep /enrolled BEFORE /:slug so Express does not treat "enrolled" as a slug
router.get('/enrolled', requireAuth, getMyEnrolledCourses);
router.get('/:slug', optionalAuth, getCourseBySlug);
router.post(
  '/:id/enroll',
  requireAuth,
  [param('id').isInt({ min: 1 }).withMessage('Course ID must be a positive integer.')],
  validateMiddleware,
  enrollInCourse,
);

export default router;
