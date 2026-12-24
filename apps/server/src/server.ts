import { createServer } from 'node:http';

import { app } from './app.js';
import { env } from './config/env.js';
import {
  connectDatabase,
  disconnectDatabase,
} from './config/database.js';
import { logger } from './common/logger/logger.js';
import { userRepository } from './dal/repositories/user.repository.js';
import { scenarioRepository } from './dal/repositories/scenario.repository.js';
import { scenarioMembershipRepository } from './dal/repositories/scenario-membership.repository.js';

const server = createServer(app);

let isShuttingDown = false;


/**
 * Connects to the database, ensures all required indexes exist,
 * and starts the HTTP server.
 */
async function startServer(): Promise<void> {
  await connectDatabase();

  if (isShuttingDown) return;

  await userRepository.ensureIndexes();

  logger.info('User indexes ensured successfully');

  if (isShuttingDown) return;

  await scenarioRepository.ensureIndexes();

  logger.info('Scenario indexes ensured successfully');

  if (isShuttingDown) return;

  await scenarioMembershipRepository.ensureIndexes();

  logger.info('Scenario membership indexes ensured successfully');

  if (isShuttingDown) return;

  server.listen(env.PORT, () => {
    logger.info(`Server is running on port ${env.PORT}`);
  });
}


async function closeHttpServer(): Promise<void> {
  if (!server.listening) return;

  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });

  logger.info('HTTP server closed');
}


async function shutdown(exitCode: 0 | 1 = 0): Promise<void> {
  if (exitCode === 1) {
    process.exitCode = 1;
  }

  if (isShuttingDown) return;

  isShuttingDown = true;

  logger.info('Shutdown started');

  let cleanupFailed = false;

  const timeout = setTimeout(() => {
    logger.error('Shutdown timeout');
    process.exit(1);
  }, 10_000);

  timeout.unref();

  try {
    await startupPromise.catch(() => undefined);

    await closeHttpServer();
  } catch (error) {
    cleanupFailed = true;

    logger.error(
      { err: error },
      'Failed to close HTTP server',
    );
  }

  try {
    await disconnectDatabase();
  } catch (error) {
    cleanupFailed = true;

    logger.error(
      {
        errorName:
          error instanceof Error ? error.name : 'UnknownError',
      },
      'Failed to disconnect MongoDB',
    );
  }

  if (cleanupFailed) {
    process.exitCode = 1;
    logger.error('Shutdown completed with errors');
  } else {
    clearTimeout(timeout);
    logger.info('Shutdown completed');
  }
}

server.on('error', (error) => {
  logger.error({ err: error }, 'HTTP server error');

  void shutdown(1);
});


process.on('SIGINT', () => {
  void shutdown();
});

process.on('SIGTERM', () => {
  void shutdown();
});

const startupPromise = startServer();

void startupPromise.catch((error: unknown) => {
  logger.error(
    {
      errorName:
        error instanceof Error ? error.name : 'UnknownError',
    },
    'Failed to start server',
  );

  void shutdown(1);
});