/**
 * NHIỆM VỤ TỪ NHÀ – M3: mục tiêu riêng của từng nhiệm vụ + điểm (thuần TypeScript, tất định, test missionGoals.test.ts).
 *  - Đi học: đồng hồ trong game, giờ vào lớp 7:00. Giờ xuất phát = 7:00 − thời gian đi ước lượng − 8 phút dự phòng
 *    (tốc độ trung bình trong phố là ƯỚC LƯỢNG để làm đồng hồ trò chơi, không phải số đo). Tua nhanh vẫn cộng thời gian
 *    tương ứng quãng đã bỏ qua (không gian lận giờ).
 *  - Đi mua đồ: danh sách 2–3 món theo loại cửa hàng (minh họa), chọn đúng ở cửa hàng rồi về nhà.
 *  - Giao đồ: nhận gói đồ ở nhà, trao tận tay người nhận.
 *  - Điểm: 100 trừ theo lỗi luật / đến muộn / mua sai – LUẬT CHƠI của trò chơi, không phải mức phạt của pháp luật.
 */
import { Rng } from "@/game/logic/random";
import type { MissionFault } from "./missionRules";
import type { MissionPlan, TravelOption } from "./missionPlan";

/** Tốc độ trung bình trong phố (km/h) để chạy đồng hồ trò chơi – ước lượng. */
export const CLOCK_SPEED_KMH: Record<TravelOption, number> = { walk: 4.5, bike: 12, ebike: 16, moto: 22 };
/** Giờ vào lớp (phút từ 0:00) – 7:00. */
export const BELL_MIN = 7 * 60;
/** Dự phòng khi tính giờ xuất phát (phút). */
export const SPARE_MIN = 8;

export interface SchoolClock {
  /** giờ xuất phát (phút từ 0:00) */
  start: number;
  bell: number;
}

export function schoolClock(plan: MissionPlan, option: TravelOption): SchoolClock {
  const km = plan.legs.reduce((a, l) => a + l.route.length, 0) / 1000;
  const travel = (km / CLOCK_SPEED_KMH[option]) * 60;
  return { start: Math.floor(BELL_MIN - travel - SPARE_MIN), bell: BELL_MIN };
}

/** Thời gian trò chơi (giây) của một quãng tua nhanh `meters` theo cách đi. */
export const skippedSeconds = (meters: number, option: TravelOption) => meters / ((CLOCK_SPEED_KMH[option] * 1000) / 3600);

export const fmtClock = (min: number) => {
  const m = Math.floor(min) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
};

/** Món theo loại cửa hàng (minh họa – món thường có ở loại cửa hàng đó). */
const ITEMS: [RegExp, string[]][] = [
  [/^Nhà thuốc/, ["Khẩu trang", "Băng cá nhân", "Nước muối sinh lý", "Kem chống nắng", "Nhiệt kế"]],
  [/^Chợ/, ["Rau muống", "Cà chua", "Trứng gà", "Chuối", "Đậu hũ"]],
  [/^Tiệm bánh/, ["Bánh mì", "Bánh bông lan", "Bánh quy", "Sữa tươi"]],
  [/^(Nhà sách|Văn phòng phẩm)/, ["Vở học sinh", "Bút chì", "Thước kẻ", "Bọc sách", "Gôm"]],
  [/^(Siêu thị|Cửa hàng tiện lợi)/, ["Sữa tươi", "Bánh mì", "Nước suối", "Vở học sinh", "Khăn giấy"]],
  [/^Cửa hàng rau quả/, ["Rau muống", "Cà chua", "Chuối", "Cam"]],
  [/^(Tạp hoá|Ki-ốt tạp hoá)/, ["Nước suối", "Khăn giấy", "Bút bi", "Muối", "Nước mắm"]],
];
const DEFAULT_ITEMS = ["Nước suối", "Khăn giấy", "Bút bi", "Pin tiểu"];
/** Món gây nhiễu (không có trong danh sách cần mua). */
const DISTRACTORS = ["Kẹo", "Nước ngọt", "Đồ chơi", "Bim bim", "Truyện tranh"];

export interface ShoppingList {
  need: string[];
  /** các lựa chọn ở cửa hàng (gồm món cần mua + 2 món không cần), đã xáo trộn */
  options: string[];
}

export function shoppingList(plan: MissionPlan, seed: number): ShoppingList {
  const rng = new Rng(seed ^ 0x51ed27);
  const pool = (ITEMS.find(([re]) => re.test(plan.dest.name))?.[1] ?? DEFAULT_ITEMS).slice();
  const n = 2 + rng.int(2);
  const need: string[] = [];
  while (need.length < Math.min(n, pool.length)) need.push(pool.splice(rng.int(pool.length), 1)[0]);
  const extra = DISTRACTORS.slice();
  const options = [...need];
  for (let i = 0; i < 2; i++) options.push(extra.splice(rng.int(extra.length), 1)[0]);
  for (let i = options.length - 1; i > 0; i--) {
    const j = rng.int(i + 1);
    [options[i], options[j]] = [options[j], options[i]];
  }
  return { need, options };
}

/** Số món chọn sai: món cần mà không chọn + món không cần mà chọn. */
export function shoppingMistakes(list: ShoppingList, picked: readonly string[]): number {
  return list.need.filter((x) => !picked.includes(x)).length + picked.filter((x) => !list.need.includes(x)).length;
}

/** Điểm trừ theo lỗi (luật chơi). */
export const FAULT_POINTS: Record<MissionFault, number> = { red_light: 20, wrong_way: 20, collision: 25, sidewalk_ride: 10, walk_roadway: 10 };
export const LATE_POINTS = 10;
export const WRONG_ITEM_POINTS = 5;

export interface MissionScore {
  score: number;
  stars: 0 | 1 | 2 | 3;
}

export function missionScore(faults: readonly MissionFault[], late: boolean, wrongItems: number): MissionScore {
  let s = 100;
  for (const f of faults) s -= FAULT_POINTS[f];
  if (late) s -= LATE_POINTS;
  s -= wrongItems * WRONG_ITEM_POINTS;
  s = Math.max(0, s);
  return { score: s, stars: s >= 90 ? 3 : s >= 70 ? 2 : s >= 50 ? 1 : 0 };
}
