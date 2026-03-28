import { requireSupabase } from "../../database/supabaseClient";

export const getOrders = async (restaurantId, filterDate = null) => {
  const supabase = requireSupabase();

  // Hint `!order_id` picks the FK from order_items.order_id -> orders.id when multiple relationships exist.
  let query = supabase.from("orders").select(`
      *,
      order_items!order_id(
        quantity,
        price,
        menu_items(
          name
        )
      )
    `);

  if (restaurantId) {
    query = query.eq("restaurant_id", restaurantId);
  }

  if (filterDate) {
    const startOfDay = `${filterDate}T00:00:00`;
    const endOfDay = `${filterDate}T23:59:59`;
    query = query.gte("created_at", startOfDay).lte("created_at", endOfDay);
  }

  const { data, error } = await query.order("created_at", { ascending: false });

  if (error) throw error;
  return data ?? [];
};

export const getNewOrdersCount = async () => {
  const supabase = requireSupabase();
  const { count, error } = await supabase
    .from("orders")
    .select("*", { count: "exact", head: true })
    .eq("status", "pending");

  if (error) throw error;
  return Number(count ?? 0);
};

export const updateOrderStatus = async (id, statusData) => {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("orders")
    .update(statusData)
    .eq("id", id)
    .select();

  if (error) throw error;
  return data;
};

export const subscribeToOrders = (restaurantId, callback) => {
  const supabase = requireSupabase();
  return supabase
    .channel(`orders-${restaurantId}`)
    .on(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "orders",
        filter: `restaurant_id=eq.${restaurantId}`,
      },
      callback,
    )
    .subscribe();
};

export const unsubscribeFromOrders = (channel) => {
  const supabase = requireSupabase();
  return supabase.removeChannel(channel);
};
