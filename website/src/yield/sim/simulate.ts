// ĐỘNG CƠ CHẠY "LUẬT CHẠY ĐƯỢC" (GĐ1) – TypeScript thuần, tất định (không Math.random, cùng cảnh → cùng kết quả).
//
// Từ một cảnh của Thuật toán E: cho các xe CHẠY THẬT theo đúng thứ tự luật để người xem hiểu luật vận hành thế nào.
//  - Đường chạy của mỗi xe = MŨI TÊN trên cảnh (geo.pathOf) nối thêm đoạn đang đứng chờ phía trước và đoạn ra khỏi nút
//    → xe luôn nằm trên mũi tên (kiểm bằng test), kể cả với cảnh dựng lại từ hình vẽ tay.
//  - Thứ tự: Thuật toán E (solve) cho các cạnh "xe X nhường xe Y" kèm quy tắc + căn cứ. Xe chỉ được qua vạch dừng khi mọi
//    xe nó phải nhường đã ra khỏi VÙNG GIAO CẮT của hai đường (hai xe không cắt đường nhau → khi xe kia đã qua tâm nút).
//  - Xe phải chờ tín hiệu (đèn đỏ / vàng, hiệu lệnh người điều khiển, đèn mũi tên) đứng ở vạch suốt pha này.
//  - Xe đi sau trong hàng chờ giữ khoảng cách với xe trước. Mỗi lúc xe DỪNG đều ghi lý do + căn cứ (để hiện bong bóng).
//  - Luật không đủ xác định (vòng lặp, cặp mơ hồ) → KHÔNG cho chạy, trả lý do – không tự bịa thứ tự. Xe dài (> 6 m) quay
//    đầu ngay trong nút: mặt đường cảnh vẽ không đủ rộng → cũng không cho chạy, nói rõ.
//  - Xe chờ đứng lùi tới chỗ mà thân xe khác quét qua không chạm (xe dài rẽ cắt góc); chỗ đứng ban đầu nằm trong vùng quét
//    → lùi lại ngay từ khung đầu (tracks[i].s[0]), xe sau cùng nhánh lùi theo.
//  - Xe luật cho đi nhưng đứng sau (cùng làn) một xe đang chờ tín hiệu: đứng chờ trong lượt này (blocked) + ghi chú (notes).
//  - "tranh": xe chờ ở vạch cho khỏi chạm một xe mà luật không bắt nhường (hai xe cùng lượt nhưng thân xe trên cảnh chạm
//    nhau) – KHÔNG phải luật, không căn cứ, lời ghi rõ; test cấm "tranh" giữa nút. "theo-sau": chậm lại sau xe phía trước
//    cùng hướng (không trích luật – kho căn cứ chưa có điều khoản về khoảng cách giữa các xe).
// Tốc độ / gia tốc là SỐ MINH HOẠ cho dễ xem, không phải số đo thật.
import { solve, type Edge, type Solution } from "../../../supabase/functions/_shared/algo/yield/solve.ts";
import type { Basis, Wait } from "../../../supabase/functions/_shared/algo/yield/rules.ts";
import { moveOf, type Scene, type Vehicle, type VehicleKind } from "../../../supabase/functions/_shared/algo/yield/scene.ts";
import { pathOf as polyline, poseAt, type Path } from "@/situations/timeline";
import { BIG_KINDS, geoOf, isSmall, laneIn, lengthOf, pathOf, placeOf, widthOf, type Pt } from "./geo";

/** Tốc độ tối đa trong nút giao (m/s) – minh hoạ. */
export function vmaxOf(v: Vehicle): number {
  if (v.emergency) return 7;
  const k: VehicleKind = v.kind;
  if (k === "xe-dap" || k === "xich-lo") return 3.5;
  if (k === "xe-dap-dien") return 4.5;
  if (isSmall(k)) return 5.5;
  if (BIG_KINDS.includes(k)) return 5;
  return 6;
}
/** Xe dài hơn (m) không quay đầu được trong nút của cảnh vẽ. */
export const U_TURN_MAX = 6;
const ACC = 2;
const DEC = 4;
/** Khoảng hở tối thiểu giữa hai thân xe khi một xe dừng chờ (m). */
const GAP = 0.25;

