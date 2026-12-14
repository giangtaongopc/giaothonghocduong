// Thoát Điểm Mù (migration 082): đọc ảnh / nguồn / bối cảnh đã đăng (công khai, qua RLS) + quản trị ghi (quyền "diem_mu"
// + 2 lớp, qua hàm admin_dm_*). SECURITY: máy chủ tự kiểm quyền và điều kiện đăng ảnh; giao diện chỉ ẩn / hiện.
import { ApiError, client } from "./api";
import { supabase } from "./supabase";
import { DM_BUCKET, DM_IMAGE_MAX_BYTES, DM_IMAGE_MAX_SIDE, DM_IMAGE_PATH, type DmImageKind, type DmStatus } from "@/diemMu/constants";
import type { BoiCanh } from "@/diemMu/types";

export interface DmImage {
  id: string;
  situation_id: string;
  path: string;
  bytes: number;
  width: number | null;
  height: number | null;
  kind: DmImageKind;
  alt: string;
  caption: string | null;
  author: string | null;
  source_title: string | null;
  source_url: string | null;
  license: string | null;
  sort_order: number;
  is_cover: boolean;
  status: DmStatus;
  created_at: string;
  updated_at: string;
}

export interface DmSource {
  id: string;
  situation_id: string;
  title: string;
  url: string;
  publisher: string | null;
  note: string | null;
  sort_order: number;
  status: DmStatus;
}

export type DmContext = BoiCanh & { situation_id: string; updated_at?: string };

export function dmImageUrl(path: string): string | null {
  if (!supabase || !DM_IMAGE_PATH.test(path)) return null;
  return supabase.storage.from(DM_BUCKET).getPublicUrl(path).data.publicUrl;
}

const IMG_COLS =
  "id,situation_id,path,bytes,width,height,kind,alt,caption,author,source_title,source_url,license,sort_order,is_cover,status,created_at,updated_at";
const SRC_COLS = "id,situation_id,title,url,publisher,note,sort_order,status";
const CTX_COLS = "situation_id,nguyen_nhan,loai_xe_thuong_gap,loai_duong,xe_co_mat,mat_do,bien_bao,dac_biet,updated_at";

function dmError(error: { code?: string; message: string }, fallback: string): ApiError {
  if (["PGRST202", "PGRST205", "42883", "42P01"].includes(error.code ?? ""))
    return new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 082).", "needs_migration");
  const m = error.message;
  if (m.includes("mfa_required")) return new ApiError("Cần đăng nhập 2 lớp.", "mfa_required");
  if (m.includes("not admin")) return new ApiError("Tài khoản chưa có quyền “Thoát Điểm Mù”.", "forbidden");
  if (m.includes("dm_image_missing")) return new ApiError("Không thấy ảnh (có thể tải lên chưa xong hoặc đã bị xoá).", "missing");
  if (m.includes("dm_invalid:image"))
    return new ApiError(
      "Thông tin ảnh chưa hợp lệ. Muốn “Đã đăng” cần có tác giả, giấy phép, và đường dẫn nguồn (https) nếu không phải tự chụp / tự vẽ.",
      "invalid",
    );
  if (m.includes("dm_invalid:source")) return new ApiError("Nguồn chưa hợp lệ: tiêu đề 3–200 ký tự, đường dẫn bắt đầu bằng https://.", "invalid");
  if (m.includes("dm_invalid")) return new ApiError("Dữ liệu chưa hợp lệ.", "invalid");
  return new ApiError(fallback, "dm_failed");
}

// ---- Công khai (RLS: chỉ dòng đã đăng) ----

export interface DmPublic {
  images: DmImage[];
  sources: DmSource[];
  context: DmContext | null;
}

/** Ảnh + nguồn đã đăng + bối cảnh của một tình huống. Lỗi mạng / chưa chạy migration → rỗng (trang vẫn hiện chữ). */
export async function fetchDmSituation(id: string): Promise<DmPublic> {
  const empty: DmPublic = { images: [], sources: [], context: null };
  if (!supabase) return empty;
  const [img, src, ctx] = await Promise.all([
    supabase.from("dm_images").select(IMG_COLS).eq("situation_id", id).eq("status", "da_dang").order("sort_order"),
    supabase.from("dm_sources").select(SRC_COLS).eq("situation_id", id).eq("status", "da_dang").order("sort_order"),
    supabase.from("dm_contexts").select(CTX_COLS).eq("situation_id", id).maybeSingle(),
  ]);
  return {
    images: (img.data ?? []) as DmImage[],
    sources: (src.data ?? []) as DmSource[],
    context: (ctx.data ?? null) as DmContext | null,
  };
}

/** Ảnh bìa đã đăng của mọi tình huống (ảnh is_cover, không có thì ảnh đầu tiên) – cho thẻ nhóm / danh sách. */
export async function fetchDmCovers(): Promise<Record<string, DmImage>> {
  if (!supabase) return {};
  const { data } = await supabase.from("dm_images").select(IMG_COLS).eq("status", "da_dang").order("sort_order");
  const out: Record<string, DmImage> = {};
  for (const r of (data ?? []) as DmImage[]) if (!out[r.situation_id] || (r.is_cover && !out[r.situation_id].is_cover)) out[r.situation_id] = r;
  return out;
}

// ---- Quản trị ----

export interface DmAdminData {
  images: DmImage[];
  sources: DmSource[];
  contexts: DmContext[];
}

