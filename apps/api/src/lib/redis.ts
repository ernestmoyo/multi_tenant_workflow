import Redis from 'ioredis';

import { config } from '../config/index.js';
import { logger } from './logger.js';

let redisClient: Redis | null = null;
let redisAvailable = false;

export function getRedis(): Redis | null {
  if (!redisAvailable) return null;
  return redisClient;
}

export async function tryConnectRedis(): Promise<boolean> {
  try {
    redisClient = new Redis(config.REDIS_URL, {
      maxRetriesPerRequest: 1,
      retryStrategy(times) {
        if (times > 1) return null; // stop retrying after 1 attempt
        return 200;
      },
      lazyConnect: true,
      connectTimeout: 3000,
    });

    redisClient.on('error', () => {
      // Suppress repeated error logs
    });

    await redisClient.connect();
    redisAvailable = true;
    logger.info('Redis connected');
    return true;
  } catch {
    logger.warn('Redis not available — running without cache/queue features');
    if (redisClient) {
      redisClient.disconnect();
      redisClient = null;
    }
    return false;
  }
}
