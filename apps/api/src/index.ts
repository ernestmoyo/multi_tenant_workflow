import 'dotenv/config';

import { config } from './config/index.js';
import { logger } from './lib/logger.js';
import { prisma } from './lib/prisma.js';
import { tryConnectRedis } from './lib/redis.js';
import { createApp } from './app.js';

async function main() {
  // Connect to database
  await prisma.$connect();
  logger.info('Database connected');

  // Attempt Redis connection (non-blocking)
  await tryConnectRedis();

  // Create and start Express app
  const app = createApp();

  app.listen(config.PORT, () => {
    logger.info({ port: config.PORT, env: config.NODE_ENV }, 'GateKeeper API server started');
  });
}

main().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
