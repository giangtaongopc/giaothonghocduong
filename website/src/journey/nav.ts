// Chỉ đường kiểu máy định vị cho học sinh tự đi: hướng rẽ kế tiếp dọc tuyến ("Rẽ phải sau 80 m") và đường vạch chỉ dẫn
// vẽ trên mặt đất. Vạch đi SÁT LỀ PHẢI theo chiều đi: xe đạp / xe máy – cách mép đường 1,2 m; đi bộ – trên vỉa hè bên phải
// (không dẫn học sinh xuống lòng đường). Thuần TypeScript.

import type { Vec2 } from "@/game/logic/geometry";
import { routePoint, type Route } from "./route";

export type Turn = "left" | "right" | "slight-left" | "slight-right" | "straight" | "uturn" | "arrive";
export interface Maneuver {
  turn: Turn;
  /** Còn bao nhiêu mét tới chỗ rẽ / tới nơi. */
  dist: number;
}

const DEG = Math.PI / 180;
/** Góc đổi hướng (độ) tính là rẽ / rẽ nhẹ. */
const TURN_DEG = 50;
const SLIGHT_DEG = 25;
/** Tìm chỗ rẽ trong bao xa phía trước (m). */
const LOOK = 600;

function wrap(a: number): number {
  while (a > Math.PI) a -= 2 * Math.PI;
  while (a < -Math.PI) a += 2 * Math.PI;
  return a;
}

/** Hướng đi (rad) dọc tuyến tại quãng s. */
function headingAt(r: Route, s: number): number {
  const a = routePoint(r, Math.max(0, Math.min(r.length, s - 1)));
  const b = routePoint(r, Math.max(0, Math.min(r.length, s + 1)));
  return Math.atan2(b.y - a.y, b.x - a.x);
}

/**
 * Chỗ đổi hướng kế tiếp sau quãng `progress`: so hướng trước / sau mỗi đỉnh của tuyến (lấy hướng cách đỉnh 12 m để bỏ qua
 * khúc cong nhỏ, đoạn nối ngắn ở nút giao); rẽ ≥ 50°, rẽ nhẹ ≥ 25°; gần cuối tuyến → tới nơi.
 */
export function nextManeuver(r: Route, progress: number): Maneuver {
  const left = r.length - progress;
  // đoạn ngắn đầu tuyến (cửa nhà → đường) không dùng làm "hướng trước khi rẽ"
  const floor = r.cum.length > 2 && r.cum[1] < 20 ? r.cum[1] : 0;
  for (let i = 1; i < r.pts.length - 1; i++) {
    const s = r.cum[i];
    if (s <= progress + 3) continue;
    // đoạn ngắn đầu tuyến từ cửa nhà ra đường: không báo "rẽ" (vạch xanh đã dẫn ra)
    if (i === 1 && s < 20) continue;
    if (s - progress > LOOK) break;
    const before = headingAt(r, Math.max(progress, floor + 1, s - 12));
    const after = headingAt(r, Math.min(r.length, s + 12));
    const d = wrap(after - before);
    const a = Math.abs(d) / DEG;
    if (a < SLIGHT_DEG) continue;
    const turn: Turn = a > 150 ? "uturn" : a >= TURN_DEG ? (d > 0 ? "left" : "right") : d > 0 ? "slight-left" : "slight-right";
    if (s >= r.length - 25) break;
    return { turn, dist: s - progress };
  }
  if (left <= LOOK) return { turn: "arrive", dist: left };
  return { turn: "straight", dist: Math.min(left, LOOK) };
}

const TEXT: Record<Turn, string> = {
  left: "Rẽ trái",
  right: "Rẽ phải",
  "slight-left": "Chếch sang trái",
  "slight-right": "Chếch sang phải",
  straight: "Đi thẳng",
  uturn: "Quay lại",
  arrive: "Cổng trường",
};

