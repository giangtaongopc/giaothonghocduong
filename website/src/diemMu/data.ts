// THOÁT ĐIỂM MÙ – dữ liệu cho trang web. Chỉ đọc bản công khai đã lọc (thoat-diem-mu.gen.json, sinh bằng
// npm run diem-mu:gen); KHÔNG nhập ngan-hang-v4_2.json ở đây vì tệp gốc có trường đối chiếu luật dùng nội bộ.
import raw from "@/data/diem-mu/thoat-diem-mu.gen.json";
import type { NganHang, Nhom, TinhHuong, Vai } from "./types";
import { coBoiCanhTruong, doiHocSinh, doiMoiChuoi } from "./vaiNguoi";

/** Tình huống có bối cảnh trường học (theo chữ của ngân hàng) – xem vaiNguoi.ts. */
export const laBoiCanhTruong = (t: TinhHuong) => coBoiCanhTruong(t.ten, t.mo_ta, t.giai_thich_replay, ...t.hanh_dong_sai, ...t.dap_an);

const goc = raw as unknown as NganHang;
/** Ngoài bối cảnh trường học, người đi bộ là người lớn: chữ "học sinh" đổi thành "người đi bộ" lúc hiển thị (tệp gốc giữ nguyên). */
export const NGAN_HANG: NganHang = {
  ...goc,
  tinh_huong: goc.tinh_huong.map((t) => (laBoiCanhTruong(t) ? t : doiMoiChuoi(t, (x) => doiHocSinh(x)))),
};

export const THAM_DINH_NOTE = "Nội dung mang tính giáo dục, đang chờ thẩm định chuyên môn.";

const byId = new Map(NGAN_HANG.tinh_huong.map((t) => [t.id, t]));
export const getTinhHuong = (id: string | undefined): TinhHuong | undefined => (id ? byId.get(id.toUpperCase()) : undefined);

export const getNhom = (so: number): Nhom | undefined => NGAN_HANG.nhom.find((n) => n.so === so);
export const tinhHuongTrongNhom = (so: number) => NGAN_HANG.tinh_huong.filter((t) => t.nhom === so);

/** "01", "02"… */
export const soNhom = (so: number) => String(so).padStart(2, "0");

/** Tên vai ngắn cho nhãn: bỏ phần giải thích trong ngoặc ở từ điển. */
export const tenVai = (v: Vai) => (NGAN_HANG.vai[v] ?? v).replace(/\s*\(.*\)\s*$/, "");

/** Các bước xử lý theo đúng thứ tự bat_buoc, dịch mã sang chữ bằng từ điển. */
export const cacBuoc = (t: TinhHuong) => t.thao_tac.bat_buoc.map((ma) => ({ ma, ...(NGAN_HANG.thao_tac_dung[ma] ?? { nhom: "", mo_ta: ma }) }));

import canCuRaw from "@/data/diem-mu/can-cu.gen.json";
import type { CanCuFile, CanCuTrich } from "./canCu";
import type { VariantId } from "./scene/types";

const CAN_CU = canCuRaw as unknown as CanCuFile;
export const CAN_CU_VAN_BAN = CAN_CU.van_ban;
export const CAN_CU_NOTE =
  "Trích nguyên văn từ bản gốc Luật 36/2024/QH15 (chưa kèm văn bản sửa đổi). Điều khoản gắn với từng tình huống là đề xuất, đang chờ thẩm định chuyên môn.";
/** Thêm vào ghi chú khi tình huống có trích QCVN 41. */
export const CAN_CU_NOTE_QCVN = "Phần vạch kẻ đường, biển báo trích từ QCVN 41:2024/BGTVT.";

/** Căn cứ pháp luật theo cách làm đang xem: "Đừng làm" → điều bị làm trái, "Nên làm" → điều được làm đúng; kèm ghi chú (nếu có).
 * xeKia: có khoản là trách nhiệm của xe kia – không nói cách làm của Bạn "trái luật" / "làm theo luật". */
export function canCuCua(id: string, cach: VariantId): { trich: CanCuTrich[]; ghi_chu?: string[]; xeKia?: boolean } {
  const c = CAN_CU.theo_tinh_huong[id];
  if (!c) return { trich: [] };
  const [refs, rieng] = cach === "wrong" ? [c.sai, c.ghi_chu_sai] : [c.dung, c.ghi_chu_dung];
  const ghiChu = [rieng, c.ghi_chu].filter((x): x is string => !!x);
  return { trich: refs.map((r) => CAN_CU.trich[r]).filter(Boolean), ghi_chu: ghiChu.length ? ghiChu : undefined, xeKia: !!rieng };
}

// 7 mục bối cảnh từ ngân hàng của chủ dự án (boi-canh.gen.json, sinh bằng npm run diem-mu:boi-canh). Trang dùng chữ trong
// database (/admin/thoat-diem-mu) trước, mục nào trống mới lấy bản này.
import boiCanhRaw from "@/data/diem-mu/boi-canh.gen.json";
import type { BoiCanh } from "./types";

const boiCanhTheoId = (boiCanhRaw as { tinh_huong: Record<string, Partial<BoiCanh>> }).tinh_huong;
export function boiCanhGoc(id: string): Partial<BoiCanh> {
  const b = boiCanhTheoId[id.toUpperCase()];
  if (!b) return {};
  const t = getTinhHuong(id);
  return t && !laBoiCanhTruong(t) ? doiMoiChuoi(b, (x) => doiHocSinh(x)) : b;
}
