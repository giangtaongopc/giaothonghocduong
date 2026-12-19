// DỮ LIỆU VÙNG MÙ TÍNH SẴN (GĐ5) – một nguồn cho trang chuyên đề, 3 màn chơi và thuật toán A. Tệp data/<xe>.json do
// scripts/vision_export.ts sinh từ phép dò tia (trace.ts); web chỉ TRA BẢNG, không dò tia lúc chạy.
//   - stateAt: trạng thái ô chứa điểm (u, v) – thân xe / thấy trực tiếp / qua gương / qua camera / mù.
//   - zoneOf: xếp ô mù vào 1 trong 4 vùng theo vị trí so với thân xe (trước mũi, bên phải, bên trái, sau đuôi) – khung
//     "4 vùng mù" của bài học; ranh giới vùng là hình học thân xe, KHÔNG vẽ tay.
//   - zoneLoops: đường viền các ô mù của từng vùng (đa giác bậc thang theo ô lưới, gộp cạnh thẳng hàng) để vẽ.
// Toạ độ [u, v]: u phải, v trước, gốc tâm cản trước trên mặt đường (như specs.ts).

import type { ZoneId } from "../logic/blindZone";
import { VISION_VEHICLES, type MirrorSetup, type PersonId, type VisionVehicleId } from "./specs";
import { STATE, type GridSpec } from "./trace";

/**
 * Cấu hình gương dùng làm "vùng mù chuẩn" (vẽ trên trang, chấm điểm màn chơi): "a" = chỉ 2 gương chính – MỨC BẮT BUỘC
 * TỐI THIỂU theo QCVN 09:2024/BGTVT Phụ lục C mục C.1 (xe phải lắp ít nhất 02 gương chính loại II hoặc III; loại IV, V,
 * VI tuỳ chọn). Người dùng chốt 11/11/2026. Đổi ở đây là đổi toàn web (rồi npm run vision:export -- zones).
 */
export const STANDARD_SETUP: MirrorSetup = "a";

/** Loại người cho sơ đồ vùng mù chung (trang chuyên đề, zones.json): học sinh đi xe đạp / xe đạp điện. */
export const TOPIC_PERSON: PersonId = "xe-dap";

export interface VisionDataFile {
  id: VisionVehicleId;
  specVersion: string;
  algoVersion: string;
  mirrorSamples: number;
  grid: GridSpec;
  /** trạng thái từng ô (hàng j theo v, cột i theo u) nén theo dải */
  persons: Record<PersonId, Record<MirrorSetup, string>>;
  /** diện tích vùng mù (m²) */
  areas: Record<PersonId, Record<MirrorSetup, number>>;
}

// ---------------------------------------------------------------- nén dải: "<trạng thái><độ dài base36>." lặp lại
export function encodeStates(st: Uint8Array): string {
  const out: string[] = [];
  let i = 0;
  while (i < st.length) {
    let j = i + 1;
    while (j < st.length && st[j] === st[i]) j++;
    out.push(`${st[i]}${(j - i).toString(36)}`);
    i = j;
  }
  return out.join(".");
}

export function decodeStates(s: string, n: number): Uint8Array {
  const st = new Uint8Array(n);
  let k = 0;
  for (const run of s.split(".")) {
    const v = Number(run[0]);
    const len = parseInt(run.slice(1), 36);
    st.fill(v, k, k + len);
    k += len;
  }
  if (k !== n) throw new Error(`Dữ liệu vùng mù hỏng: ${k} ô, cần ${n}`);
  return st;
}

