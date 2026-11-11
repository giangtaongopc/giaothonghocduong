// Logic thuần của màn "Đặt đúng vị trí": đánh giá vị trí, máy trạng thái các vòng chơi, tính điểm.
// Không phụ thuộc React/three.js → test bằng Vitest, có thể chạy lại phía server nếu cần.

import { rectCorners, toWorld, type Vec2 } from "../../logic/geometry";
import {
  cornerTrace,
  distanceAtTime,
  simulate,
  stateAt,
  TRACTOR_RECT,
  tractorFrame,
  TRAILER_RECT,
  trailerFrame,
  truckFromFront,
  turnCorners,
  type Simulation,
  type SpeedProfile,
  type TruckState,
} from "../../logic/truck";
import type { Mistake } from "../../logic/scoring";
import { STOP_LINE } from "../../logic/world";
import { ensureScenarios, POINTS_PER_ROUND, type Scenario } from "./config";
import { heavyVersion } from "../../logic/heavy";

export interface PreparedScenario {
  scenario: Scenario;
  start: TruckState;
  sim: Simulation;
  slotWorld: Record<string, Vec2>;
  evaluations: Record<string, Evaluation>;
}

export { BIKE_HALF_LENGTH, BIKE_MARGIN, bikePoints, evaluateSlot, slotWorld, type Evaluation, type MistakeCode } from "./evaluate";
import { evaluateSlot, slotWorld, type Evaluation, type MistakeCode } from "./evaluate";

export function prepareScenario(scenario: Scenario): PreparedScenario {
  const start = truckFromFront(scenario.front);
  const sim = simulate(start, scenario.path);
  const slotPos: Record<string, Vec2> = {};
  const evaluations: Record<string, Evaluation> = {};
  for (const slot of scenario.slots) {
    slotPos[slot.id] = slotWorld(scenario, slot);
    evaluations[slot.id] = evaluateSlot(scenario, slot, start, sim);
  }
  return { scenario, start, sim, slotWorld: slotPos, evaluations };
}

let cache: { ver: number; list: PreparedScenario[] } | null = null;
/** Mô phỏng là tất định → tính một lần cho mỗi xe rồi dùng lại (đổi xe → tính lại). */
export function preparedScenarios(): PreparedScenario[] {
  if (!cache || cache.ver !== heavyVersion()) cache = { ver: heavyVersion(), list: ensureScenarios().map(prepareScenario) };
  return cache.list;
}

// ---------------------------------------------------------------------------
// Máy trạng thái
// ---------------------------------------------------------------------------

export type Phase = "choose" | "animating" | "feedback" | "done";

export interface RoundResult {
  scenarioId: string;
  slotId: string;
  safe: boolean;
  code: MistakeCode | null;
  /** Giây kể từ khi bắt đầu lượt chơi (để gửi kèm lỗi). */
  t: number;
}

export interface GameState {
  round: number;
  phase: Phase;
  selected: string | null;
  results: RoundResult[];
}

export type GameAction = { type: "select"; slotId: string } | { type: "confirm"; t: number } | { type: "animationDone" } | { type: "next" } | { type: "reset" };

export const initialState: GameState = { round: 0, phase: "choose", selected: null, results: [] };

export function reducer(state: GameState, action: GameAction, scenarios = preparedScenarios()): GameState {
  const current = scenarios[state.round];
  switch (action.type) {
    case "select":
      if (state.phase !== "choose") return state;
      if (!current.scenario.slots.some((s) => s.id === action.slotId)) return state;
      return { ...state, selected: action.slotId };
    case "confirm": {
      if (state.phase !== "choose" || !state.selected) return state;
      const ev = current.evaluations[state.selected];
      const result: RoundResult = {
        scenarioId: current.scenario.id,
        slotId: state.selected,
        safe: ev.safe,
        code: ev.code,
        t: Math.max(0, action.t),
      };
      return { ...state, phase: "animating", results: [...state.results, result] };
    }
    case "animationDone":
      if (state.phase !== "animating") return state;
      return { ...state, phase: "feedback" };
    case "next":
      if (state.phase !== "feedback") return state;
      if (state.round + 1 >= scenarios.length) return { ...state, phase: "done" };
      return { ...state, round: state.round + 1, phase: "choose", selected: null };
    case "reset":
      return initialState;
  }
}

