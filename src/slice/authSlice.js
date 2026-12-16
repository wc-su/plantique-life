import { adminAuthApi, authApi } from '@/api';
import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import { hideLoading, showLoading } from './loadingSlice';

export const login = createAsyncThunk('auth/login', async ({ username, password }, { dispatch, rejectWithValue }) => {
  dispatch(showLoading());
  try {
    const [apiRes, supaRes] = await Promise.allSettled([
      authApi.login({ username, password }),
      adminAuthApi.login({ email: username, password }),
    ]);
    const apiOk = apiRes.status === 'fulfilled' && apiRes.value?.success;
    const supaOk = supaRes.status === 'fulfilled';

    if (apiOk && supaOk) {
      const isAdmin = await adminAuthApi.isAdmin();
      if (isAdmin) {
        // 名稱只用來顯示，查不到不影響登入
        const name = await adminAuthApi
          .getName(supaRes.value.user.id)
          .then(data => data.name)
          .catch(() => null);
        return { ...apiRes.value, name }; // { success, token, expired, name }
      }

      await adminAuthApi.logout();
      return rejectWithValue('沒有管理員權限');
    }

    // 只有 Supabase(adminAuthApi) 成功，把 Supabase 登出
    if (supaOk) await adminAuthApi.logout();
    // 只有 authApi 成功，token 還沒存進 cookie，不須做處理
    return rejectWithValue('登入失敗');
  } catch {
    // 查詢身分失敗時，Supabase 已經是登入狀態，要登出
    await adminAuthApi.logout().catch(() => {});
    return rejectWithValue('登入失敗');
  } finally {
    dispatch(hideLoading());
  }
});

export const checkAuth = createAsyncThunk('auth/checkAuth', async (_, { dispatch, rejectWithValue }) => {
  dispatch(showLoading());
  try {
    const [apiRes, { session }] = await Promise.all([authApi.check(), adminAuthApi.check()]);
    if (!session) return { success: false };

    const isAdmin = await adminAuthApi.isAdmin();
    if (!isAdmin) {
      await adminAuthApi.logout();
      return { success: false };
    }

    const name = await adminAuthApi
      .getName(session.user.id)
      .then(data => data.name)
      .catch(() => null);

    return { ...apiRes, name };
  } catch {
    return rejectWithValue('驗證失敗');
  } finally {
    dispatch(hideLoading());
  }
});

export const logout = createAsyncThunk('auth/logout', async (_, { dispatch, rejectWithValue }) => {
  dispatch(showLoading());
  try {
    const [apiRes, supaRes] = await Promise.allSettled([authApi.logout(), adminAuthApi.logout()]);
    if (apiRes.status === 'rejected' || supaRes.status === 'rejected') {
      return rejectWithValue('登出失敗');
    }
    return apiRes.value;
  } catch {
    return rejectWithValue('登出失敗');
  } finally {
    dispatch(hideLoading());
  }
});

export const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuth: false,
    authChecked: false,
    isLoggingOut: false,
    user: null,
  },
  reducers: {
    setIsAuth(state, { payload }) {
      state.isAuth = payload;
    },
    setAuthChecked(state, { payload }) {
      state.authChecked = payload;
    },
  },
  extraReducers: builder => {
    builder.addCase(logout.pending, state => {
      state.isLoggingOut = true;
    });

    builder.addCase(logout.fulfilled, state => {
      state.isAuth = false;
      state.authChecked = true;
      state.isLoggingOut = false;
      state.user = null;
    });

    builder.addCase(logout.rejected, state => {
      state.isLoggingOut = false;
    });

    builder.addMatcher(isAnyOf(login.fulfilled, checkAuth.fulfilled), (state, { payload }) => {
      state.isAuth = !!payload?.success;
      state.authChecked = true;
      state.user = payload?.success ? { name: payload.name } : null;
    });

    builder.addMatcher(isAnyOf(login.rejected, checkAuth.rejected), state => {
      state.isAuth = false;
      state.authChecked = true;
      state.user = null;
    });
  },
});

export default authSlice.reducer;
export const { setIsAuth, setAuthChecked } = authSlice.actions;
