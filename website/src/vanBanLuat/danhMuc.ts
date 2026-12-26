// Danh mục văn bản của /van-ban-luat. Văn bản có `nap` là đã đủ toàn văn bản đang áp dụng; chưa có thì trang chỉ hiện thông tin
// và các đoạn web đang trích. Thêm văn bản: thêm tệp Word vào Doc/ → scripts/gen_van_ban_luat.ts → `npm run luat:gen` → mục ở đây.
import { LUAT36 } from "./neo";
import type { VanBan } from "./types";

export interface MucVanBan {
  slug: string;
  soHieu: string;
  ten: string;
  loai: "Luật" | "Nghị định" | "Thông tư" | "Quy chuẩn";
  coQuan: string;
  banHanh: string;
  hieuLuc: string;
  /** Bản đang hiện gồm những lần sửa đổi nào / vì sao chưa có toàn văn */
  tinhTrang: string;
  gioiThieu: string;
  nguon?: { ten: string; url: string }[];
  nap?: () => Promise<{ default: unknown }>;
}

export const VAN_BAN: readonly MucVanBan[] = [
  {
    slug: LUAT36,
    soHieu: "36/2024/QH15",
    ten: "Luật Trật tự, an toàn giao thông đường bộ",
    loai: "Luật",
    coQuan: "Quốc hội",
    banHanh: "27/6/2024",
    hieuLuc: "01/01/2025",
    tinhTrang:
      "Đã gồm phần sửa đổi, bổ sung theo Điều 7 Luật số 118/2025/QH15 (hiệu lực từ 01/7/2026). Chỗ nào đã sửa có nhãn riêng và xem lại được nội dung cũ.",
    gioiThieu: "Quy tắc giao thông, phương tiện, người lái xe, xử lý tai nạn. Đây là căn cứ chính của các bài học và mô phỏng trên web.",
    nguon: [
      { ten: "Văn bản hợp nhất 55/VBHN-VPQH – Công báo Chính phủ", url: "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-55-vbhn-vpqh-469185.htm" },
    ],
    nap: () => import("./data/luat-36-2024.json"),
  },
  {
    slug: "luat-duong-thuy-noi-dia",
    soHieu: "56/VBHN-VPQH",
    ten: "Luật Giao thông đường thủy nội địa (văn bản hợp nhất)",
    loai: "Luật",
    coQuan: "Quốc hội",
    banHanh: "Hợp nhất ngày 23/3/2026 từ Luật số 23/2004/QH11",
    hieuLuc: "01/01/2005",
    tinhTrang: "Văn bản hợp nhất, đã gồm các lần sửa đổi. Bấm số nhỏ trong ngoặc vuông để xem chú thích.",
    gioiThieu: "Quy tắc đi lại trên sông, kênh; bến đò, sức chở và an toàn của hành khách. Dùng ở trạm Bến phà, bến đò của Con đường đến trường.",
    nap: () => import("./data/luat-duong-thuy-noi-dia.json"),
  },
  {
    slug: "qcvn-41-2024",
    soHieu: "QCVN 41:2024/BGTVT",
    ten: "Quy chuẩn kỹ thuật quốc gia về báo hiệu đường bộ",
    loai: "Quy chuẩn",
    coQuan: "Bộ Giao thông vận tải",
    banHanh: "15/11/2024",
    hieuLuc: "01/01/2025",
    tinhTrang:
      "Có đủ 84 điều và các Phụ lục A đến G: đèn tín hiệu, ý nghĩa từng biển báo, biển phụ, vạch kẻ đường. Trang này chỉ có chữ và bảng; hình vẽ (trừ các biển web có mẫu) và Phụ lục I đến P về cột kilômét, kích thước chữ, bản vẽ chi tiết của biển thì xem ở bản gốc.",
    gioiThieu: "Hình dạng, màu sắc, ý nghĩa của biển báo, vạch kẻ đường, đèn tín hiệu.",
    nap: () => import("./data/qcvn-41-2024.json"),
  },
  {
    slug: "luat-duong-bo-35-2024",
    soHieu: "35/2024/QH15",
    ten: "Luật Đường bộ",
    loai: "Luật",
    coQuan: "Quốc hội",
    banHanh: "27/6/2024",
    hieuLuc: "01/01/2025",
    tinhTrang:
      "Văn bản hợp nhất ngày 23/9/2026, đã gồm Luật số 118/2025/QH15 (hiệu lực 01/7/2026) và Luật số 24/2026/QH16. Phần sửa theo Luật số 24/2026/QH16 đến ngày 01/3/2027 mới có hiệu lực. Bấm số nhỏ để xem chú thích từng chỗ sửa.",
    gioiThieu: "Quy hoạch, xây dựng, quản lý đường bộ và vận tải đường bộ.",
    nguon: [
      {
        ten: "Văn bản hợp nhất 144/2026/VBHN-LQ-VPQH – Công báo Chính phủ",
        url: "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-144-2026-vbhn-lq-vpqh-470557.htm",
      },
    ],
    nap: () => import("./data/luat-duong-bo-35-2024.json"),
  },
  {
    slug: "luat-duong-sat-95-2025",
    soHieu: "95/2025/QH15",
    ten: "Luật Đường sắt",
    loai: "Luật",
    coQuan: "Quốc hội",
    banHanh: "27/6/2025",
    hieuLuc: "01/01/2026",
    tinhTrang:
      "Văn bản hợp nhất ngày 25/3/2026, đã gồm phần sửa đổi theo Luật Quy hoạch, Luật Xây dựng và Luật Đầu tư năm 2025. Bấm số nhỏ để xem chú thích từng chỗ sửa.",
    gioiThieu: "An toàn đường sắt, hành lang an toàn, chỗ đường bộ giao với đường sắt.",
    nguon: [
      { ten: "Văn bản hợp nhất 75/VBHN-VPQH – Cổng Thông tin điện tử Chính phủ", url: "https://datafiles.chinhphu.vn/cpp/files/vbpq/2026/3/75-vbhn-vpqh.pdf" },
    ],
    nap: () => import("./data/luat-duong-sat-95-2025.json"),
  },
  {
    slug: "nghi-dinh-168-2024",
    soHieu: "168/2024/NĐ-CP",
    ten: "Nghị định xử phạt vi phạm hành chính về trật tự, an toàn giao thông đường bộ; trừ điểm, phục hồi điểm giấy phép lái xe",
    loai: "Nghị định",
    coQuan: "Chính phủ",
    banHanh: "26/12/2024",
    hieuLuc: "01/01/2025",
    tinhTrang:
      "Đã ghép phần sửa đổi, bổ sung theo Nghị định 238/2026/NĐ-CP (hiệu lực từ 15/8/2026). Chỗ nào đã sửa có nhãn riêng và xem lại được nội dung cũ. Phần ghép do web thực hiện, chưa phải văn bản hợp nhất của cơ quan nhà nước. Quy định về thiết bị ghi hình trên một số xe có hiệu lực muộn hơn, xem khoản 3, khoản 4 Điều 53.",
    gioiThieu: "Hành vi vi phạm, mức phạt và điểm trừ giấy phép lái xe.",
    nguon: [{ ten: "Nghị định 238/2026/NĐ-CP – Công báo Chính phủ", url: "https://congbao.chinhphu.vn/van-ban/nghi-dinh-so-238-2026-nd-cp-469913/66580.htm" }],
    nap: () => import("./data/nghi-dinh-168-2024.json"),
  },
  {
    slug: "nghi-dinh-151-2024",
    soHieu: "151/2024/NĐ-CP",
    ten: "Nghị định quy định chi tiết một số điều và biện pháp thi hành Luật Trật tự, an toàn giao thông đường bộ",
    loai: "Nghị định",
    coQuan: "Chính phủ",
    banHanh: "15/11/2024",
    hieuLuc: "01/01/2025",
    tinhTrang: "Đã được sửa đổi bởi Nghị định 184/2025/NĐ-CP và Nghị định 236/2026/NĐ-CP. Web đang bổ sung bản đã sửa. Hiện có các đoạn web đang trích.",
    gioiThieu: "Hướng dẫn về xe thô sơ, xe ưu tiên, xe chở học sinh, dữ liệu và thiết bị trên xe.",
  },
  {
    slug: "thong-tu-38-2024",
    soHieu: "38/2024/TT-BGTVT",
    ten: "Thông tư quy định về tốc độ và khoảng cách an toàn của xe cơ giới, xe máy chuyên dùng tham gia giao thông trên đường bộ",
    loai: "Thông tư",
    coQuan: "Bộ Giao thông vận tải (nay là Bộ Xây dựng)",
    banHanh: "15/11/2024",
    hieuLuc: "01/01/2025",
    tinhTrang: "Theo văn bản hợp nhất 74/2026/VBHN-TT-BXD ngày 15/9/2026, đã gồm phần sửa Điều 10 theo Thông tư 09/2025/TT-BXD (hiệu lực từ 01/7/2025).",
    gioiThieu: "Tốc độ tối đa cho phép và khoảng cách an toàn giữa hai xe.",
    nguon: [
      {
        ten: "Văn bản hợp nhất 74/2026/VBHN-TT-BXD – Công báo Chính phủ",
        url: "https://congbao.chinhphu.vn/van-ban/van-ban-hop-nhat-so-74-2026-vbhn-tt-bxd-470578.htm",
      },
    ],
    nap: () => import("./data/thong-tu-38-2024.json"),
  },
];

export const timVanBan = (slug: string | undefined) => VAN_BAN.find((v) => v.slug === slug);

/** Toàn văn (tệp dữ liệu riêng, chỉ tải khi mở trang của văn bản đó). */
export const napVanBan = async (v: MucVanBan): Promise<VanBan | null> => (v.nap ? ((await v.nap()).default as VanBan) : null);

export const TEN_TRANG = "Văn bản luật";

export const metaDanhMuc = () => ({
  title: "Văn bản luật giao thông: đọc toàn văn, tra từng điều",
  description:
    "Đọc toàn văn Luật 36/2024/QH15, Nghị định 168/2024 (đã cập nhật Nghị định 238/2026), QCVN 41:2024, Luật Đường bộ ngay trên web: mục lục, tìm không cần gõ dấu, bấm vào từng điều, khoản.",
});

export const metaVanBan = (v: MucVanBan) => ({
  title: v.ten.includes(v.soHieu) || v.loai === "Quy chuẩn" ? `${v.soHieu}: ${v.ten}` : `${v.ten} ${v.soHieu}`,
  description: `${v.gioiThieu} ${v.nap ? "Đọc toàn văn, có mục lục và ô tìm." : "Thông tin văn bản và các đoạn đang được trích trên web."}`,
});
