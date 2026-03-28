-- Option A: Add ON DELETE CASCADE to foreign keys (simplest - run this in Supabase SQL Editor)
-- This makes the database auto-delete related rows when a restaurant is deleted.

-- Drop existing FKs and recreate with CASCADE (adjust if your constraint names differ)
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_restaurant_id_fkey;
ALTER TABLE orders ADD CONSTRAINT orders_restaurant_id_fkey
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE menu_items DROP CONSTRAINT IF EXISTS menu_items_restaurant_id_fkey;
ALTER TABLE menu_items ADD CONSTRAINT menu_items_restaurant_id_fkey
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

ALTER TABLE offers DROP CONSTRAINT IF EXISTS offers_restaurant_id_fkey;
ALTER TABLE offers ADD CONSTRAINT offers_restaurant_id_fkey
  FOREIGN KEY (restaurant_id) REFERENCES restaurants(id) ON DELETE CASCADE;

-- order_items -> orders (so deleting order removes order_items)
ALTER TABLE order_items DROP CONSTRAINT IF EXISTS order_items_order_id_fkey;
ALTER TABLE order_items ADD CONSTRAINT order_items_order_id_fkey
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;

-- delivery_partner_earnings -> orders
ALTER TABLE delivery_partner_earnings DROP CONSTRAINT IF EXISTS delivery_partner_earnings_order_id_fkey;
ALTER TABLE delivery_partner_earnings ADD CONSTRAINT delivery_partner_earnings_order_id_fkey
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;

-- payment_transactions -> orders
ALTER TABLE payment_transactions DROP CONSTRAINT IF EXISTS payment_transactions_order_id_fkey;
ALTER TABLE payment_transactions ADD CONSTRAINT payment_transactions_order_id_fkey
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE;

-- addons -> menu_items
ALTER TABLE addons DROP CONSTRAINT IF EXISTS addons_menu_item_id_fkey;
ALTER TABLE addons ADD CONSTRAINT addons_menu_item_id_fkey
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE CASCADE;
