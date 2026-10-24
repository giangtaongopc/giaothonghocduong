// Giao diện xe (migration 033): tải bản đang dùng (công khai) + quản trị lưu nháp / xuất bản (quyền "skins" + 2 lớp).
// SECURITY: máy chủ kiểm tra dạng dữ liệu (màu #RRGGBB, chữ ≤ 80 ký tự, bảng màu ≤ 16); trình duyệt lọc lại theo danh
// mục (skins/specs.ts mergeSkin) nên ô lạ bị bỏ qua.
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import type { SkinId, SkinValue } from "@/game/skins/specs";
import { SKIN_IDS, type SkinOverrides } from "@/game/skins/store";

/** Bản đang dùng; null nếu máy chủ chưa cập nhật / mất mạng (web dùng mặc định). */
export async function fetchPublishedSkins(): Promise<SkinOverrides | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("skins_public");
  if (error || !data || typeof data !== "object") return null;
  const out: SkinOverrides = {};
  for (const [id, v] of Object.entries(data as Record<string, unknown>)) {
    if (SKIN_IDS.has(id as SkinId) && v && typeof v === "object") out[id as SkinId] = v as Partial<SkinValue>;
  }
  return out;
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
export async function adminSkinSaveDraft(id: SkinId, value: SkinValue | null): Promise<void> {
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
  const { data, error } = await client().rpc("admin_theme_save", { p_id: id, p_name: name, p_note: note || null, p_skins: skins });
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
