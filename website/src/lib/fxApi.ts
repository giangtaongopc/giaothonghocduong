// Âm thanh & hiệu ứng (migration 066): tải bản đang dùng (công khai) + quản trị đổi tiếng, nhạc nền, cài đặt, tệp
// (quyền "sound" + 2 lớp). SECURITY: máy chủ kiểm dữ liệu + quyền; trình duyệt lọc lại theo danh mục (fx/catalog.ts).
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import type { MusicSlotId, SoundEventId, SoundSource } from "@/fx/catalog";
import type { PublishedFx } from "@/fx/store";

export const AUDIO_BUCKET = "site-audio";
const PATH = /^audio\/[0-9a-f-]{36}\.(mp3|ogg|webm|m4a|aac)$/;
export const AUDIO_MAX_BYTES = 3 * 1024 * 1024;
export const AUDIO_TYPES: Record<string, string> = {
  "audio/mpeg": "mp3",
  "audio/mp3": "mp3",
  "audio/ogg": "ogg",
  "audio/webm": "webm",
  "audio/mp4": "m4a",
  "audio/x-m4a": "m4a",
  "audio/aac": "aac",
};
export const FX_LICENSES = ["CC0 1.0", "Phạm vi công cộng", "CC BY 4.0", "Tự sáng tác / tự thu", "Có giấy phép sử dụng"] as const;
export type FxLicense = (typeof FX_LICENSES)[number];

export function audioPublicUrl(path: string): string | null {
  if (!supabase || !PATH.test(path)) return null;
  return supabase.storage.from(AUDIO_BUCKET).getPublicUrl(path).data.publicUrl;
}

export interface FxCredit {
  title: string;
  author: string;
  license: string;
  source_url: string | null;
}

let lastCredits: FxCredit[] = [];
/** Ghi nguồn các tệp tải lên đang được dùng (trang /nguon). */
export async function fetchFxCredits(): Promise<FxCredit[]> {
  await fetchPublishedFx();
  return lastCredits;
}

/** Bản đang dùng; null nếu máy chủ chưa cập nhật / mất mạng (web dùng mặc định). */
export async function fetchPublishedFx(): Promise<PublishedFx | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("fx_public");
  if (error || !data || typeof data !== "object") return null;
  const d = data as { sounds?: object; music?: object; settings?: unknown; assets?: Record<string, unknown>; credits?: FxCredit[] };
  const assets: Record<string, string> = {};
  for (const [id, path] of Object.entries(d.assets ?? {})) {
    const url = typeof path === "string" ? audioPublicUrl(path) : null;
    if (url) assets[id] = url;
  }
  lastCredits = Array.isArray(d.credits) ? d.credits : [];
  return { sounds: (d.sounds ?? {}) as PublishedFx["sounds"], music: (d.music ?? {}) as PublishedFx["music"], settings: d.settings ?? null, assets };
}

// ---- Quản trị ----

export interface FxSoundRow {
  id: SoundEventId;
  src: SoundSource;
  vol: number;
  enabled: boolean;
  updated_at: string;
  updated_by_name: string | null;
}
export interface FxMusicRow extends Omit<FxSoundRow, "id"> {
  id: MusicSlotId;
  loop: boolean;
}
export interface FxAssetRow {
  id: string;
  path: string;
  mime: string;
  bytes: number;
  duration_sec: number | null;
  title: string;
  author: string;
  license: FxLicense;
  source_url: string | null;
  uploaded_at: string;
  uploaded_by_name: string | null;
  used_by: string[];
}
export interface FxAdminData {
  sounds: FxSoundRow[];
  music: FxMusicRow[];
  settings: { value: Record<string, unknown>; updated_at: string; updated_by_name: string | null } | null;
  assets: FxAssetRow[];
}

