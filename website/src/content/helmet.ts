// Chuyên đề "Mũ bảo hiểm": trích NGUYÊN VĂN các văn bản kỹ thuật do nhóm dự án cung cấp (thư mục Doc/):
//  - QCVN 2:2021/BKHCN (tệp .doc → .docx, có lớp chữ) – test helmet.test.ts so từng chữ.
//  - TCVN 5756:2017, Thông tư 04/2021/TT-BKHCN, Thông tư 28/2012/TT-BKHCN – bản PDF SCAN (không có lớp chữ): Claude chép
//    từ ẢNH trang 02/11/2026 (page = số trang PDF), CHỜ thầy cô đối chiếu. Không viết từ trí nhớ.
// Ghi chú: QCVN 2:2021 là quy chuẩn bắt buộc; TCVN 5756:2017 là tiêu chuẩn được QCVN dẫn chiếu cho loại, kết cấu, cỡ mũ.

export type HelmetDoc = "QCVN2" | "TCVN5756" | "TT04" | "TT28";

export const HELMET_DOCS: Record<HelmetDoc, string> = {
  QCVN2: "QCVN 2:2021/BKHCN – Quy chuẩn kỹ thuật quốc gia về mũ bảo hiểm cho người đi mô tô, xe máy",
  TCVN5756: "TCVN 5756:2017 – Mũ bảo hiểm cho người đi mô tô và xe máy",
  TT04: "Thông tư 04/2021/TT-BKHCN ban hành QCVN 2:2021/BKHCN",
  TT28: "Thông tư 28/2012/TT-BKHCN – Phụ lục I: hình dạng, kích thước của dấu hợp quy",
};

export interface StdExcerpt {
  doc: HelmetDoc;
  /** Mục / điều trong văn bản, ví dụ "mục 2.3.1", "Điều 2 khoản 1". */
  ref: string;
  /** Trang PDF (chỉ với bản scan). */
  page?: number;
  lines: readonly string[];
}

