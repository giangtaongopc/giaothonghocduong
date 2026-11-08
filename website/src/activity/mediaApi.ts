// Tải ảnh Hoạt động (migration 055 + Edge Function activity-media): xử lý ảnh trên máy → bắt đầu → tải 4 bản → hoàn tất.
import { FunctionsHttpError } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import { supabaseUrl } from "@/lib/supabaseConfig";
import { ApiError } from "@/lib/api";
import { processImage, VARIANTS, type Variant } from "./imagePipeline";

export interface ActivityImageMeta {
  /** Mô tả ảnh (bắt buộc, 10–300 ký tự) – đọc cho người khiếm thị, hiện khi ảnh không tải được. */
  alt: string;
  caption?: string;
  /** Ảnh có học sinh / người → khi đăng phải gắn giấy đồng ý còn hiệu lực. */
  has_people?: boolean;
  consent_id?: string;
  school_id?: string;
  /** "sample": ảnh minh hoạ lấy từ mạng (chỉ quản trị) – phải ghi đủ tác giả, trang gốc, giấy phép. */
  source?: "staff" | "sample";
  credit_author?: string;
  credit_source?: string;
  credit_license?: string;
}

const ERRORS: Record<string, string> = {
  not_allowed: 'Tài khoản chưa có quyền tải ảnh Hoạt động (cần quyền quản trị "activity" có đăng nhập 2 lớp, hoặc là giáo viên của trường).',
  consent_not_found: "Không tìm thấy giấy đồng ý này ở trường của thầy cô.",
  rate_limited: "Tải quá nhiều ảnh trong một giờ – thử lại sau.",
  storage_failed: "Lưu ảnh lên kho chưa được – thử lại sau.",
  invalid_file: "Tệp ảnh không hợp lệ.",
  too_large: "Ảnh quá nặng sau khi nén.",
  activity_media_ready_image: "Ảnh chưa đủ thông tin (mô tả, các cỡ ảnh) để hoàn tất.",
  invalid_data: "Thông tin ảnh chưa hợp lệ (mô tả 10–300 ký tự, không có ký tự < >).",
};

async function fnError(error: unknown): Promise<ApiError> {
  let code = "server_error";
  if (error instanceof FunctionsHttpError) {
    try {
      const body = (await error.context.json()) as { error?: string };
      code = body.error ?? code;
    } catch {
      /* giữ server_error */
    }
  }
  return new ApiError(ERRORS[code] ?? "Tải ảnh chưa thành công, thử lại sau.", code);
}

function client() {
  if (!supabase) throw new ApiError("Chưa kết nối máy chủ (chế độ demo).", "demo_mode");
  return supabase;
}

/** Tải một ảnh: trả về mã media. onStep báo tiến độ (0–1) để vẽ thanh tiến độ. */
export async function uploadActivityImage(file: File, meta: ActivityImageMeta, onStep?: (done: number) => void): Promise<string> {
  const img = await processImage(file);
  onStep?.(0.2);
  const begin = await client().functions.invoke("activity-media", { body: { action: "begin", ...meta } });
  if (begin.error) throw await fnError(begin.error);
  const id = (begin.data as { id: string }).id;
  const order: Variant[] = ["sm", "md", "lg", "orig"];
  for (const [i, v] of order.entries()) {
    const form = new FormData();
    form.append("media_id", id);
    form.append("variant", v);
    form.append("file", img.files[v], `${v}.${img.files[v].type === "image/webp" ? "webp" : "jpg"}`);
    const up = await client().functions.invoke("activity-media", { body: form });
    if (up.error) throw await fnError(up.error);
    onStep?.(0.2 + (0.7 * (i + 1)) / order.length);
  }
  const fin = await client().functions.invoke("activity-media", { body: { action: "finish", media_id: id, blurhash: img.blurhash } });
  if (fin.error) throw await fnError(fin.error);
  onStep?.(1);
  return id;
}

/** Link xem bản gốc riêng tư (10 phút) – chỉ quản trị đăng nhập 2 lớp. */
export async function signOriginal(mediaId: string): Promise<string> {
  const { data, error } = await client().functions.invoke("activity-media", { body: { action: "sign", media_id: mediaId } });
  if (error) throw await fnError(error);
  return (data as { url: string }).url;
}

/** Địa chỉ công khai của một bản ảnh (kho Supabase Storage "activity-public"). */
export function publicUrl(key: string): string {
  return `${(supabaseUrl ?? "").replace(/\/+$/, "")}/storage/v1/object/public/activity-public/${key}`;
}

/** srcset cho thẻ <img> từ các khoá sm / md / lg. */
export function srcSet(keys: Partial<Record<Exclude<Variant, "orig">, string>>): string {
  return (["sm", "md", "lg"] as const)
    .filter((v) => keys[v])
    .map((v) => `${publicUrl(keys[v]!)} ${VARIANTS[v]}w`)
    .join(", ");
}
