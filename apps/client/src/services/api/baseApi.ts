// הבסיס לכל הקריאות לשרת: כתובת השרת, שליחת העוגיות עם כל בקשה, וזיהוי משתמש שאיבד את הגישה
import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from '@reduxjs/toolkit/query/react';
import { ApiErrorCode } from '@simotion/shared';

// שגיאות שאומרות שהמשתמש כבר לא מחובר, או שהחשבון שלו כבר לא מאושר
const ACCESS_LOST_CODES: unknown[] = [
  ApiErrorCode.ACCOUNT_REJECTED,
  ApiErrorCode.ACCOUNT_PENDING,
  ApiErrorCode.UNAUTHENTICATED,
  ApiErrorCode.TOKEN_EXPIRED,
];

const rawBaseQuery = fetchBaseQuery({
  baseUrl: import.meta.env.VITE_API_URL,
  credentials: 'include',
  // השרת דוחה כל בקשה שמשנה מידע אם הכותרת הזו חסרה
  headers: { 'X-CSRF-Protection': '1' },
});

// אם המשתמש נחסם או שההתחברות פגה באמצע העבודה, בודק שוב מי מחובר
// הבדיקה מעדכנת את מצב ההתחברות, והמשתמש עובר למסך הכניסה עם ההודעה המתאימה
const baseQuery: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);

  const url = typeof args === 'string' ? args : args.url;
  const data = result.error?.data;

  // קריאות ההתחברות עצמן מטפלות בשגיאות שלהן, ובדיקה חוזרת שלהן הייתה יוצרת לולאה
  if (
    !url.startsWith('/auth/') &&
    data &&
    typeof data === 'object' &&
    'code' in data &&
    ACCESS_LOST_CODES.includes(data.code)
  ) {
    api.dispatch(baseApi.util.invalidateTags(['Auth']));
  }

  return result;
};

export const baseApi = createApi({
  reducerPath: 'api',
  baseQuery,
  tagTypes: ['Auth', 'Scenario', 'User'],
  endpoints: () => ({}),
});
