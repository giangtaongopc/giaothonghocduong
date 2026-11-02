// Trích NGUYÊN VĂN các luật khác ngoài Luật 36 (dùng cho chế độ "Con đường đến trường"). Tệp gốc do nhóm dự án cung cấp
// (Doc/*.doc, đã chuyển sang .docx cùng tên để test đọc được) – test otherLaws.test.ts so khớp từng chữ.
//  - Luật Đường bộ số 35/2024/QH15: Điều 8 đã được THAY bởi khoản 3 Điều 8 Luật số 118/2025/QH15 (hiệu lực 01/7/2026, bỏ
//    "đường huyện") – nên đoạn trích Điều 8 lấy từ tệp Luật 118, không lấy từ tệp Luật 35.
//  - Luật Đường sắt số 95/2025/QH15 (hiệu lực 01/01/2026).

import type { LawExcerpt } from "./law36";

export type OtherLawDoc = "LUAT35" | "LUAT118" | "LUAT95";

export interface OtherLawExcerpt extends LawExcerpt {
  /** Tệp chứa nguyên văn đoạn trích (để test). */
  doc: OtherLawDoc;
  /** Tên văn bản hiển thị kèm trích dẫn. */
  law: string;
}

const DUONG_BO_SUA = "Luật Đường bộ số 35/2024/QH15 (Điều 8 được sửa đổi theo Luật số 118/2025/QH15)";

export const OTHER_LAWS = {
  LDB_D8_K1_D: {
    doc: "LUAT118",
    law: DUONG_BO_SUA,
    article: "Điều 8",
    clause: "khoản 1, điểm d",
    lines: [
      "Đường thôn là đường trong khu vực thôn; đường trục nối thôn với khu vực sản xuất nông nghiệp, lâm nghiệp và cơ sở sản xuất, kinh doanh khác trên địa bàn thôn;",
    ],
  },
  LDB_D8_K1_DD: {
    doc: "LUAT118",
    law: DUONG_BO_SUA,
    article: "Điều 8",
    clause: "khoản 1, điểm đ",
    lines: [
      "Đường đô thị là đường trong phạm vi địa giới hành chính nội thành, nội thị, bao gồm: đường cao tốc đô thị, đường phố, đường ngõ, ngách, kiệt, hẻm trong đô thị;",
    ],
  },
  LDB_D32_K4: {
    doc: "LUAT35",
    law: "Luật Đường bộ số 35/2024/QH15",
    article: "Điều 32",
    clause: "khoản 4",
    lines: [
      "Đối với trường hợp quy định tại khoản 2 Điều này, trong quá trình thi công, tổ chức, cá nhân thi công trên đường bộ đang khai thác thực hiện đầy đủ quy định trong giấy phép thi công; phải bố trí người cảnh báo, hướng dẫn giao thông, bố trí báo hiệu, rào chắn tạm thời tại nơi thi công và thực hiện các biện pháp bảo đảm giao thông, bảo vệ môi trường và các nội dung khác; người tham gia các hoạt động thi công, bảo trì trên đường bộ đang khai thác phải mặc trang phục bảo hộ lao động có báo hiệu an toàn; máy móc thi công phải lắp thiết bị cảnh báo trên phương tiện.",
    ],
  },
  LDS_D6_K2: {
    doc: "LUAT95",
    law: "Luật Đường sắt số 95/2025/QH15",
    article: "Điều 6",
    clause: "khoản 2",
    lines: [
      "Lấn, chiếm hành lang an toàn giao thông đường sắt, phạm vi bảo vệ công trình đường sắt; tự mở lối đi qua đường sắt khi chưa được cơ quan có thẩm quyền cho phép.",
    ],
  },
} as const satisfies Record<string, OtherLawExcerpt>;

export type OtherLawKey = keyof typeof OTHER_LAWS;
