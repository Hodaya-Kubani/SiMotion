import { randomUUID } from 'node:crypto';
import pino from 'pino';
import { pinoHttp } from 'pino-http';

import { env } from '../../config/env.js';

/**
 * Field names containing sensitive information that must be redacted
 * from structured logs to prevent exposure of credentials,
 * authentication tokens, and other confidential data.
 */
const sensitiveFields = [
  'password',
  'passwordHash',
  'token',
  'accessToken',
  'refreshToken',
  'jwt',
  'cookie',
  'cookies',
  'authorization',
  'apiKey',
  'api_key',
];

/**
 * Application logger for structured server events and errors.
 * Applies sensitive field redaction and environment-specific
 * logging configuration.
 */
export const logger = pino({
  level: env.LOG_LEVEL,

  redact: {
    paths: sensitiveFields.flatMap(
      (field) => [field, `*.${field}`],
    ),
    censor: '[REDACTED]',
  },

  transport:
    env.NODE_ENV === 'development'
      ? {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:standard',
          },
        }
      : undefined,
});

/**
 * HTTP logging middleware that assigns unique request identifiers,
 * records request and response metadata, and determines log severity
 * based on the response status and request errors.
 */
export const httpLogger = pinoHttp({
  logger,

  genReqId: (_req, res) => {
    const requestId = randomUUID();

    res.setHeader('x-request-id', requestId);

    return requestId;
  },

  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method,
        path: req.url?.split('?')[0],
      };
    },

    res(res) {
      return {
        statusCode: res.statusCode,
      };
    },

    err(err) {
      return {
        type: err.type,
      };
    },
  },

  customLogLevel(_req, res, err) {
    if (err || res.statusCode >= 500) return 'error';

    if (res.statusCode >= 400) return 'warn';

    return 'info';
  },
});