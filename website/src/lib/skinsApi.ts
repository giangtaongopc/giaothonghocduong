// Giao diện xe (migration 033): tải bản đang dùng (công khai) + quản trị lưu nháp / xuất bản (quyền "skins" + 2 lớp).
// SECURITY: máy chủ kiểm tra dạng dữ liệu (màu #RRGGBB, chữ ≤ 80 ký tự, bảng màu ≤ 16); trình duyệt lọc lại theo danh
// mục (skins/specs.ts mergeSkin) nên ô lạ bị bỏ qua.
import { FunctionsHttpError } from "@supabase/supabase-js";
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import { compactSkin, type SkinId, type SkinValue } from "@/game/skins/specs";
import { SKIN_IDS, type PublishedSkins, type SkinOverrides } from "@/game/skins/store";

const DECAL_BUCKET = "vehicle-decals";
const PATH = /^decals\/[0-9a-f-]{36}\.(png|jpg|webp)$/;

/** Đường dẫn công khai của một ảnh dán (kho vehicle-decals). */
export function decalPublicUrl(path: string): string | null {
  if (!supabase || !PATH.test(path)) return null;
  return supabase.storage.from(DECAL_BUCKET).getPublicUrl(path).data.publicUrl;
}

/** Bản đang dùng + ảnh dán đã duyệt; null nếu máy chủ chưa cập nhật / mất mạng (web dùng mặc định). */
export async function fetchPublishedSkins(): Promise<PublishedSkins | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("skins_public");
  if (error || !data || typeof data !== "object") return null;
  const skins: SkinOverrides = {};
  const assets: Record<string, string> = {};
  for (const [id, v] of Object.entries(data as Record<string, unknown>)) {
    if (id === "_assets" && v && typeof v === "object") {
      for (const [aid, path] of Object.entries(v as Record<string, unknown>)) {
        const url = typeof path === "string" ? decalPublicUrl(path) : null;
        if (url) assets[aid] = url;
      }
    } else if (SKIN_IDS.has(id as SkinId) && v && typeof v === "object") skins[id as SkinId] = v as Partial<SkinValue>;
  }
  return { skins, assets };
}

export interface SkinRow {
  id: SkinId;
  draft: Partial<SkinValue> | null;
  published: Partial<SkinValue> | null;
  draft_updated_at: string | null;
  published_at: string | null;
  updated_by_name: string | null;
}

function skinError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01") return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 033).", "needs_migration");
  if (error.message.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (error.message.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Giao diện xe”.", "forbidden");
  if (error.message.includes("skin_invalid")) return new ApiError("Dữ liệu chưa hợp lệ (màu dạng #RRGGBB, chữ tối đa 80 ký tự, bảng màu 1–16 màu).", "invalid");
  return new ApiError(fallback, "admin_failed");
}

export async function adminSkins(): Promise<SkinRow[]> {
  const { data, error } = await client().rpc("admin_skins");
  if (error) throw skinError(error, "Không tải được giao diện xe.");
  return (data ?? []) as SkinRow[];
}

/** Lưu nháp (null = nháp "về mặc định"). */
export async function adminSkinSaveDraft(id: SkinId, value: Partial<SkinValue> | null): Promise<void> {
  const { error } = await client().rpc("admin_skin_save_draft", { p_id: id, p_value: value });
  if (error) throw skinError(error, "Không lưu được bản nháp.");
}

export async function adminSkinPublish(id: SkinId): Promise<void> {
  const { error } = await client().rpc("admin_skin_publish", { p_id: id });
  if (error) throw skinError(error, "Không xuất bản được.");
}

// ---- Bộ giao diện sự kiện (migration 034): bật / tắt bằng tay, chỉ một bộ bật ----

export interface ThemeRow {
  id: string;
  name: string;
  note: string | null;
  skins: Partial<Record<SkinId, Partial<SkinValue>>>;
  active: boolean;
  updated_at: string;
  updated_by_name: string | null;
}

function themeError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (error.code === "PGRST202" || error.code === "42883" || error.code === "42P01") return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 034).", "needs_migration");
  if (error.message.includes("theme_active")) return new ApiError("Bộ đang bật – tắt bộ trước rồi mới xoá.", "active");
  if (error.message.includes("theme_invalid")) return new ApiError("Bộ chưa hợp lệ: tên 2–60 ký tự, màu dạng #RRGGBB, chữ tối đa 80 ký tự.", "invalid");
  return skinError(error, fallback);
}

export async function adminThemes(): Promise<ThemeRow[]> {
  const { data, error } = await client().rpc("admin_themes");
  if (error) throw themeError(error, "Không tải được các bộ giao diện.");
  return (data ?? []) as ThemeRow[];
}

