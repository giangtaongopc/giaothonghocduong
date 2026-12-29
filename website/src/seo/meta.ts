// Tiêu đề + mô tả từng trang: dùng chung cho trình duyệt (đổi document.title khi chuyển trang) và bước build xuất sẵn
// HTML cho máy tìm kiếm / công cụ AI (scripts/prerender.mjs). Tên "Giao Thông Học Đường" đứng đầu để AI không nhầm với trang
// khác có tên miền gần giống.

import { fill, langPath, type Lang } from "@/i18n";
import type { Tx } from "@/i18n/tx";

export const SITE_URL = "https://giaothonghocduong.com";
const BRAND = "Giao Thông Học Đường";

export interface PageMeta {
  title: string;
  description: string;
}

export const DEFAULT_META: PageMeta = {
  title: `${BRAND} – Luật giao thông Việt Nam và điểm mù`,
  description: `${BRAND} (giaothonghocduong.com) giúp học sinh học luật giao thông Việt Nam, luyện nhường đường và khám phá điểm mù xe lớn bằng mô phỏng 3D.`,
};

const t = (s: string) => `${s} | ${BRAND}`;
export const pageMeta = (title: string, description: string): PageMeta => ({ title: t(title), description });

/** Trang có đường dẫn cố định. */
export const STATIC_META: Readonly<Record<string, PageMeta>> = {
  "/": DEFAULT_META,
  "/kien-thuc": {
    title: t("7 bài kiến thức an toàn giao thông cho học sinh"),
    description:
      "Biển báo quanh trường, xe đạp điện, mũ bảo hiểm, đi đúng làn, qua giao lộ, đi bộ qua đường, điểm mù xe lớn – mỗi bài khoảng 3 phút, có câu hỏi ôn tập và căn cứ luật.",
  },
  "/hoi-dap": {
    title: t("Hỏi – đáp an toàn giao thông, điểm mù xe lớn"),
    description:
      "Điểm mù xe tải ở đâu, dừng đèn đỏ cạnh xe lớn đứng chỗ nào, xe đạp điện đi làn nào, nhường đường ở vòng xuyến… – trả lời ngắn, kèm nguyên văn Luật 36/2024/QH15.",
  },
  "/tinh-huong": {
    title: t("Tình huống trên đường đến trường – luyện xử lý 60 giây"),
    description: "Các tình huống 3D trên đường đến trường: xem cảnh, dừng đúng lúc nguy hiểm, chọn cách xử lý và thấy hậu quả, kèm giải thích và căn cứ luật.",
  },
  "/tinh-huong-bien-doi": {
    title: t("Tình huống biến đổi – mỗi lần chơi một cảnh mới"),
    description: "Máy tự sinh cảnh mới từ các tình huống đã duyệt: đổi xe, tốc độ, vị trí nhưng giữ nguyên bài học, có bảng xếp hạng.",
  },
  "/nhuong-duong": {
    title: t("Xe nào đi trước? Luyện nhường đường theo luật"),
    description: "Máy tự sinh ngã ba, ngã tư, vòng xuyến có biển, đèn, xe ưu tiên và tự giải theo Luật 36/2024/QH15, lời giải từng bước có căn cứ.",
  },
  "/mo-phong-tinh-huong-giao-thong": {
    title: t("Mô phỏng tình huống giao thông – cho xe chạy theo luật, xem vì sao"),
    description:
      "Dựng ngã tư có đèn, biển, xe ưu tiên; xem đoạn đường gần trường học, công trường, xe chữa cháy; cho xe chạy theo Luật 36/2024 kèm lời giải và căn cứ.",
  },
  "/sa-hinh-a1": {
    title: t("Thi thử sa hình A1 mô phỏng 3D"),
    description: "Chạy thử 4 bài sa hình hạng A1 (hình số 8, đường thẳng, vạch cản, gồ ghề) trên điện thoại, bàn phím hoặc tay cầm game, chấm 100 điểm.",
  },
  "/choi": {
    title: t("Góc nhìn tài xế – điểm mù xe lớn 3D"),
    description: "Ngồi ghế tài xế xe lớn trong cảnh 3D trên đường đến trường: nhận ra điểm mù, chọn chỗ dừng an toàn, nhận huy hiệu.",
  },
  "/goc-nhin-da-tinh-huong": {
    title: t("Góc nhìn đa tình huống – điểm mù xe lớn qua 8 tình huống"),
    description:
      "Ngồi ghế tài xế xe tải, xe buýt, container, xe bồn, xe trộn bê tông trong 8 tình huống có đèn tín hiệu thật: rẽ phải, lùi, chuyển làn, cổng trường, ban đêm. Gương chiếu hậu thật trên mọi xe.",
  },
  "/choi-nhanh": {
    title: t("Chơi nhanh – thi cả lớp bằng mã 6 số"),
    description: "Thầy cô tạo phòng, học sinh vào bằng mã 6 chữ số, chơi câu hỏi an toàn giao thông theo đội, chiếu kết quả lên máy chiếu.",
  },
  "/hoat-dong": {
    title: t("Hoạt động – album ảnh, bài viết, video"),
    description: "Album ảnh, bài viết và video các buổi trải nghiệm an toàn giao thông, thi đấu, gian hàng của Giao Thông Học Đường cùng bài học sinh gửi.",
  },
  "/diem-nguy-hiem": {
    title: t("Điểm nguy hiểm trên đường đến trường qua ảnh học sinh"),
    description: "Xem học sinh ghi nhận những điểm nguy hiểm trên đường đến trường. Thầy cô duyệt bài trước khi đăng, khuôn mặt và biển số được làm mờ.",
  },
  "/diem-nguy-hiem/gui-bai": {
    title: t("Gửi bài điểm nguy hiểm quanh trường"),
    description: "Học sinh gửi ảnh và mô tả một chỗ nguy hiểm trên đường đến trường.",
  },
  "/hoat-dong/yeu-cau-go": {
    title: t("Yêu cầu gỡ ảnh"),
    description: "Cách yêu cầu gỡ ảnh có em hoặc con em mình trên trang Hoạt động của Giao Thông Học Đường.",
  },
  "/xep-hang": { title: t("Bảng xếp hạng"), description: "Bảng xếp hạng theo ngày, tuần, tháng, theo trường và lớp của người chơi Giao Thông Học Đường." },
  "/tra-cuu": { title: t("Tra cứu chứng nhận"), description: "Tra cứu chứng nhận hoàn thành do Giao Thông Học Đường cấp bằng mã chứng nhận." },
  "/minh-bach": {
    title: t("Tính minh bạch – nguồn và độ chính xác"),
    description: "Nội dung luật trên Giao Thông Học Đường lấy từ đâu, đối chiếu thế nào, phần nào là lời khuyên an toàn chứ không phải câu chữ của luật.",
  },
  "/nguon": {
    title: t("Nguồn tài liệu và tài nguyên"),
    description: "Danh sách văn bản, tài liệu, phông chữ, thư viện và tài nguyên dùng trong Giao Thông Học Đường.",
  },
  "/quyen-rieng-tu": { title: t("Chính sách dữ liệu"), description: "Giao Thông Học Đường thu những dữ liệu gì của học sinh, dùng để làm gì và cách xoá." },
  "/dieu-khoan": { title: t("Điều khoản sử dụng"), description: "Điều khoản sử dụng website Giao Thông Học Đường (giaothonghocduong.com)." },
};

