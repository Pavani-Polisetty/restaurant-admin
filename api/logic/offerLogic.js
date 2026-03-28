import { requireSupabase } from "../../database/supabaseClient";

export const getOffers = async (restaurantId) => {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("offers")
    .select("*")
    .eq("restaurant_id", restaurantId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data;
};

export const addOffer = async (offerData) => {
  const supabase = requireSupabase();
  const { data, error } = await supabase
    .from("offers")
    .insert([offerData])
    .select();

  if (error) throw error;
  return data;
};

export const deleteOffer = async (id) => {
  const supabase = requireSupabase();
  const { error } = await supabase.from("offers").delete().eq("id", id);
  if (error) throw error;
};
