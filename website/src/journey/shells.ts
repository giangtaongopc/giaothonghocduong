// "Vỏ" 3D tuỳ chọn của xe học sinh tự đi (xe đạp, xe đạp điện, xe máy 50cc): tệp .glb (nén Draco, ảnh WebP được) do nhóm
// dự án đặt vào public/journey/models/ và khai báo trong public/journey/models/models.json. Vỏ CHỈ là hình: vật lý, va
// chạm, vùng mù vẫn theo bảng thông số (vehicles.ts) – mô hình được tự co giãn theo khung xe (BoundingBox).
// Mỗi mục bắt buộc có nguồn + giấy phép (hiện trong hộp Bản quyền & Nguồn tài nguyên); thiếu → bỏ qua, dùng xe đồ chơi.
// Hướng dẫn: website/docs/journey-glb.md. Thuần TypeScript.

export type ShellMode = "bike" | "ebike" | "moto";
export const SHELL_MODES: readonly ShellMode[] = ["bike", "ebike", "moto"];

export interface ShellEntry {
  mode: ShellMode;
  /** Đường dẫn tệp trên web: /journey/models/<file>. */
  url: string;
  /** Tên mô hình, tác giả, giấy phép, nơi tải (ghi công). */
  name: string;
  author: string;
  license: string;
  source: string;
  /** Xoay quanh trục đứng (độ) để đầu xe hướng đúng – mặc định mô hình có đầu xe hướng +Z (chuẩn glTF). */
  yaw: number;
  /** Chiều dài xe muốn hiện (m) – mặc định theo xe đồ chơi cùng loại. */
  length?: number;
}

export const MODELS_DIR = "/journey/models/";
export const MODELS_MANIFEST = `${MODELS_DIR}models.json`;
/** Bộ giải mã Draco tự đặt trên web (chính sách bảo mật của trang không cho tải mã từ máy chủ khác). */
export const DRACO_PATH = "/draco/gltf/";

/** Giấy phép cho phép dùng trong sản phẩm giáo dục, có ghi công (không nhận bản "chỉ dùng cá nhân", "NC", "ND"…). */
const LICENSES = /^(CC0(\s1\.0)?|CC BY(\s4\.0)?|CC BY-SA(\s4\.0)?|MIT|Public Domain|Thuộc dự án)$/i;
const FILE = /^[a-z0-9][a-z0-9-]{0,60}\.glb$/;

/** Đọc + kiểm tra models.json; mục sai (tên tệp lạ, thiếu nguồn / giấy phép, giấy phép không phù hợp) bị bỏ, kèm lý do. */
export function parseShells(raw: unknown): { shells: Partial<Record<ShellMode, ShellEntry>>; skipped: string[] } {
  const shells: Partial<Record<ShellMode, ShellEntry>> = {};
  const skipped: string[] = [];
  const list = raw && typeof raw === "object" ? (raw as { shells?: unknown }).shells : undefined;
  if (!list || typeof list !== "object") return { shells, skipped };
  for (const [mode, v] of Object.entries(list as Record<string, unknown>)) {
    if (!(SHELL_MODES as readonly string[]).includes(mode)) {
      skipped.push(`${mode}: không phải xe đạp / xe đạp điện / xe máy 50cc`);
      continue;
    }
    const e = (v ?? {}) as Record<string, unknown>;
    const str = (k: string) => (typeof e[k] === "string" ? (e[k] as string).trim() : "");
    const file = str("file");
    if (!FILE.test(file)) {
      skipped.push(`${mode}: tên tệp phải là chữ thường, số, gạch ngang, đuôi .glb`);
      continue;
    }
    const name = str("name");
    const author = str("author");
    const license = str("license");
    const source = str("source");
    if (!name || !author || !source) {
      skipped.push(`${mode}: thiếu tên mô hình / tác giả / nguồn`);
      continue;
    }
    if (!LICENSES.test(license)) {
      skipped.push(`${mode}: giấy phép "${license}" chưa được nhận (cần CC0, CC BY, CC BY-SA, MIT hoặc Thuộc dự án)`);
      continue;
    }
    const yaw = typeof e.yaw === "number" && Number.isFinite(e.yaw) ? e.yaw : 0;
    const length = typeof e.length === "number" && e.length > 0.5 && e.length < 4 ? e.length : undefined;
    shells[mode as ShellMode] = { mode: mode as ShellMode, url: MODELS_DIR + file, name, author, license, source, yaw, ...(length ? { length } : {}) };
  }
  return { shells, skipped };
}

/** Tải danh sách vỏ (không có tệp / lỗi mạng → không có vỏ nào, trò chơi dùng xe đồ chơi). */
export async function loadShells(): Promise<Partial<Record<ShellMode, ShellEntry>>> {
  try {
    const r = await fetch(MODELS_MANIFEST, { cache: "no-cache" });
    if (!r.ok) return {};
    const { shells, skipped } = parseShells(await r.json());
    if (skipped.length && import.meta.env.DEV) console.warn("models.json – bỏ qua:", skipped);
    return shells;
  } catch {
    return {};
  }
}
