// Hành vi AI thấy trong hình / câu kể ("Tình huống của bạn" – không phải câu hỏi xe nào đi trước).
// Danh sách CỐ ĐỊNH: mỗi mã gắn với điều luật trích nguyên văn trong law36.ts (đã có test so chữ với văn bản Luật 36/2024).
// Máy chủ (supabase/functions/situation-ai/index.ts, BEHAVIORS) phải dùng đúng các mã này – behaviors.test.ts kiểm.
// Chỉ đưa vào những hành vi nhìn ảnh là thấy rõ và luật nói thẳng; KHÔNG thêm hành vi phải đoán (tuổi người được chở…).
import type { LawKey } from "@/content/law36";

export const BEHAVIORS = {
  "khong-mu-mo-to": { law: ["D33_K2"], text: "Người lái hoặc người ngồi sau xe máy, xe gắn máy không đội mũ bảo hiểm" },
  "khong-mu-xe-dap-may": { law: ["D31_K3"], text: "Người lái hoặc người ngồi sau xe đạp điện (xe đạp máy) không đội mũ bảo hiểm" },
  "dan-hang-ngang": { law: ["D33_K3_A"], text: "Các xe máy đi dàn hàng ngang" },
  "len-phan-duong-di-bo": { law: ["D33_K3_B"], text: "Xe máy đi vào phần đường dành cho người đi bộ (vỉa hè, đường đi bộ)" },
  "nguoi-ngoi-sau-sai": { law: ["D33_K4"], text: "Người ngồi sau xe máy mang vác vật cồng kềnh, che ô, bám kéo xe khác hoặc đứng trên yên" },
  "vuot-den-do": { law: ["D11_K4_C"], text: "Xe đi tiếp khi đèn phía mình đang đỏ" },
  "vuot-lan-nguoc-chieu": { law: ["D14_K3", "D14_K2"], text: "Xe đang vượt xe khác, lấn sang phần đường của chiều ngược lại" },
  "di-sai-phan-duong": { law: ["D10_K1"], text: "Xe đi ngược chiều hoặc sai phần đường, làn đường" },
  "di-bo-vuot-phan-cach": { law: ["D30_K1_C"], text: "Người đi bộ trèo qua dải phân cách hoặc đu bám xe đang chạy" },
} as const satisfies Record<string, { law: readonly LawKey[]; text: string }>;

export type BehaviorCode = keyof typeof BEHAVIORS;
export const BEHAVIOR_CODES = Object.keys(BEHAVIORS) as BehaviorCode[];
export const isBehavior = (c: unknown): c is BehaviorCode => typeof c === "string" && c in BEHAVIORS;
