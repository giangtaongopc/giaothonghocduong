// Lưới vùng tài xế xe container không thấy (blindZoneCells – tính từ isVisibleToDriver, KHÔNG vẽ tay), lưu sẵn theo
// góc gập rơ-moóc so với đầu kéo (làm tròn 2°): hình dạng vùng mù chỉ phụ thuộc góc gập, không phụ thuộc chỗ xe đứng.
// Dùng chung cho màn phát lại (ReplayCanvas) và màn "Đến trường an toàn" (vẽ vùng đỏ / cam quanh xe container).
// Mỗi lưới tính mất vài chục ms trên điện thoại → tính dần (tối đa một lưới mỗi khung hình) và tính trước lúc rảnh.

import { angleDiff } from "../logic/geometry";
import { blindZoneCells, NEAR_BODY, type BlindCell } from "./driverView";

export type { BlindCell } from "./driverView";

const GRID_STEP = (2 * Math.PI) / 180;
const gridCache = new Map<number, BlindCell[]>();

/** Khoá lưới của xe container hướng đầu kéo h, hướng rơ-moóc th (rad). */
export function gridKey(h: number, th: number): number {
  return Math.round(angleDiff(th, h) / GRID_STEP);
}

/**
 * Tính lưới cho khoá k: các ô 1 m (toạ độ khung đầu kéo: fwd dương = trước cản trước, lat dương = bên phải) cách thân
 * xe không quá NEAR_BODY + 0,5 m hoặc ngay trước đầu xe – vùng trò chơi chấm điểm.
 */
export function computeGrid(k: number): BlindCell[] {
  const h = Math.PI / 2;
  const cells = blindZoneCells({ x: 0, y: 0, h, kx: 0, ky: -5, th: h + k * GRID_STEP }, { near: NEAR_BODY + 0.5 });
  gridCache.set(k, cells);
  return cells;
}

export function hasGrid(k: number): boolean {
  return gridCache.has(k);
}

/** Lưới của khoá k; chưa có thì tính nếu còn `budget`, không thì dùng lưới đã tính gần nhất (có thể null). */
export function gridFor(k: number, budget: { left: number }): BlindCell[] | null {
  const hit = gridCache.get(k);
  if (hit) return hit;
  if (budget.left > 0) {
    budget.left--;
    return computeGrid(k);
  }
  let best: BlindCell[] | null = null;
  let bestD = Infinity;
  for (const [key, cells] of gridCache) {
    if (Math.abs(key - k) < bestD) {
      bestD = Math.abs(key - k);
      best = cells;
    }
  }
  return best;
}

type IdleWindow = Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };

/** Tính trước các khoá `keys` (theo thứ tự), mỗi lần một lưới lúc trình duyệt rảnh. Trả về hàm huỷ. */
export function prewarmGrids(keys: readonly number[]): () => void {
  const todo = keys.filter((k, i) => !gridCache.has(k) && keys.indexOf(k) === i);
  const w = window as IdleWindow;
  let handle = 0;
  let stopped = false;
  const next = () => {
    if (stopped) return;
    const k = todo.shift();
    if (k === undefined) return;
    if (!gridCache.has(k)) computeGrid(k);
    handle = w.requestIdleCallback ? w.requestIdleCallback(next, { timeout: 500 }) : window.setTimeout(next, 30);
  };
  next();
  return () => {
    stopped = true;
    if (w.cancelIdleCallback) w.cancelIdleCallback(handle);
    else window.clearTimeout(handle);
  };
}

/** Tâm ô (fwd, lat theo khung đầu kéo) → toạ độ thế giới, xe có cản trước tại (x, y) và hướng đầu kéo h. */
export function cellToWorld(c: BlindCell, x: number, y: number, h: number): { x: number; y: number } {
  const fx = Math.cos(h);
  const fy = Math.sin(h);
  return { x: x + fx * c.fwd + fy * c.lat, y: y + fy * c.fwd - fx * c.lat };
}
