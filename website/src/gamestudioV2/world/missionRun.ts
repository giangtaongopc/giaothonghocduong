/**
 * Chạy nhiệm vụ từ nhà (M1) – thuần TypeScript, test missionRun.test.ts. Toạ độ ĐÔNG/BẮC từ trường (như missionPlan).
 *  - theo dõi quãng đã đi dọc tuyến của chặng hiện tại (chiếu vị trí lên tuyến, chỉ xét gần quãng cũ);
 *  - chỉ đường ngã rẽ kế tiếp (nextManeuver của Hành trình) + chữ theo điểm đến;
 *  - tới nơi (≤ ARRIVE_RADIUS) → sang chặng sau / hoàn thành;
 *  - tua nhanh: dời tới trước chỗ rẽ / nút có đèn kế tiếp (đi bộ 2 km mất ~20 phút – tua nhanh như Hành trình đến trường).
 * Lệch tuyến xa (đi đường khác) KHÔNG phạt ở M1 – bộ hiển thị gọi lại tìm đường (reroute).
 */
import type { Vec2 } from "@/game/logic/geometry";
import { nextManeuver, type Maneuver, type Turn } from "@/journey/nav";
import { projectRoute, routePoint, type Route } from "@/journey/route";
import { ARRIVE_RADIUS, type MissionPlan } from "./missionPlan";

export interface MissionRun {
  plan: MissionPlan;
  leg: number;
  /** quãng đã đi dọc tuyến chặng hiện tại (m) */
  s: number;
  /** khoảng cách lệch tuyến hiện tại (m) */
  off: number;
  /** quãng đường thực đi (m) + thời gian (s) */
  travelled: number;
  time: number;
  done: boolean;
  last: Vec2 | null;
}

export function createMissionRun(plan: MissionPlan): MissionRun {
  return { plan, leg: 0, s: 0, off: 0, travelled: 0, time: 0, done: false, last: null };
}

export const legRoute = (r: MissionRun): Route => r.plan.legs[Math.min(r.leg, r.plan.legs.length - 1)].route;

export type RunEvent = { kind: "leg"; text: string } | { kind: "done"; text: string };

/** Một bước: p = vị trí người chơi (đông/bắc). */
export function stepMissionRun(r: MissionRun, p: Vec2, dt: number): RunEvent[] {
  if (r.done) return [];
  const out: RunEvent[] = [];
  r.time += Math.max(0, Math.min(dt, 0.25));
  if (r.last) {
    const d = Math.hypot(p.x - r.last.x, p.y - r.last.y);
    if (d < 30) r.travelled += d; // tua nhanh / dịch chuyển không tính vào quãng đã đi
  }
  r.last = { x: p.x, y: p.y };
  const route = legRoute(r);
  const pr = projectRoute(route, p, r.s, 120, 400);
  if (pr.d < 40) r.s = Math.max(r.s, pr.s);
  r.off = pr.d;
  const leg = r.plan.legs[r.leg];
  if (Math.hypot(p.x - leg.to.x, p.y - leg.to.y) <= ARRIVE_RADIUS) {
    if (r.leg + 1 < r.plan.legs.length) {
      r.leg += 1;
      r.s = 0;
      out.push({ kind: "leg", text: `Đã tới ${leg.to.name}. Giờ quay về ${r.plan.legs[r.leg].to.name.toLowerCase()}.` });
    } else {
      r.done = true;
      out.push({ kind: "done", text: `Đã tới ${leg.to.name}.` });
    }
  }
  return out;
}

const TURN_TEXT: Record<Exclude<Turn, "arrive" | "straight">, string> = {
  left: "Rẽ trái",
  right: "Rẽ phải",
  "slight-left": "Chếch sang trái",
  "slight-right": "Chếch sang phải",
  uturn: "Quay lại",
};

export function guidance(r: MissionRun): { m: Maneuver; text: string; left: number } {
  const route = legRoute(r);
  const m = nextManeuver(route, r.s);
  const d = m.dist < 15 ? "ngay đây" : `${m.dist < 100 ? Math.round(m.dist / 5) * 5 : Math.round(m.dist / 10) * 10} m`;
  const to = r.plan.legs[r.leg].to.name;
  const text =
    m.turn === "arrive"
      ? m.dist < 15
        ? `Đã tới ${to}`
        : `${to} phía trước ${d}`
      : m.turn === "straight"
        ? `Đi thẳng ${d}`
        : m.dist < 15
          ? `${TURN_TEXT[m.turn]} ngay đây`
          : `${TURN_TEXT[m.turn]} sau ${d}`;
  return { m, text, left: Math.max(0, route.length - r.s) };
}

/** Đã đi đủ gần chỗ rẽ / nút đèn kế tiếp (m) thì không tua nữa. */
const FF_STOP_BEFORE = 22;

/**
 * Tua nhanh: điểm (và hướng) trên tuyến, trước chỗ rẽ hoặc nút có đèn tín hiệu kế tiếp FF_STOP_BEFORE m (hoặc trước điểm
 * đến). null nếu đã ở sát chỗ đó.
 */
export function fastForwardTarget(r: MissionRun): (Vec2 & { h: number; s: number }) | null {
  const route = legRoute(r);
  const m = nextManeuver(route, r.s);
  let stopAt = r.s + (m.turn === "straight" ? m.dist : m.dist) - FF_STOP_BEFORE;
  const sig = route.signals.find((x) => x > r.s + FF_STOP_BEFORE + 5);
  if (sig !== undefined) stopAt = Math.min(stopAt, sig - FF_STOP_BEFORE);
  stopAt = Math.min(stopAt, route.length - ARRIVE_RADIUS - 6);
  if (stopAt <= r.s + 10) return null;
  const p = routePoint(route, stopAt);
  return { x: p.x, y: p.y, h: p.h, s: stopAt };
}
