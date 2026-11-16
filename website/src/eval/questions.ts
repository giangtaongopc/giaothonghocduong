// Đo hiệu quả trước – sau (migration 065): lời giải + căn cứ của 10 câu. Chữ câu hỏi, lựa chọn và ĐÁP ÁN nằm ở máy chủ
// (bảng eval_questions) – ở đây chỉ có phần hiện SAU khi học sinh nộp bài sau. Test questions.test.ts kiểm mã câu, thứ tự
// khớp migration 065 và mọi căn cứ có trong Luật 36 đã trích.
import { CSGT_HCM_QUOTE, CSGT_HCM_SOURCE } from "@/content/vehicleBlindSpots";
import type { BasisRef } from "@/route/stations";

export interface EvalExplain {
  id: string;
  /** Chủ đề ngắn – dùng cho bảng kết quả, Excel */
  topic: string;
  why: string;
  basis: BasisRef[];
  /** Trích nguyên văn một khuyến cáo (không phải văn bản luật) */
  quote?: { source: string; text: string };
  /** Trang trên web để học lại */
  learn: { to: string; label: string };
}

export const EVAL_EXPLAIN: readonly EvalExplain[] = [
  {
    id: "tuoi-xe-gan-may",
    topic: "Độ tuổi đi xe gắn máy",
    why: "Đủ 16 tuổi trở lên mới được điều khiển xe gắn máy. Xe số, xe tay ga dung tích lớn hơn 50 cm³ là xe mô tô: phải đủ 18 tuổi và có giấy phép lái xe.",
    basis: [{ law36: "D59_K1_A" }, { law36: "D59_K1_B" }],
    learn: { to: "/chuyen-de/cau-tao-xe", label: "Cấu tạo xe gắn máy" },
  },
  {
    id: "xe-dap-dien",
    topic: "Nhận biết xe đạp điện",
    why: "Xe đạp điện có bàn đạp, động cơ chỉ trợ lực và tự ngắt khi xe đạt 25 km/h. Xe không có bàn đạp, chạy hoàn toàn bằng động cơ điện là xe máy điện.",
    basis: [{ law36: "D34_K2_B" }, { law36: "D34_K1_G" }],
    learn: { to: "/kien-thuc/xe-dap-dien-xe-may-dien", label: "Bài: Xe đạp điện, xe máy điện" },
  },
  {
    id: "mu-xe-dap-dien",
    topic: "Mũ bảo hiểm khi đi xe đạp điện",
    why: "Luật bắt buộc cả người điều khiển và người được chở trên xe đạp máy (gồm cả xe đạp điện) đội mũ bảo hiểm, cài quai đúng quy cách.",
    basis: [{ law36: "D31_K3" }, { law36: "D34_K2_B" }],
    learn: { to: "/kien-thuc/mu-bao-hiem", label: "Bài: Đội mũ bảo hiểm đúng cách" },
  },
  {
    id: "doi-mu-dung",
    topic: "Đội mũ bảo hiểm đúng",
    why: "Mũ phải đúng quy chuẩn kỹ thuật quốc gia (có dấu hợp quy CR) và cài quai đúng quy cách – đi gần nhà cũng vậy.",
    basis: [{ law36: "D33_K2" }],
    learn: { to: "/chuyen-de/mu-bao-hiem", label: "Chuyên đề Mũ bảo hiểm" },
  },
  {
    id: "cho-nguoi",
    topic: "Chở người trên xe đạp điện",
    why: "Xe đạp, xe đạp máy chỉ được chở một người; chở thêm một trẻ em dưới 7 tuổi thì được tối đa hai người.",
    basis: [{ law36: "D31_K1" }],
    learn: { to: "/kien-thuc/xe-dap-dien-xe-may-dien", label: "Bài: Xe đạp điện, xe máy điện" },
  },
  {
    id: "hang-mot",
    topic: "Đi hàng một",
    why: "Xe thô sơ (gồm xe đạp, xe đạp điện) chỉ được đi hàng một; không được đi dàn hàng ngang.",
    basis: [{ law36: "D31_K4" }, { law36: "D31_K2" }, { law36: "D33_K3_A" }],
    learn: { to: "/tinh-huong/nt-dan-hang-ngang", label: "Tình huống: Dàn hàng ngang" },
  },
  {
    id: "diem-mu",
    topic: "Điểm mù xe lớn",
    why: "Đứng sát thành xe hay ngay trước đầu xe là nằm trong điểm mù. Nhìn vào gương chiếu hậu của xe mà thấy tài xế thì tài xế mới có thể thấy em.",
    basis: [],
    quote: { source: CSGT_HCM_SOURCE.name, text: CSGT_HCM_QUOTE },
    learn: { to: "/chuyen-de/diem-mu", label: "Chuyên đề Điểm mù xe lớn" },
  },
  {
    id: "vong-xuyen",
    topic: "Nhường đường ở vòng xuyến",
    why: "Nơi có báo hiệu đi theo vòng xuyến: nhường xe đến từ bên trái. Nơi giao nhau không có báo hiệu vòng xuyến thì nhường xe đến từ bên phải.",
    basis: [{ law36: "D22_K3" }, { law36: "D22_K2" }],
    learn: { to: "/tinh-huong/vx-nhuong-ben-trai", label: "Tình huống: Nhập vòng xoay" },
  },
  {
    id: "den-vang",
    topic: "Đèn vàng",
    why: "Đèn vàng phải dừng lại trước vạch dừng; chỉ được đi tiếp khi đang đi trên hoặc đã qua vạch dừng.",
    basis: [{ law36: "D11_K4_B" }],
    learn: { to: "/tinh-huong/nt-den-vang", label: "Tình huống: Đèn vàng" },
  },
  {
    id: "xe-uu-tien",
    topic: "Nhường xe ưu tiên",
    why: "Khi có tín hiệu của xe ưu tiên: giảm tốc độ, đi sát lề đường bên phải hoặc dừng lại để nhường đường, không gây cản trở.",
    basis: [{ law36: "D27_K5" }],
    learn: { to: "/tinh-huong/nb-xe-cuu-thuong", label: "Tình huống: Xe cứu thương" },
  },
];

export const EVAL_BY_ID = new Map(EVAL_EXPLAIN.map((e) => [e.id, e]));
