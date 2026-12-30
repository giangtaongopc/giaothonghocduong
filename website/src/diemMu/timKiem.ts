// Trang Thoát Điểm Mù nào cho máy tìm kiếm (Google) đọc: chỉ tình huống ĐÃ CÓ MÔ PHỎNG và chủ dự án ĐÃ DUYỆT. Dùng chung cho
// trang web (thẻ noindex – src/pages/DiemMu/shared.tsx) và bước build (HTML xuất sẵn + sitemap – src/seo/pages.ts).
// Duyệt thêm nhóm / tình huống: sửa hai danh sách dưới đây rồi chạy `npm run seo:sync-vercel`.
import { coMoPhong } from "./scene/load";
import { getTinhHuong, NGAN_HANG, soNhom, tinhHuongTrongNhom } from "./data";
import type { Nhom, TinhHuong } from "./types";
import type { Tx } from "@/i18n/tx";
import { dien } from "./dien";

/** Nhóm đã duyệt trọn. */
const NHOM_DUYET: readonly number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26];
/** Tình huống duyệt lẻ trong nhóm chưa duyệt trọn (chưa có). */
const DUYET_LE: readonly string[] = [];

export const moTimKiem = (id: string | undefined): boolean => {
  const t = getTinhHuong(id);
  return !!t && coMoPhong(t.id) && (NHOM_DUYET.includes(t.nhom) || DUYET_LE.includes(t.id));
};
export const tinhHuongMo = (so: number): TinhHuong[] => tinhHuongTrongNhom(so).filter((t) => moTimKiem(t.id));
export const nhomMo = (): Nhom[] => NGAN_HANG.nhom.filter((n) => tinhHuongMo(n.so).length > 0);

// Tiêu đề + mô tả: trang web và HTML xuất sẵn dùng chung để không lệch nhau (chưa kèm đuôi tên website)
export const metaTrangChinh = (tx: Tx = dien) => ({
  title: tx("Thoát Điểm Mù – 26 nhóm tình huống bị che khuất"),
  description: tx("Nhận ra cái gì đang che ai trên đường và cách xử lý an toàn trước khi người bị che lộ ra. Có mô phỏng 3D cách sai và cách đúng."),
});
export const metaNhom = (n: Nhom, tx: Tx = dien) => ({
  title: tx("Nhóm {n}: {ten} – Thoát Điểm Mù", { n: soNhom(n.so), ten: tx(n.ten) }),
  description: tx("Các tình huống điểm mù nhóm {ten}: ai bị che, điều không nên làm và cách xử lý an toàn.", { ten: tx(n.ten) }),
});
export const metaTinhHuong = (t: TinhHuong, tx: Tx = dien) => ({ title: tx("{ten} – Thoát Điểm Mù", { ten: tx(t.ten) }), description: tx(t.mo_ta) });