function fxError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01")
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 066).", "needs_migration");
  if (error.message.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (error.message.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Âm thanh & hiệu ứng”.", "forbidden");
  if (error.message.includes("fx_asset_in_use")) return new ApiError("Tệp đang được dùng – đổi các mục đang dùng sang tiếng khác rồi mới xoá.", "in_use");
  if (error.message.includes("fx_asset_missing")) return new ApiError("Không thấy tệp trong kho (có thể tải lên chưa xong).", "missing");
  if (error.message.includes("fx_invalid:duplicate")) return new ApiError("Tệp này đã có trong danh sách.", "duplicate");
  if (error.message.includes("fx_invalid:asset"))
    return new ApiError(
      "Thông tin tệp chưa hợp lệ: tên 1–80 ký tự, tác giả 1–120 ký tự, chọn giấy phép, nguồn phải là đường dẫn https:// (bắt buộc trừ khi tự sáng tác / tự thu).",
      "invalid",
    );
  if (error.message.includes("fx_invalid"))
    return new ApiError("Dữ liệu chưa hợp lệ (âm lượng 0–100%, chữ cảnh báo 1–40 ký tự, đếm ngược 0–5 giây, cảnh báo 0,8–4 giây).", "invalid");
  return new ApiError(fallback, "admin_failed");
}

export async function adminFx(): Promise<FxAdminData> {
  const { data, error } = await client().rpc("admin_fx");
  if (error) throw fxError(error, "Không tải được cài đặt âm thanh.");
  return data as FxAdminData;
}

/** src null = về mặc định trong code. */
export async function adminFxSaveSound(id: SoundEventId, src: SoundSource | null, vol: number, on: boolean): Promise<void> {
  const { error } = await client().rpc("admin_fx_save_sound", { p_id: id, p_src: src, p_vol: vol, p_on: on });
  if (error) throw fxError(error, "Không lưu được tiếng.");
}

export async function adminFxSaveMusic(id: MusicSlotId, src: SoundSource | null, vol: number, loop: boolean, on: boolean): Promise<void> {
  const { error } = await client().rpc("admin_fx_save_music", { p_id: id, p_src: src, p_vol: vol, p_loop: loop, p_on: on });
  if (error) throw fxError(error, "Không lưu được nhạc nền.");
}

/** value null = khôi phục mặc định. */
export async function adminFxSaveSettings(value: Record<string, unknown> | null): Promise<void> {
  const { error } = await client().rpc("admin_fx_save_settings", { p_value: value });
  if (error) throw fxError(error, "Không lưu được cài đặt.");
}

export interface AssetMeta {
  title: string;
  author: string;
  license: FxLicense;
  source_url: string;
}

/** Đọc thời lượng tệp âm thanh trên máy (không gửi đi đâu). */
function audioDuration(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const a = new Audio();
    const done = (v: number | null) => {
      URL.revokeObjectURL(url);
      resolve(v);
    };
    a.preload = "metadata";
    a.onloadedmetadata = () => done(Number.isFinite(a.duration) ? Math.round(a.duration * 100) / 100 : null);
    a.onerror = () => done(null);
    a.src = url;
  });
}

/** Tải một tệp lên kho site-audio rồi đăng ký kèm ghi nguồn. Trả về mã tệp. */
export async function adminFxUpload(file: File, meta: AssetMeta): Promise<string> {
  const ext = AUDIO_TYPES[file.type];
  if (!ext) throw new ApiError("Chỉ nhận tệp âm thanh MP3, OGG, WebM, M4A hoặc AAC.", "type");
  if (file.size > AUDIO_MAX_BYTES) throw new ApiError("Tệp quá lớn – tối đa 3 MB (nên nén MP3 64–128 kbps).", "too_large");
  const duration = await audioDuration(file);
  if (duration === null) throw new ApiError("Trình duyệt không đọc được tệp này – có thể tệp hỏng hoặc không phải âm thanh.", "invalid_file");
  const id = crypto.randomUUID();
  const path = `audio/${id}.${ext}`;
  const mime = ext === "mp3" ? "audio/mpeg" : ext === "m4a" ? "audio/mp4" : file.type;
  const up = await client().storage.from(AUDIO_BUCKET).upload(path, file, { contentType: mime, upsert: false, cacheControl: "31536000" });
  if (up.error) {
    const m = up.error.message || "";
    if (/row-level security|unauthorized|403/i.test(m))
      throw new ApiError("Chưa có quyền tải tệp (cần quyền “Âm thanh & hiệu ứng” + đăng nhập 2 lớp).", "forbidden");
    if (/bucket not found/i.test(m)) throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 066).", "needs_migration");
    throw new ApiError("Tải tệp lên không được – thử lại.", "upload_failed");
  }
  const { data, error } = await client().rpc("admin_fx_register_asset", {
    p_path: path,
    p_mime: mime,
    p_bytes: file.size,
    p_duration: duration,
    p_title: meta.title,
    p_author: meta.author,
    p_license: meta.license,
    p_source_url: meta.source_url || null,
  });
  if (error) {
    // đăng ký hỏng → gỡ tệp vừa tải (không để tệp mồ côi trong kho)
    await client().storage.from(AUDIO_BUCKET).remove([path]);
    throw fxError(error, "Không đăng ký được tệp.");
  }
  return data as string;
}

export async function adminFxUpdateAsset(id: string, meta: AssetMeta): Promise<void> {
  const { error } = await client().rpc("admin_fx_update_asset", {
    p_id: id,
    p_title: meta.title,
    p_author: meta.author,
    p_license: meta.license,
    p_source_url: meta.source_url || null,
  });
  if (error) throw fxError(error, "Không lưu được thông tin tệp.");
}

export async function adminFxDeleteAsset(id: string): Promise<void> {
  const { data, error } = await client().rpc("admin_fx_delete_asset", { p_id: id });
  if (error) throw fxError(error, "Không xoá được tệp.");
  if (typeof data === "string") await client().storage.from(AUDIO_BUCKET).remove([data]);
}