/** Mọi dòng (kể cả nháp / ẩn) – RLS chỉ trả đủ cho người có quyền + 2 lớp. */
export async function adminDmAll(): Promise<DmAdminData> {
  const c = client();
  const [img, src, ctx] = await Promise.all([
    c.from("dm_images").select(IMG_COLS).order("situation_id").order("sort_order"),
    c.from("dm_sources").select(SRC_COLS).order("situation_id").order("sort_order"),
    c.from("dm_contexts").select(CTX_COLS),
  ]);
  const err = img.error ?? src.error ?? ctx.error;
  if (err) throw dmError(err, "Không tải được dữ liệu Thoát Điểm Mù.");
  return { images: (img.data ?? []) as DmImage[], sources: (src.data ?? []) as DmSource[], contexts: (ctx.data ?? []) as DmContext[] };
}

/** Thu nhỏ (cạnh dài ≤ 1280 px) + mã hoá WebP ≤ 150 KB; vẽ lại qua canvas nên bỏ EXIF (vị trí chụp, máy chụp). */
export async function prepareDmImage(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new ApiError("Chỉ nhận ảnh JPG, PNG hoặc WebP.", "type");
  if (file.size > 20 * 1024 * 1024) throw new ApiError("Ảnh lớn quá (tối đa 20 MB).", "too_large");
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new ApiError("Không đọc được ảnh này.", "invalid_file");
  }
  let side = DM_IMAGE_MAX_SIDE;
  for (let round = 0; round < 4; round++, side = Math.round(side * 0.8)) {
    const scale = Math.min(1, side / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) break;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    for (const q of [0.82, 0.72, 0.62, 0.52]) {
      const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", q));
      if (!blob || blob.type !== "image/webp") {
        bitmap.close();
        throw new ApiError("Trình duyệt này không nén được ảnh WebP – dùng Chrome / Edge / Firefox bản mới.", "no_webp");
      }
      if (blob.size <= DM_IMAGE_MAX_BYTES) {
        bitmap.close();
        return { blob, width: canvas.width, height: canvas.height };
      }
    }
  }
  bitmap.close();
  throw new ApiError("Ảnh nén xong vẫn quá 150 KB – thử ảnh khác hoặc cắt bớt.", "too_large");
}

/** Nén + tải ảnh lên kho rồi đăng ký (trạng thái nháp). Trả về mã ảnh. */
export async function adminDmUpload(situationId: string, file: File, alt: string): Promise<string> {
  const { blob, width, height } = await prepareDmImage(file);
  const path = `anh/${situationId}/${crypto.randomUUID()}.webp`;
  const c = client();
  const up = await c.storage.from(DM_BUCKET).upload(path, blob, { contentType: "image/webp", upsert: false, cacheControl: "31536000" });
  if (up.error) {
    const m = up.error.message || "";
    if (/row-level security|unauthorized|403/i.test(m)) throw new ApiError("Chưa có quyền tải ảnh (cần quyền “Thoát Điểm Mù” + đăng nhập 2 lớp).", "forbidden");
    if (/bucket not found/i.test(m)) throw new ApiError("Máy chủ chưa được cập nhật (cần chạy migration 082).", "needs_migration");
    throw new ApiError("Tải ảnh lên không được – thử lại.", "upload_failed");
  }
  const { data, error } = await c.rpc("admin_dm_image_add", { p_path: path, p_bytes: blob.size, p_width: width, p_height: height, p_alt: alt });
  if (error) {
    // đăng ký hỏng → gỡ tệp vừa tải (không để tệp mồ côi trong kho)
    await c.storage.from(DM_BUCKET).remove([path]);
    throw dmError(error, "Không đăng ký được ảnh.");
  }
  return data as string;
}

export type DmImagePatch = Partial<Pick<DmImage, "kind" | "alt" | "caption" | "author" | "source_title" | "source_url" | "license" | "sort_order" | "status">>;

export async function adminDmUpdateImage(id: string, patch: DmImagePatch): Promise<void> {
  const { error } = await client().rpc("admin_dm_image_update", { p_id: id, p_data: patch });
  if (error) throw dmError(error, "Không lưu được ảnh.");
}

export async function adminDmSetCover(id: string): Promise<void> {
  const { error } = await client().rpc("admin_dm_image_set_cover", { p_id: id });
  if (error) throw dmError(error, "Không đặt được ảnh bìa.");
}

export async function adminDmDeleteImage(id: string): Promise<void> {
  const c = client();
  const { data, error } = await c.rpc("admin_dm_image_delete", { p_id: id });
  if (error) throw dmError(error, "Không xoá được ảnh.");
  if (typeof data === "string") await c.storage.from(DM_BUCKET).remove([data]);
}

export interface DmSourceInput {
  id: string | null;
  situation_id: string;
  title: string;
  url: string;
  publisher: string;
  note: string;
  sort_order: number;
  status: DmStatus;
}

export async function adminDmSaveSource(s: DmSourceInput): Promise<string> {
  const { data, error } = await client().rpc("admin_dm_source_save", {
    p_id: s.id,
    p_situation: s.situation_id,
    p_title: s.title,
    p_url: s.url,
    p_publisher: s.publisher || null,
    p_note: s.note || null,
    p_sort: s.sort_order,
    p_status: s.status,
  });
  if (error) throw dmError(error, "Không lưu được nguồn.");
  return data as string;
}

export async function adminDmDeleteSource(id: string): Promise<void> {
  const { error } = await client().rpc("admin_dm_source_delete", { p_id: id });
  if (error) throw dmError(error, "Không xoá được nguồn.");
}

/** Lưu 7 mục bối cảnh; null = xoá. */
export async function adminDmSaveContext(situationId: string, data: BoiCanh | null): Promise<void> {
  const { error } = await client().rpc("admin_dm_context_save", { p_situation: situationId, p_data: data });
  if (error) throw dmError(error, "Không lưu được bối cảnh.");
}
