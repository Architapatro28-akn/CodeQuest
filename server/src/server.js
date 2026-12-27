import app from './app.js';
import { pool, testDbConnection } from './config/db.js';
import { env } from './config/env.js';

async function startServer() {
  try {
    await testDbConnection();
    console.log(`[CodeQuest] Connected to MySQL (${env.db.name} on ${env.db.host}:${env.db.port})`);

    const server = app.listen(env.port, () => {
      console.log(`[CodeQuest] API server listening on http://localhost:${env.port}`);
      console.log(`[CodeQuest] Health check: http://localhost:${env.port}/api/health`);
    });

    const shutdown = async (signal) => {
      console.log(`\n[CodeQuest] Received ${signal}. Closing server...`);
      server.close(async () => {
        await pool.end();
        console.log('[CodeQuest] Database pool closed. Bye!');
        process.exit(0);
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (err) {
    console.error('[CodeQuest] Failed to start server:', err.message);
    process.exit(1);
  }
}

startServer();
