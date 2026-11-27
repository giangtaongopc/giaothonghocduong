// Điểm và lỗi của màn "Góc nhìn đa tình huống" – hàm thuần.
//  Người chơi tự chọn tình huống trong danh sách (không theo thứ tự). Mỗi mục (khởi động = màn "Ngồi ghế tài xế" và từng
//  tình huống động) có điểm 0–100; điểm lượt = trung bình điểm cao nhất của MỌI mục đang có, mục chưa chơi tính 0.
//  Điểm một tình huống động = điểm đạt / điểm tối đa:
//    mỗi người đi đường tài xế CÓ THỂ thấy (lúc người chơi đang theo dõi) mà người chơi chạm trúng: +5;
//    quyết định cho xe đi: an toàn +20, suýt va +8, va chạm 0, chờ quá lâu +10; lùi xe có xuống kiểm tra phía sau: +5.

import type { ViewChannel } from "../../drive/driverView";
import type { Mistake } from "../../logic/scoring";
import { CHECK_POINTS, DECISION_POINTS, SPOT_POINTS } from "./config";
import type { ScenarioInfo } from "./scenarios";
import type { Outcome } from "./sim";

export interface DynResult {
  scenarioId: string;
  outcome: Outcome;
  /** Người đi đường người chơi đã chạm trúng và thấy qua đâu. */
  spotted: Record<string, ViewChannel>;
  /** Cách thấy rõ nhất của từng người trong lúc theo dõi (null = suốt lúc theo dõi tài xế không thể thấy). */
  seen: Record<string, ViewChannel | null>;
  /** Đã xuống xe kiểm tra phía sau (tình huống lùi). */
  checked: boolean;
  /** Đã bấm cho xe đi. */
  went: boolean;
  /** Giây (đồng hồ lượt chơi) lúc tình huống kết thúc – để ghi thời điểm lỗi. */
  t: number;
}

const MISSED: Record<ViewChannel, string> = {
  direct: "MISSED_WINDSHIELD",
  left: "MISSED_LEFT_MIRROR",
  right: "MISSED_RIGHT_MIRROR",
  convex: "MISSED_CONVEX_MIRROR",
};

export function dynMax(sc: ScenarioInfo, r: DynResult): number {
  const visible = Object.values(r.seen).filter(Boolean).length;
  return visible * SPOT_POINTS + DECISION_POINTS.safe + (sc.checkBehind ? CHECK_POINTS : 0);
}

export function dynScore(sc: ScenarioInfo, r: DynResult): number {
  const spotted = Object.keys(r.spotted).filter((id) => r.seen[id]).length;
  return spotted * SPOT_POINTS + DECISION_POINTS[r.outcome] + (sc.checkBehind && r.checked && r.went ? CHECK_POINTS : 0);
}

/** Điểm một tình huống động, thang 100. */
export function dynPercent(sc: ScenarioInfo, r: DynResult): number {
  const max = dynMax(sc, r);
  return max > 0 ? Math.round((100 * dynScore(sc, r)) / max) : 0;
}

/** Điểm lượt (thang 100): trung bình điểm các mục đã chơi trên tổng số mục đang có – mục chưa chơi tính 0. */
export function hubScore(played: readonly number[], itemCount: number): number {
  if (itemCount <= 0) return 0;
  const sum = played.reduce((s, x) => s + Math.max(0, Math.min(100, x)), 0);
  return Math.round(sum / itemCount);
}

export function dynMistakes(sc: ScenarioInfo, r: DynResult): Mistake[] {
  const t = Math.round(r.t * 10) / 10;
  const out: Mistake[] = [];
  for (const [id, ch] of Object.entries(r.seen)) if (ch && !r.spotted[id]) out.push({ code: MISSED[ch], t });
  if (r.outcome === "hit") out.push({ code: "MOVED_INTO_PERSON", t });
  if (r.outcome === "near") out.push({ code: "NEAR_MISS", t });
  if (r.outcome === "timeout") out.push({ code: "WAITED_TOO_LONG", t });
  if (sc.checkBehind && r.went && !r.checked) out.push({ code: "SKIPPED_REAR_CHECK", t });
  return out;
}