export function scoreOf(results: readonly RoundResult[]): number {
  return results.filter((r) => r.safe).length * POINTS_PER_ROUND;
}

export function mistakesOf(results: readonly RoundResult[]): Mistake[] {
  return results.filter((r) => r.code).map((r) => ({ code: r.code as string, t: Math.round(r.t * 10) / 10 }));
}

// ---------------------------------------------------------------------------
// Phát lại chuyển động (dùng chung cho cảnh 3D và bản 2D)
// ---------------------------------------------------------------------------

/** Tua nhanh hơn thực tế một chút cho đỡ chờ. */
export const PLAYBACK_PROFILE: SpeedProfile = { accel: 2.5, vmax: 6 };

export interface PlaybackFrame {
  state: TruckState;
  done: boolean;
  /** Xe dừng lại vì chạm xe đạp điện. */
  hit: boolean;
  distance: number;
}

/** Trạng thái xe sau `elapsed` giây kể từ khi đèn xanh. Nếu vị trí đã chọn bị chạm, xe dừng tại điểm chạm. */
export function playbackAt(p: PreparedScenario, slotId: string | null, elapsed: number): PlaybackFrame {
  const ev = slotId ? p.evaluations[slotId] : undefined;
  const total = p.sim.total;
  const stopAt = ev && ev.contactIndex >= 0 ? ev.contactIndex * p.sim.ds : total;
  const d = Math.min(distanceAtTime(elapsed, total, PLAYBACK_PROFILE), stopAt);
  const done = d >= stopAt - 1e-6;
  return { state: stateAt(p.sim, d), done, hit: done && stopAt < total - 1e-6, distance: d };
}

export interface Traces {
  front: { x: number; y: number }[];
  rear: { x: number; y: number }[];
}

/** Vệt mũi xe (góc trước-ngoài) và đuôi thùng (góc sau-trong) tới điểm dừng – chỉ khi xe rẽ. */
export function tracesFor(p: PreparedScenario, slotId: string | null): Traces | null {
  const sig = p.scenario.signal;
  if (sig !== "left" && sig !== "right") return null;
  const ev = slotId ? p.evaluations[slotId] : undefined;
  const end = ev && ev.contactIndex >= 0 ? ev.contactIndex : p.sim.states.length - 1;
  // Chạm ngay khi vừa chạy (bạn chen sát mũi xe): chưa có vệt để vẽ
  if (end < 3) return null;
  const sim = { ...p.sim, states: p.sim.states.slice(0, end + 1) };
  const c = turnCorners(sig);
  return { front: cornerTrace(sim, "tractor", c.tractorOuterFront), rear: cornerTrace(sim, "trailer", c.trailerInnerRear) };
}

// ---------------------------------------------------------------------------
// Khung nhìn: hộp bao quanh xe (lúc đầu) + các vị trí để camera/SVG lọt khung
// ---------------------------------------------------------------------------

export interface Frame {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  cx: number;
  cy: number;
  radius: number;
}

export function frameFor(p: PreparedScenario, pad = 3): Frame {
  const pts: Vec2[] = [...Object.values(p.slotWorld)];
  // Chờ đèn: lấy cả vạch dừng vào khung để thấy xe container dừng cách vạch bao xa
  if (p.scenario.trafficLight) pts.push({ x: p.scenario.front.x, y: -STOP_LINE });
  for (const c of rectCorners(TRACTOR_RECT)) pts.push(toWorld(c, tractorFrame(p.start)));
  for (const c of rectCorners(TRAILER_RECT)) pts.push(toWorld(c, trailerFrame(p.start)));
  const xs = pts.map((q) => q.x);
  const ys = pts.map((q) => q.y);
  const minX = Math.min(...xs) - pad;
  const maxX = Math.max(...xs) + pad;
  const minY = Math.min(...ys) - pad;
  const maxY = Math.max(...ys) + pad;
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  return { minX, maxX, minY, maxY, cx, cy, radius: Math.hypot(maxX - minX, maxY - minY) / 2 };
}
