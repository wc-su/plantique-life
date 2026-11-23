import { supabaseAdmin } from '../clients/adminClient';
import { supabaseGuest } from '../clients/guestClient';

const ORDERS = 'orders';
const ORDERS_PER_PAGE = 10;

// 查某一頁的訂單，連同總筆數（前台）
const queryOrdersPage = ({ userId, page = 1 }) => {
  const from = (page - 1) * ORDERS_PER_PAGE;
  const to = from + ORDERS_PER_PAGE - 1;

  return supabaseGuest
    .from(ORDERS)
    .select('*', { count: 'exact' })
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(from, to);
};
// 查某一頁的訂單，連同總筆數（後台）
const queryAdminOrdersPage = ({ page = 1 }) => {
  const from = (page - 1) * ORDERS_PER_PAGE;
  const to = from + ORDERS_PER_PAGE - 1;

  return supabaseAdmin
    .from(ORDERS)
    .select('*, order_items(*)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);
};
// 組成訂單列表、分頁元件使用的 { orders, pagination }
const toOrdersResult = (result, page) => {
  return {
    orders: result.data,
    pagination: { current_page: page, total_pages: Math.ceil(result.count / ORDERS_PER_PAGE) },
  };
};

export const guestOrderApi = {
  // 建立訂單
  createOrder: async ({ order, products }) => {
    const { data, error } = await supabaseGuest.rpc('create_order', { p_order: order, p_products: products });
    if (error) throw error;
    return data;
  },
  // 取得所有訂單
  fetchOrders: async ({ userId, page = 1 }) => {
    const result = await queryOrdersPage({ userId, page });
    // 超過範圍有兩種情況：
    // 1. 起點大於總筆數：會回傳錯誤 PGRST103
    // 2. 起點剛好等於總筆數（例如剛好 10 筆時查 page=2）：不會報錯，會回傳空陣列
    const isOutOfRange =
      result.error?.code === 'PGRST103' || (!result.error && result.data.length === 0 && result.count > 0);
    if (!isOutOfRange) {
      if (result.error) throw result.error;
      return toOrdersResult(result, page);
    }

    // 頁數超過範圍：查總筆數，改查最後一頁
    const { count, error } = await supabaseGuest
      .from(ORDERS)
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId);
    if (error) throw error;

    const lastPage = Math.max(1, Math.ceil(count / ORDERS_PER_PAGE));
    const lastResult = await queryOrdersPage({ userId, page: lastPage });
    if (lastResult.error) throw lastResult.error;
    return toOrdersResult(lastResult, lastPage);
  },
  // 取得指定 ID 訂單
  fetchOrderById: async (userId, orderId) => {
    const { data, error } = await supabaseGuest
      .from(ORDERS)
      .select('*, order_items(*)')
      .eq('id', orderId)
      .eq('user_id', userId)
      .order('title', { referencedTable: 'order_items' })
      .maybeSingle();
    if (error) throw error;
    return data;
  },
};

export const adminOrderApi = {
  // 取得訂單列表
  fetchOrders: async (page = 1) => {
    const result = await queryAdminOrdersPage({ page });
    // 超過範圍：起點大於總筆數會回傳 PGRST103；剛好等於總筆數會回傳空陣列
    const isOutOfRange =
      result.error?.code === 'PGRST103' || (!result.error && result.data.length === 0 && result.count > 0);
    if (!isOutOfRange) {
      if (result.error) throw result.error;
      return toOrdersResult(result, page);
    }

    // 頁數超過範圍：查總筆數，改查最後一頁
    const { count, error } = await supabaseAdmin.from(ORDERS).select('*', { count: 'exact', head: true });
    if (error) throw error;

    const lastPage = Math.max(1, Math.ceil(count / ORDERS_PER_PAGE));
    const lastResult = await queryAdminOrdersPage({ page: lastPage });
    if (lastResult.error) throw lastResult.error;
    return toOrdersResult(lastResult, lastPage);
  },
  // 更新訂單資訊
  updateOrder: async (id, { recipient_name, recipient_address, is_paid, paid_at }) => {
    const { data, error } = await supabaseAdmin
      .from(ORDERS)
      .update({ recipient_name, recipient_address, is_paid, paid_at })
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data;
  },
  // 刪除訂單
  deleteOrder: async id => {
    const { data, error } = await supabaseAdmin.from(ORDERS).delete().eq('id', id).select().single();
    if (error) throw error;
    return data;
  },
  // 刪除全部訂單
  deleteOrders: async () => {
    const { data, error } = await supabaseAdmin.from(ORDERS).delete().not('id', 'is', null).select();
    if (error) throw error;
    return data;
  },
};
