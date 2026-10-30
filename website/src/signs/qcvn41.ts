// BIỂN BÁO THEO QCVN 41:2024/BGTVT dùng trong cảnh tình huống (chủ yếu là biển có trong bộ 600 câu, Chương V).
// Tên biển và ý nghĩa CHÉP TỪ ẢNH TRANG Phụ lục B–E của tệp QCVN41_2024_BGTVT_921296.pdf (người dùng cung cấp; trang =
// số trang PDF) – không viết từ trí nhớ. Trạng thái: Claude chép 30/10/2026, CHỜ thầy cô đối chiếu (nhập kho căn cứ).
// Test qcvn41.test.ts so từng câu với chữ OCR của đúng trang (gần đúng – bắt lỗi chép nhầm trang / sai chữ lớn).
// Hình vẽ: draw.ts theo Điều 11 (nhóm, hình dạng, màu) + Bảng 1 (kích thước hệ số 1).

export type SignGroup = "cam" | "nguy-hiem" | "hieu-lenh" | "chi-dan";

export interface Qcvn41Sign {
  code: string;
  /** Tên biển (nguyên văn trong tiêu đề mục của Phụ lục). */
  name: string;
  group: SignGroup;
  /** Trang PDF có tiêu đề + hình biển. */
  page: number;
  /** Câu ý nghĩa / cách chấp hành (nguyên văn, chọn câu liên quan tới người điều khiển xe). */
  meaning?: readonly string[];
}

export const GROUP_NAMES: Record<SignGroup, string> = {
  cam: "Biển báo cấm",
  "nguy-hiem": "Biển báo nguy hiểm và cảnh báo",
  "hieu-lenh": "Biển hiệu lệnh",
  "chi-dan": "Biển chỉ dẫn",
};

const S = <T extends Qcvn41Sign>(x: T) => x;

