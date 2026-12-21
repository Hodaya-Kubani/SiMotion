import type { NextFunction, Request, Response } from 'express';
import type { ApiErrorResponse, ApiErrorCode } from '@simotion/shared';
import { ZodError } from 'zod';
import { ApiErrorCode } from '@simotion/shared';
import { AppError } from '../common/errors/app-error.js';
import { logger } from '../common/logger/logger.js';

export function notFoundMiddleware(): never {
  throw new AppError('Route not found', {
    statusCode: 404,
    code: ApiErrorCode.NOT_FOUND,
  });
}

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

  if (
    err instanceof AppError &&
    err.statusCode >= 400 &&
    err.statusCode < 500
  ) {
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
      body.code = ApiErrorCode.PAYLOAD_TOO_LARGE ;
      body.message = 'Request payload exceeds size limit';
    }
  }

  if (statusCode >= 500) {
    logger.error(
      {
        requestId: req.id,
        statusCode,
        code: body.code,
      },
      'Request failed',
    );
  }

  res.status(statusCode).json(body);
}