// ---------------------------------------------------------------- bảng tra
export class VisionTable {
  readonly id: VisionVehicleId;
  readonly grid: GridSpec;
  readonly file: VisionDataFile;
  private cache = new Map<string, Uint8Array>();
  constructor(file: VisionDataFile) {
    this.file = file;
    this.id = file.id;
    this.grid = file.grid;
  }
  states(person: PersonId, setup: MirrorSetup = STANDARD_SETUP): Uint8Array {
    const k = `${person}/${setup}`;
    let st = this.cache.get(k);
    if (!st) {
      st = decodeStates(this.file.persons[person][setup], this.grid.nu * this.grid.nv);
      this.cache.set(k, st);
    }
    return st;
  }
  /** Ô chứa (u, v); null nếu ngoài lưới. */
  cellOf(u: number, v: number): { i: number; j: number } | null {
    const g = this.grid;
    const i = Math.floor((u - g.u0) / g.cell);
    const j = Math.floor((v - g.v0) / g.cell);
    return i < 0 || j < 0 || i >= g.nu || j >= g.nv ? null : { i, j };
  }
  /** Trạng thái tại (u, v). Ngoài lưới: null (lưới đã phủ đủ vùng mù theo đặc tả 3.1 – ngoài lưới coi như xa xe). */
  stateAt(person: PersonId, u: number, v: number, setup: MirrorSetup = STANDARD_SETUP): number | null {
    const c = this.cellOf(u, v);
    return c ? this.states(person, setup)[c.j * this.grid.nu + c.i] : null;
  }
  isBlind(person: PersonId, u: number, v: number, setup: MirrorSetup = STANDARD_SETUP): boolean {
    return this.stateAt(person, u, v, setup) === STATE.BLIND;
  }
  /** Vùng mù chứa (u, v): [] nếu thấy được / ngoài lưới / trong thân xe. */
  blindZonesAt(person: PersonId, u: number, v: number, setup: MirrorSetup = STANDARD_SETUP): ZoneId[] {
    return this.isBlind(person, u, v, setup) ? [zoneOf(this.id, u, v)] : [];
  }
  area(person: PersonId, setup: MirrorSetup = STANDARD_SETUP): number {
    return this.file.areas[person][setup];
  }
  /** Diện tích mù từng vùng (m²). */
  zoneAreas(person: PersonId, setup: MirrorSetup = STANDARD_SETUP): Record<ZoneId, number> {
    const g = this.grid;
    const st = this.states(person, setup);
    const out: Record<ZoneId, number> = { FRONT: 0, RIGHT: 0, LEFT: 0, REAR: 0 };
    for (let j = 0; j < g.nv; j++)
      for (let i = 0; i < g.nu; i++)
        if (st[j * g.nu + i] === STATE.BLIND) out[zoneOf(this.id, g.u0 + (i + 0.5) * g.cell, g.v0 + (j + 0.5) * g.cell)] += g.cell * g.cell;
    return out;
  }
  /** Đường viền vùng mù theo từng vùng (để vẽ SVG / mặt phẳng 3D). */
  zoneLoops(person: PersonId, setup: MirrorSetup = STANDARD_SETUP): ZoneLoops[] {
    const g = this.grid;
    const st = this.states(person, setup);
    const zoneIdx = new Int8Array(g.nu * g.nv).fill(-1);
    const ids: ZoneId[] = ["FRONT", "RIGHT", "LEFT", "REAR"];
    for (let j = 0; j < g.nv; j++)
      for (let i = 0; i < g.nu; i++)
        if (st[j * g.nu + i] === STATE.BLIND) zoneIdx[j * g.nu + i] = ids.indexOf(zoneOf(this.id, g.u0 + (i + 0.5) * g.cell, g.v0 + (j + 0.5) * g.cell));
    return ids.map((zone, z) => ({ zone, loops: traceLoops(g, (i, j) => zoneIdx[j * g.nu + i] === z) })).filter((x) => x.loops.length > 0);
  }
}

export interface Pt {
  u: number;
  v: number;
}
export interface ZoneLoops {
  zone: ZoneId;
  /** đường viền khép kín; viền ngoài ngược chiều kim đồng hồ, lỗ thủng thuận chiều (vẽ SVG fill-rule evenodd) */
  loops: Pt[][];
}

