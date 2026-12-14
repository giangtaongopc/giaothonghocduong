// THOÁT ĐIỂM MÙ – dữ liệu cho trang web. Chỉ đọc bản công khai đã lọc (thoat-diem-mu.gen.json, sinh bằng
// npm run diem-mu:gen); KHÔNG nhập ngan-hang-v4_2.json ở đây vì tệp gốc có trường đối chiếu luật dùng nội bộ.
import raw from "@/data/diem-mu/thoat-diem-mu.gen.json";
import type { NganHang, Nhom, TinhHuong, Vai } from "./types";

export const NGAN_HANG = raw as unknown as NganHang;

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

/** Ảnh đại diện nhóm: ảnh của tình huống đầu tiên trong nhóm đã có ảnh. */
export const anhNhom = (so: number) => tinhHuongTrongNhom(so).find((t) => t.anh)?.anh ?? null;
