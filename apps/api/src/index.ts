import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { config } from './config.js';
import { logger } from './utils/logger.js';
import { db } from './database/index.js';
import { redis } from './database/redis.js';
import { authRoutes } from './routes/auth.js';
import { proxyHostRoutes } from './routes/proxy-hosts.js';
import { certificateRoutes } from './routes/certificates.js';
import { oidcRoutes } from './routes/oidc.js';
import { userRoutes } from './routes/users.js';
import { statsRoutes } from './routes/stats.js';
import { errorHandler } from './middleware/error-handler.js';
import { authMiddleware } from './middleware/auth.js';

const app = express();

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Health check
app.get('/health', async (req, res) => {
  try {
    await db.query('SELECT 1');
    await redis.ping();
    res.json({ status: 'healthy', timestamp: new Date().toISOString() });
  } catch (error) {
    res.status(503).json({ status: 'unhealthy', error: error.message });
  }
});

// Public routes
app.use('/api/auth', authRoutes);

// Protected routes
app.use('/api/proxy-hosts', authMiddleware, proxyHostRoutes);
app.use('/api/certificates', authMiddleware, certificateRoutes);
app.use('/api/oidc', authMiddleware, oidcRoutes);
app.use('/api/users', authMiddleware, userRoutes);
app.use('/api/stats', authMiddleware, statsRoutes);

// Error handler
app.use(errorHandler);

// Start server
const PORT = config.port || 3000;

app.listen(PORT, () => {
  logger.info(`ProxyGuard API server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  logger.info('SIGTERM received, shutting down gracefully');
  await db.end();
  await redis.quit();
  process.exit(0);
});
