// Chuyên đề "Cấu tạo xe" (bóc tách 3D xe đạp, xe đạp điện, xe máy): căn cứ trích NGUYÊN VĂN.
//  - QCVN 68:2013/BGTVT về xe đạp điện và Sửa đổi 1:2015 (Thông tư 66/2015/TT-BGTVT): tệp .doc → .docx, test so từng chữ.
//  - Nghị định 168/2024/NĐ-CP Điều 14 (điều kiện của xe mô tô, xe gắn máy): tệp .doc → .docx, test so từng chữ. Chỉ trích
//    tên điều và HÀNH VI vi phạm (dùng ở trò "Kiểm tra xe trước khi đi"), không trích mức phạt.
//  - Nghị định 151/2024/NĐ-CP Điều 26: bản PDF scan – Claude chép từ ẢNH trang 22 (02/11/2026), chờ thầy cô đối chiếu.
// Bộ phận không có căn cứ trong các văn bản đang có thì KHÔNG gắn căn cứ (trang ghi "tên gọi minh hoạ").

import type { LawKey } from "./law36";

export type VehicleDoc = "QCVN68" | "SD1_QCVN68" | "ND151" | "ND168";

export const VEHICLE_DOCS: Record<VehicleDoc, string> = {
  QCVN68: "QCVN 68:2013/BGTVT – Quy chuẩn kỹ thuật quốc gia về xe đạp điện",
  SD1_QCVN68: "Sửa đổi 1:2015 QCVN 68:2013/BGTVT (Thông tư 66/2015/TT-BGTVT)",
  ND151: "Nghị định 151/2024/NĐ-CP",
  ND168: "Nghị định 168/2024/NĐ-CP",
};

export interface VehicleExcerpt {
  doc: VehicleDoc;
  ref: string;
  page?: number;
  lines: readonly string[];
}

