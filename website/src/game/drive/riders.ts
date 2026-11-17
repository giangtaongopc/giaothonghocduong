// Bốn loại xe hai bánh người chơi chọn ở vai "người đi xe hai bánh" (chế độ lái góc nhìn thứ nhất) – thuần TypeScript.
// Cả bốn dùng chung một mô phỏng (xe loại "motorbike" trong làn sát lề), chỉ khác thông số lái và buồng lái.
//
// Tốc độ tối đa là THÔNG SỐ TRÒ CHƠI cho khu đô thị:
//  - Xe đạp 18 km/h: số giả định (tốc độ đạp xe thường gặp của học sinh), không phải trích dẫn quy định.
//  - Xe đạp điện 25 km/h: theo định nghĩa xe đạp máy ở Luật 36/2024/QH15, Điều 34 khoản 2 điểm b – động cơ ngắt khi xe
//    đạt 25 km/h (trong trò chơi: ga không đẩy xe vượt 25 km/h).
//  - Xe máy điện, xe gắn máy 40 km/h: bằng tốc độ xe máy trong trò chơi (đã chốt từ GĐ3). Luật chỉ quy định vận tốc
//    THIẾT KẾ của xe gắn máy không lớn hơn 50 km/h (Điều 34 khoản 1 điểm g), không phải tốc độ được phép chạy.

import type { LawKey } from "@/content/law36";
import { kmh } from "../traffic/specs";
import type { PlayerSettings, PlayerState } from "../traffic/player";

export type RiderId = "xe-dap" | "xe-dap-dien" | "xe-may-dien" | "xe-gan-may";

/** Kiểu buồng lái 3D (MotorbikeRig). */
export type RiderStyle = "bicycle" | "ebike" | "escooter" | "moped";

export interface RiderSpec {
  id: RiderId;
  /** Tên đầy đủ – "Xe đạp điện". */
  name: string;
  /** Nhóm xe theo Luật 36 – hiện ở thẻ chọn xe. */
  group: "Xe thô sơ" | "Xe cơ giới";
  settings: PlayerSettings;
  style: RiderStyle;
  /** Có gương chiếu hậu không (xe đạp: không – phải ngoái lại nhìn). */
  mirrors: boolean;
  /** Báo hướng rẽ bằng xi nhan hay giơ tay. */
  signal: "blinker" | "hand";
  /** Đồng hồ: kim (xe gắn máy xăng), màn hình số có mức pin (xe điện), không có (xe đạp). */
  dash: "analog" | "digital" | "none";
  /** Màu sơn buồng lái. */
  paint: string;
  /** Mô tả ngắn ở thẻ chọn xe. */
  desc: string;
  /** Điều cần nhớ riêng của loại xe này (hiện ở màn giới thiệu). */
  tips: readonly string[];
  /** Căn cứ Luật 36 hiện kèm thẻ (trích nguyên văn qua LawQuote). */
  law: readonly LawKey[];
}

const SLOW_COMMON = { coast: 0.5, curveBrake: 2.4 } as const;

export const RIDERS: readonly RiderSpec[] = [
  {
    id: "xe-dap",
    name: "Xe đạp",
    group: "Xe thô sơ",
    settings: { maxSpeed: kmh(18), accel: 1.1, brake: 4.5, laneChangeDuration: 1.2, ...SLOW_COMMON },
    style: "bicycle",
    mirrors: false,
    signal: "hand",
    dash: "none",
    paint: "#2E86DE",
    desc: "Đạp chậm (tối đa 18 km/h trong trò chơi), không có gương: muốn biết phía sau có xe phải ngoái lại nhìn. Báo rẽ bằng cách giơ tay.",
    tips: [
      "Xe đạp là xe thô sơ: đi ở làn bên phải trong cùng.",
      "Không có gương: ngoái lại nhìn thật nhanh rồi mới chuyển làn.",
      "Giơ tay báo hướng rẽ trước khi rẽ hoặc chuyển làn.",
    ],
    law: ["D34_K2_A", "D13_K3"],
  },
  {
    id: "xe-dap-dien",
    name: "Xe đạp điện",
    group: "Xe thô sơ",
    settings: { maxSpeed: kmh(25), accel: 1.5, brake: 5, laneChangeDuration: 1.1, ...SLOW_COMMON },
    style: "ebike",
    mirrors: true,
    signal: "blinker",
    dash: "digital",
    paint: "#2BA84A",
    desc: "Có bàn đạp, động cơ trợ lực ngắt khi xe đạt 25 km/h. Có gương chiếu hậu và xi nhan, màn hình báo tốc độ và mức pin.",
    tips: [
      "Xe đạp điện cũng là xe thô sơ: đi ở làn bên phải trong cùng.",
      "Xe chạy êm, gần như không có tiếng động: người khác khó nghe thấy em tới.",
      "Nhìn gương, bật xi nhan trước khi chuyển làn.",
    ],
    law: ["D34_K2_B", "D13_K3"],
  },
  {
    id: "xe-may-dien",
    name: "Xe máy điện",
    group: "Xe cơ giới",
    settings: { maxSpeed: kmh(40), accel: 2.8, brake: 6, coast: 0.6, laneChangeDuration: 1.0, curveBrake: 3 },
    style: "escooter",
    mirrors: true,
    signal: "blinker",
    dash: "digital",
    paint: "#5AA9E6",
    desc: "Xe máy điện có vận tốc thiết kế không lớn hơn 50 km/h và công suất động cơ không lớn hơn 4 kW là xe gắn máy: phải đủ 16 tuổi. Vặn ga là xe vọt lên ngay.",
    tips: [
      "Phải đủ 16 tuổi mới được điều khiển xe gắn máy, kể cả xe gắn máy chạy điện.",
      "Xe điện tăng tốc rất nhanh và chạy êm: nhả ga, phanh sớm trước vạch dừng.",
      "Nhìn gương, bật xi nhan trước khi chuyển làn.",
    ],
    law: ["D34_K1_G", "D59_K1_A"],
  },
  {
    id: "xe-gan-may",
    name: "Xe gắn máy",
    group: "Xe cơ giới",
    settings: { maxSpeed: kmh(40), accel: 2.6, brake: 6, coast: 0.7, laneChangeDuration: 1.0, curveBrake: 3 },
    style: "moped",
    mirrors: true,
    signal: "blinker",
    dash: "analog",
    paint: "#FFC20E",
    desc: "Xe gắn máy chạy xăng (dung tích không lớn hơn 50 cm³): phải đủ 16 tuổi. Đồng hồ kim, hai gương chiếu hậu, xi nhan.",
    tips: ["Phải đủ 16 tuổi mới được điều khiển xe gắn máy.", "Nhìn gương, bật xi nhan trước khi chuyển làn.", "Đừng chạy song song sát bên hông xe tải."],
    law: ["D34_K1_G", "D59_K1_A"],
  },
];

export const DEFAULT_RIDER: RiderId = "xe-dap-dien";

export function riderById(id: string | null | undefined): RiderSpec | null {
  return RIDERS.find((r) => r.id === id) ?? null;
}

/** Đổi loại xe của người chơi trước khi chạy (cùng một mô phỏng, chỉ đổi thông số lái). */
export function applyRider(player: PlayerState, rider: RiderSpec): void {
  player.settings = rider.settings;
  player.vehicle.v0 = rider.settings.maxSpeed;
}

/** "bật xi nhan phải" / "giơ tay phải" – dùng trong lời nhắc. */
export function signalVerb(rider: RiderSpec, dir: "trái" | "phải"): string {
  return rider.signal === "hand" ? `giơ tay ${dir}` : `bật xi nhan ${dir}`;
}