export const HELMET_STD = {
  // ── QCVN 2:2021/BKHCN ───────────────────────────────────────────────────────────────────────────────────────
  QCVN2_1_1: {
    doc: "QCVN2",
    ref: "mục 1.1",
    lines: [
      "Quy chuẩn kỹ thuật này quy định mức giới hạn của quy định kỹ thuật đối với mũ bảo hiểm dùng cho người đi:",
      "- Xe mô tô;",
      "- Xe gắn máy;",
      "- Xe đạp máy;",
      "- Xe máy điện;",
      "- Xe đạp điện và các loại xe tương tự.",
    ],
  },
  QCVN2_2_1_3: {
    doc: "QCVN2",
    ref: "mục 2.1.3",
    lines: [
      "Kích thước lưỡi trai (nếu có) tính từ điểm kết nối với vỏ mũ đến điểm xa nhất của lưỡi trai (trên mặt phẳng đối xứng của mũ) không được lớn hơn:",
      "- 70 mm đối với lưỡi trai rời tháo lắp được;",
      "- 50 mm đối với lưỡi trai liền khối với vỏ mũ.",
    ],
  },
  QCVN2_2_3_1: {
    doc: "QCVN2",
    ref: "mục 2.3.1",
    lines: [
      "Nhãn gắn trên mũ phải rõ ràng và không bị bong, rách, mờ trong quá trình vận chuyển và sử dụng. Nội dung bắt buộc của nhãn bao gồm:",
      "a) Tên hàng hóa: “Mũ bảo hiểm dùng cho người đi mô tô, xe máy”;",
      "b) Tên và địa chỉ của tổ chức, cá nhân chịu trách nhiệm về hàng hóa;",
      "c) Xuất xứ hàng hóa;",
      "d) Cỡ mũ: Chu vi vòng đầu;",
      "đ) Tháng, năm sản xuất;",
      "e) Kiểu mũ;",
      "g) Định lượng: Khối lượng mũ và dung sai khối lượng;",
      "h) Hướng dẫn sử dụng (nội dung hướng dẫn cụ thể về cách sử dụng mũ được ghi trực tiếp trên mũ hoặc in trên chất liệu không thấm nước gắn trên mũ hoặc trong bản hướng dẫn sử dụng kèm theo);",
      "i) Thông tin cảnh báo (nếu có).",
    ],
  },
  QCVN2_2_3_2: {
    doc: "QCVN2",
    ref: "mục 2.3.2",
    lines: [
      "Dấu hợp quy CR phải được thể hiện một cách rõ ràng, dễ nhận biết, được in trực tiếp trên mũ hoặc in trên chất liệu không thấm nước gắn trên mũ và phải rõ ràng, không bị bong, rách, mờ trong quá trình vận chuyển và sử dụng.",
      "b) Dấu hợp quy CR phải được thể hiện kèm theo tối thiểu các thông tin: tên viết tắt (có thể kèm lôgô) của tổ chức chứng nhận, số của giấy chứng nhận.",
    ],
  },
  QCVN2_3_1: {
    doc: "QCVN2",
    ref: "mục 3.1",
    lines: [
      "Mũ sản xuất trong nước phải được công bố hợp quy phù hợp với các quy định kỹ thuật liên quan tại Mục 2 của Quy chuẩn kỹ thuật này và gắn dấu hợp quy trước khi đưa ra lưu thông trên thị trường.",
    ],
  },
  QCVN2_BANG1_2: {
    doc: "QCVN2",
    ref: "Bảng 1, chỉ tiêu 2",
    lines: ["- Bề mặt phía ngoài của vỏ mũ và các bộ phận kèm theo phải nhẵn, không có vết nứt hoặc gờ cạnh sắc;"],
  },
  // ── TCVN 5756:2017 (chép từ ảnh trang) ──────────────────────────────────────────────────────────────────────
  TCVN_2_1: {
    doc: "TCVN5756",
    ref: "mục 2.1 Mũ bảo hiểm",
    page: 3,
    lines: ["Mũ có mục đích chính là hấp thụ năng lượng va đập để bảo vệ vùng đầu của người đội nhằm giảm thiểu chấn thương khi bị va đập."],
  },
  TCVN_2_2: { doc: "TCVN5756", ref: "mục 2.2 Vỏ mũ", page: 3, lines: ["Phần vỏ bên ngoài tạo nên hình dạng của mũ."] },
  TCVN_2_3: {
    doc: "TCVN5756",
    ref: "mục 2.3 Đệm hấp thụ xung động",
    page: 3,
    lines: ["Lớp đệm gắn liền bên trong vỏ mũ có tác dụng hấp thụ năng lượng va đập."],
  },
  TCVN_2_4: { doc: "TCVN5756", ref: "mục 2.4 Lớp lót trong", page: 3, lines: ["Lớp vải lót bên trong có tác dụng tạo sự dễ chịu cho người đội mũ."] },
  TCVN_2_5: {
    doc: "TCVN5756",
    ref: "mục 2.5 Quai đeo",
    page: 4,
    lines: [
      "Bộ phận để giữ mũ cố định ở vị trí thích hợp trên đầu người đội mũ. Quai đeo có dây đeo, bộ phận khóa, bộ phận điều chỉnh cho mũ vừa với đầu của người đội và có thể có lót cằm.",
    ],
  },
  TCVN_2_6: {
    doc: "TCVN5756",
    ref: "mục 2.6 Bảo vệ cằm",
    page: 4,
    lines: ["Phần lắp cố định hay có thể tháo rời của mũ bảo hiểm để che phần dưới mặt của người đội mũ."],
  },
  TCVN_2_7: { doc: "TCVN5756", ref: "mục 2.7 Lưỡi trai", page: 4, lines: ["Phần mở rộng của vỏ mũ ở bên trên mắt."] },
  TCVN_2_8: {
    doc: "TCVN5756",
    ref: "mục 2.8 Kính bảo vệ",
    page: 4,
    lines: ["Tấm nhựa trong suốt không màu hoặc màu nhạt để bảo vệ mắt, toàn bộ hay một phần mặt của người đội mũ."],
  },
  TCVN_3_1: {
    doc: "TCVN5756",
    ref: "mục 3.1 Phân loại",
    page: 4,
    lines: [
      "Mũ bảo hiểm được phân thành 4 loại như sau (Hình 1):",
      "- Mũ che nửa đầu: mũ có kết cấu bảo vệ phần đầu phía trên của người đội mũ (Hình 1a).",
      "- Mũ che ba phần tư đầu: mũ có kết cấu bảo vệ phần đầu phía trên và một phần đầu phía sau của người đội mũ (Hình 1b).",
      "- Mũ che cả đầu và tai: mũ có kết cấu bảo vệ phần phía trên của đầu và vùng tai của người đội mũ (Hình 1c);",
      "- Mũ che cả đầu, tai và hàm: mũ có kết cấu bảo vệ phần phía trên của đầu, vùng tai và cằm của người đội mũ (Hình 1d).",
    ],
  },
  TCVN_3_2_1: {
    doc: "TCVN5756",
    ref: "mục 3.2.1",
    page: 5,
    lines: [
      "Các bộ phận chính của mũ, bao gồm:",
      "- Vỏ mũ là phần vỏ cứng bên ngoài, có tác dụng ngăn chặn các va đập trực tiếp vào đầu người đội;",
      "- Đệm hấp thụ xung động bên trong thân mũ (đệm bảo vệ) có tác dụng giảm chấn động tới đầu người đội mũ;",
      "- Quai đeo để cố định mũ;",
      "- Lớp vải lót bên trong để đảm bảo dễ chịu cho người sử dụng.",
    ],
  },
  TCVN_3_2_2: { doc: "TCVN5756", ref: "mục 3.2.2", page: 5, lines: ["Các phụ kiện không bắt buộc như kính bảo vệ, lưỡi trai, lót cằm, v.v.."] },
  TCVN_4_1: {
    doc: "TCVN5756",
    ref: "mục 4.1",
    page: 6,
    lines: ["Mũ được chế tạo theo 09 cỡ. Các cỡ này phù hợp với 09 cỡ mô hình dạng đầu người (hoặc gọi là đầu giả) dùng để thử nghiệm (gọi là dạng đầu)."],
  },
  TCVN_5_12: {
    doc: "TCVN5756",
    ref: "mục 5.12",
    page: 12,
    lines: ["Mũ có thể có các lỗ thông gió cho đầu người đội mũ. Phần che tai của mũ có thể có các lỗ để nghe."],
  },
  // ── Thông tư 04/2021/TT-BKHCN (chép từ ảnh trang) ───────────────────────────────────────────────────────────
  TT04_D2_K1: {
    doc: "TT04",
    ref: "Điều 2 khoản 1",
    page: 1,
    lines: [
      "Kể từ ngày 01 tháng 01 năm 2024, mũ bảo hiểm cho người đi mô tô, xe máy nhập khẩu và sản xuất trong nước đáp ứng các quy định tại QCVN 2:2021/BKHCN trước khi lưu thông trên thị trường.",
    ],
  },
  // ── Thông tư 28/2012/TT-BKHCN, Phụ lục I (chép từ ảnh trang) ────────────────────────────────────────────────
  TT28_PL1: {
    doc: "TT28",
    ref: "Phụ lục I, Hình 2 – chú thích",
    page: 16,
    lines: ["H = 1,5 a", "h = 0,5 H", "C = 7,5 H"],
  },
} as const satisfies Record<string, StdExcerpt>;