/** Hàm dịch: mặc định giữ tiếng Việt. Trình duyệt truyền useTx("seo") (ghép với từ điển của trang); lúc build
 *  truyền hàm dịch gộp mọi từ điển (src/seo/seoTx.ts). */
const keep: Tx = (s, vars) => fill(s, vars);
const SUFFIX = ` | ${BRAND}`;

/** Tiêu đề + mô tả của trang cố định theo thứ tiếng (giữ đuôi " | Giao Thông Học Đường"). */
export function trMeta(m: PageMeta, tx: Tx): PageMeta {
  const title = m.title.endsWith(SUFFIX) ? tx(m.title.slice(0, -SUFFIX.length)) + SUFFIX : tx(m.title);
  return { title, description: tx(m.description) };
}

/** Trang bài học (nội dung tiếng Việt gốc; tx dịch cả mẫu câu lẫn nội dung). */
export const lessonMeta = (l: { title: string; summary: string }, tx: Tx = keep): PageMeta => ({
  title: t(tx(l.title === "Biển báo quanh trường" ? "Biển báo quanh trường: 4 nhóm biển thường gặp" : l.title)),
  description: tx(l.summary),
});

/** Trang điểm mù của một loại xe lớn. */
export const vehicleMeta = (v: { name: string; summary: string }, tx: Tx = keep): PageMeta => ({
  title: t(tx("Điểm mù {xe} – mô phỏng 3D", { xe: tx(v.name).toLowerCase() })),
  description: tx(v.summary),
});

/** Trang một tình huống trên đường đến trường. */
export const situationMeta = (s: { title: string; brief: string; lesson: string }, tx: Tx = keep): PageMeta => ({
  title: t(tx(s.title)),
  description: tx(s.brief),
});

/** Ghép hai hàm dịch: câu có trong `a` (từ điển seo) dùng `a`, không thì `b` (từ điển của trang). */
export const orTx =
  (a: Tx, b: Tx): Tx =>
  (s, vars) => {
    const r = a(s, vars);
    return r !== fill(s, vars) ? r : b(s, vars);
  };

/** Đường dẫn chuẩn (bỏ dấu / cuối). */
export const normPath = (p: string) => (p === "/" ? "/" : p.replace(/\/+$/, ""));

/** Chỉ lấy pathname để tham số dùng mở lại cảnh không tạo một địa chỉ lập chỉ mục khác. */
export const canonicalUrl = (address: string, lang: Lang) =>
  SITE_URL + langPath(normPath(new URL(address, SITE_URL).pathname), lang);

/** Đặt tiêu đề + mô tả cho trang đang xem (trình duyệt). */
export function setDocumentMeta(m: PageMeta) {
  document.title = m.title;
  document.querySelector('meta[name="description"]')?.setAttribute("content", m.description);
}
