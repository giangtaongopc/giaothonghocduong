// Tải dữ liệu mô phỏng theo từng tình huống (mỗi tình huống một tệp JSON, tải lười để không kéo hết vào trang).
import { getTinhHuong, laBoiCanhTruong } from "../data";
import { coBoiCanhTruong, doiHocSinh, doiMoiChuoi } from "../vaiNguoi";
import type { Scene, Vocab } from "./types";
import { apVungMu, type VungMuBo } from "../vungMu";

const scenes = import.meta.glob<{ default: Scene }>("../../data/diem-mu/scenes/BM*.json");
const keyOf = (id: string) => `../../data/diem-mu/scenes/${id.toUpperCase()}.json`;

export const coMoPhong = (id: string) => keyOf(id) in scenes;

/**
 * Mô phỏng ngoài bối cảnh trường học (theo chữ của ngân hàng – xem vaiNguoi.ts): nhân vật đi bộ là người lớn – loại
 * `hoc_sinh` → `nguoi_di_bo` (mô hình người lớn, không ba lô), chữ "học sinh đi bộ" → "người qua đường".
 * Bối cảnh trường học giữ nguyên "học sinh". Dữ liệu sinh không đổi, chỉ đổi lúc tải.
 */
export function chuanHoaCanh(scene: Scene, truong: boolean): Scene {
  if (truong) return scene;
  const s = doiMoiChuoi(scene, (x) => doiHocSinh(x, true));
  for (const a of s.actors) if (a.type === "hoc_sinh") a.type = "nguoi_di_bo";
  return s;
}

const laTruong = (id: string, s: Scene) => {
  const t = getTinhHuong(id);
  return t ? laBoiCanhTruong(t) : coBoiCanhTruong(s.title, s.description);
};

const cache = new Map<string, Promise<Scene>>();
export function loadScene(id: string): Promise<Scene> {
  const k = keyOf(id);
  const f = scenes[k];
  if (!f) return Promise.reject(new Error("Chưa có mô phỏng cho " + id));
  let p = cache.get(k);
  if (!p) {
    p = f().then((m) => chuanHoaCanh(m.default, laTruong(id, m.default)));
    cache.set(k, p);
  }
  return p;
}

let vocab: Promise<Vocab> | null = null;
/**
 * Vocab của ngân hàng + VÙNG MÙ THỐNG NHẤT (MT-045, diemMu/vungMu.ts): vùng của mỗi loại xe lấy từ database dm_vung_mu
 * (quản trị sửa được), loại xe không có dòng thì dùng dữ liệu đóng gói src/data/diem-mu/vung-mu.json (tính từ specs.ts).
 * Database lỗi / chậm quá 2,5 s → chỉ dùng dữ liệu đóng gói.
 */
export function loadVocab(): Promise<Vocab> {
  return (vocab ??= Promise.all([
    import("../../data/diem-mu/scenes/vocab.json"),
    import("../../data/diem-mu/vung-mu.json"),
    import("@/lib/vungMuApi").then((m) => m.fetchVungMu()).catch(() => null),
  ]).then(([v, b, db]) => apVungMu(v.default as unknown as Vocab, b.default as unknown as VungMuBo, db ?? [])));
}
