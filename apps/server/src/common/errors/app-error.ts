export interface ApiErrorDetail {
    field?: string;
    message: string;
}

export class AppError extends Error {
    public readonly statusCode: number;
    public readonly code: string;
    public readonly errors?: ApiErrorDetail[];
    public readonly isOperational: boolean;

    constructor(
        message: string,
        options?: {
            statusCode?: number;
            code?: string;
            errors?: ApiErrorDetail[];
            isOperational?: boolean;
        }
    ) {
        super(message);
        this.name = new.target.name;
        this.statusCode = options?.statusCode ?? 500;
        this.code = options?.code ?? "INTERNAL_SERVER_ERROR";
        this.errors = options?.errors;
        this.isOperational = options?.isOperational ?? true;
        Error.captureStackTrace(this, new.target);
    }
}

export class NotFoundError extends AppError {
    constructor(message = "Resource not found", code = "NOT_FOUND", errors?: ApiErrorDetail[]) {
        super(message, { statusCode: 404, code, errors, isOperational: true });
    }
}

export class ForbiddenError extends AppError {
    constructor(message = "Forbidden", code = "FORBIDDEN", errors?: ApiErrorDetail[]) {
        super(message, { statusCode: 403, code, errors, isOperational: true });
    }
}

export class ValidationError extends AppError {
    constructor(message = "Validation failed", errors?: ApiErrorDetail[], code = "VALIDATION_ERROR") {
        super(message, { statusCode: 422, code, errors, isOperational: true });
    }
}