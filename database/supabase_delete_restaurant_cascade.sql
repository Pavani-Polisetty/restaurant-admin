-- Run this in Supabase SQL Editor to fix restaurant delete.
-- This function does cascade delete server-side (bypasses RLS).

CREATE OR REPLACE FUNCTION delete_restaurant_cascade(p_restaurant_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- 1. Delete addons (via menu_items of this restaurant)
  DELETE FROM addons
  WHERE menu_item_id IN (SELECT id FROM menu_items WHERE restaurant_id = p_restaurant_id);

  -- 2. Delete order_items, delivery_partner_earnings, payment_transactions (via orders of this restaurant)
  DELETE FROM order_items
  WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id = p_restaurant_id);
  DELETE FROM delivery_partner_earnings
  WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id = p_restaurant_id);
  DELETE FROM payment_transactions
  WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id = p_restaurant_id);

  -- 3. Delete menu_items, offers, orders
  DELETE FROM menu_items WHERE restaurant_id = p_restaurant_id;
  DELETE FROM offers WHERE restaurant_id = p_restaurant_id;
  DELETE FROM orders WHERE restaurant_id = p_restaurant_id;

  -- 4. Delete restaurant
  DELETE FROM restaurants WHERE id = p_restaurant_id;
END;
$$;

GRANT EXECUTE ON FUNCTION delete_restaurant_cascade(uuid) TO anon;

-- If restaurants.id is integer/bigint, run this instead (replace the uuid function above):
-- CREATE OR REPLACE FUNCTION delete_restaurant_cascade(p_restaurant_id bigint)
-- RETURNS void LANGUAGE plpgsql SECURITY DEFINER AS $$
-- BEGIN
--   DELETE FROM addons WHERE menu_item_id IN (SELECT id FROM menu_items WHERE restaurant_id = p_restaurant_id);
--   DELETE FROM order_items WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id = p_restaurant_id);
--   DELETE FROM delivery_partner_earnings WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id = p_restaurant_id);
--   DELETE FROM payment_transactions WHERE order_id IN (SELECT id FROM orders WHERE restaurant_id = p_restaurant_id);
--   DELETE FROM menu_items WHERE restaurant_id = p_restaurant_id;
--   DELETE FROM offers WHERE restaurant_id = p_restaurant_id;
--   DELETE FROM orders WHERE restaurant_id = p_restaurant_id;
--   DELETE FROM restaurants WHERE id = p_restaurant_id;
-- END; $$;
-- GRANT EXECUTE ON FUNCTION delete_restaurant_cascade(bigint) TO anon;
