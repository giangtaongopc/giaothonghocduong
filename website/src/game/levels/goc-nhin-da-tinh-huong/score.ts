// Điểm và lỗi của màn "Góc nhìn đa tình huống" – hàm thuần.
//  Phần 1 (khởi động = màn "Ngồi ghế tài xế", thang 100) quy về 50 điểm.
//  Phần 2 (tình huống động) quy về 50 điểm theo tỉ lệ điểm đạt / điểm tối đa của các tình huống đã chơi:
//    mỗi người đi đường tài xế CÓ THỂ thấy (lúc người chơi đang theo dõi) mà người chơi chạm trúng: +5;
//    quyết định cho xe đi: an toàn +20, suýt va +8, va chạm 0, chờ quá lâu +10; lùi xe có xuống kiểm tra phía sau: +5.

import type { ViewChannel } from "../../drive/driverView";
import type { Mistake } from "../../logic/scoring";
import { CHECK_POINTS, DECISION_POINTS, PART_WEIGHT, SPOT_POINTS } from "./config";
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

/** Điểm cả màn (thang 100). Phần 2 chưa chơi tình huống nào (vd. máy không có 3D) thì chỉ tính theo Phần 1. */
export function totalScore(warm: number, list: readonly { sc: ScenarioInfo; r: DynResult }[]): number {
  const w = Math.max(0, Math.min(100, warm)) / 100;
  const max = list.reduce((s, x) => s + dynMax(x.sc, x.r), 0);
  if (max === 0) return Math.round(w * 100);
  const got = list.reduce((s, x) => s + dynScore(x.sc, x.r), 0);
  return Math.round(w * PART_WEIGHT + (got / max) * PART_WEIGHT);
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
