/**
 * NHIỆM VỤ TỪ NHÀ – M2: chấm lỗi trên đường thật (thuần TypeScript, test missionRules.test.ts). Toạ độ ĐÔNG/BẮC.
 * Lời giải thích trích từ src/content/law36.ts (Luật Trật tự, an toàn giao thông đường bộ 2024) – không tự viết điều luật:
 *  - vượt đèn đỏ (xe): vào nút giao có đèn khi đèn hướng mình đang đỏ – Điều 10 khoản 1 (chấp hành báo hiệu đường bộ);
 *  - đi ngược chiều đường một chiều (xe) – Điều 10 khoản 1 (đi bên phải theo chiều đi, chấp hành báo hiệu);
 *  - đi xe trên vỉa hè – Điều 33 khoản 3 điểm b (xe gắn máy) / Điều 31 khoản 2 (xe đạp, xe đạp máy dẫn chiếu khoản 3 Điều 33);
 *  - đi bộ dưới lòng đường (không phải đang qua đường ở nút giao) – Điều 10 khoản 1 (đi đúng phần đường quy định);
 *  - va chạm xe khác – Điều 12 khoản 2.
 * Ngưỡng thời gian / khoảng cách là luật chơi (tránh bắt lỗi oan khi dữ liệu bề rộng đường là ước lượng).
 */
import type { Vec2 } from "@/game/logic/geometry";
import { LAW36 } from "@/content/law36";
import type { RoadGraph } from "@/journey/route";
import { signalLight, type Light, type StreetModel } from "./missionStreet";
import { hitVehicle, type MissionTraffic } from "./missionTraffic";
import type { TravelOption } from "./missionPlan";

export type MissionFault = "red_light" | "wrong_way" | "sidewalk_ride" | "walk_roadway" | "collision";

const cite = (k: keyof typeof LAW36) => `Luật TTATGTĐB 2024, ${LAW36[k].article} ${LAW36[k].clause}`;

export function faultTextOf(f: MissionFault, option: TravelOption): string {
  switch (f) {
    case "red_light":
      return `Vào nút giao khi đèn đỏ – phải chấp hành báo hiệu đường bộ (${cite("D10_K1")}).`;
    case "wrong_way":
      return `Đi ngược chiều đường một chiều – phải đi bên phải theo chiều đi, chấp hành báo hiệu (${cite("D10_K1")}).`;
    case "sidewalk_ride":
      return option === "moto"
        ? `Đi xe trên vỉa hè – không đi xe vào phần đường dành cho người đi bộ (${cite("D33_K3_B")}).`
        : `Đi xe trên vỉa hè – người đi xe đạp, xe đạp máy không được đi vào phần đường dành cho người đi bộ (${cite("D31_K2")}, dẫn chiếu ${cite("D33_K3_B")}).`;
    case "walk_roadway":
      return `Đi bộ dưới lòng đường – đi trên vỉa hè, đi đúng phần đường quy định; chỉ qua đường ở nơi an toàn (${cite("D10_K1")}).`;
    case "collision":
      return `Va chạm xe khác – giảm tốc độ, giữ khoảng cách an toàn (${cite("D12_K2")}).`;
  }
}

export interface RulesState {
  option: TravelOption;
  faults: MissionFault[];
  /** khoảng cách tới nút có đèn gần nhất phía trước ở bước trước (theo nút) */
  sigDist: Map<number, number>;
  wrongFor: number;
  sidewalkFor: number;
  roadwayFor: number;
  colliding: boolean;
}

export function createRules(option: TravelOption): RulesState {
  return { option, faults: [], sigDist: new Map(), wrongFor: 0, sidewalkFor: 0, roadwayFor: 0, colliding: false };
}

export interface RulesInput {
  g: RoadGraph;
  street: StreetModel;
  traffic: MissionTraffic;
  p: Vec2;
  /** hướng (rad, đông/bắc) */
  h: number;
  speed: number;
  /** cửa nhà, cửa hàng, nhà người nhận: ra / vào qua vỉa hè là bình thường – không chấm lỗi vỉa hè / lòng đường trong 15 m */
  exempt?: readonly Vec2[];
}

/** Bán kính miễn chấm lỗi vỉa hè / lòng đường quanh cửa nhà và điểm đến (m). */
export const DOOR_EXEMPT = 15;

export interface FaultEvent {
  fault: MissionFault;
  text: string;
}

