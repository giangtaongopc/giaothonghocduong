// THUẬT TOÁN E – ĐÁP ÁN NHIỄU THEO HIỂU SAI (đặc tả E7). Mỗi hiểu sai phổ biến là một BẢNG QUY TẮC LỖI có tên: bỏ một
// tầng, đảo hai tầng, thay luật bằng "mẹo" sai. Giải cảnh bằng bảng lỗi → thứ tự sai → làm phương án nhiễu, gắn mã hiểu
// sai; học sinh chọn phương án đó → giải thích đúng chỗ hiểu sai (và căn cứ đúng).
// Các bảng lỗi chỉ dùng để SINH NHIỄU – không bao giờ dùng để chấm đúng.

import { activeRules, type YieldRule } from "./rules.ts";
import type { VehicleKind } from "./scene.ts";
import type { SolveOptions } from "./solve.ts";

export interface Misconception {
  code: string;
  name: string;
  /** Giải thích cho học sinh chọn phải phương án này: hiểu sai ở đâu, luật nói gì. */
  fix: string;
  options: () => SolveOptions;
}

const SIZE: Partial<Record<VehicleKind, number>> = {
  "xe-dap": 0,
  "xe-dap-dien": 1,
  "xe-gan-may": 1,
  "mo-to": 2,
  "xe-con": 3,
  "xe-cong-an": 3,
  "xe-cuu-thuong": 4,
  "xe-quan-su": 5,
  "xe-buyt": 5,
  "xe-khach": 5,
  "xe-tai": 6,
  "xe-chua-chay": 6,
};

const without = (...codes: string[]) => activeRules().filter((r) => !codes.includes(r.code));
const invert = (r: YieldRule): YieldRule => ({ ...r, code: `${r.code}~NGUOC`, decide: (s, a, b) => r.decide(s, b, a) });
const replaceRule = (code: string, f: (r: YieldRule) => YieldRule) => activeRules().map((r) => (r.code === code ? f(r) : r));

/** Hiểu sai "xe to đi trước": xe lớn hơn đi trước, đặt ngay dưới xe ưu tiên – đè lên biển, bên phải, chuyển hướng. */
const bigFirst: YieldRule = {
  code: "HS-XE-TO",
  tier: 3,
  name: "(Hiểu sai) Xe to đi trước",
  status: "de-xuat",
  basis: [],
  text: "",
  decide: (_s, a, b) => {
    const d = (SIZE[a.kind] ?? 3) - (SIZE[b.kind] ?? 3);
    return d > 0 ? "A" : d < 0 ? "B" : null;
  },
};

export const MISCONCEPTIONS: readonly Misconception[] = [
  {
    code: "HS-BO-QUA-XE-UU-TIEN",
    name: "Bỏ qua xe ưu tiên",
    fix: "Xe ưu tiên đang làm nhiệm vụ (có còi, đèn ưu tiên) được quyền đi trước xe khác khi qua đường giao nhau từ BẤT KỲ hướng nào tới – kể cả khi xe đó ở đường không ưu tiên hay gặp đèn đỏ.",
    options: () => ({ rules: without("XE-UU-TIEN", "XE-UU-TIEN-THU-TU") }),
  },
  {
    code: "HS-XE-UU-TIEN-CHO-DEN",
    name: "Xe ưu tiên cũng phải chờ đèn",
    fix: "Xe ưu tiên đang làm nhiệm vụ được phép đi không phụ thuộc vào tín hiệu đèn giao thông (chỉ phải theo hiệu lệnh người điều khiển, biển báo tạm thời).",
    options: () => ({ emergencyObeysLights: true }),
  },
  {
    code: "HS-SAI-THU-TU-XE-UU-TIEN",
    name: "Nhầm thứ tự giữa các xe ưu tiên",
    fix: "Nhiều xe ưu tiên cùng tới: theo thứ tự luật quy định – xe chữa cháy → xe quân sự, công an, kiểm sát làm nhiệm vụ khẩn cấp → xe cứu thương → xe hộ đê, cứu nạn… → đoàn xe tang.",
    options: () => ({ rules: replaceRule("XE-UU-TIEN-THU-TU", invert) }),
  },
  {
    code: "HS-BO-QUA-DEN",
    name: "Bỏ qua đèn tín hiệu",
    fix: "Đèn đỏ là cấm đi, đèn vàng phải dừng trước vạch dừng – xe gặp đèn đỏ / vàng phải chờ, không được xếp vào lượt đi.",
    options: () => ({ ignoreLights: true }),
  },
  {
    code: "HS-BO-QUA-BIEN",
    name: "Bỏ qua biển đường ưu tiên / biển dừng lại",
    fix: 'Xe đi từ đường không ưu tiên (biển W.208, R.122) phải nhường xe đi trên đường ưu tiên từ bất kỳ hướng nào tới – biển đứng trên quy tắc "nhường bên phải".',
    options: () => ({ rules: without("BIEN-DUONG-UU-TIEN", "BIEN-DUNG-LAI") }),
  },
  {
    code: "HS-NHUONG-BEN-TRAI",
    name: "Nhường xe bên trái (nhầm bên)",
    fix: "Nơi giao nhau không có báo hiệu đi theo vòng xuyến: nhường xe đến từ BÊN PHẢI. Chỉ vòng xuyến có báo hiệu mới nhường xe đến từ bên trái.",
    options: () => ({ rules: replaceRule("BEN-PHAI", invert) }),
  },
  {
    code: "HS-VONG-XUYEN-BEN-PHAI",
    name: "Vòng xuyến có báo hiệu mà vẫn nhường bên phải",
    fix: "Nơi giao nhau có báo hiệu đi theo vòng xuyến: nhường xe đến từ bên TRÁI (xe đang chạy trên vòng).",
    options: () => ({ rules: replaceRule("VONG-XUYEN-BEN-TRAI", invert) }),
  },
  {
    code: "HS-RE-TRUOC-DI-THANG",
    name: "Xe rẽ đi trước xe đi thẳng ngược chiều",
    fix: "Khi chuyển hướng, người lái xe phải nhường đường cho xe đi ngược chiều.",
    options: () => ({ rules: replaceRule("CHUYEN-HUONG-NHUONG-NGUOC-CHIEU", invert) }),
  },
  {
    code: "HS-XE-TO",
    name: "Xe to đi trước",
    fix: "Luật không cho xe to hơn quyền đi trước: thứ tự do xe ưu tiên, đèn, biển, đường ưu tiên, bên phải, hướng đi quyết định.",
    options: () => ({ rules: [...activeRules().filter((r) => r.tier <= 2), bigFirst, ...activeRules().filter((r) => r.tier > 2)] }),
  },
];

export function misconceptionByCode(code: string): Misconception | undefined {
  return MISCONCEPTIONS.find((m) => m.code === code);
}