export const VEHICLE_STD = {
  ND151_D26_K1: {
    doc: "ND151",
    ref: "Điều 26 khoản 1",
    page: 22,
    lines: [
      "Điều kiện hoạt động của xe thô sơ quy định tại điểm a, điểm b, điểm c, điểm e khoản 2 Điều 34 Luật Trật tự, an toàn giao thông đường bộ bao gồm:",
      "a) Hệ thống, bộ phận hãm có hiệu lực;",
      "b) Có bộ phận phát âm thanh cảnh báo (còi, chuông);",
      "c) Có đèn chiếu sáng hoặc tấm phản quang phía trước; phía sau phải có đèn tín hiệu hoặc tấm phản quang.",
    ],
  },
  Q68_2_1_1_4: {
    doc: "QCVN68",
    ref: "mục 2.1.1.4",
    lines: ["Xe phải có: đèn chiếu sáng phía trước, tấm phản quang phía sau, thiết bị cảnh báo bằng âm thanh, thiết bị hiển thị mức năng lượng điện."],
  },
  Q68_2_1_9_4_B: {
    doc: "QCVN68",
    ref: "mục 2.1.9.4 (bộ điều khiển điện), điểm b",
    lines: [
      "b) Phải có tính năng ngắt nguồn năng lượng trợ lực điện khi ngừng đạp chân hoặc khi vận tốc của Xe lớn hơn 25 km/h (chỉ áp dụng đối với Xe trợ lực điện).",
    ],
  },
  Q68_2_1_10_1: {
    doc: "QCVN68",
    ref: "mục 2.1.10.1",
    lines: [
      "Xe phải trang bị hai hệ thống phanh có cơ cấu điều khiển và dẫn động độc lập với nhau, trong đó ít nhất một hệ thống phanh tác động lên bánh trước và ít nhất một hệ thống phanh tác động lên bánh sau.",
    ],
  },
  SD1_1_4: {
    doc: "SD1_QCVN68",
    ref: "mục 1.4 Dấu hiệu phân loại",
    lines: [
      "a) Có bàn đạp;",
      "b) Xe phải vận hành được bằng cách sử dụng cơ cấu đạp chân (có hệ thống, cơ cấu dẫn động lực từ bàn đạp đến bánh xe).",
      "Các loại xe điện hai bánh không có các đặc điểm nêu tại điểm a, b nói trên sẽ thuộc loại mô tô điện hoặc xe máy điện.",
    ],
  },
  SD1_2_1_3_2: {
    doc: "SD1_QCVN68",
    ref: "mục 2.1.3.2",
    lines: ["Công suất động cơ điện của Xe phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 250 W."],
  },
  SD1_2_1_4: {
    doc: "SD1_QCVN68",
    ref: "mục 2.1.4",
    lines: ["Vận tốc lớn nhất của Xe khi vận hành bằng động cơ điện phải phù hợp với tài liệu kỹ thuật và không được lớn hơn 25 km/h."],
  },
  SD1_2_1_8_2: {
    doc: "SD1_QCVN68",
    ref: "mục 2.1.8.2",
    lines: [
      "Tổng điện áp danh định của ắc quy không lớn hơn 48 V. Điện áp của ắc quy không được nhỏ hơn điện áp danh định và không vượt quá 15% so với điện áp danh định.",
    ],
  },
  ND168_D14_K1_A: {
    doc: "ND168",
    ref: "Điều 14 khoản 1 điểm a",
    lines: [
      "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông",
      "a) Điều khiển xe không có còi; đèn soi biển số; đèn báo hãm; gương chiếu hậu bên trái người điều khiển hoặc có nhưng không có tác dụng;",
    ],
  },
  ND168_D14_K1_B: {
    doc: "ND168",
    ref: "Điều 14 khoản 1 điểm b",
    lines: [
      "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông",
      "b) Điều khiển xe không có đèn tín hiệu hoặc có nhưng không có tác dụng;",
    ],
  },
  ND168_D14_K1_C: {
    doc: "ND168",
    ref: "Điều 14 khoản 1 điểm c",
    lines: [
      "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông",
      "c) Điều khiển xe không có đèn chiếu sáng gần, xa hoặc có nhưng không có tác dụng, không đúng tiêu chuẩn thiết kế;",
    ],
  },
  ND168_D14_K1_D: {
    doc: "ND168",
    ref: "Điều 14 khoản 1 điểm d",
    lines: [
      "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông",
      "d) Điều khiển xe không có hệ thống hãm hoặc có nhưng không có tác dụng, không bảo đảm tiêu chuẩn kỹ thuật;",
    ],
  },
  // đã sửa theo Điều 4 Nghị định 238/2026/NĐ-CP (hiệu lực 15/8/2026)
  ND168_D14_K3_B: {
    doc: "ND168",
    ref: "Điều 14 khoản 3 điểm b",
    lines: [
      "Điều 14. Xử phạt, trừ điểm giấy phép lái xe của người điều khiển xe mô tô, xe gắn máy, các loại xe tương tự xe mô tô và các loại xe tương tự xe gắn máy vi phạm quy định về điều kiện của phương tiện khi tham gia giao thông",
      "b) Điều khiển xe gắn biển số không đúng vị trí, không đúng quy cách theo quy định; gắn biển số không rõ chữ, số hoặc sơn, dán lên chữ, số của biển số xe; gắn biển số bị bẻ cong, che lấp, làm thay đổi chữ, số, màu sắc (của chữ, số, nền biển số xe), hình dạng, kích thước của biển số xe; sử dụng chất liệu, vật liệu, thiết bị làm thay đổi khả năng nhận diện thông tin biển số xe của phương tiện, thiết bị kỹ thuật nghiệp vụ.",
    ],
  },
} as const satisfies Record<string, VehicleExcerpt>;

export type VehicleStdKey = keyof typeof VEHICLE_STD;

/** Căn cứ của một bộ phận: đoạn Luật 36 hoặc đoạn văn bản kỹ thuật ở trên. */
export type PartBasis = { law36: LawKey } | { std: VehicleStdKey };

/** `tx`: hàm dịch (khu vực cauTaoXe) – bỏ trống thì giữ tiếng Việt. */
export function vehicleStdLabel(k: VehicleStdKey, tx: (s: string) => string = (s) => s): string {
  const e: VehicleExcerpt = VEHICLE_STD[k];
  return `${tx(VEHICLE_DOCS[e.doc].split(" – ")[0])}, ${tx(e.ref)}`;
}