/** Vùng của một điểm ngoài thân xe: trước mũi (v > 0), sau đuôi (v < −dài), còn lại theo bên trái / phải. */
export function zoneOf(id: VisionVehicleId, u: number, v: number): ZoneId {
  if (v > 0) return "FRONT";
  if (v < -VISION_VEHICLES[id].dims.length.v) return "REAR";
  return u >= 0 ? "RIGHT" : "LEFT";
}

/** Diện tích có dấu (dương = ngược chiều kim đồng hồ). */
export function signedArea(loop: Pt[]): number {
  let a = 0;
  for (let k = 0, m = loop.length - 1; k < loop.length; m = k++) a += loop[m].u * loop[k].v - loop[k].u * loop[m].v;
  return a / 2;
}

/**
 * Dò đường viền các ô thoả `inside`: lấy mọi cạnh ô ngăn ô trong / ô ngoài, định hướng để ô trong nằm bên TRÁI, nối
 * thành vòng (ở đỉnh có 2 cạnh đi ra – hai ô chéo nhau – rẽ trái để không nối chéo), rồi bỏ đỉnh thẳng hàng.
 */
export function traceLoops(g: GridSpec, inside: (i: number, j: number) => boolean): Pt[][] {
  const isIn = (i: number, j: number) => i >= 0 && j >= 0 && i < g.nu && j < g.nv && inside(i, j);
  // đỉnh lưới (a, b) với a ∈ [0, nu], b ∈ [0, nv]; cạnh có hướng lưu theo đỉnh đầu
  const W = g.nu + 1;
  const out = new Map<number, number[]>(); // đỉnh đầu → các đỉnh cuối
  const addEdge = (a0: number, b0: number, a1: number, b1: number) => {
    const k = b0 * W + a0;
    const list = out.get(k);
    const t = b1 * W + a1;
    if (list) list.push(t);
    else out.set(k, [t]);
  };
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      if (!isIn(i, j)) continue;
      // ô trong bên trái khi đi ngược chiều kim đồng hồ quanh ô
      if (!isIn(i, j - 1)) addEdge(i, j, i + 1, j); // cạnh dưới: đi sang phải
      if (!isIn(i + 1, j)) addEdge(i + 1, j, i + 1, j + 1); // cạnh phải: đi lên
      if (!isIn(i, j + 1)) addEdge(i + 1, j + 1, i, j + 1); // cạnh trên: đi sang trái
      if (!isIn(i - 1, j)) addEdge(i, j + 1, i, j); // cạnh trái: đi xuống
    }
  const loops: Pt[][] = [];
  const dirOf = (from: number, to: number) => [(to % W) - (from % W), Math.floor(to / W) - Math.floor(from / W)];
  for (const start of [...out.keys()]) {
    while ((out.get(start)?.length ?? 0) > 0) {
      const verts: number[] = [start];
      let prev = start;
      let cur = out.get(start)!.pop()!;
      while (cur !== start) {
        verts.push(cur);
        const cand = out.get(cur)!;
        let pick = 0;
        if (cand.length > 1) {
          // rẽ trái so với hướng đang đi (giữ hai ô chéo là hai vòng riêng)
          const [dx, dy] = dirOf(prev, cur);
          pick = cand.findIndex((t) => {
            const [ex, ey] = dirOf(cur, t);
            return dx * ey - dy * ex > 0;
          });
          if (pick < 0) pick = 0;
        }
        const next = cand.splice(pick, 1)[0];
        prev = cur;
        cur = next;
      }
      // đổi sang mét + bỏ đỉnh thẳng hàng
      const pts = verts.map((k) => ({ u: g.u0 + (k % W) * g.cell, v: g.v0 + Math.floor(k / W) * g.cell }));
      const simple = pts.filter((p, k) => {
        const a = pts[(k + pts.length - 1) % pts.length];
        const b = pts[(k + 1) % pts.length];
        return Math.abs((p.u - a.u) * (b.v - p.v) - (p.v - a.v) * (b.u - p.u)) > 1e-9;
      });
      loops.push(simple);
    }
  }
  return loops;
}

