// Trích NGUYÊN VĂN các luật khác ngoài Luật 36 (dùng cho chế độ "Con đường đến trường"). Tệp gốc do nhóm dự án cung cấp
// (Doc/*.doc, đã chuyển sang .docx cùng tên để test đọc được) – test otherLaws.test.ts so khớp từng chữ.
//  - Luật Đường bộ số 35/2024/QH15: Điều 8 đã được THAY bởi khoản 3 Điều 8 Luật số 118/2025/QH15 (hiệu lực 01/7/2026, bỏ
//    "đường huyện") – nên đoạn trích Điều 8 lấy từ tệp Luật 118, không lấy từ tệp Luật 35.
//  - Luật Đường sắt số 95/2025/QH15 (hiệu lực 01/01/2026).
//  - Luật Giao thông đường thủy nội địa số 23/2004/QH11 theo VĂN BẢN HỢP NHẤT số 56/VBHN-VPQH ngày 23/3/2026 (đã gồm các lần sửa
//    đổi tới Luật Quy hoạch 112/2025/QH15) – trích từ tệp hợp nhất, không lấy tệp gốc 2004. Số chú thích [n] của văn bản hợp
//    nhất bỏ đi khi so khớp.

import type { LawExcerpt } from "./law36";

export type OtherLawDoc = "LUAT35" | "LUAT118" | "LUAT95" | "LUAT_THUY";

export interface OtherLawExcerpt extends LawExcerpt {
  /** Tệp chứa nguyên văn đoạn trích (để test). */
  doc: OtherLawDoc;
  /** Tên văn bản hiển thị kèm trích dẫn. */
  law: string;
}

const DUONG_THUY = "Luật Giao thông đường thủy nội địa (văn bản hợp nhất số 56/VBHN-VPQH ngày 23/3/2026)";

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
  LTND_D3_K15: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 3",
    clause: "khoản 15",
    lines: [
      "Sức chở người của phương tiện là số lượng người tối đa được phép chở trên phương tiện, trừ thuyền viên, người lái phương tiện và trẻ em dưới một tuổi.",
    ],
  },
  LTND_D13_K2: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 13",
    clause: "khoản 2",
    lines: [
      "Bến thủy nội địa là công trình độc lập có quy mô nhỏ, gồm vùng đất và vùng nước trước bến để phương tiện neo đậu, xếp dỡ hàng hóa, đón trả hành khách và thực hiện dịch vụ hỗ trợ khác. Bến thủy nội địa gồm bến hàng hóa, bến hành khách, bến tổng hợp, bến khách ngang sông, bến chuyên dùng.",
    ],
  },
  LTND_D8_K7: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 8",
    clause: "khoản 7",
    lines: [
      "Chở hàng hóa độc hại, dễ cháy, dễ nổ, động vật lớn chung với hành khách; chở quá sức chở người của phương tiện hoặc quá vạch dấu mớn nước an toàn.",
    ],
  },
  LTND_D24_K3_A: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 24",
    clause: "khoản 3, điểm a",
    lines: [
      "Thân phương tiện phải chắc chắn, không bị rò nước vào bên trong; phương tiện phải thắp một đèn có ánh sáng trắng ở nơi dễ nhìn nếu hoạt động vào ban đêm; phương tiện chở người phải có đủ chỗ cho người ngồi cân bằng trên phương tiện và có đủ áo phao hoặc dụng cụ cứu sinh cho số người được phép chở trên phương tiện;",
    ],
  },
  LTND_D78_K3_D: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 78",
    clause: "khoản 3, điểm d",
    lines: ["Khi có giông, bão không được cho phương tiện rời cảng, bến, nếu phương tiện đang hành trình thì phải tìm nơi trú ẩn an toàn."],
  },
  LTND_D79_K2_A: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 79",
    clause: "khoản 2, điểm a",
    lines: ["Có đủ dụng cụ cứu sinh còn hạn sử dụng và bố trí đúng nơi quy định;"],
  },
  LTND_D79_K2_B: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 79",
    clause: "khoản 2, điểm b",
    lines: ["Hướng dẫn hành khách lên, xuống; sắp xếp hàng hóa, hành lý; hướng dẫn hành khách ngồi bảo đảm ổn định phương tiện;"],
  },
  LTND_D79_K2_C: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 79",
    clause: "khoản 2, điểm c",
    lines: [
      "Chỉ được cho phương tiện rời bến khi hành khách đã ngồi ổn định, hàng hóa, hành lý, xe máy, xe đạp đã xếp gọn gàng và sau khi đã kiểm tra phương tiện không chìm quá vạch dấu mớn nước an toàn;",
    ],
  },
  LTND_D79_K2_D: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 79",
    clause: "khoản 2, điểm d",
    lines: ["Không chở người quá sức chở người của phương tiện, chở hàng hóa quá trọng tải quy định."],
  },
  LTND_D79_K3: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 79",
    clause: "khoản 3",
    lines: ["Hành khách phải tuyệt đối tuân theo sự hướng dẫn của thuyền trưởng, người lái phương tiện."],
  },
  LTND_D83_K2_C: {
    doc: "LUAT_THUY",
    law: DUONG_THUY,
    article: "Điều 83",
    clause: "khoản 2, điểm c",
    lines: [
      "Có mặt tại nơi xuất phát đúng thời gian đã thoả thuận; chấp hành nội quy vận chuyển và hướng dẫn về an toàn của thuyền trưởng hoặc người lái phương tiện;",
    ],
  },
} as const satisfies Record<string, OtherLawExcerpt>;

export type OtherLawKey = keyof typeof OTHER_LAWS;
