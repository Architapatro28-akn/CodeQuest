import { Router } from 'express';
import { testDbConnection } from '../config/db.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import authRoutes from './authRoutes.js';
import challengeRoutes from './challengeRoutes.js';
import courseRoutes from './courseRoutes.js';
import lessonRoutes from './lessonRoutes.js';

const router = Router();

/**
 * Health check endpoint verifying both the Express server and MySQL pool.
 */
router.get(
  '/health',
  asyncHandler(async (_req, res) => {
    const dbOk = await testDbConnection();
    res.status(dbOk ? 200 : 503).json({
      success: dbOk,
      service: 'codequest-api',
      database: dbOk ? 'connected' : 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }),
);

router.use('/auth', authRoutes);
router.use('/courses', courseRoutes);
router.use('/lessons', lessonRoutes);
router.use('/challenges', challengeRoutes);

export default router;