/** Dòng chữ chỉ đường: "Rẽ phải sau 80 m", "Đi thẳng 600 m", "Cổng trường phía trước 40 m". */
export function maneuverText(m: Maneuver): string {
  const d = m.dist < 15 ? "ngay đây" : `${m.dist < 100 ? Math.round(m.dist / 5) * 5 : Math.round(m.dist / 10) * 10} m`;
  if (m.turn === "arrive") return m.dist < 15 ? "Đã tới cổng trường" : `Cổng trường phía trước ${d}`;
  if (m.turn === "straight") return `Đi thẳng ${d}`;
  return m.dist < 15 ? `${TEXT[m.turn]} ngay đây` : `${TEXT[m.turn]} sau ${d}`;
}

/** Truy vấn cần cho vạch chỉ dẫn: điểm có ở lòng đường / trong nhà / dưới nước không. */
export interface GuideWorld {
  onRoad(p: Vec2): boolean;
  blocked(p: Vec2): boolean;
}

/**
 * Các điểm của vạch chỉ dẫn (toạ độ cửa sổ) từ `progress − back` tới `progress + ahead`, mỗi `step` mét: dời từ tim đường
 * sang phải theo chiều đi – tới mép đường (dò từng 0,5 m, tối đa 14 m) rồi lùi vào 1,2 m (xe) hoặc bước thêm lên vỉa hè 1,4 m
 * (đi bộ); không dò được (nút giao rộng) → giữ độ dời của điểm trước; chỗ không phải lòng đường (hẻm, lối đi bộ) → giữa lối.
 * Độ dời làm mượt để vạch không giật cục.
 * `from`: bỏ đoạn đầu tuyến trước quãng này (đoạn từ cửa nhà ra tim đường).
 */
export function guidePath(r: Route, origin: Vec2, progress: number, walk: boolean, w: GuideWorld, ahead = 120, back = 4, step = 2, from = 0): Vec2[] {
  // from: bỏ đoạn đầu tuyến (cửa nhà → tim đường) – vạch bắt đầu ở mép phải đường, không dẫn xuống lòng đường
  const s0 = Math.max(from, progress - back);
  const s1 = Math.min(r.length, progress + ahead);
  const raw: { c: Vec2; h: number; off: number | null }[] = [];
  for (let s = s0; s <= s1 + 1e-6; s += step) {
    const p = routePoint(r, Math.min(s, r.length));
    const c = { x: p.x - origin.x, y: p.y - origin.y };
    const h = headingAt(r, s);
    const rx = Math.sin(h);
    const ry = -Math.cos(h);
    // không phải lòng đường game vẽ (hẻm nhỏ, lối đi bộ, sân): vạch nằm giữa lối (độ dời 0)
    let off: number | null = 0;
    if (w.onRoad(c)) {
      off = null;
      for (let d = 0.5; d <= 14; d += 0.5) {
        const q = { x: c.x + rx * d, y: c.y + ry * d };
        if (!w.onRoad(q)) {
          off = walk ? d + 1.4 : Math.max(0.6, d - 1.2);
          if (walk && w.blocked({ x: c.x + rx * off, y: c.y + ry * off })) off = d + 0.5;
          break;
        }
      }
    }
    raw.push({ c, h, off });
  }
  // điền chỗ trống bằng độ dời gần nhất, làm mượt trung bình trượt 5 điểm
  let last = walk ? 4 : 1.5;
  const filled = raw.map((x) => (x.off === null ? last : (last = x.off)));
  const out: Vec2[] = [];
  for (let i = 0; i < raw.length; i++) {
    let sum = 0;
    let n = 0;
    for (let k = Math.max(0, i - 2); k <= Math.min(raw.length - 1, i + 2); k++) {
      sum += filled[k];
      n++;
    }
    const off = sum / n;
    const { c, h } = raw[i];
    out.push({ x: c.x + Math.sin(h) * off, y: c.y - Math.cos(h) * off });
  }
  return out;
}