/** cho-tin-hieu / nhuong: có căn cứ luật; hang-cho: đứng sau xe trước cùng nhánh; theo-sau: chậm lại sau xe phía trước đi
 * cùng hướng; tranh: chờ cho khỏi chạm một xe mà luật không bắt nhường (không căn cứ). */
export type HoldKind = "cho-tin-hieu" | "nhuong" | "hang-cho" | "theo-sau" | "tranh";
/** Một quãng xe đứng / chậm lại có lý do. */
export interface Hold {
  id: string;
  from: number;
  to: number;
  kind: HoldKind;
  /** Xe gây ra (nhường xe nào, đứng sau xe nào). */
  by?: string;
  /** Mã quy tắc của Thuật toán E / mã tín hiệu. */
  rule?: string;
  text: string;
  basis: readonly Basis[];
}

export interface Track {
  id: string;
  /** Đường chạy (đầu xe) – chứa nguyên các điểm của mũi tên. */
  route: Path;
  /** Chỉ số điểm đầu / cuối của mũi tên trong route.pts. */
  arrowFrom: number;
  arrowTo: number;
  len: number;
  width: number;
  /** s của vạch dừng (đầu xe chưa qua = chưa vào nút). */
  gate: number;
  /** s đầu xe theo từng khung (khung k ở t = k·dt). */
  s: number[];
}

export type SimStatus = "ok" | "khong-chay" | "ket";
export interface SimResult {
  status: SimStatus;
  /** Lý do không chạy / bị kẹt. */
  reason: string[];
  dt: number;
  duration: number;
  tracks: Track[];
  holds: Hold[];
  /** Xe luật cho đi nhưng đứng sau xe đang chờ tín hiệu nên không đi được trong pha này. */
  blocked: string[];
  /** Ghi chú phần mô phỏng chưa làm được (đọc kèm khi hiển thị). */
  notes: string[];
  /** Lúc đầu xe qua vạch dừng (vào nút); null: không vào. */
  enterAt: Record<string, number | null>;
  /** Lúc thân xe rời hẳn nút (đuôi qua đầu mũi tên ra). */
  exitAt: Record<string, number | null>;
  solution: Solution;
}

export interface SimOptions {
  dt?: number;
  maxT?: number;
  solution?: Solution;
}

// ---------------------------------------------------------------------------------------------------------------------
// Hình học nhỏ
// ---------------------------------------------------------------------------------------------------------------------
const sub = (a: Pt, b: Pt) => ({ x: a.x - b.x, y: a.y - b.y });
const dot = (a: Pt, b: Pt) => a.x * b.x + a.y * b.y;
function ptSeg(p: Pt, a: Pt, b: Pt): number {
  const ab = sub(b, a);
  const l2 = dot(ab, ab);
  const t = l2 < 1e-12 ? 0 : Math.max(0, Math.min(1, dot(sub(p, a), ab) / l2));
  return Math.hypot(p.x - (a.x + ab.x * t), p.y - (a.y + ab.y * t));
}
function segsCross(p: Pt, q: Pt, r: Pt, s: Pt): boolean {
  const o = (a: Pt, b: Pt, c: Pt) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  return o(r, s, p) * o(r, s, q) < 0 && o(p, q, r) * o(p, q, s) < 0;
}
/** Khoảng cách hai đoạn thẳng. */
export function segSeg(a: Pt, b: Pt, c: Pt, d: Pt): number {
  if (segsCross(a, b, c, d)) return 0;
  return Math.min(ptSeg(a, c, d), ptSeg(b, c, d), ptSeg(c, a, b), ptSeg(d, a, b));
}

