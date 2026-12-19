// Vùng mù theo loại xe (migration 083 – MT-045 GĐ1): đọc công khai bảng dm_vung_mu (RLS select cho mọi người) + quản trị
// ghi qua hàm admin_dm_vung_mu_* (quyền "diem_mu" + 2 lớp – máy chủ tự kiểm quyền và cấu trúc dữ liệu).
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import type { Zone } from "@/diemMu/scene/types";
import type { NguonVungMu, VungMuXe } from "@/diemMu/vungMu";

export interface DmVungMuRow {
  loai: string;
  ten: string;
  nguon: NguonVungMu;
  ghi_chu: string;
  zones: Zone[];
  trailer_zones: Zone[] | null;
  updated_at: string;
}
const COLS = "loai,ten,nguon,ghi_chu,zones,trailer_zones,updated_at";

export const tuDong = (r: DmVungMuRow): VungMuXe => ({
  loai: r.loai,
  ten: r.ten,
  nguon: r.nguon,
  ghiChu: r.ghi_chu,
  zones: r.zones,
  ...(r.trailer_zones ? { trailerZones: r.trailer_zones } : {}),
});

function vmError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (["PGRST202", "PGRST205", "42883", "42P01"].includes(error.code ?? ""))
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 083).", "needs_migration");
  const m = error.message;
  if (m.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (m.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Thoát Điểm Mù”.", "forbidden");
  if (m.includes("dm_vung_mu_missing")) return new ApiError("Loại xe này chưa có dòng trong database.", "missing");
  if (m.includes("dm_invalid")) return new ApiError("Dữ liệu vùng mù chưa hợp lệ (máy chủ từ chối).", "invalid");
  return new ApiError(fallback, "vm_failed");
}

/** Mọi dòng vùng mù trong database (công khai). Lỗi mạng / chưa chạy migration / quá `ms` → null (web dùng dữ liệu đóng gói). */
export async function fetchVungMu(ms = 2500): Promise<VungMuXe[] | null> {
  if (!supabase) return null;
  const q = supabase
    .from("dm_vung_mu")
    .select(COLS)
    .then(({ data, error }) => (error ? null : ((data ?? []) as DmVungMuRow[]).map(tuDong)));
  const het = new Promise<null>((r) => setTimeout(() => r(null), ms));
  try {
    return await Promise.race([q, het]);
  } catch {
    return null;
  }
}

/** Quản trị: mọi dòng (báo lỗi rõ khi chưa chạy migration). */
export async function adminVungMuAll(): Promise<DmVungMuRow[]> {
  const { data, error } = await client().from("dm_vung_mu").select(COLS).order("loai");
  if (error) throw vmError(error, "Không tải được dữ liệu vùng mù.");
  return (data ?? []) as DmVungMuRow[];
}

export async function adminVungMuSave(x: VungMuXe): Promise<void> {
  const { error } = await client().rpc("admin_dm_vung_mu_save", {
    p_loai: x.loai,
    p_data: { ten: x.ten, nguon: x.nguon, ghi_chu: x.ghiChu, zones: x.zones, trailer_zones: x.trailerZones ?? null },
  });
  if (error) throw vmError(error, "Không lưu được vùng mù.");
}

export async function adminVungMuDelete(loai: string): Promise<void> {
  const { error } = await client().rpc("admin_dm_vung_mu_delete", { p_loai: loai });
  if (error) throw vmError(error, "Không xoá được.");
}
