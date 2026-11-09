// Đường dẫn ảnh Hoạt động công khai (kho Supabase Storage "activity-public") – không nhập supabase-js, dùng được ở trang
// công khai tải nhẹ (trang chủ, /hoat-dong).
import { supabaseUrl } from "@/lib/supabaseConfig";

/** Bề ngang các cỡ ảnh công khai (khớp VARIANTS ở imagePipeline.ts). */
export const PUBLIC_WIDTHS = { sm: 480, md: 1024, lg: 1920 } as const;
export type PublicKeys = Partial<Record<keyof typeof PUBLIC_WIDTHS, string>>;

/** Địa chỉ công khai của một bản ảnh. */
export function publicUrl(key: string): string {
  return `${(supabaseUrl ?? "").replace(/\/+$/, "")}/storage/v1/object/public/activity-public/${key}`;
}

/** srcset cho thẻ <img> từ các khoá sm / md / lg. */
export function srcSet(keys: PublicKeys): string {
  return (["sm", "md", "lg"] as const)
    .filter((v) => keys[v])
    .map((v) => `${publicUrl(keys[v]!)} ${PUBLIC_WIDTHS[v]}w`)
    .join(", ");
}