/** Hai thân xe (hình chữ nhật theo đầu – đuôi, bề rộng) có chồng nhau không, nới thêm `pad` mỗi bên (trục tách). */
export function bodiesOverlap(a: { front: Pt; rear: Pt }, wa: number, b: { front: Pt; rear: Pt }, wb: number, pad = 0): boolean {
  const corners = (p: { front: Pt; rear: Pt }, w: number) => {
    const d = sub(p.front, p.rear);
    const l = Math.hypot(d.x, d.y) || 1e-9;
    const u = { x: d.x / l, y: d.y / l };
    const n = { x: -u.y * (w / 2 + pad), y: u.x * (w / 2 + pad) };
    const f = { x: p.front.x + u.x * pad, y: p.front.y + u.y * pad };
    const r = { x: p.rear.x - u.x * pad, y: p.rear.y - u.y * pad };
    return { pts: [sub(f, { x: -n.x, y: -n.y }), sub(f, n), sub(r, n), sub(r, { x: -n.x, y: -n.y })], u };
  };
  const A = corners(a, wa);
  const B = corners(b, wb);
  for (const ax of [A.u, { x: -A.u.y, y: A.u.x }, B.u, { x: -B.u.y, y: B.u.x }]) {
    const pa = A.pts.map((p) => dot(p, ax));
    const pb = B.pts.map((p) => dot(p, ax));
    if (Math.max(...pa) < Math.min(...pb) || Math.max(...pb) < Math.min(...pa)) return false;
  }
  return true;
}

/** Tư thế xe khi đầu xe ở s: đầu (trên đường chạy), đuôi, tâm, hướng (rad). */
export function bodyAt(tr: Pick<Track, "route" | "len">, s: number) {
  const f = poseAt(tr.route, s);
  const r = poseAt(tr.route, s - tr.len);
  const h = Math.hypot(f.x - r.x, f.y - r.y) > 1e-6 ? Math.atan2(f.y - r.y, f.x - r.x) : f.h;
  // thân xe đủ dài thật: đầu trên đường chạy, hướng theo dây cung đầu – điểm đường chạy lùi một thân xe (khúc quay gắt
  // dây cung ngắn hơn thân xe – vẫn vẽ / kiểm va chạm đủ chiều dài)
  const rear = { x: f.x - Math.cos(h) * tr.len, y: f.y - Math.sin(h) * tr.len };
  return { front: { x: f.x, y: f.y }, rear, x: (f.x + rear.x) / 2, y: (f.y + rear.y) / 2, heading: h };
}

/** s đầu xe tại thời điểm t (nội suy giữa hai khung). */
export function sAt(tr: Track, dt: number, t: number): number {
  const k = t / dt;
  const i = Math.max(0, Math.min(tr.s.length - 1, Math.floor(k)));
  const j = Math.min(tr.s.length - 1, i + 1);
  const f = Math.max(0, Math.min(1, k - i));
  return tr.s[i] + (tr.s[j] - tr.s[i]) * f;
}

// ---------------------------------------------------------------------------------------------------------------------
// Đường chạy
// ---------------------------------------------------------------------------------------------------------------------
function buildTrack(scene: Scene, v: Vehicle, g: ReturnType<typeof geoOf>): Track & { s0: number } {
  const place = placeOf(scene, v, g);
  const arrow = pathOf(scene, v, g);
  const len = lengthOf(v.kind);
  const inward = { x: Math.cos(place.heading), y: Math.sin(place.heading) };
  const back = len + 20;
  const start = { x: place.p.x - inward.x * back, y: place.p.y - inward.y * back };
  const a = arrow[arrow.length - 2];
  const b = arrow[arrow.length - 1];
  const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
  const out = len + 25;
  const end = { x: b.x + ((b.x - a.x) / l) * out, y: b.y + ((b.y - a.y) / l) * out };
  const pts = [start, place.p, ...arrow, end];
  const route = polyline(pts);
  const arrowFrom = 2;
  const arrowTo = 2 + arrow.length - 1;
  return { id: v.id, route, arrowFrom, arrowTo, len, width: widthOf(v.kind), gate: route.cum[arrowFrom] - 0.5, s: [], s0: route.cum[1] };
}

