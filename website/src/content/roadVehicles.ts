// Chuyên đề "Nhận biết các loại xe": 17 loại xe phổ thông trên đường, nhóm theo Luật 36 Điều 34 (xe thô sơ, xe cơ giới) và
// Điều 27 (xe ưu tiên – màu đèn). Phần "nhận biết" là lời giản dị (hình dáng, màu sơn là MINH HOẠ – không phải quy định);
// căn cứ pháp lý hiển thị nguyên văn từ law36.ts / qcvn41.ts.
// Bảng SIGN_RULES: biển nào cấm / không cấm xe nào – CHỈ ghi những xe mà ý nghĩa biển (QCVN 41, chép từ ảnh trang) nói rõ;
// xe còn lưng chừng (ví dụ xe máy điện với biển "Cấm xe máy") thì không đưa vào câu hỏi.

import type { LawKey } from "./law36";
import type { SignCode } from "@/signs/qcvn41";

export type VehicleGroup = "tho-so" | "hai-banh" | "o-to" | "uu-tien";
export const GROUPS: readonly { id: VehicleGroup; name: string; emoji: string }[] = [
  { id: "tho-so", name: "Xe thô sơ", emoji: "🚲" },
  { id: "hai-banh", name: "Xe hai bánh có động cơ", emoji: "🏍️" },
  { id: "o-to", name: "Xe ô tô", emoji: "🚗" },
  { id: "uu-tien", name: "Xe ưu tiên", emoji: "🚨" },
];

/** Màu đèn ưu tiên theo Luật 36 Điều 27 khoản 3. */
export type PriorityLight = "do" | "xanh-do";

export type RoadVehicleId =
  | "xe-dap"
  | "xe-dap-dien"
  | "xich-lo"
  | "xe-gan-may"
  | "xe-mo-to"
  | "xe-may-dien"
  | "xe-con"
  | "xe-buyt"
  | "xe-khach"
  | "xe-tai"
  | "xe-container"
  | "xe-bon"
  | "xe-chua-chay"
  | "xe-cuu-thuong"
  | "xe-quan-su"
  | "xe-cong-an"
  | "xe-csgt";

export interface RoadVehicle {
  /** Mã xe (xe có sẵn: trùng mã mẫu hình; xe quản trị thêm mới: mã riêng). */
  id: string;
  /** Mẫu hình 3D / 2D dùng để vẽ xe (một trong các xe có sẵn). */
  model: RoadVehicleId;
  name: string;
  group: VehicleGroup;
  /** Dấu hiệu nhận biết (lời giản dị, minh hoạ). */
  recognize: readonly string[];
  /** Thuộc loại xe gì theo luật – đoạn trích nguyên văn. */
  law: readonly LawKey[];
  /** Gặp xe này em cần làm gì. */
  todo: readonly { text: string; law?: LawKey }[];
  light?: PriorityLight;
  /** Biển báo liên quan (để xem ý nghĩa). */
  signs?: readonly SignCode[];
  /** Xe lớn – có trang Điểm mù riêng. */
  blindSpot?: string;
}

const BIG = "Đứng xa đầu xe và bên phải xe lớn – tài xế ngồi cao, có những vùng không nhìn thấy em (xem chuyên đề Điểm mù).";
const YIELD = { text: "Nghe còi, thấy đèn ưu tiên: giảm tốc độ, đi sát lề bên phải hoặc dừng lại nhường đường.", law: "D27_K5" as LawKey };

