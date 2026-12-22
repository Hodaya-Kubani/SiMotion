// הקריאות לשרת שקשורות למשתמש: התחברות, התנתקות וקבלת המשתמש הנוכחי
import type { ApiResponse, LoginInput, LoginResponse, User } from '@simotion/shared';

import { baseApi } from './baseApi';

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // התחברות עם אימייל וסיסמה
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

export const { useLoginMutation, useLogoutMutation, useGetCurrentUserQuery } = authApi;
