import type { ApiErrorCode } from "../enums/api-error-code.enum.js";

export interface ApiResponse<T> {
  success: true;
  data: T;
  timestamp: string;
}

export interface ApiErrorDetail {
  field?: string;
  message: string;
}

export interface ApiErrorResponse {
  success: false;
  code: ApiErrorCode;
  message: string;
  timestamp: string;
  errors?: ApiErrorDetail[];
}

export type ApiResult<T> =
  | ApiResponse<T>
  | ApiErrorResponse;