/** Vùng giao cắt của hai xe theo chỗ THÂN XE quét qua (xe dài rẽ quét rộng hơn đường của đầu xe): khoảng s đầu xe mỗi bên
 * mà thân hai xe có thể chạm nhau; null: không gần nhau. */
interface Zone {
  aIn: number;
  aOut: number;
  bIn: number;
  bOut: number;
}
function zoneOf(A: Track, B: Track): Zone | null {
  const sample = (t: Track) => {
    const out: { s: number; b: ReturnType<typeof bodyAt> }[] = [];
    const s1 = t.route.cum[t.arrowTo] + t.len;
    for (let s = t.gate; s <= s1; s += 0.75) out.push({ s, b: bodyAt(t, s) });
    return out;
  };
  const sa = sample(A);
  const sb = sample(B);
  const lim = (A.width + B.width) / 2 + 0.3;
  let aIn = Infinity;
  let aOut = -Infinity;
  let bIn = Infinity;
  let bOut = -Infinity;
  for (const x of sa)
    for (const y of sb)
      if (segSeg(x.b.front, x.b.rear, y.b.front, y.b.rear) < lim) {
        aIn = Math.min(aIn, x.s);
        aOut = Math.max(aOut, x.s);
        bIn = Math.min(bIn, y.s);
        bOut = Math.max(bOut, y.s);
      }
  return aIn === Infinity ? null : { aIn, aOut, bIn, bOut };
}

/** s đầu xe khi gần tâm nút nhất (trên mũi tên). */
function centerS(t: Track): number {
  let best = t.route.cum[t.arrowFrom];
  let d = Infinity;
  for (let i = t.arrowFrom; i <= t.arrowTo; i++) {
    const p = t.route.pts[i];
    const h = Math.hypot(p.x, p.y);
    if (h < d) {
      d = h;
      best = t.route.cum[i];
    }
  }
  return best;
}

