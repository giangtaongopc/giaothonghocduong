// VÙNG MÙ THỐNG NHẤT (MT-045, GĐ1 – docs/diem-mu/vung-mu-thong-nhat.md): MỘT nguồn vùng mù cho Thoát Điểm Mù.
//   * Xe lớn có thông số trong src/game/vision/specs.ts (xe tải, xe buýt, xe khách, container…): vùng mù TÍNH BẰNG CÙNG thuật toán
//     dò tia của trang chủ / chuyên đề (cùng cabin, mắt tài xế, gương theo QCVN 09:2024 + QCVN 33:2024), theo đúng chiều dài
//     xe trong cảnh – script `npm run diem-mu:vung-mu` sinh src/data/diem-mu/vung-mu.json.
//   * Xe chưa có thông số (ô tô con, SUV, xe van, xe tải nhỏ, xe máy, máy công trình…): GIẢ ĐỊNH – vùng vẽ tay của ngân hàng
//     tình huống, chờ catalogue (chủ dự án tìm).
//   * Database (bảng dm_vung_mu, migration 083) – quản trị viên thêm / sửa / xoá ở /admin/vung-mu-xe. Dòng trong database
//     THAY dữ liệu đóng gói của loại xe đó; xoá dòng = quay về dữ liệu đóng gói.
// TypeScript thuần – không React / three.js.
import type { Pt, Vocab, Zone } from "./scene/types";

/** Nguồn của bộ vùng mù một loại xe. */
export type NguonVungMu = "thong-so" | "gia-dinh" | "catalogue";
export const NGUON_VUNG_MU: Record<NguonVungMu, string> = {
  "thong-so": "Tính từ thông số xe (dò tia, gương theo QCVN 09:2024 / QCVN 33:2024) – thông số xe còn giả định, chờ catalogue",
  "gia-dinh": "Giả định – vùng vẽ tay của ngân hàng tình huống, chờ catalogue",
  catalogue: "Theo catalogue nhà sản xuất",
};

/** Bộ vùng mù của một loại xe. Toạ độ theo thân xe như vocab: x tiến về trước, y sang trái, gốc tại tâm xe (rơ-moóc: gốc tại chốt kéo). */
export interface VungMuXe {
  loai: string;
  ten: string;
  nguon: NguonVungMu;
  ghiChu: string;
  zones: Zone[];
  /** chỉ xe có rơ-moóc (container): vùng mù theo khung rơ-moóc – gập theo góc khớp nối khi rẽ */
  trailerZones?: Zone[];
}

export interface VungMuBo {
  version: string;
  /** phiên bản thông số + thuật toán dò tia dùng khi sinh */
  specVersion: string;
  algoVersion: string;
  /** người bị khuất dùng để tính (giống trang chủ) */
  nguoiMau: string;
  /** vùng mù phía sau chỉ vẽ tới ngần này mét sau đuôi xe (chủ dự án chọn 20/12/2026) – thực tế còn dài hơn */
  sauToiDa: number;
  xe: Record<string, VungMuXe>;
}

/** Giới hạn kiểm tra (trùng điều kiện trong hàm SQL dm_vung_mu_valid). */
export const VM_GIOI_HAN = { maxZones: 64, maxPts: 200, maxCoord: 100, maxHmax: 20, maxNote: 1000, maxTen: 80 } as const;
export const VM_LOAI_RE = /^[a-z][a-z0-9_]{1,29}$/;
export const VM_TEN_VUNG_RE = /^[a-z][a-z0-9_]{0,39}$/;

