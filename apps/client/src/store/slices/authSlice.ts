import { createSlice } from '@reduxjs/toolkit';
import type { User } from '@simotion/shared';
import { authApi } from '../../services/api/authApi';

interface AuthState {
  user: User | null;
  status: 'checking' | 'authenticated' | 'unauthenticated' | 'blocked' | 'error';
}

const initialState: AuthState = {
  user: null,
  status: 'checking',
};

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
        const user = action.payload.data;

        state.user = user.isBlocked ? null : user;
        state.status = user.isBlocked ? 'blocked' : 'authenticated';
      })
      .addMatcher(authApi.endpoints.getCurrentUser.matchRejected, (state, action) => {
        if (action.meta.condition) return;

        state.user = null;

        const error = action.payload;
        const data = error && 'data' in error ? error.data : undefined;

        if (data && typeof data === 'object' && 'code' in data && data.code === 'USER_BLOCKED') {
          state.status = 'blocked';
        } else if (error?.status === 401) {
          state.status = 'unauthenticated';
        } else {
          state.status = 'error';
        }
      })
      .addMatcher(authApi.endpoints.login.matchFulfilled, (state, action) => {
        const user = action.payload.data.user;

        state.user = user.isBlocked ? null : user;
        state.status = user.isBlocked ? 'blocked' : 'authenticated';
      })
      .addMatcher(authApi.endpoints.logout.matchFulfilled, (state) => {
        state.user = null;
        state.status = 'unauthenticated';
      });
  },
});

export default authSlice.reducer;
