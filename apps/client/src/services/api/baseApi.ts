// הבסיס לכל הקריאות לשרת: כתובת השרת ושליחת העוגיות עם כל בקשה
import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL,
    credentials: 'include',
  }),
  tagTypes: ['Auth', 'Scenario', 'User'],
  endpoints: () => ({}),
});
