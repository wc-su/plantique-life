import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import { adminCouponApi } from '../../api';
import { hideLoading, showLoading } from '../loadingSlice';

export const fetchCoupons = createAsyncThunk(
  'coupon/fetchCoupons',
  async ({ page = 1 } = {}, { dispatch, rejectWithValue }) => {
    dispatch(showLoading());
    try {
      const res = await adminCouponApi.getCoupons(page);
      return res;
    } catch (err) {
      return rejectWithValue({ code: err.code, message: err.message });
    } finally {
      dispatch(hideLoading());
    }
  },
);

export const createCoupon = createAsyncThunk('coupon/createCoupon', async (data, { dispatch, rejectWithValue }) => {
  dispatch(showLoading());
  try {
    const res = await adminCouponApi.createCoupon(data);
    return res;
  } catch (err) {
    return rejectWithValue({ code: err.code, message: err.message });
  } finally {
    dispatch(hideLoading());
  }
});

export const updateCoupon = createAsyncThunk(
  'coupon/updateCoupon',
  async ({ id, data }, { dispatch, rejectWithValue }) => {
    dispatch(showLoading());
    try {
      const res = await adminCouponApi.updateCoupon(id, data);
      return res;
    } catch (err) {
      return rejectWithValue({ code: err.code, message: err.message });
    } finally {
      dispatch(hideLoading());
    }
  },
);

export const deleteCoupon = createAsyncThunk('coupon/deleteCoupon', async (id, { dispatch, rejectWithValue }) => {
  dispatch(showLoading());
  try {
    const res = await adminCouponApi.deleteCoupon(id);
    return res;
  } catch (err) {
    return rejectWithValue({ code: err.code, message: err.message });
  } finally {
    dispatch(hideLoading());
  }
});

// --- Slice ---
const adminCouponSlice = createSlice({
  name: 'coupon',

  initialState: {
    coupons: [],
    pagination: {},
  },

  reducers: {},

  extraReducers: builder => {
    builder

      // fetch
      .addCase(fetchCoupons.fulfilled, (state, action) => {
        state.coupons = action.payload?.coupons || [];
        state.pagination = action.payload?.pagination || {};
      });
  },
});

export default adminCouponSlice.reducer;
