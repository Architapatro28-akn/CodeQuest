import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorMiddleware } from './middleware/errorMiddleware.js';
import { notFoundMiddleware } from './middleware/notFoundMiddleware.js';
import apiRoutes from './routes/index.js';

const app = express();

// Security headers
app.use(helmet());

// Allow requests from the React dev server (and configured frontend origin)
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  }),
);

// Parse JSON request bodies with a sensible size cap
app.use(express.json({ limit: '1mb' }));

// Gentle global rate limit (disabled during automated tests)
if (env.nodeEnv !== 'test') {
  app.use(
    '/api',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      max: 300,
      standardHeaders: true,
      legacyHeaders: false,
      message: {
        success: false,
        message: 'Too many requests. Please slow down and try again shortly.',
      },
    }),
  );
}

// Mount all REST API routes under /api
app.use('/api', apiRoutes);

// 404 & centralized error handler must always be registered last
app.use(notFoundMiddleware);
app.use(errorMiddleware);

export default app;
