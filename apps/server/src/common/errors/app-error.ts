import type { ApiErrorDetail } from '@simotion/shared';

export class AppError extends Error {
  public readonly statusCode: number;
  public readonly code: string;
  public readonly errors?: ApiErrorDetail[];

  constructor(
    message: string,
    options: {
      statusCode: number;
      code: string;
      errors?: ApiErrorDetail[];
    },
  ) {
    super(message);

    this.name = 'AppError';
    this.statusCode = options.statusCode;
    this.code = options.code;
    this.errors = options.errors;
  }
}