export type HelmetStdKey = keyof typeof HELMET_STD;

/** Cỡ dạng đầu và chu vi vòng đầu (TCVN 5756:2017, Bảng 1, trang PDF 8). */
export const HEAD_SIZES: readonly { size: number; mm: number }[] = [
  { size: 1, mm: 460 },
  { size: 2, mm: 480 },
  { size: 3, mm: 500 },
  { size: 4, mm: 520 },
  { size: 5, mm: 540 },
  { size: 6, mm: 560 },
  { size: 7, mm: 580 },
  { size: 8, mm: 600 },
  { size: 9, mm: 620 },
];

/** 4 loại mũ (TCVN 5756:2017 mục 3.1). */
export type HelmetType = "nua-dau" | "ba-phan-tu" | "ca-dau-tai" | "ca-dau-tai-ham";
export const HELMET_TYPES: readonly { id: HelmetType; name: string; line: number }[] = [
  { id: "nua-dau", name: "Mũ che nửa đầu", line: 1 },
  { id: "ba-phan-tu", name: "Mũ che ba phần tư đầu", line: 2 },
  { id: "ca-dau-tai", name: "Mũ che cả đầu và tai", line: 3 },
  { id: "ca-dau-tai-ham", name: "Mũ che cả đầu, tai và hàm", line: 4 },
];

/** Bộ phận trong cảnh bóc tách 3D – tên theo TCVN 5756:2017 (mục 2, Hình 2), mỗi bộ phận trỏ tới định nghĩa nguyên văn. */
export type HelmetPart = "vo" | "dem" | "lot" | "quai" | "khoa" | "luoi-trai" | "kinh" | "cam" | "thong-gio" | "tem-cr";
export const HELMET_PARTS: Record<HelmetPart, { name: string; basis: HelmetStdKey; optional?: boolean }> = {
  vo: { name: "Vỏ mũ", basis: "TCVN_2_2" },
  dem: { name: "Đệm hấp thụ xung động", basis: "TCVN_2_3" },
  lot: { name: "Lớp lót trong", basis: "TCVN_2_4" },
  quai: { name: "Dây quai", basis: "TCVN_2_5" },
  khoa: { name: "Khóa quai (chốt gài 2 nửa)", basis: "TCVN_2_5" },
  "thong-gio": { name: "Khe thông gió", basis: "TCVN_5_12" },
  "tem-cr": { name: "Tem hợp quy CR", basis: "QCVN2_2_3_2" },
  "luoi-trai": { name: "Lưỡi trai", basis: "TCVN_2_7", optional: true },
  kinh: { name: "Kính bảo vệ", basis: "TCVN_2_8", optional: true },
  cam: { name: "Bảo vệ cằm", basis: "TCVN_2_6" },
};

/** Bộ phận có trên từng loại mũ (theo Hình 1, Hình 2 TCVN 5756:2017 – minh hoạ). */
export const PARTS_OF: Record<HelmetType, readonly HelmetPart[]> = {
  "nua-dau": ["vo", "dem", "lot", "quai", "khoa", "luoi-trai", "thong-gio", "tem-cr"],
  "ba-phan-tu": ["vo", "dem", "lot", "quai", "khoa", "kinh", "thong-gio", "tem-cr"],
  "ca-dau-tai": ["vo", "dem", "lot", "quai", "khoa", "kinh", "thong-gio", "tem-cr"],
  "ca-dau-tai-ham": ["vo", "dem", "lot", "quai", "khoa", "kinh", "cam", "thong-gio", "tem-cr"],
};

export function stdLabel(k: HelmetStdKey): string {
  const e: StdExcerpt = HELMET_STD[k];
  return `${HELMET_DOCS[e.doc].split(" – ")[0]}, ${e.ref}`;
}
