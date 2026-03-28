import { requireSupabase } from "../../database/supabaseClient";

export const getRestaurants = async () => {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("restaurants")
    .select("*")
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
};

export const getRestaurantNames = async () => {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("restaurants")
    .select("id, name")
    .order("name", { ascending: true });

  if (error) throw error;
  return data ?? [];
};

export const addRestaurant = async (restaurantData) => {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("restaurants")
    .insert([restaurantData])
    .select();

  if (error) throw error;
  return data ?? [];
};

export const updateRestaurant = async (id, restaurantData) => {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("restaurants")
    .update(restaurantData)
    .eq("id", id)
    .select();

  if (error) throw error;
  return data ?? [];
};

export const deleteRestaurant = async (id) => {
  const supabase = requireSupabase();
  const { error } = await supabase.from("restaurants").delete().eq("id", id);
  if (error) throw error;
};

export const deleteRestaurantCascade = async (id) => {
  const supabase = requireSupabase();
  const { error } = await supabase.rpc("delete_restaurant_cascade", {
    p_restaurant_id: id,
  });

  if (error) throw error;
};

export const getRestaurantsCount = async () => {
  const supabase = requireSupabase();
  const { count, error } = await supabase
    .from("restaurants")
    .select("*", { count: "exact", head: true });

  if (error) throw error;
  return Number(count ?? 0);
};