// ---------------------------------------------------------------------------------------------------------------------
// Chạy
// ---------------------------------------------------------------------------------------------------------------------
export function simulate(scene: Scene, opts: SimOptions = {}): SimResult {
  const dt = opts.dt ?? 0.1;
  const maxT = opts.maxT ?? 180;
  const sol = opts.solution ?? solve(scene);
  const g = geoOf(scene.kind);
  const built = scene.vehicles.map((v) => buildTrack(scene, v, g));
  const tracks: Track[] = built.map(({ s0: _s0, ...t }) => t);
  const byId = new Map(scene.vehicles.map((v) => [v.id, v]));
  const idx = new Map(scene.vehicles.map((v, i) => [v.id, i]));
  const empty = (status: SimStatus, reason: string[]): SimResult => {
    tracks.forEach((t, i) => (t.s = [built[i].s0]));
    const none = Object.fromEntries(scene.vehicles.map((v) => [v.id, null]));
    return { status, reason, dt, duration: 0, tracks, holds: [], blocked: [], notes: [], enterAt: { ...none }, exitAt: { ...none }, solution: sol };
  };
  if (sol.status !== "ok") {
    const why = sol.errors.length ? sol.errors : sol.proof.filter((p) => p.includes("không đủ xác định"));
    return empty("khong-chay", why.length ? why : ["Luật không đủ xác định thứ tự đi của các xe."]);
  }

  const waitOf = new Map<string, Wait>(sol.waiting.map((w) => [w.id, w]));
  // xe dài quay đầu ngay trong nút: mặt đường cảnh vẽ không đủ rộng – không cho chạy, nói rõ (không ép thân xe quét qua xe khác)
  const longU = scene.vehicles.filter((x) => !waitOf.has(x.id) && moveOf(scene, x) === "quay-dau" && lengthOf(x.kind) > U_TURN_MAX);
  if (longU.length)
    return empty(
      "khong-chay",
      longU.map(
        (x) =>
          `${x.label} dài khoảng ${lengthOf(x.kind).toFixed(1).replace(".", ",")} m – mặt đường trong cảnh này không đủ rộng để quay đầu, nên chưa cho xe chạy được.`,
      ),
    );
  // xe đứng sau (cùng nhánh) một xe đang chờ tín hiệu: không đi được trong pha này dù luật cho đi
  const blocked = new Set<string>();
  const notes: string[] = [];
  for (const x of [...scene.vehicles].sort((p, q) => (p.queue ?? 0) - (q.queue ?? 0))) {
    if (waitOf.has(x.id)) continue;
    // chỉ chặn khi đứng cùng làn (xe đạp sát lề không chặn xe ô tô ở làn trong)
    const sameLane = (o: Vehicle) => Math.abs(laneIn(scene, o, g) - laneIn(scene, x, g)) < (widthOf(o.kind) + widthOf(x.kind)) / 2;
    const lead = scene.vehicles.find((o) => o.arm === x.arm && (o.queue ?? 0) < (x.queue ?? 0) && (waitOf.has(o.id) || blocked.has(o.id)) && sameLane(o));
    if (!lead) continue;
    blocked.add(x.id);
    notes.push(
      x.emergency
        ? `${x.label} đứng sau ${lead.label} đang dừng: ngoài thực tế xe phía trước phải tránh để nhường đường cho xe ưu tiên – mô phỏng này chưa có bước tránh sang lề, nên ${x.label} đứng chờ.`
        : `${x.label} đứng sau ${lead.label} đang dừng nên chưa đi được trong lượt này.`,
    );
  }
  const layerOf = new Map<string, number>();
  sol.layers.forEach((l, i) => l.forEach((id) => layerOf.set(id, i)));
  const rank = (id: string) => [layerOf.get(id) ?? 999, byId.get(id)!.queue ?? 0, idx.get(id)!] as const;
  const before = (a: string, b: string) => {
    const ra = rank(a);
    const rb = rank(b);
    for (let i = 0; i < 3; i++) if (ra[i] !== rb[i]) return ra[i] < rb[i];
    return false;
  };
  const yieldTo = new Map<string, Edge[]>();
  for (const e of [...sol.edges].sort((x, y) => x.tier - y.tier))
    if (e.rule !== "HANG-CHO" && !blocked.has(e.go)) yieldTo.set(e.yield, [...(yieldTo.get(e.yield) ?? []), e]);
  const T = new Map(tracks.map((t) => [t.id, t]));
  const zones = new Map<string, Zone | null>();
  const zone = (a: string, b: string) => {
    const k = `${a}|${b}`;
    if (!zones.has(k)) zones.set(k, zoneOf(T.get(a)!, T.get(b)!));
    return zones.get(k)!;
  };
  const centers = new Map(tracks.map((t) => [t.id, centerS(t)]));
  const doneS = new Map(tracks.map((t) => [t.id, t.route.cum[t.arrowTo] + t.len + 1]));

  const s = new Map(built.map((b) => [b.id, b.s0]));
  const v = new Map(built.map((b) => [b.id, 0]));
  const enterAt: Record<string, number | null> = {};
  const exitAt: Record<string, number | null> = {};
  for (const x of scene.vehicles) {
    enterAt[x.id] = null;
    exitAt[x.id] = null;
  }
  for (const t of tracks) t.s.push(s.get(t.id)!);
  const movers = scene.vehicles.filter((x) => !waitOf.has(x.id) && !blocked.has(x.id)).map((x) => x.id);
  /** Thân xe đã rời nút (đuôi qua đầu mũi tên ra). */
  const finished = (id: string) => s.get(id)! >= doneS.get(id)!;
  /** Đã chạy hết đường – ra khỏi cảnh. */
  const gone = (id: string) => s.get(id)! >= T.get(id)!.route.length - 1e-6;
  /** B đã nhường đường xong cho A (A được qua vạch). */
  const cleared = (b: string, a: string) => {
    if (finished(b)) return true;
    const z = zone(a, b);
    const sb = s.get(b)!;
    if (z) return sb >= z.bOut + 0.3;
    return sb >= centers.get(b)!;
  };

  /** Chỗ đứng chờ của xe a (s đầu xe ≤ vạch dừng) mà cả thân xe b quét qua suốt đường chạy cũng không chạm (xe dài rẽ
   * quét thân cắt góc → xe chờ lùi lại). */
  const safe = new Map<string, number>();
  const safeWait = (a: string, b: string) => {
    const key = `${a}|${b}`;
    const hit = safe.get(key);
    if (hit !== undefined) return hit;
    const A = T.get(a)!;
    const B = T.get(b)!;
    const bodies: ReturnType<typeof bodyAt>[] = [];
    for (let sb = B.gate - 0.5; sb <= B.route.length; sb += 0.5) bodies.push(bodyAt(B, sb));
    const th = (A.width + B.width) / 2 + 0.1;
    const floor = Math.max(A.len + 0.5, A.gate - 20);
    let sa = A.gate;
    while (sa > floor) {
      const ab = bodyAt(A, sa);
      if (bodies.every((bb) => segSeg(ab.front, ab.rear, bb.front, bb.rear) >= th)) break;
      sa -= 0.5;
    }
    safe.set(key, sa);
    return sa;
  };
  const otherArm = (a: string, b: string) => byId.get(a)!.arm !== byId.get(b)!.arm;
  /** Xe đứng sau cùng nhánh nhưng đi hướng khác / khác cỡ làn: chờ xe trước ra khỏi vùng chung rồi mới vào nút. */
  const diverge = (a: string, lead: string) => {
    const x = byId.get(a)!;
    const l = byId.get(lead)!;
    return l.arm === x.arm && (l.queue ?? 0) < (x.queue ?? 0) && (l.exit !== x.exit || l.move !== x.move || isSmall(l.kind) !== isSmall(x.kind));
  };

  // chỗ đứng ban đầu nằm trong vùng thân xe khác quét qua (xe dài rẽ) mà xe kia đi trước → lùi lại tới chỗ an toàn; xe đứng
  // sau cùng nhánh lùi theo (giữ khoảng cách hàng chờ)
  const shift = new Map<string, number>();
  for (const x of [...scene.vehicles].sort((p, q) => (p.queue ?? 0) - (q.queue ?? 0))) {
    const id = x.id;
    const s0 = s.get(id)!;
    const first = movers.filter((o) => o !== id && otherArm(o, id) && (waitOf.has(id) || blocked.has(id) || before(o, id)));
    const safeAt = Math.min(s0, ...first.map((o) => safeWait(id, o)));
    const lead = scene.vehicles.filter((o) => o.arm === x.arm && (o.queue ?? 0) < (x.queue ?? 0)).map((o) => shift.get(o.id) ?? 0);
    const d = Math.max(s0 - safeAt, ...lead, 0);
    shift.set(id, d);
    if (d > 0) {
      s.set(id, s0 - d);
      T.get(id)!.s[0] = s0 - d;
    }
  }

  type Why = Omit<Hold, "id" | "from" | "to">;
  const open = new Map<string, Hold>();
  const holds: Hold[] = [];
  let lastMove = 0;
  let t = 0;
  let status: SimStatus = "ok";
  const reason: string[] = [];
  while (true) {
    // chạy tối thiểu 3 s: cảnh mọi xe đều phải chờ vẫn ghi được lý do chờ của từng xe
    if (movers.every(gone) && t >= 3 && tracks.every((x) => gone(x.id) || v.get(x.id)! < 0.05)) break;
    if (t >= maxT || t - lastMove > 8) {
      status = "ket";
      reason.push(`Các xe đứng yên quá lâu ở giây ${t.toFixed(1)} – động cơ chạy không tìm được cách đi tiếp.`);
      break;
    }
    // tính hết giới hạn từ trạng thái hiện tại rồi mới dời (mọi xe "quyết định" cùng lúc – không phụ thuộc thứ tự duyệt)
    const next = new Map<string, { s: number; v: number; why: Why | null }>();
    for (const tr of tracks) {
      const id = tr.id;
      const cur = s.get(id)!;
      if (gone(id)) {
        next.set(id, { s: cur, v: 0, why: null });
        continue;
      }
      let lim = tr.route.length;
      let why: Why | null = null;
      const setLim = (x: number, w: Why) => {
        if (x < lim) {
          lim = x;
          why = w;
        }
      };
      const w = waitOf.get(id);
      if (w)
        setLim(Math.min(tr.gate, ...movers.filter((m) => otherArm(m, id)).map((m) => safeWait(id, m))), {
          kind: "cho-tin-hieu",
          rule: w.code,
          text: w.text,
          basis: w.basis,
        });
      else if (cur <= tr.gate + 1e-6) {
        // Chưa vào nút: đứng ở chỗ an toàn với MỌI xe sẽ đi qua trước mình (tính một lần – đã tiến sát vạch thì không lùi được):
        //  1) xe mình phải nhường (luật – lý do ưu tiên hiển thị: quy tắc tầng cao nhất còn hiệu lực);
        //  2) xe đứng trước cùng nhánh nhưng đi hướng khác / khác làn (hàng chờ);
        //  3) xe luật cho đi cùng lượt / không bắt nhường nhưng thân xe trên cảnh chạm nhau – KHÔNG phải luật (ghi rõ, không căn cứ).
        const pend = (yieldTo.get(id) ?? []).filter((e) => !cleared(e.go, id));
        const div = movers.filter((l) => l !== id && diverge(id, l) && !cleared(l, id));
        const near = movers.filter((o) => o !== id && otherArm(o, id) && before(o, id) && !pend.some((e) => e.go === o) && zone(id, o) && !cleared(o, id));
        const all = [...pend.map((e) => e.go), ...div, ...near];
        if (all.length) {
          const at = Math.min(...all.map((o) => safeWait(id, o)));
          const e = pend[0];
          setLim(
            at,
            e
              ? { kind: "nhuong", by: e.go, rule: e.rule, text: e.text, basis: e.basis }
              : div.length
                ? { kind: "hang-cho", by: div[0], text: `${byId.get(id)!.label} đứng sau ${byId.get(div[0])!.label} trong cùng hàng chờ.`, basis: [] }
                : {
                    kind: "tranh",
                    by: near[0],
                    text: `${byId.get(id)!.label} chờ ${byId.get(near[0])!.label} đi qua để khỏi chạm nhau (luật không bắt xe nào nhường – chỉ giữ an toàn).`,
                    basis: [],
                  },
          );
        }
      }
      // xe khác chắn phía trước trên đường chạy
      const me = bodyAt(tr, cur);
      const speed = v.get(id)!;
      const look = (speed * speed) / (2 * DEC) + 6;
      for (const o of tracks) {
        if (o.id === id || gone(o.id)) continue;
        const ob = bodyAt(o, s.get(o.id)!);
        if (Math.hypot(ob.x - me.front.x, ob.y - me.front.y) > look + o.len + tr.len) continue;
        const ahead = dot(sub({ x: ob.x, y: ob.y }, me.front), { x: Math.cos(me.heading), y: Math.sin(me.heading) }) > 0;
        const sameWay = Math.cos(ob.heading - me.heading) > 0.5;
        const priority = before(o.id, id) || (ahead && sameWay);
        // xe xếp sau (thường đang dừng nhường mình): chỉ dừng khi sắp chạm thật, không giữ khoảng hở dư
        const reach = priority ? look : 1.5;
        const minD = (tr.width + o.width) / 2 + (priority ? GAP : 0.02);
        // chỉ là vật cản khi tiến tới làm khoảng cách tới xe kia NGẮN LẠI (xe đứng ngay sau lưng không chắn đường)
        let prev = segSeg(me.front, me.rear, ob.front, ob.rear);
        // dời thêm d mét thì thân xe dịch tối đa d → còn xa hơn tầm nhìn thì không cần lấy mẫu
        if (prev - minD > reach + 0.5) continue;
        for (let d = 0.25; d <= reach; d += 0.5) {
          const b = bodyAt(tr, cur + d);
          const dist = segSeg(b.front, b.rear, ob.front, ob.rear);
          const closer = dist < prev - 1e-6;
          prev = Math.min(prev, dist);
          // xe xếp sau mình: chỉ dừng khi thân xe (hình chữ nhật thật) sắp chạm
          const hitNow = priority ? dist < minD : bodiesOverlap(b, tr.width, ob, o.width, 0.03);
          if (hitNow && closer) {
            const same = byId.get(o.id)!.arm === byId.get(id)!.arm && (byId.get(o.id)!.queue ?? 0) < (byId.get(id)!.queue ?? 0);
            const edge = (yieldTo.get(id) ?? []).find((e) => e.go === o.id);
            setLim(
              cur + d - 0.25,
              same
                ? { kind: "hang-cho", by: o.id, text: `${byId.get(id)!.label} đứng sau ${byId.get(o.id)!.label} trong cùng hàng chờ.`, basis: [] }
                : edge
                  ? { kind: "nhuong", by: o.id, rule: edge.rule, text: edge.text, basis: edge.basis }
                  : ahead && sameWay
                    ? {
                        kind: "theo-sau",
                        by: o.id,
                        text: `${byId.get(id)!.label} chậm lại, giữ khoảng cách với ${byId.get(o.id)!.label} đi phía trước.`,
                        basis: [],
                      }
                    : {
                        kind: "tranh",
                        by: o.id,
                        text: `${byId.get(id)!.label} chậm lại để khỏi chạm ${byId.get(o.id)!.label} (luật không bắt xe nào nhường – chỉ giữ an toàn).`,
                        basis: [],
                      },
            );
            break;
          }
        }
      }
      const room = Math.max(0, lim - cur);
      const vt = Math.min(vmaxOf(byId.get(id)!), Math.sqrt(2 * DEC * room));
      const nv = vt > speed ? Math.min(vt, speed + ACC * dt) : vt;
      const ns = Math.min(lim, cur + nv * dt);
      next.set(id, { s: Math.max(cur, ns), v: nv, why: nv < 0.3 && room < 1.2 ? why : null });
    }
    t = Math.round((t + dt) * 1e6) / 1e6;
    for (const tr of tracks) {
      const id = tr.id;
      const n = next.get(id)!;
      if (n.s - s.get(id)! > 1e-4) lastMove = t;
      s.set(id, n.s);
      v.set(id, n.v);
      tr.s.push(n.s);
      if (enterAt[id] === null && n.s > tr.gate + 0.5) enterAt[id] = t;
      if (exitAt[id] === null && finished(id)) exitAt[id] = t;
      // gom quãng dừng cùng lý do
      const h = open.get(id);
      const w = n.why as Why | null;
      const key = w ? `${w.kind}|${w.by ?? ""}|${w.rule ?? ""}` : "";
      const hk = h ? `${h.kind}|${h.by ?? ""}|${h.rule ?? ""}` : "";
      if (h && hk === key) h.to = t;
      else {
        if (h) open.delete(id);
        if (w) {
          const nh: Hold = { id, from: t - dt, to: t, ...w };
          holds.push(nh);
          open.set(id, nh);
        }
      }
    }
  }
  return { status, reason, dt, duration: t, tracks, holds, blocked: [...blocked], notes, enterAt, exitAt, solution: sol };
}
