import { createServer } from 'node:http';

import { app } from './app.js';
import { env } from './config/env.js';
import { logger } from './common/logger/logger.js';

const server = createServer(app);

server.on('error', (err) => {
  logger.error({ err }, 'HTTP server error');
  process.exit(1);
});

server.listen(env.PORT, () => {
  logger.info(`Server is running on port ${env.PORT}`);
});

let isShuttingDown = false;

function shutdown() {
  if (isShuttingDown) return;

  isShuttingDown = true;

  const timeout = setTimeout(() => {
    logger.error('Shutdown timeout');
    process.exit(1);
  }, 10_000);

  timeout.unref();

  server.close((err) => {
    clearTimeout(timeout);

    if (err) {
      logger.error({ err }, 'Failed to close server');
      process.exit(1);
    }

    logger.info('Server closed');
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);