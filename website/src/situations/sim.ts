// Phát lại một tình huống theo lựa chọn + đo khoảng cách thân xe (thuần TypeScript – dùng cho cảnh 3D và test).
import { BODY, type Actor, type Choice, type Outcome, type Situation } from "./types";
import { distanceAt, poseAt, speedAt, type Path, type Pose, type Speed } from "./timeline";

/** Khoảng hở (m) dưới mức này: suýt va chạm; dưới 0: va chạm. An toàn: từ SAFE_GAP trở lên. */
export const NEAR_GAP = 1.0;
export const SAFE_GAP = 1.5;

/** Đường + tốc độ thực của từng xe theo lựa chọn (null: chưa chọn – dùng tốc độ gốc). */
export interface Moving {
  a: Actor;
  path: Path;
  speed: Speed;
  /** Lệch ngang theo thời gian (chỉ xe em, khi lựa chọn có lách / né). */
  shift?: Speed;
}

export function actorsFor(s: Situation, choice: Choice | null): Moving[] {
  return s.actors.map((a) => {
    if (!choice) return { a, path: a.path, speed: a.speed };
    if (a.kind === "me") {
      const shift = choice.meShift ? ([[s.decisionAt, 0], ...choice.meShift] as Speed) : undefined;
      return { a, path: choice.mePath ?? a.path, speed: mergeAfter(a.speed, s.decisionAt, choice.me), shift };
    }
    const o = choice.others?.[a.id];
    return { a, path: a.path, speed: o ? mergeAfter(a.speed, s.decisionAt, o) : a.speed };
  });
}

/** Tư thế của một xe tại t (kể cả lệch ngang). */
export function movingPose(m: Moving, t: number): Pose {
  const p = poseOf(m.path, m.speed, m.a.s0 ?? 0, t);
  if (!m.shift) return p;
  const d = speedAt(m.shift, t);
  return { x: p.x - Math.sin(p.h) * d, y: p.y + Math.cos(p.h) * d, h: p.h };
}

/** Tốc độ gốc tới lúc dừng chọn, sau đó theo mốc của lựa chọn. */
function mergeAfter(base: Speed, at: number, after: Speed): Speed {
  return [...base.filter(([t]) => t <= at), ...after.filter(([t]) => t > at)];
}

export function poseOf(path: Path, speed: Speed, s0: number, t: number): Pose {
  return poseAt(path, (s0 ?? 0) + distanceAt(speed, t));
}

/** Thân xe xấp xỉ bằng các vòng tròn dọc thân (tâm, bán kính) – tính từ điểm cản trước lùi về sau. */
export function bodyCircles(kind: Actor["kind"], p: Pose): { x: number; y: number; r: number }[] {
  const b = BODY[kind];
  const r = b.width / 2;
  if (kind === "pedestrian") return [{ x: p.x, y: p.y, r }];
  const n = Math.max(1, Math.ceil(b.length / b.width));
  const out: { x: number; y: number; r: number }[] = [];
  for (let i = 0; i < n; i++) {
    const back = r + ((b.length - 2 * r) * i) / Math.max(1, n - 1);
    out.push({ x: p.x - Math.cos(p.h) * back, y: p.y - Math.sin(p.h) * back, r });
  }
  return out;
}

export function gapBetween(ka: Actor["kind"], pa: Pose, kb: Actor["kind"], pb: Pose): number {
  let g = Infinity;
  for (const c of bodyCircles(ka, pa)) for (const d of bodyCircles(kb, pb)) g = Math.min(g, Math.hypot(c.x - d.x, c.y - d.y) - c.r - d.r);
  return g;
}

export interface Replay {
  /** Khoảng hở nhỏ nhất giữa xe em và xe gây nguy hiểm sau lúc chọn, lúc xảy ra; lúc va chạm (nếu có). */
  minGap: number;
  minAt: number;
  crashAt: number | null;
  outcome: Outcome;
}

export function classify(gap: number): Outcome {
  return gap < 0 ? "crash" : gap < NEAR_GAP ? "near" : "safe";
}

/** Chạy lại tình huống với lựa chọn, đo khoảng hở tới xe gây nguy hiểm (bước 0,02 s). */
export function replay(s: Situation, choice: Choice, dt = 0.02): Replay {
  const list = actorsFor(s, choice);
  const me = list.find((x) => x.a.kind === "me")!;
  const hz = list.find((x) => x.a.id === s.hazard)!;
  let minGap = Infinity;
  let minAt = s.decisionAt;
  let crashAt: number | null = null;
  for (let t = s.decisionAt; t <= s.duration + 1e-9; t += dt) {
    const g = gapBetween("me", movingPose(me, t), hz.a.kind, movingPose(hz, t));
    if (g < minGap) {
      minGap = g;
      minAt = t;
    }
    if (g < 0 && crashAt === null) crashAt = t;
  }
  return { minGap, minAt, crashAt, outcome: classify(minGap) };
}
