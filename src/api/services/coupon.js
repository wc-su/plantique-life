import { supabaseAdmin } from '../clients/adminClient';
import { supabaseGuest } from '../clients/guestClient';

const COUPONS = 'coupons';
const COUPONS_PER_PAGE = 10;

// 查某一頁的優惠券，連同總筆數
const queryCouponsPage = page => {
  const from = (page - 1) * COUPONS_PER_PAGE;
  const to = from + COUPONS_PER_PAGE - 1;

  return supabaseAdmin
    .from(COUPONS)
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .order('id') // 建立時間相同時，用 id 固定順序
    .range(from, to);
};

// 組成優惠券列表、分頁元件使用的 { coupons, pagination }
const toCouponsResult = (result, page) => ({
  coupons: result.data,
  pagination: { current_page: page, total_pages: Math.ceil(result.count / COUPONS_PER_PAGE) },
});

export const guestCouponApi = {
  applyCoupon: async ({ code }) => {
    const { data, error } = await supabaseGuest.rpc('apply_coupon', { p_code: code });
    if (error) throw error;
    return data;
  },
  deleteCartCoupon: async userId => {
    const { error } = await supabaseGuest.from('cart_coupons').delete().eq('user_id', userId);
    if (error) throw error;
    return true;
  },
};

export const adminCouponApi = {
  getCoupons: async (page = 1) => {
    const result = await queryCouponsPage(page);
    // 超過範圍：起點大於總筆數會回傳 PGRST103；剛好等於總筆數會回傳空陣列
    const isOutOfRange =
      result.error?.code === 'PGRST103' || (!result.error && result.data.length === 0 && result.count > 0);
    if (!isOutOfRange) {
      if (result.error) throw result.error;
      return toCouponsResult(result, page);
    }

    // 頁數超過範圍：查總筆數，改查最後一頁
    const { count, error } = await supabaseAdmin.from(COUPONS).select('*', { count: 'exact', head: true });
    if (error) throw error;

    const lastPage = Math.max(1, Math.ceil(count / COUPONS_PER_PAGE));
    const lastResult = await queryCouponsPage(lastPage);
    if (lastResult.error) throw lastResult.error;
    return toCouponsResult(lastResult, lastPage);
  },
  createCoupon: async ({ code, title, percent, due_date, is_enabled }) => {
    const { data, error } = await supabaseAdmin
      .from(COUPONS)
      .insert({ code, title, percent, due_date, is_enabled })
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  updateCoupon: async (id, { code, title, percent, due_date, is_enabled }) => {
    const { data, error } = await supabaseAdmin
      .from(COUPONS)
      .update({ code, title, percent, due_date, is_enabled })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  deleteCoupon: async id => {
    const { data, error } = await supabaseAdmin.from(COUPONS).delete().eq('id', id).select().single();
    if (error) throw error;
    return data;
  },
};
