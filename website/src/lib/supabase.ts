import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// SECURITY: frontend CHỈ dùng anon/publishable key (công khai theo thiết kế, an toàn nhờ RLS).
// Khoá quản trị (service role) chỉ nằm trong Edge Function – không bao giờ ở đây hay trong biến VITE_*.
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
// Nhận cả tên mới (publishable key) lẫn tên cũ (anon key) – cùng là key công khai.
const anonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

export const supabase: SupabaseClient | null =
  url && anonKey
    ? createClient(url, anonKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      })
    : null;

/** Chưa cấu hình Supabase → chạy chế độ demo: chơi được, không lưu điểm lên máy chủ. */
export const isDemoMode = supabase === null;

export const turnstileSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || "";
