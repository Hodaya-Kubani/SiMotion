// הקריאות לשרת שמיועדות למנהל המערכת: הצגת משתמשים ואישור או דחייה של חשבונות
import type { AccountStatus, ApiResponse, User } from '@simotion/shared';

import { baseApi } from './baseApi';

interface GetUsersQuery {
  status?: AccountStatus;
  page?: number;
  limit?: number;
}

interface UsersResponse extends ApiResponse<User[]> {
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

interface UpdateUserStatusRequest {
  id: string;
  accountStatus: AccountStatus.APPROVED | AccountStatus.REJECTED;
}

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // קבלת רשימת המשתמשים, עם אפשרות לסינון לפי סטטוס ולחלוקה לדפים
    getUsers: builder.query<UsersResponse, GetUsersQuery>({
      query: (params) => ({
        url: '/admin/users',
        params,
      }),
      providesTags: ['User'],
    }),

    // אישור או דחייה של חשבון משתמש
    updateUserStatus: builder.mutation<ApiResponse<User>, UpdateUserStatusRequest>({
      query: ({ id, accountStatus }) => ({
        url: `/admin/users/${id}/status`,
        method: 'PATCH',
        body: { accountStatus },
      }),
      invalidatesTags: (result) => (result ? ['User'] : []),
    }),
  }),
});

export const { useGetUsersQuery, useUpdateUserStatusMutation } = adminApi;