export const ROAD_VEHICLES: readonly RoadVehicle[] = [
  {
    id: "xe-dap",
    model: "xe-dap",
    name: "Xe đạp",
    group: "tho-so",
    recognize: ["Có bàn đạp, chạy bằng sức người.", "Có phanh, chuông, đèn hoặc tấm phản quang."],
    law: ["D34_K2_A"],
    todo: [{ text: "Chỉ chở một người (trừ chở thêm một trẻ em dưới 7 tuổi).", law: "D31_K1" }],
    signs: ["P.110a"],
  },
  {
    id: "xe-dap-dien",
    model: "xe-dap-dien",
    name: "Xe đạp điện",
    group: "tho-so",
    recognize: ["Có bàn đạp và đạp chạy được; có ắc quy, động cơ trợ lực.", "Trợ lực ngắt khi dừng đạp hoặc khi đạt 25 km/h."],
    law: ["D34_K2_B"],
    todo: [{ text: "Người điều khiển và người ngồi sau đều phải đội mũ bảo hiểm, cài quai.", law: "D31_K3" }],
  },
  {
    id: "xich-lo",
    model: "xich-lo",
    name: "Xích lô",
    group: "tho-so",
    recognize: ["Ba bánh, ghế ngồi khách phía trước, người đạp ngồi phía sau."],
    law: ["D34_K2_C"],
    todo: [{ text: "Xích lô đi chậm, chiếm nhiều chỗ – vượt cẩn thận, giữ khoảng cách." }],
    signs: ["P.111d"],
  },
  {
    id: "xe-gan-may",
    model: "xe-gan-may",
    name: "Xe gắn máy (50 cm³)",
    group: "hai-banh",
    recognize: ["Xe hai bánh nhỏ, chạy không quá 50 km/h.", "Động cơ xăng không quá 50 cm³ (hoặc động cơ điện không quá 4 kW)."],
    law: ["D34_K1_G"],
    todo: [{ text: "Đội mũ bảo hiểm và cài quai đúng quy cách – cả người ngồi sau.", law: "D33_K2" }],
    signs: ["P.111a"],
  },
  {
    id: "xe-mo-to",
    model: "xe-mo-to",
    name: "Xe mô tô (xe máy)",
    group: "hai-banh",
    recognize: ["Xe hai bánh chạy bằng động cơ, lớn hơn xe gắn máy (ví dụ xe số, xe tay ga thường gặp)."],
    law: ["D34_K1_E"],
    todo: [{ text: "Đội mũ bảo hiểm và cài quai đúng quy cách – cả người ngồi sau.", law: "D33_K2" }],
    signs: ["P.104"],
  },
  {
    id: "xe-may-dien",
    model: "xe-may-dien",
    name: "Xe máy điện",
    group: "hai-banh",
    recognize: ["Xe hai bánh chạy bằng động cơ điện, KHÔNG có bàn đạp – khác xe đạp điện.", "Không có ống xả, chạy êm."],
    law: ["D34_K1_G", "D34_K1_E"],
    todo: [{ text: "Đội mũ bảo hiểm và cài quai đúng quy cách – cả người ngồi sau.", law: "D33_K2" }],
  },
  {
    id: "xe-con",
    model: "xe-con",
    name: "Xe ô tô con",
    group: "o-to",
    recognize: ["Ô tô bốn bánh, chở ít người (thường 4–7 chỗ)."],
    law: ["D34_K1_A"],
    todo: [{ text: "Không đứng sát cửa xe đang đỗ – cửa có thể mở bất ngờ." }],
    signs: ["P.103a"],
  },
  {
    id: "xe-buyt",
    model: "xe-buyt",
    name: "Xe buýt",
    group: "o-to",
    recognize: ["Xe dài, nhiều cửa sổ, có biển số tuyến phía trước; dừng ở bến xe buýt đón trả khách."],
    law: ["D34_K1_A"],
    todo: [{ text: "Xuống xe đợi xe đi khỏi rồi mới qua đường, không băng qua trước đầu xe." }, { text: BIG }],
    signs: ["I.434a"],
    blindSpot: "xe-buyt",
  },
  {
    id: "xe-khach",
    model: "xe-khach",
    name: "Xe ô tô khách",
    group: "o-to",
    recognize: ["Xe chở khách đường dài, thân cao, cửa kính lớn, khoang hành lý dưới gầm."],
    law: ["D34_K1_A"],
    todo: [{ text: BIG }],
    signs: ["P.107a"],
    blindSpot: "xe-giuong-nam",
  },
  {
    id: "xe-tai",
    model: "xe-tai",
    name: "Xe ô tô tải",
    group: "o-to",
    recognize: ["Có cabin phía trước và thùng chở hàng phía sau."],
    law: ["D34_K1_A"],
    todo: [{ text: BIG }],
    signs: ["P.106a"],
    blindSpot: "xe-tai",
  },
  {
    id: "xe-container",
    model: "xe-container",
    name: "Xe đầu kéo sơ mi rơ moóc (container)",
    group: "o-to",
    recognize: ["Đầu kéo phía trước kéo một sơ mi rơ moóc chở thùng container rất dài.", "Khi rẽ, phần thùng phía sau cắt vào phía trong khúc cua."],
    law: ["D34_K1_C"],
    todo: [{ text: BIG }],
    signs: ["P.108a"],
    blindSpot: "",
  },
  {
    id: "xe-bon",
    model: "xe-bon",
    name: "Xe bồn (xe xi téc)",
    group: "o-to",
    recognize: ["Phía sau là bồn hình trụ chở chất lỏng như xăng dầu, nước."],
    law: ["D34_K1_A"],
    todo: [{ text: BIG }],
    blindSpot: "xe-bon-xang-dau",
  },
  {
    id: "xe-chua-chay",
    model: "xe-chua-chay",
    name: "Xe chữa cháy",
    group: "uu-tien",
    recognize: ["Thân xe màu đỏ, có thang, vòi; đi làm nhiệm vụ có còi và đèn nhấp nháy màu đỏ."],
    law: ["D27_K1", "D27_K3_A"],
    todo: [YIELD],
    light: "do",
  },
  {
    id: "xe-cuu-thuong",
    model: "xe-cuu-thuong",
    name: "Xe cứu thương",
    group: "uu-tien",
    recognize: ["Xe màu trắng, chữ CẤP CỨU; đi cấp cứu có còi và đèn nhấp nháy màu đỏ."],
    law: ["D27_K1", "D27_K3_A"],
    todo: [YIELD],
    light: "do",
  },
  {
    id: "xe-quan-su",
    model: "xe-quan-su",
    name: "Xe quân sự",
    group: "uu-tien",
    recognize: ["Xe màu xanh quân đội; đi làm nhiệm vụ khẩn cấp có đèn nhấp nháy màu xanh và đỏ."],
    law: ["D27_K1", "D27_K3_B"],
    todo: [YIELD],
    light: "xanh-do",
  },
  {
    id: "xe-cong-an",
    model: "xe-cong-an",
    name: "Xe công an",
    group: "uu-tien",
    recognize: ["Xe chữ CÔNG AN; đi làm nhiệm vụ khẩn cấp có đèn nhấp nháy màu xanh và đỏ."],
    law: ["D27_K1", "D27_K3_B"],
    todo: [YIELD],
    light: "xanh-do",
  },
  {
    id: "xe-csgt",
    model: "xe-csgt",
    name: "Xe Cảnh sát giao thông dẫn đường",
    group: "uu-tien",
    recognize: ["Xe mô tô hoặc ô tô Cảnh sát giao thông đi đầu đoàn xe; có đèn nhấp nháy màu xanh và đỏ."],
    law: ["D27_K1", "D27_K3_B"],
    todo: [YIELD],
    light: "xanh-do",
  },
];

