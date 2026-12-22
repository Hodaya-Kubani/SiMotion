import { ApiErrorCode, type ApiErrorDetail } from '@simotion/shared';

/**
 * Base class for application-specific server errors.
 * Provides an HTTP status code, a shared API error code,
 * and optional error details for centralized error handling.
 */

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: ApiErrorCode;
  public readonly errors?: ApiErrorDetail[];

  /**
   * Creates an application error.
   *
   * @param message - Human-readable error description.
   * @param options - HTTP status code, API error code, and optional error details.
   */
  constructor(
    message: string,
    options: {
      statusCode: number;
      code: ApiErrorCode;
      errors?: ApiErrorDetail[];
    },
  ) {
    super(message);

    this.name = new.target.name;
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.errors = options.errors;

    Error.captureStackTrace(this, new.target);
  }
}

/**
 * Represents a request for a resource that does not exist.
 * Corresponds to HTTP status 404.
 */
export class NotFoundError extends AppError {
  /**
   * @param message - Description of the missing resource.
   * @param code - API error code identifying the missing resource.
   * @param errors - Optional additional error details.
   */
  constructor(
    message = 'Resource not found',
    code: ApiErrorCode = ApiErrorCode.NOT_FOUND,
    errors?: ApiErrorDetail[],
  ) {
    super(message, {
      statusCode: 404,
      code,
      errors,
    });
  }
}

/**
 * Represents a request that the user is not permitted to perform.
 * Corresponds to HTTP status 403.
 */
export class ForbiddenError extends AppError {
  /**
   * @param message - Description of the access restriction.
   * @param code - API error code identifying the restriction.
   * @param errors - Optional additional error details.
   */
  constructor(
    message = 'Forbidden',
    code: ApiErrorCode = ApiErrorCode.FORBIDDEN,
    errors?: ApiErrorDetail[],
  ) {
    super(message, {
      statusCode: 403,
      code,
      errors,
    });
  }
}

/**
 * Represents input that fails validation requirements.
 * Corresponds to HTTP status 422.
 */
export class ValidationError extends AppError {
  /**
   * @param message - General validation error description.
   * @param errors - Optional field-level validation details.
   * @param code - API error code identifying the validation failure.
   */
  constructor(
    message = 'Validation failed',
    errors?: ApiErrorDetail[],
    code: ApiErrorCode = ApiErrorCode.VALIDATION_ERROR,
  ) {
    super(message, {
      statusCode: 422,
      code,
      errors,
    });
  }
}