/** Khoảng cách từ p tới đoạn ab. */
function segDist(p: Pt, a: Pt, b: Pt): number {
  const du = b.u - a.u;
  const dv = b.v - a.v;
  const L2 = du * du + dv * dv;
  const t = L2 ? Math.max(0, Math.min(1, ((p.u - a.u) * du + (p.v - a.v) * dv) / L2)) : 0;
  return Math.hypot(p.u - a.u - t * du, p.v - a.v - t * dv);
}

function dp(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts;
  let k = -1;
  let dmax = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = segDist(pts[i], pts[0], pts[pts.length - 1]);
    if (d > dmax) {
      dmax = d;
      k = i;
    }
  }
  if (dmax <= tol) return [pts[0], pts[pts.length - 1]];
  return [...dp(pts.slice(0, k + 1), tol).slice(0, -1), ...dp(pts.slice(k), tol)];
}

/** Rút gọn vòng kín (Douglas–Peucker): mọi đỉnh bỏ đi cách đường mới ≤ tol (m). Làm tròn 2 chữ số. */
export function simplifyLoop(loop: Pt[], tol: number): Pt[] {
  if (loop.length <= 4) return loop;
  // tách vòng tại đỉnh xa đỉnh 0 nhất
  let far = 0;
  let dmax = -1;
  loop.forEach((p, i) => {
    const d = Math.hypot(p.u - loop[0].u, p.v - loop[0].v);
    if (d > dmax) {
      dmax = d;
      far = i;
    }
  });
  const a = dp(loop.slice(0, far + 1), tol);
  const b = dp([...loop.slice(far), loop[0]], tol);
  const out = [...a.slice(0, -1), ...b.slice(0, -1)];
  return (out.length >= 3 ? out : loop).map((p) => ({ u: Math.round(p.u * 100) / 100, v: Math.round(p.v * 100) / 100 }));
}

/** Tệp data/zones.json: đa giác 4 vùng (đã rút gọn) theo cấu hình chuẩn – để vẽ đồng bộ (bigVehicles.ts). */
export interface ZonesFile {
  setup: MirrorSetup;
  person: PersonId;
  tol: number;
  vehicles: Record<VisionVehicleId, { zone: ZoneId; outer: Pt[][]; holes: Pt[][] }[]>;
}

/**
 * Mặt nạ ô mù đã LÀM SẠCH để vẽ: phép "mở" hình thái học THEO CHIỀU NGANG (co rồi nở 1 ô sang hai bên) bỏ các đường chéo
 * rộng một ô (bóng cột kính kéo xa phía trước – không đủ chỗ cho người / xe đạp) mà vẫn giữ dải nằm ngang dù nông (dải mù
 * sát mũi xe); rồi bỏ mảnh vụn nhỏ hơn minArea m².
 */
