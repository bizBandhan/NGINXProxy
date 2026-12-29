import { createClient } from 'redis';
import { config } from '../config.js';
import { logger } from '../utils/logger.js';

export const redis = createClient({
  socket: {
    host: config.redis.host,
    port: config.redis.port,
  },
  password: config.redis.password || undefined,
});

redis.on('error', (err) => {
  logger.error('Redis error', err);
});

export async function connectRedis() {
  try {
    await redis.connect();
    logger.info('Redis connected successfully');
  } catch (error) {
    logger.error('Failed to connect to Redis', error);
    throw error;
  }
}
