// Cấu hình Supabase đọc từ biến môi trường – KHÔNG nhập thư viện supabase-js, để khung trang biết "chế độ demo" mà
// không phải tải thư viện (~55 KB gzip) ngay lượt đầu. Client thật ở supabase.ts, tải sau.
// SECURITY: frontend CHỈ dùng anon/publishable key (công khai theo thiết kế, an toàn nhờ RLS).
// Khoá quản trị (service role) chỉ nằm trong Edge Function – không bao giờ ở đây hay trong biến VITE_*.
export const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
// Nhận cả tên mới (publishable key) lẫn tên cũ (anon key) – cùng là key công khai.
export const supabaseAnonKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

/** Chưa cấu hình Supabase → chạy chế độ demo: chơi được, không lưu điểm lên máy chủ. */
export const isDemoMode = !(supabaseUrl && supabaseAnonKey);

export const turnstileSiteKey = (import.meta.env.VITE_TURNSTILE_SITE_KEY as string | undefined) || "";
