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
  code: string;
  message: string;
  timestamp: string;
  errors?: ApiErrorDetail[];
}

export type ApiResult<T> =
  | ApiResponse<T>
  | ApiErrorResponse;