/** Kiểm hợp lệ một danh sách vùng; trả lỗi đầu tiên (tiếng Việt) hoặc null. */
export function loiVung(zones: unknown, ten = "Vùng"): string | null {
  if (!Array.isArray(zones)) return `${ten}: phải là danh sách.`;
  if (zones.length > VM_GIOI_HAN.maxZones) return `${ten}: tối đa ${VM_GIOI_HAN.maxZones} vùng.`;
  for (const [i, z] of zones.entries()) {
    const k = `${ten} ${i + 1}`;
    if (!z || typeof z !== "object") return `${k}: dữ liệu hỏng.`;
    const o = z as Record<string, unknown>;
    if (typeof o.name !== "string" || !VM_TEN_VUNG_RE.test(o.name)) return `${k}: mã vùng chỉ gồm chữ thường không dấu, số, gạch dưới.`;
    if (typeof o.label !== "string" || o.label.trim().length < 2 || o.label.length > 120) return `${k}: tên hiển thị 2–120 ký tự.`;
    if (typeof o.hmax !== "number" || !(o.hmax > 0 && o.hmax <= VM_GIOI_HAN.maxHmax)) return `${k}: chiều cao che (hmax) từ 0 tới ${VM_GIOI_HAN.maxHmax} m.`;
    if (!Array.isArray(o.poly) || o.poly.length < 3 || o.poly.length > VM_GIOI_HAN.maxPts) return `${k}: đa giác cần 3–${VM_GIOI_HAN.maxPts} điểm.`;
    for (const p of o.poly)
      if (!Array.isArray(p) || p.length !== 2 || !p.every((c) => typeof c === "number" && Number.isFinite(c) && Math.abs(c) <= VM_GIOI_HAN.maxCoord))
        return `${k}: mỗi điểm là [x, y] (m), trong khoảng ±${VM_GIOI_HAN.maxCoord}.`;
    if (Math.abs(dienTich(o.poly as Pt[])) < 0.05) return `${k}: đa giác gần như không có diện tích.`;
  }
  return null;
}

export function loiVungMuXe(x: VungMuXe): string | null {
  if (!VM_LOAI_RE.test(x.loai)) return "Mã loại xe chỉ gồm chữ thường không dấu, số, gạch dưới (2–30 ký tự).";
  if (x.ten.trim().length < 2 || x.ten.length > VM_GIOI_HAN.maxTen) return `Tên loại xe 2–${VM_GIOI_HAN.maxTen} ký tự.`;
  if (!(x.nguon in NGUON_VUNG_MU)) return "Nguồn không hợp lệ.";
  if (x.ghiChu.length > VM_GIOI_HAN.maxNote) return `Ghi chú tối đa ${VM_GIOI_HAN.maxNote} ký tự.`;
  return loiVung(x.zones) ?? (x.trailerZones ? loiVung(x.trailerZones, "Vùng rơ-moóc") : null);
}

export function dienTich(poly: Pt[]): number {
  let s = 0;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) s += poly[j][0] * poly[i][1] - poly[i][0] * poly[j][1];
  return s / 2;
}

/**
 * Áp bộ vùng mù vào vocab của ngân hàng: vùng của mỗi loại xe có trong bộ THAY vùng vẽ tay của vocab (rơ-moóc cũng vậy).
 * `ghiDe` (dòng database) áp sau, thay dòng đóng gói cùng loại. Không đổi vocab gốc – trả bản sao.
 */
export function apVungMu(vocab: Vocab, bo: VungMuBo, ghiDe: VungMuXe[] = []): Vocab {
  const theoLoai = new Map<string, VungMuXe>(Object.entries(bo.xe));
  for (const x of ghiDe) if (!loiVungMuXe(x)) theoLoai.set(x.loai, x);
  const vehicles: Vocab["vehicles"] = {};
  for (const [k, v] of Object.entries(vocab.vehicles)) {
    const x = theoLoai.get(k);
    if (!x) {
      vehicles[k] = v;
      continue;
    }
    vehicles[k] = {
      ...v,
      zones: x.zones,
      trailer: v.trailer ? { ...v.trailer, zones: x.trailerZones ?? [] } : v.trailer,
    };
  }
  return { ...vocab, vehicles };
}
