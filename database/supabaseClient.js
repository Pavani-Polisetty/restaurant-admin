import { createClient } from "@supabase/supabase-js";

// Supabase config (hardcoded so the app works without .env)
const supabaseUrl =
  process.env.REACT_APP_SUPABASE_URL ||
  "https://fdzyzudqwzthjugbegcq.supabase.co";
const supabaseAnonKey =
  process.env.REACT_APP_SUPABASE_ANON_KEY ||
  "sb_publishable_MLjS8VUU7zGqaD1E_Hskag_zDdITXvG";

export const supabase =
  supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export const isSupabaseConfigured = Boolean(supabase);
export const supabaseConfigError = isSupabaseConfigured
  ? ""
  : "Supabase is not configured. Set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in `frontend/.env`.";

export function requireSupabase() {
  if (!supabase) {
    // eslint-disable-next-line no-console
    console.warn(supabaseConfigError);
    throw new Error(
      "Supabase client is not configured. Please set REACT_APP_SUPABASE_URL and REACT_APP_SUPABASE_ANON_KEY in your frontend environment.",
    );
  }
  return supabase;
}