export function cleanZoneMask(
  g: GridSpec,
  inside: (i: number, j: number) => boolean,
  minArea = 0.5,
  openWhere: (i: number, j: number) => boolean = () => true,
): Uint8Array {
  const n = g.nu * g.nv;
  const src = new Uint8Array(n);
  for (let j = 0; j < g.nv; j++) for (let i = 0; i < g.nu; i++) src[j * g.nu + i] = inside(i, j) ? 1 : 0;
  const at = (m: Uint8Array, i: number, j: number) => (i >= 0 && j >= 0 && i < g.nu && j < g.nv ? m[j * g.nu + i] : 0);
  const er = new Uint8Array(n);
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      er[j * g.nu + i] = at(src, i - 1, j) && at(src, i, j) && at(src, i + 1, j) ? 1 : 0;
    }
  const op = new Uint8Array(n);
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      if (!src[j * g.nu + i]) continue; // nở không vượt ra ngoài vùng gốc
      // chỉ "mở" ở chỗ được phép (phía trước mũi xe – bóng cột kính); nơi khác giữ nguyên (dải mù hẹp sát cửa cabin)
      op[j * g.nu + i] = !openWhere(i, j) || at(er, i - 1, j) || at(er, i, j) || at(er, i + 1, j) ? 1 : 0;
    }
  // bỏ mảnh vụn
  const seen = new Uint8Array(n);
  const minCells = minArea / (g.cell * g.cell);
  for (let k = 0; k < n; k++) {
    if (!op[k] || seen[k]) continue;
    const comp: number[] = [];
    const stack = [k];
    seen[k] = 1;
    while (stack.length) {
      const c = stack.pop()!;
      comp.push(c);
      const i = c % g.nu;
      const j = (c - i) / g.nu;
      for (const [di, dj] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const ii = i + di;
        const jj = j + dj;
        if (ii < 0 || jj < 0 || ii >= g.nu || jj >= g.nv) continue;
        const q = jj * g.nu + ii;
        if (op[q] && !seen[q]) {
          seen[q] = 1;
          stack.push(q);
        }
      }
    }
    if (comp.length < minCells) for (const c of comp) op[c] = 0;
  }
  return op;
}

/**
 * Bo tròn góc vòng kín (Chaikin – cắt góc 1/4, 3/4), `iter` lần; đỉnh `fixed` (nằm trên biên lưới) giữ nguyên, không bo –
 * vùng mù chạm biên lưới không bị hụt ở góc. Làm tròn 2 chữ số.
 */
export function chaikin(loop: Pt[], iter = 2, fixed: (p: Pt) => boolean = () => false): Pt[] {
  let pts = loop.map((p) => ({ ...p, f: fixed(p) }));
  for (let k = 0; k < iter; k++) {
    const out: (Pt & { f: boolean })[] = [];
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const b = pts[(i + 1) % pts.length];
      if (a.f) out.push(a);
      else out.push({ u: 0.75 * a.u + 0.25 * b.u, v: 0.75 * a.v + 0.25 * b.v, f: false });
      if (!b.f) out.push({ u: 0.25 * a.u + 0.75 * b.u, v: 0.25 * a.v + 0.75 * b.v, f: false });
    }
    pts = out;
  }
  return pts.map((p) => ({ u: Math.round(p.u * 100) / 100, v: Math.round(p.v * 100) / 100 }));
}

/** Cắt đa giác theo nửa mặt phẳng trục u hoặc v (Sutherland–Hodgman): giữ phần p[axis] ≥ c (ge) hoặc ≤ c. */
function clipAxis(poly: Pt[], axis: "u" | "v", c: number, ge: boolean): Pt[] {
  const inside = (p: Pt) => (ge ? p[axis] >= c - 1e-9 : p[axis] <= c + 1e-9);
  const out: Pt[] = [];
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    if (inside(a)) out.push(a);
    if (inside(a) !== inside(b)) {
      const t = (c - a[axis]) / (b[axis] - a[axis]);
      out.push({ u: a.u + t * (b.u - a.u), v: a.v + t * (b.v - a.v) });
    }
  }
  return out;
}

/** Giữ phần đa giác thuộc một vùng (ranh giới như zoneOf: v = 0 mũi xe, v = −dài đuôi xe, u = 0 trục xe). */
function clipToZone(poly: Pt[], zone: ZoneId, L: number): Pt[] {
  switch (zone) {
    case "FRONT":
      return clipAxis(poly, "v", 0, true);
    case "REAR":
      return clipAxis(poly, "v", -L, false);
    case "RIGHT":
      return clipAxis(clipAxis(clipAxis(poly, "v", 0, false), "v", -L, true), "u", 0, true);
    case "LEFT":
      return clipAxis(clipAxis(clipAxis(poly, "v", 0, false), "v", -L, true), "u", 0, false);
  }
}