/** Tạo (id null) hoặc sửa một bộ; trả về mã bộ. */
export async function adminThemeSave(id: string | null, name: string, note: string, skins: Partial<Record<SkinId, SkinValue>>): Promise<string> {
  // gửi dạng gọn: chỉ phần xe đó có (bỏ bảng màu rỗng, ô dán trống)
  const wire = Object.fromEntries(Object.entries(skins).map(([k, v]) => [k, compactSkin(k as SkinId, v as SkinValue)]));
  const { data, error } = await client().rpc("admin_theme_save", { p_id: id, p_name: name, p_note: note || null, p_skins: wire });
  if (error) throw themeError(error, "Không lưu được bộ giao diện.");
  return data as string;
}

/** Bật một bộ (tắt bộ khác); null = tắt mọi bộ. */
export async function adminThemeActivate(id: string | null): Promise<void> {
  const { error } = await client().rpc("admin_theme_activate", { p_id: id });
  if (error) throw themeError(error, "Không bật / tắt được bộ giao diện.");
}

export async function adminThemeDelete(id: string): Promise<void> {
  const { error } = await client().rpc("admin_theme_delete", { p_id: id });
  if (error) throw themeError(error, "Không xoá được bộ giao diện.");
}

// ---- Ảnh dán lên xe (migration 035 + Edge Function skin-media): tải lên → chờ duyệt → dùng ----

export interface SkinAsset {
  id: string;
  path: string;
  mime: string;
  bytes: number;
  width: number;
  height: number;
  title: string | null;
  status: "pending" | "approved" | "rejected";
  note: string | null;
  uploaded_at: string;
  uploaded_by_name: string | null;
  reviewed_by_name: string | null;
  /** Mình duyệt được ảnh này không (không tự duyệt ảnh mình tải, trừ quản trị cao nhất). */
  can_review: boolean;
}

const ASSET_ERRORS: Record<string, string> = {
  too_large: "Ảnh quá lớn – tối đa 800 KB.",
  only_png_jpg_webp: "Chỉ nhận ảnh PNG, JPG hoặc WebP.",
  dimension: "Ảnh quá lớn – tối đa 2048 × 2048 điểm ảnh.",
  invalid_file: "Tệp không phải ảnh hợp lệ.",
  in_use: "Ảnh đang được dùng trên xe (giao diện thường, bản nháp hoặc bộ sự kiện) – gỡ khỏi xe trước rồi mới xoá.",
  mfa_required: "Cần đăng nhập 2 lớp.",
  forbidden: "Tài khoản chưa có quyền “Giao diện xe”.",
  storage_failed: "Không lưu được ảnh vào kho – thử lại sau.",
};

async function assetFnError(error: unknown): Promise<ApiError> {
  let code = "server_error";
  if (error instanceof FunctionsHttpError) {
    try {
      const body = (await error.context.json()) as { error?: string; reason?: string };
      code = body.reason ?? body.error ?? code;
    } catch {
      /* giữ server_error */
    }
  }
  return new ApiError(ASSET_ERRORS[code] ?? "Thao tác với ảnh chưa thành công (máy chủ có thể chưa cài hàm skin-media).", code);
}

export async function adminSkinAssets(): Promise<SkinAsset[]> {
  const { data, error } = await client().rpc("admin_skin_assets");
  if (error) {
    if (error.code === "PGRST202" || error.code === "42883") throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 035).", "needs_migration");
    throw skinError(error, "Không tải được kho ảnh dán.");
  }
  return (data ?? []) as SkinAsset[];
}

/** Tải ảnh lên (làm sạch trên máy chủ) – ảnh mới chờ duyệt. Cùng ảnh đã có → trả ảnh cũ. */
export async function uploadSkinAsset(file: File, title: string): Promise<{ asset: SkinAsset; duplicate: boolean }> {
  const form = new FormData();
  form.append("file", file, file.name);
  if (title.trim()) form.append("title", title.trim());
  const { data, error } = await client().functions.invoke("skin-media", { body: form });
  if (error) throw await assetFnError(error);
  return data as { asset: SkinAsset; duplicate: boolean };
}

export async function reviewSkinAsset(id: string, approve: boolean, note: string): Promise<void> {
  const { error } = await client().rpc("admin_skin_asset_review", { p_id: id, p_approve: approve, p_note: note || null });
  if (error) {
    if (error.message.includes("asset_self_review")) throw new ApiError("Không tự duyệt ảnh mình tải – nhờ quản trị khác hoặc quản trị cao nhất duyệt.", "self_review");
    throw skinError(error, "Không duyệt được ảnh.");
  }
}

export async function deleteSkinAsset(id: string): Promise<void> {
  const { error } = await client().functions.invoke("skin-media", { body: { action: "delete", id } });
  if (error) throw await assetFnError(error);
}
