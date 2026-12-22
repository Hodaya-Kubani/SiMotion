// הקריאות לשרת שקשורות למשתמש: הרשמה, התחברות, התנתקות וקבלת המשתמש הנוכחי
import type {
  ApiResponse,
  LoginInput,
  LoginResponse,
  RegisterInput,
  RegisterResponse,
  User,
} from '@simotion/shared';

import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // הרשמה של משתמש חדש, שממתין אחריה לאישור של מנהל
    register: builder.mutation<ApiResponse<RegisterResponse>, RegisterInput>({
      query: (data) => ({
        url: '/auth/register',
        method: 'POST',
        body: data,
      }),
    }),

    // התחברות עם שם משתמש או אימייל, וסיסמה
    login: builder.mutation<ApiResponse<LoginResponse>, LoginInput>({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: (result) => (result ? ['Auth'] : []),
    }),

    // התנתקות מהמערכת
    logout: builder.mutation<ApiResponse<null>, void>({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: (result) => (result ? ['Auth'] : []),
    }),

    // קבלת פרטי המשתמש שמחובר כרגע
    getCurrentUser: builder.query<ApiResponse<User>, void>({
      query: () => '/auth/me',
      providesTags: ['Auth'],
    }),
  }),
});

export const {
  useRegisterMutation,
  useLoginMutation,
  useLogoutMutation,
  useGetCurrentUserQuery,
} = authApi;
