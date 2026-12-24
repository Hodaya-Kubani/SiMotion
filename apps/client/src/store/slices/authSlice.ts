// שומר את מצב ההתחברות: מי המשתמש, והאם הוא מחובר, ממתין לאישור או נדחה
import { createSlice } from '@reduxjs/toolkit';
import {
  AccountStatus,
  ApiErrorCode,
  type User,
} from '@simotion/shared';
import { authApi } from '../../services/api/authApi';

interface AuthState {
  user: User | null;
  status:
    | 'checking'
    | 'authenticated'
    | 'unauthenticated'
    | 'pending'
    | 'rejected'
    | 'error';
}

const initialState: AuthState = {
  user: null,
  status: 'checking',
};

// מעדכן את מצב ההתחברות לפי סטטוס החשבון של המשתמש
function updateAuthState(state: AuthState, user: User) {
  state.user = null;

  switch (user.accountStatus) {
    case AccountStatus.APPROVED:
      state.user = user;
      state.status = 'authenticated';
      break;

    case AccountStatus.PENDING:
      state.status = 'pending';
      break;

    case AccountStatus.REJECTED:
      state.status = 'rejected';
      break;

    default:
      state.status = 'error';
  }
}

// מעדכן את המצב אוטומטית לפי תשובות השרת לבדיקת המשתמש, להתחברות ולהתנתקות
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addMatcher(authApi.endpoints.getCurrentUser.matchPending, (state) => {
        state.status = 'checking';
      })
      .addMatcher(authApi.endpoints.getCurrentUser.matchFulfilled, (state, action) => {
        updateAuthState(state, action.payload.data);
      })
      .addMatcher(authApi.endpoints.getCurrentUser.matchRejected, (state, action) => {
        if (action.meta.condition) return;

        const error = action.payload;
        const data = error && 'data' in error ? error.data : undefined;

        const code =
          data && typeof data === 'object' && 'code' in data
            ? data.code
            : undefined;

        switch (code) {
          case ApiErrorCode.ACCOUNT_PENDING:
            state.status = 'pending';
            break;

          case ApiErrorCode.ACCOUNT_REJECTED:
            state.status = 'rejected';
            break;

          case ApiErrorCode.UNAUTHENTICATED:
          case ApiErrorCode.TOKEN_EXPIRED:
            state.status = 'unauthenticated';
            break;

          default:
            state.status =
              error?.status === 401 ? 'unauthenticated' : 'error';
        }

        // בתקלה זמנית המשתמש נשאר מחובר, ורק תשובה ברורה מהשרת מנתקת אותו
        if (state.status !== 'error') state.user = null;
      })
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, action) => {
        updateAuthState(state, action.payload.data);
      })
      .addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
      });
  },
});

export default authSlice.reducer;