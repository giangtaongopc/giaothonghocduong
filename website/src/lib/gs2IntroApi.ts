// Phần mở đầu /game-3d (migration 073): video MP4/WebM + ảnh bìa do admin tải lên kho "gs2-intro".
// SECURITY: máy chủ kiểm quyền ("sound" – quản lý tệp đa phương tiện + đăng nhập 2 lớp) và đường dẫn; trình duyệt chỉ nhận đường dẫn đã duyệt.
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import { FX_LICENSES } from "./fxApi";

export const INTRO_BUCKET = "gs2-intro";
const VIDEO_PATH = /^video\/[0-9a-f-]{36}\.(mp4|webm)$/;
const POSTER_PATH = /^poster\/[0-9a-f-]{36}\.(jpg|png|webp)$/;
export const INTRO_VIDEO_MAX_BYTES = 40 * 1024 * 1024;
export const INTRO_POSTER_MAX_BYTES = 1024 * 1024;
export const INTRO_VIDEO_TYPES: Record<string, string> = { "video/mp4": "mp4", "video/webm": "webm" };
export const INTRO_POSTER_TYPES: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

const publicUrl = (path: string | null | undefined, re: RegExp) =>
  path && supabase && re.test(path) ? supabase.storage.from(INTRO_BUCKET).getPublicUrl(path).data.publicUrl : null;

/** Bản đang dùng; null nếu chưa đặt video / máy chủ chưa chạy migration / mất mạng (dùng phần mở đầu tự vẽ). */
export async function fetchIntroPublic(): Promise<{ videoUrl: string | null; posterUrl: string | null; credit: string | null } | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("gs2_intro_public");
  if (error || !data || typeof data !== "object") return null;
  const d = data as { video_path?: string | null; poster_path?: string | null; credit?: string | null; enabled?: boolean };
  if (!d.enabled) return null;
  const videoUrl = publicUrl(d.video_path, VIDEO_PATH);
  if (!videoUrl) return null;
  return { videoUrl, posterUrl: publicUrl(d.poster_path, POSTER_PATH), credit: typeof d.credit === "string" ? d.credit.slice(0, 300) : null };
}

// ---- Quản trị (quyền "sound" + 2 lớp) ----

export const INTRO_LICENSES = FX_LICENSES;

export interface IntroAdmin {
  enabled: boolean;
  video_path: string | null;
  poster_path: string | null;
  video_bytes: number | null;
  license: string | null;
  credit: string | null;
  updated_at?: string;
  updated_by_name?: string | null;
}

export const introFileUrl = (path: string | null | undefined) => publicUrl(path, path?.startsWith("video/") ? VIDEO_PATH : POSTER_PATH);

function introError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 073).", "needs_migration");
  if (error.message.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (error.message.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Âm thanh & hiệu ứng” (quản lý tệp đa phương tiện).", "forbidden");
  if (error.message.includes("gs2_intro_missing")) return new ApiError("Không thấy tệp trong kho (có thể tải lên chưa xong).", "missing");
  if (error.message.includes("gs2_intro_invalid:license")) return new ApiError("Chọn giấy phép sử dụng của video.", "invalid");
  if (error.message.includes("gs2_intro_invalid"))
    return new ApiError("Dữ liệu chưa hợp lệ (bật phần mở đầu video thì phải có video; ghi nguồn tối đa 300 ký tự).", "invalid");
  return new ApiError(fallback, "admin_failed");
}

export async function adminIntro(): Promise<IntroAdmin> {
  const { data, error } = await client().rpc("admin_gs2_intro");
  if (error) throw introError(error, "Không tải được cài đặt phần mở đầu.");
  return data as IntroAdmin;
}

/** Thời lượng video (giây) đọc bằng trình duyệt; null nếu trình duyệt không phát được tệp. */
export function videoDuration(file: File): Promise<number | null> {
  return new Promise((res) => {
    const url = URL.createObjectURL(file);
    const v = document.createElement("video");
    const done = (d: number | null) => {
      URL.revokeObjectURL(url);
      res(d);
    };
    v.preload = "metadata";
    v.onloadedmetadata = () => done(Number.isFinite(v.duration) ? Math.round(v.duration * 10) / 10 : null);
    v.onerror = () => done(null);
    v.src = url;
  });
}

/** Tải video (MP4/WebM ≤ 40 MB) hoặc ảnh bìa (JPG/PNG/WebP ≤ 1 MB) lên kho; trả về đường dẫn trong kho. */
export async function adminIntroUpload(file: File, kind: "video" | "poster"): Promise<string> {
  const ext = (kind === "video" ? INTRO_VIDEO_TYPES : INTRO_POSTER_TYPES)[file.type];
  if (!ext) throw new ApiError(kind === "video" ? "Chỉ nhận video MP4 hoặc WebM." : "Ảnh bìa: JPG, PNG hoặc WebP.", "type");
  const max = kind === "video" ? INTRO_VIDEO_MAX_BYTES : INTRO_POSTER_MAX_BYTES;
  if (file.size > max)
    throw new ApiError(kind === "video" ? "Video quá lớn – tối đa 40 MB (nên nén 720p, 2–4 Mbps)." : "Ảnh bìa quá lớn – tối đa 1 MB.", "too_large");
  if (kind === "video" && (await videoDuration(file)) === null)
    throw new ApiError("Trình duyệt không phát được video này – có thể tệp hỏng hoặc mã hoá không hỗ trợ (nên dùng MP4 H.264).", "invalid_file");
  const path = `${kind}/${crypto.randomUUID()}.${ext}`;
  const up = await client().storage.from(INTRO_BUCKET).upload(path, file, { contentType: file.type, upsert: false, cacheControl: "31536000" });
  if (up.error) {
    const m = up.error.message || "";
    if (/row-level security|unauthorized|403/i.test(m))
      throw new ApiError("Chưa có quyền tải tệp (cần quyền “Âm thanh & hiệu ứng” + đăng nhập 2 lớp).", "forbidden");
    if (/bucket not found/i.test(m)) throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 073).", "needs_migration");
    throw new ApiError("Tải tệp lên không được – thử lại.", "upload_failed");
  }
  return path;
}

export async function adminIntroSave(v: Omit<IntroAdmin, "updated_at" | "updated_by_name">): Promise<void> {
  const { error } = await client().rpc("admin_gs2_intro_save", {
    p_enabled: v.enabled,
    p_video_path: v.video_path,
    p_poster_path: v.poster_path,
    p_video_bytes: v.video_bytes,
    p_license: v.license,
    p_credit: v.credit,
  });
  if (error) throw introError(error, "Không lưu được cài đặt phần mở đầu.");
}

/** Gỡ tệp cũ không còn dùng khỏi kho (lỗi thì bỏ qua – không chặn việc lưu). */
export async function adminIntroRemoveFile(path: string | null | undefined): Promise<void> {
  if (!path || !(VIDEO_PATH.test(path) || POSTER_PATH.test(path))) return;
  await client()
    .storage.from(INTRO_BUCKET)
    .remove([path])
    .catch(() => undefined);
}
