import { requireSupabase } from "../../database/supabaseClient";

export async function getMenuItems(restaurantId) {
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", restaurantId);
    if (error) throw error;
    return data ?? [];
  } catch (err) {
    throw new Error(`Failed to fetch menu items: ${err?.message || String(err)}`);
  }
}

export async function getAllMenuItems() {
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase.from("menu_items").select("*");
    if (error) throw error;
    return data ?? [];
  } catch (err) {
    throw new Error(`Failed to fetch all menu items: ${err?.message || String(err)}`);
  }
}

export async function addMenuItem(menuItemData) {
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from("menu_items")
      .insert([menuItemData])
      .select()
      .single();
    if (error) throw error;
    return data ?? null;
  } catch (err) {
    throw new Error(`Failed to add menu item: ${err?.message || String(err)}`);
  }
}

export async function updateMenuItem(id, menuItemData) {
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from("menu_items")
      .update(menuItemData)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data ?? null;
  } catch (err) {
    throw new Error(`Failed to update menu item: ${err?.message || String(err)}`);
  }
}

export async function deleteMenuItem(id) {
  try {
    const supabase = requireSupabase();
    const { error } = await supabase.from("menu_items").delete().eq("id", id);
    if (error) throw error;
    return true;
  } catch (err) {
    throw new Error(`Failed to delete menu item: ${err?.message || String(err)}`);
  }
}

export async function getAddons() {
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase.from("addons").select("*");
    if (error) throw error;
    return data ?? [];
  } catch (err) {
    throw new Error(`Failed to fetch addons: ${err?.message || String(err)}`);
  }
}

export async function addAddon(addonData) {
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from("addons")
      .insert([addonData])
      .select()
      .single();
    if (error) throw error;
    return data ?? null;
  } catch (err) {
    throw new Error(`Failed to add addon: ${err?.message || String(err)}`);
  }
}

export async function updateAddon(id, addonData) {
  try {
    const supabase = requireSupabase();
    const { data, error } = await supabase
      .from("addons")
      .update(addonData)
      .eq("id", id)
      .select()
      .single();
    if (error) throw error;
    return data ?? null;
  } catch (err) {
    throw new Error(`Failed to update addon: ${err?.message || String(err)}`);
  }
}

export async function deleteAddon(id) {
  try {
    const supabase = requireSupabase();
    const { error } = await supabase.from("addons").delete().eq("id", id);
    if (error) throw error;
    return true;
  } catch (err) {
    throw new Error(`Failed to delete addon: ${err?.message || String(err)}`);
  }
}

export async function deleteAddonsByMenuItem(menuItemId) {
  try {
    const supabase = requireSupabase();
    const { error } = await supabase
      .from("addons")
      .delete()
      .eq("menu_item_id", menuItemId);
    if (error) throw error;
    return true;
  } catch (err) {
    throw new Error(
      `Failed to delete addons by menu item: ${err?.message || String(err)}`,
    );
  }
}

export async function getMenuItemsCount() {
  try {
    const supabase = requireSupabase();
    const { count, error } = await supabase
      .from("menu_items")
      .select("*", { count: "exact", head: true });
    if (error) throw error;
    return Number(count ?? 0);
  } catch (err) {
    throw new Error(
      `Failed to fetch menu items count: ${err?.message || String(err)}`,
    );
  }
}