export const QCVN41 = {
  // ── Biển báo cấm (Phụ lục B) ────────────────────────────────────────────────────────────────────────────────
  "P.101": S({ code: "P.101", name: "Đường cấm", group: "cam", page: 80 }),
  "P.102": S({
    code: "P.102",
    name: "Cấm đi ngược chiều",
    group: "cam",
    page: 80,
    meaning: [
      'Để báo đường cấm các loại xe (cơ giới và thô sơ) đi vào theo chiều đặt biển, trừ các xe được ưu tiên theo quy định, đặt biển số P.102 "Cấm đi ngược chiều". Người đi bộ được phép đi trên vỉa hè hoặc lề đường.',
    ],
  }),
  "P.123a": S({
    code: "P.123a",
    name: "Cấm rẽ trái",
    group: "cam",
    page: 87,
    meaning: ["Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định."],
  }),
  "P.123b": S({
    code: "P.123b",
    name: "Cấm rẽ phải",
    group: "cam",
    page: 87,
    meaning: ["Biển có hiệu lực cấm các loại xe (cơ giới và thô sơ) rẽ sang phía trái hoặc phía phải trừ các xe được ưu tiên theo quy định."],
  }),
  "P.124a": S({ code: "P.124a", name: "Cấm quay đầu xe", group: "cam", page: 87 }),
  "P.130": S({ code: "P.130", name: "Cấm dừng xe và đỗ xe", group: "cam", page: 93 }),
  "P.131a": S({ code: "P.131a", name: "Cấm đỗ xe", group: "cam", page: 94 }),
  "P.132": S({
    code: "P.132",
    name: "Nhường đường cho xe cơ giới đi ngược chiều qua đường hẹp",
    group: "cam",
    page: 94,
    meaning: [
      "Biển có hiệu lực đối với các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định khi đi vào các đoạn đường hẹp có đặt biển số P.132 và trên hướng ngược lại đang có các loại xe cơ giới đi tới thì phải dừng lại ở vị trí thích hợp để nhường đường.",
    ],
  }),
  // ── Biển báo nguy hiểm và cảnh báo (Phụ lục C) ─────────────────────────────────────────────────────────────
  "W.201a": S({
    code: "W.201a",
    name: "Chỗ ngoặt nguy hiểm",
    group: "nguy-hiem",
    page: 98,
    meaning: ["- Biển số W.201a chỗ ngoặt nguy hiểm vòng bên trái;"],
  }),
  "W.201b": S({
    code: "W.201b",
    name: "Chỗ ngoặt nguy hiểm",
    group: "nguy-hiem",
    page: 98,
    meaning: ["- Biển số W.201b chỗ ngoặt nguy hiểm vòng bên phải."],
  }),
  "W.203b": S({
    code: "W.203b",
    name: "Đường bị thu hẹp",
    group: "nguy-hiem",
    page: 99,
    meaning: [
      "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị hẹp phải nhường đường cho xe đi ngược chiều.",
    ],
  }),
  "W.203c": S({
    code: "W.203c",
    name: "Đường bị thu hẹp",
    group: "nguy-hiem",
    page: 99,
    meaning: [
      "Ở tất cả những vị trí đường bị hẹp, người tham gia giao thông phải chú ý quan sát giao thông ngược chiều. Xe đi ở chiều đường bị hẹp phải nhường đường cho xe đi ngược chiều.",
    ],
  }),
  "W.204": S({ code: "W.204", name: "Đường hai chiều", group: "nguy-hiem", page: 100 }),
  "W.205a": S({ code: "W.205a", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.205b": S({ code: "W.205b", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.205c": S({ code: "W.205c", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.205d": S({ code: "W.205d", name: "Đường giao nhau", group: "nguy-hiem", page: 100 }),
  "W.207b": S({ code: "W.207b", name: "Giao nhau với đường không ưu tiên (đường nhánh)", group: "nguy-hiem", page: 100 }),
  "W.207c": S({ code: "W.207c", name: "Giao nhau với đường không ưu tiên (đường nhánh)", group: "nguy-hiem", page: 100 }),
  "W.208": S({
    code: "W.208",
    name: "Giao nhau với đường ưu tiên (đường chính)",
    group: "nguy-hiem",
    page: 102,
    meaning: [
      "Các xe đi trên đường có đặt biển số W.208 phải nhường đường cho xe đi trên đường ưu tiên khi qua nơi giao nhau (trừ các loại xe được quyền ưu tiên theo quy định).",
    ],
  }),
  "W.209": S({ code: "W.209", name: "Giao nhau có tín hiệu đèn", group: "nguy-hiem", page: 102 }),
  "W.224": S({
    code: "W.224",
    name: "Đường người đi bộ cắt ngang",
    group: "nguy-hiem",
    page: 107,
    meaning: ["Gặp biển này các xe phải giảm tốc độ, nhường ưu tiên cho người đi bộ và chỉ được chạy xe khi không gây nguy hiểm cho người đi bộ."],
  }),
  "W.225": S({
    code: "W.225",
    name: "Trẻ em",
    group: "nguy-hiem",
    page: 107,
    meaning: ["Gặp biển này, người tham gia giao thông phải đi chậm và thận trọng đề phòng khả năng xuất hiện và di chuyển bất ngờ của trẻ em trên mặt đường."],
  }),
  // ── Biển hiệu lệnh (Phụ lục D) ─────────────────────────────────────────────────────────────────────────────
  "R.122": S({
    code: "R.122",
    name: "Dừng lại",
    group: "hieu-lenh",
    page: 115,
    meaning: [
      "Biển có hiệu lực buộc các loại xe cơ giới và thô sơ kể cả xe được ưu tiên theo quy định dừng lại trước biển hoặc trước vạch ngang đường và chỉ được phép đi khi thấy các tín hiệu (do người điều khiển giao thông hoặc đèn cờ) cho phép đi. Trong trường hợp trên đường không đặt tín hiệu đèn cờ, không có người điều khiển giao thông hoặc các tín hiệu đèn không bật sáng thì người tham gia giao thông chỉ được phép đi khi trên đường không còn nguy cơ mất an toàn giao thông.",
    ],
  }),
  "R.301a": S({ code: "R.301a", name: "Hướng đi phải theo", group: "hieu-lenh", page: 115, meaning: ["- Biển số R.301a: các xe chỉ được đi thẳng;"] }),
  "R.301d": S({ code: "R.301d", name: "Hướng đi phải theo", group: "hieu-lenh", page: 115, meaning: ["- Biển số R.301d: các xe chỉ được rẽ phải;"] }),
  "R.301e": S({ code: "R.301e", name: "Hướng đi phải theo", group: "hieu-lenh", page: 115, meaning: ["- Biển số R.301e: các xe chỉ được rẽ trái;"] }),
  // ── Biển chỉ dẫn (Phụ lục E) ───────────────────────────────────────────────────────────────────────────────
  "I.401": S({
    code: "I.401",
    name: "Bắt đầu đường ưu tiên",
    group: "chi-dan",
    page: 130,
    meaning: [
      "Trên đoạn đường này, phương tiện được quyền ưu tiên đi qua nơi giao nhau không có điều khiển giao thông. Phương tiện trên đường khác nhập vào hay cắt ngang qua phải nhường đường (trừ các xe được quyền ưu tiên theo quy định).",
    ],
  }),
  "I.402": S({ code: "I.402", name: "Hết đoạn đường ưu tiên", group: "chi-dan", page: 130 }),
  "I.406": S({ code: "I.406", name: "Được ưu tiên qua đường hẹp", group: "chi-dan", page: 131 }),
  "I.407a": S({ code: "I.407a", name: "Đường một chiều", group: "chi-dan", page: 131 }),
} as const satisfies Record<string, Qcvn41Sign>;

export type SignCode = keyof typeof QCVN41;

export const SIGN_SOURCE = "QCVN 41:2024/BGTVT";

/** "Biển số W.208 – Giao nhau với đường ưu tiên (đường chính)" */
export function signLabel(code: SignCode): string {
  return `Biển số ${code} – ${QCVN41[code].name}`;
}

/** Phụ lục chứa ý nghĩa của nhóm biển. */
export const APPENDIX: Record<SignGroup, string> = { cam: "Phụ lục B", "nguy-hiem": "Phụ lục C", "hieu-lenh": "Phụ lục D", "chi-dan": "Phụ lục E" };

/** Các mục (không phải biển) của QCVN 41:2024 được dùng làm căn cứ – nguyên văn chép từ ảnh trang PDF (chờ đối chiếu). */
export const QCVN41_ARTICLES: Record<string, { page: number; lines: readonly string[] }> = {
  "6.4.1": {
    page: 9,
    lines: [
      "Nếu đèn có lắp đèn hình mũi tên màu xanh thì các loại phương tiện giao thông chỉ được đi khi tín hiệu mũi tên bật sáng cho phép. Tín hiệu mũi tên cho phép rẽ trái thì đồng thời cho phép quay đầu nếu không có báo hiệu cấm quay đầu khác.",
    ],
  },
  "6.4.3": {
    page: 9,
    lines: [
      "Khi tín hiệu mũi tên màu xanh được bật sáng cùng một lúc với tín hiệu đỏ hoặc vàng thì các phương tiện đi theo hướng mũi tên nhưng phải nhường đường cho các loại phương tiện đi từ các hướng khác đang được phép đi.",
    ],
  },
  "6.4.4": {
    page: 9,
    lines: [
      "Khi tín hiệu mũi tên màu đỏ được bật sáng cùng lúc với tín hiệu đèn chính màu xanh thì phương tiện không được đi theo hướng mũi tên. Những nơi bố trí mũi tên màu đỏ cần bố trí làn chờ cho các xe đi hướng đang có đèn màu đỏ.",
    ],
  },
};
