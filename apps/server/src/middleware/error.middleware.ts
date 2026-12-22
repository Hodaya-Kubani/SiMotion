import type { NextFunction, Request, Response } from 'express';
import { ApiErrorCode, type ApiErrorResponse } from '@simotion/shared';
import { ZodError } from 'zod';

import { AppError, NotFoundError } from '../common/errors/app-error.js';
import { logger } from '../common/logger/logger.js';

/**
 * Handles requests that do not match any registered route.
 *
 * @throws {NotFoundError} When the requested route does not exist.
 */
export function notFoundMiddleware(): never {
  throw new NotFoundError('Route not found');
}

/**
 * Provides centralized handling of errors that occur during HTTP requests.
 * Converts recognized errors into standardized API responses and logs
 * internal server failures without exposing sensitive implementation details.
 *
 * @param err - The error received from the application.
 * @param req - The incoming HTTP request.
 * @param res - The HTTP response used to return the error.
 * @param next - Delegates error handling if the response has already started.
 */
export function errorMiddleware(
  err: unknown,
  req: Request,
  res: Response,
  next: NextFunction,
): void {
  if (res.headersSent) {
    return next(err);
  }

  let statusCode = 500;

  const body: ApiErrorResponse = {
    success: false,
    code: ApiErrorCode.INTERNAL_SERVER_ERROR,
    message: 'Internal server error',
    timestamp: new Date().toISOString(),
  };

  if (err instanceof AppError && err.statusCode >= 400 && err.statusCode < 500) {
    statusCode = err.statusCode;
    body.code = err.code;
    body.message = err.message;
    body.errors = err.errors;
  } else if (err instanceof ZodError) {
    statusCode = 422;
    body.code = ApiErrorCode.VALIDATION_ERROR;
    body.message = 'Validation failed';

    body.errors = err.issues.map((issue) => ({
      field: issue.path.join('.') || undefined,
      message: issue.message,
    }));
  } else if (err instanceof Error && 'type' in err) {
    if (err.type === 'entity.parse.failed') {
      statusCode = 400;
      body.code = ApiErrorCode.BAD_REQUEST;
      body.message = 'Invalid JSON payload';
    } else if (err.type === 'entity.too.large') {
      statusCode = 413;
      body.code = ApiErrorCode.PAYLOAD_TOO_LARGE;
      body.message = 'Request payload exceeds size limit';
    }
  }

  if (statusCode >= 500) {
    logger.error(
      {
        requestId: req.id,
        statusCode,
        code: body.code,
        errorName: err instanceof Error ? err.name : 'UnknownError',
      },
      'Request failed',
    );
  }

  res.status(statusCode).json(body);
}