/** Đèn của nút có đèn gần nhất phía trước (≤ 60 m) theo hướng đi – để HUD báo trước. */
export function lightAhead(inp: Pick<RulesInput, "g" | "street" | "traffic" | "p" | "h">): { light: Light; dist: number } | null {
  let best: { light: Light; dist: number } | null = null;
  for (const n of inp.street.signalsNear(inp.p, 60)) {
    const dx = inp.g.xs[n] - inp.p.x;
    const dy = inp.g.ys[n] - inp.p.y;
    const d = Math.hypot(dx, dy);
    if (d < 3 || (dx * Math.cos(inp.h) + dy * Math.sin(inp.h)) / d < 0.6) continue;
    if (!best || d < best.dist) best = { light: signalLight(inp.g, n, inp.h, inp.traffic.time), dist: d };
  }
  return best;
}

export function stepRules(st: RulesState, inp: RulesInput, dt: number): FaultEvent[] {
  const out: FaultEvent[] = [];
  const add = (f: MissionFault) => {
    if (!st.faults.includes(f)) st.faults.push(f);
    out.push({ fault: f, text: faultTextOf(f, st.option) });
  };
  const step = Math.max(0, Math.min(dt, 0.25));
  const vehicle = st.option !== "walk";
  const moving = inp.speed > 0.8;
  // đèn đỏ: tiến vào trong 4 m quanh nút có đèn khi đèn hướng mình đỏ (xe)
  const near = inp.street.signalsNear(inp.p, 30);
  const seen = new Set<number>();
  for (const n of near) {
    seen.add(n);
    const d = Math.hypot(inp.g.xs[n] - inp.p.x, inp.g.ys[n] - inp.p.y);
    const prev = st.sigDist.get(n);
    if (vehicle && moving && prev !== undefined && prev > 6 && d <= 6 && signalLight(inp.g, n, inp.h, inp.traffic.time) === "red") add("red_light");
    st.sigDist.set(n, d);
  }
  for (const n of [...st.sigDist.keys()]) if (!seen.has(n)) st.sigDist.delete(n);
  const hit = inp.street.nearest(inp.p);
  const atDoor = (inp.exempt ?? []).some((q) => Math.hypot(q.x - inp.p.x, q.y - inp.p.y) <= DOOR_EXEMPT);
  const zone = !hit ? "off" : hit.d <= hit.seg.half ? "road" : hit.d <= hit.seg.half + 3.5 ? "sidewalk" : "off";
  // ngược chiều đường một chiều (xe, trong lòng đường)
  if (vehicle && moving && hit && zone === "road" && hit.seg.oneway && Math.cos(inp.h) * hit.seg.dx + Math.sin(inp.h) * hit.seg.dy < -0.5) {
    st.wrongFor += step;
    if (st.wrongFor > 1.2 && !st.faults.includes("wrong_way")) add("wrong_way");
  } else st.wrongFor = 0;
  // đi xe trên vỉa hè (ra ngoài mép lòng đường ≥ 0,8 m)
  if (vehicle && moving && hit && zone === "sidewalk" && hit.d > hit.seg.half + 0.8 && !atDoor) {
    st.sidewalkFor += step;
    if (st.sidewalkFor > 1.5 && !st.faults.includes("sidewalk_ride")) add("sidewalk_ride");
  } else st.sidewalkFor = 0;
  // đi bộ dưới lòng đường lâu (không gần nút giao – chỗ qua đường)
  const nearNode = inp.street.signalsNear(inp.p, 0).length > 0 || nearJunction(inp.g, inp.p, 14);
  if (!vehicle && moving && hit && zone === "road" && hit.d < hit.seg.half - 0.6 && !nearNode && !atDoor) {
    st.roadwayFor += step;
    if (st.roadwayFor > 4 && !st.faults.includes("walk_roadway")) add("walk_roadway");
  } else st.roadwayFor = Math.max(0, st.roadwayFor - step);
  // va chạm
  const v = hitVehicle(inp.traffic, inp.p);
  if (v && !st.colliding) add("collision");
  st.colliding = !!v;
  return out;
}

/** Gần nút giao (bậc ≥ 3) trong r m – chỗ người đi bộ qua đường. */
export function nearJunction(g: RoadGraph, p: Vec2, r: number): boolean {
  const C = 200;
  for (let i = Math.floor((p.x - r) / C); i <= Math.floor((p.x + r) / C); i++)
    for (let j = Math.floor((p.y - r) / C); j <= Math.floor((p.y + r) / C); j++)
      for (const n of g.grid.get(`${i},${j}`) ?? []) if (g.off[n + 1] - g.off[n] >= 3 && Math.hypot(g.xs[n] - p.x, g.ys[n] - p.y) <= r) return true;
  return false;
}
