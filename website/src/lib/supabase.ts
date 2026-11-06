import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { isDemoMode, supabaseAnonKey, supabaseUrl, turnstileSiteKey } from "./supabaseConfig";

// SECURITY: frontend CHỈ dùng anon/publishable key (công khai theo thiết kế, an toàn nhờ RLS) – xem supabaseConfig.ts.
export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseAnonKey
    ? createClient(supabaseUrl, supabaseAnonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

export { isDemoMode, turnstileSiteKey };