/**
 * Đa giác 4 vùng để VẼ (zones.json → trang chuyên đề, trang chủ, màn chơi): làm sạch CẢ KHỐI ô mù (cleanZoneMask – bỏ
 * dải một ô và mảnh vụn), dò viền, rút gọn bậc thang thành đường chéo (sai số tol), bo tròn (Chaikin), RỒI MỚI cắt theo
 * ranh giới 4 vùng – các vùng khít nhau, không hở ở chỗ nối. Lệch viền dưới nửa ô; bảng tra chi tiết (VisionTable) giữ
 * nguyên từng ô.
 */
export function zonesForFile(t: VisionTable, person: PersonId, setup: MirrorSetup, tol: number, round = 2, length?: number) {
  const g = t.grid;
  const st = t.states(person, setup);
  // length: xe dựng lại theo chiều dài khác thông số gốc (Thoát Điểm Mù – scripts/gen_diem_mu_vung_mu.ts)
  const L = length ?? VISION_VEHICLES[t.id].dims.length.v;
  // bóng cột kính chỉ có ở phía trước mũi xe → chỉ lọc ở đó (v > 0); hai bên thân giữ nguyên dải mù hẹp sát cửa cabin
  const mask = cleanZoneMask(
    g,
    (i, j) => st[j * g.nu + i] === STATE.BLIND,
    0.5,
    (_i, j) => g.v0 + (j + 0.5) * g.cell > 0,
  );
  const eps = 1e-6;
  const onEdge = (p: Pt) =>
    Math.abs(p.u - g.u0) < eps || Math.abs(p.u - (g.u0 + g.nu * g.cell)) < eps || Math.abs(p.v - g.v0) < eps || Math.abs(p.v - (g.v0 + g.nv * g.cell)) < eps;
  const loops = traceLoops(g, (i, j) => mask[j * g.nu + i] === 1).map((l) => ({ l: chaikin(simplifyLoop(l, tol), round, onEdge), a: signedArea(l) }));
  const ids: ZoneId[] = ["FRONT", "RIGHT", "LEFT", "REAR"];
  const keep = (p: Pt[]) => p.length >= 3 && Math.abs(signedArea(p)) >= 0.25;
  return ids
    .map((zone) => ({
      zone,
      outer: loops
        .filter((x) => x.a > 0)
        .map((x) => clipToZone(x.l, zone, L))
        .filter(keep),
      holes: loops
        .filter((x) => x.a <= -1)
        .map((x) => clipToZone(x.l, zone, L))
        .filter(keep),
    }))
    .filter((z) => z.outer.length > 0);
}

// ---------------------------------------------------------------- tải dữ liệu (tách gói theo xe)
const LOADERS = import.meta.glob<{ default: VisionDataFile }>("./data/*.json");
const TABLES = new Map<VisionVehicleId, VisionTable>();

export async function loadVisionTable(id: VisionVehicleId): Promise<VisionTable> {
  const hit = TABLES.get(id);
  if (hit) return hit;
  const load = LOADERS[`./data/${id}.json`];
  if (!load) throw new Error(`Chưa có dữ liệu vùng mù cho ${id} – chạy npm run vision:export`);
  const t = new VisionTable((await load()).default);
  TABLES.set(id, t);
  return t;
}

/** Bảng đã tải (null nếu chưa gọi loadVisionTable). */
export function visionTable(id: VisionVehicleId): VisionTable | null {
  return TABLES.get(id) ?? null;
}

/** Nạp bảng có sẵn (test / script đọc tệp trực tiếp). */
export function registerVisionTable(file: VisionDataFile): VisionTable {
  const t = new VisionTable(file);
  TABLES.set(file.id, t);
  return t;
}