export const vehicleById = (id: string, list: readonly RoadVehicle[] = ROAD_VEHICLES) => list.find((v) => v.id === id)!;

/** Trang Điểm mù có các xe lớn này (mã trong đường dẫn /chuyen-de/diem-mu/<mã>; "" = trang chung – xe container). */
export const BLIND_SPOT_PAGES = ["", "xe-tai", "xe-tron-be-tong", "xe-bon-xang-dau", "xe-buyt", "xe-giuong-nam"] as const;

export interface SignRule {
  sign: SignCode;
  /** true: biển cấm; false: biển chỉ dẫn (xe dùng chỗ này). */
  ban: boolean;
  yes: readonly string[];
  no: readonly string[];
}

/**
 * Biển cấm / chỉ dẫn và xe – theo ý nghĩa biển trong QCVN 41 (qcvn41.ts). `yes` = biển cấm xe này (biển chỉ dẫn: xe dùng chỗ
 * này); `no` = biển KHÔNG cấm xe này (ý nghĩa biển nói rõ, hoặc xe hiển nhiên không thuộc loại bị cấm).
 */
export const SIGN_RULES: readonly SignRule[] = [
  // "Cấm ... xe cơ giới kể cả xe máy 3 bánh có thùng ..., trừ xe máy 2 bánh, xe gắn máy và các xe được ưu tiên"
  { sign: "P.103a", ban: true, yes: ["xe-con", "xe-buyt", "xe-khach", "xe-tai", "xe-bon"], no: ["xe-mo-to", "xe-gan-may", "xe-dap"] },
  { sign: "P.104", ban: true, yes: ["xe-mo-to"], no: ["xe-dap", "xe-con", "xe-buyt"] },
  { sign: "P.105", ban: true, yes: ["xe-con", "xe-mo-to", "xe-tai"], no: ["xe-dap", "xich-lo"] },
  { sign: "P.106a", ban: true, yes: ["xe-tai"], no: ["xe-con", "xe-mo-to", "xe-dap", "xe-buyt"] },
  { sign: "P.107", ban: true, yes: ["xe-khach", "xe-tai"], no: ["xe-con", "xe-mo-to", "xe-dap"] },
  // "Biển này không cấm xe buýt."
  { sign: "P.107a", ban: true, yes: ["xe-khach"], no: ["xe-buyt", "xe-con", "xe-mo-to"] },
  { sign: "P.108a", ban: true, yes: ["xe-container"], no: ["xe-con", "xe-mo-to", "xe-dap"] },
  // "Biển không có giá trị đối với xe đạp."
  { sign: "P.111a", ban: true, yes: ["xe-gan-may"], no: ["xe-dap", "xe-con"] },
  { sign: "P.111d", ban: true, yes: ["xich-lo"], no: ["xe-con", "xe-mo-to", "xe-dap"] },
  { sign: "P.110a", ban: true, yes: ["xe-dap"], no: ["xe-con", "xe-mo-to"] },
  { sign: "I.434a", ban: false, yes: ["xe-buyt"], no: ["xe-khach", "xe-tai", "xe-con"] },
];
