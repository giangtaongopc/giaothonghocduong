// TÍNH TẦM NHÌN trên lưới quanh xe (GĐ2 – đặc tả mục 3): mỗi ô, mỗi điểm đặc trưng của người bị khuất (mục 2) được đánh
// dấu là thấy TRỰC TIẾP / qua GƯƠNG (theo nhóm gương) / qua CAMERA. Ô KHÔNG THẤY nếu không điểm nào trong vùng mắt (kể cả
// quay đầu) thấy được người ở ô đó theo tiêu chí "nhìn thấy" (specs.VISIBLE_RULES).
//   - Nhìn trực tiếp: dò tia NGƯỢC từ từng điểm của vùng mắt tới từng điểm đặc trưng (chính xác theo ô).
//   - Gương, camera: dò tia THUẬN (đặc tả 3.3): lấy mẫu mặt gương thành lưới N×N, tia mắt → điểm gương phải ra qua ô kính,
//     tia phản xạ r = d − 2(d·n)n đi tiếp, gặp độ cao của điểm đặc trưng ở ô nào thì ô đó thấy (nếu không bị chắn).
//     Mật độ tia N chọn bằng kiểm tra hội tụ (đặc tả 3.4).
// Không phụ thuộc trình duyệt / three.js – chạy trong Node (script tính sẵn, test).

import { add, blocked, buildScene, exitsThroughGlass, mirrorPoint, mul, norm, rayBox, reflect, sub, type Scene, type SceneOptions, type V3 } from "./scene";
import { MIRROR_SETUPS, PERSONS, VISIBLE_RULES, type MirrorClass, type MirrorSetup, type PersonId, type VehicleSpec } from "./specs";

export const ALGO_VERSION = "2026-12-12.tia-100m";

/** Kênh nhìn: bit trong mặt nạ theo kênh. */
export const CHANNELS = ["direct", "main", "wide", "close", "front", "camera"] as const;
export type Channel = (typeof CHANNELS)[number];

export interface GridSpec {
  /** biên lưới (m) theo u, v */
  u0: number;
  v0: number;
  nu: number;
  nv: number;
  cell: number;
}

export interface VisionMap {
  vehicle: string;
  person: PersonId;
  grid: GridSpec;
  /** số điểm đặc trưng; bit 0 = đỉnh đầu */
  nPoints: number;
  /** mặt nạ điểm đặc trưng thấy được theo kênh: masks[channel][cell] */
  masks: Record<Channel, Uint8Array>;
  /** 1 = ô nằm trong mặt bằng thân xe */
  body: Uint8Array;
  rays: { mirror: number; camera: number };
  ms: number;
}

export interface TraceOptions extends SceneOptions {
  /** cạnh ô lưới (m); mặc định theo specs.grid.cell nhưng tối thiểu 0,1 */
  cell?: number;
  /** số điểm lấy mẫu trên MỖI cạnh mặt gương (đặc tả 3.3: 64×64) */
  mirrorSamples?: number;
  /** số tia camera theo chiều ngang (dọc tỉ lệ theo góc nhìn) */
  cameraSamples?: number;
  /** điểm đặc trưng tự chọn (độ cao, đỉnh đầu ĐỨNG ĐẦU) thay điểm của loại người – Thoát Điểm Mù tính theo nhiều chiều cao người */
  heights?: number[];
}

/** Lưới quanh xe theo specs.grid (đặc tả 3.1). */
export function gridOf(spec: VehicleSpec, cell: number): GridSpec {
  const g = spec.grid;
  // lưới ĐỐI XỨNG qua trục giữa xe (số ô chẵn, mép trái = −mép phải) – để kiểm tra đối xứng trái / phải chính xác
  const half = Math.ceil((spec.dims.width.v / 2 + g.side) / cell);
  const u0 = -half * cell;
  const v0 = -spec.dims.length.v - g.rear;
  const nu = 2 * half;
  const nv = Math.round((spec.dims.length.v + g.rear + g.front) / cell);
  return { u0, v0, nu, nv, cell };
}

/** Điểm đặc trưng (độ cao) của một loại người, đỉnh đầu đứng đầu danh sách (bit 0). */
export function personHeights(person: PersonId): number[] {
  const pts = [...PERSONS[person].points].sort((a, b) => (a.id === "head" ? -1 : b.id === "head" ? 1 : b.z.v - a.z.v));
  return pts.map((p) => p.z.v);
}

/**
 * Đánh dấu điểm đặc trưng k thấy được trong VẾT CHÙM TIA bán kính rho quanh (u, v). Mỗi tia thuận đại diện cho một chùm
 * hẹp (độ toả = khoảng cách giữa hai mẫu) → không để lọt ô giữa hai tia ở xa; tăng mật độ tia thì vết co lại (hội tụ).
 */
function mark(mask: Uint8Array, g: GridSpec, u: number, v: number, k: number, rho = 0) {
  const r = Math.max(0, rho);
  const i0 = Math.floor((u - r - g.u0) / g.cell);
  const i1 = Math.floor((u + r - g.u0) / g.cell);
  const j0 = Math.floor((v - r - g.v0) / g.cell);
  const j1 = Math.floor((v + r - g.v0) / g.cell);
  for (let j = Math.max(0, j0); j <= Math.min(g.nv - 1, j1); j++)
    for (let i = Math.max(0, i0); i <= Math.min(g.nu - 1, i1); i++) {
      // chỉ ô có tâm trong đường tròn vết (ô chứa chính điểm chạm luôn được đánh dấu)
      const cu = g.u0 + (i + 0.5) * g.cell;
      const cv = g.v0 + (j + 0.5) * g.cell;
      const inCell = i === Math.floor((u - g.u0) / g.cell) && j === Math.floor((v - g.v0) / g.cell);
      if (inCell || (cu - u) ** 2 + (cv - v) ** 2 <= r * r) mask[j * g.nu + i] |= 1 << k;
    }
}

/** Tính bản đồ tầm nhìn cho một xe + một loại người (mọi kênh; cấu hình gương chọn khi phân loại ô). */
export function traceVision(spec: VehicleSpec, person: PersonId, opt: TraceOptions = {}): VisionMap {
  const t0 = Date.now();
  const sc = buildScene(spec, opt);
  const cell = opt.cell ?? Math.max(0.1, spec.grid.cell);
  const g = gridOf(spec, cell);
  const heights = opt.heights ?? personHeights(person);
  const nCells = g.nu * g.nv;
  const masks = Object.fromEntries(CHANNELS.map((c) => [c, new Uint8Array(nCells)])) as Record<Channel, Uint8Array>;
  const body = new Uint8Array(nCells);
  const fp = sc.footprint;

  // ---------------------------------------------------------------- nhìn trực tiếp (ngược, từng ô)
  for (let j = 0; j < g.nv; j++)
    for (let i = 0; i < g.nu; i++) {
      const u = g.u0 + (i + 0.5) * cell;
      const v = g.v0 + (j + 0.5) * cell;
      const idx = j * g.nu + i;
      if (u > fp.uMin && u < fp.uMax && v > fp.vMin && v < fp.vMax) {
        body[idx] = 1;
        continue;
      }
      let m = 0;
      for (let k = 0; k < heights.length; k++) {
        // cùng kích thước điểm đặc trưng như khi dò gương: giữa, mép trên, mép dưới của đoạn ±FEATURE_TOL
        outer: for (const zk of featureSamples(k, heights[k])) {
          const P: V3 = [u, v, zk];
          if (P[2] < 0) continue;
          for (const e of sc.eyes) {
            if (directSees(sc, e, P)) {
              m |= 1 << k;
              break outer;
            }
          }
        }
      }
      masks.direct[idx] = m;
    }

  // ---------------------------------------------------------------- gương (thuận)
  const N = opt.mirrorSamples ?? 256; // hội tụ < 2% khi tăng gấp đôi (báo cáo GĐ2)
  let mirrorRays = 0;
  for (const mir of sc.mirrors) {
    const mask = masks[mir.cls as Exclude<Channel, "direct" | "camera">];
    for (let a = 0; a < N; a++)
      for (let b = 0; b < N; b++) {
        const s = ((a + 0.5) / N) * 2 - 1;
        const t = ((b + 0.5) / N) * 2 - 1;
        const { p, n } = mirrorPoint(mir, s, t);
        for (const e of sc.eyes) {
          const d = norm(sub(p, e));
          if (!withinYaw(sc, d)) continue;
          // tài xế phải nhìn thấy điểm gương: tia mắt → gương ra qua ô kính, không bị vật khác chắn
          const tExit = exitsThroughGlass(sc, e, d);
          if (tExit === null) continue;
          const dist = Math.hypot(...sub(p, e));
          if (blocked(sc, e, d, tExit + 1e-6, dist - 1e-6, true)) continue;
          if (n[0] * d[0] + n[1] * d[1] + n[2] * d[2] >= 0) continue; // nhìn vào mặt sau gương
          const r = reflect(d, n);
          mirrorRays++;
          // độ toả của chùm: bước góc của tia mắt (khoảng cách mẫu / khoảng cách mắt–gương) + độ cong gương cầu lồi
          const step = (2 * Math.max(mir.half[0], mir.half[1])) / N;
          const spread = step / dist + (mir.sphere ? (2 * step) / mir.sphere.r : 0);
          castToHeights(sc, g, mask, p, r, heights, step / 2, spread / 2);
        }
      }
  }

  // ---------------------------------------------------------------- camera (thuận)
  const cam = sc.camera;
  const CH = opt.cameraSamples ?? 240;
  const CV = Math.max(2, Math.round((CH * cam.vFov) / cam.hFov));
  let camRays = 0;
  let right = norm([cam.dir[1], -cam.dir[0], 0]);
  if (Math.hypot(...right) < 1e-6) right = [1, 0, 0];
  const up = norm([
    right[1] * cam.dir[2] - right[2] * cam.dir[1],
    right[2] * cam.dir[0] - right[0] * cam.dir[2],
    right[0] * cam.dir[1] - right[1] * cam.dir[0],
  ]);
  for (let a = 0; a < CH; a++)
    for (let b = 0; b < CV; b++) {
      const x = Math.tan(cam.hFov / 2) * (((a + 0.5) / CH) * 2 - 1);
      const y = Math.tan(cam.vFov / 2) * (((b + 0.5) / CV) * 2 - 1);
      const r = norm(add(cam.dir, add(mul(right, x), mul(up, y))));
      camRays++;
      castToHeights(sc, g, masks.camera, cam.pos, r, heights, 0, cam.hFov / CH / 2);
    }

  return { vehicle: spec.id, person, grid: g, nPoints: heights.length, masks, body, rays: { mirror: mirrorRays, camera: camRays }, ms: Date.now() - t0 };
}

function withinYaw(sc: Scene, d: V3): boolean {
  const h = Math.hypot(d[0], d[1]);
  if (h < 1e-9) return true;
  return Math.acos(Math.max(-1, Math.min(1, d[1] / h))) <= sc.maxYaw;
}

/** Mắt e có nhìn thấy trực tiếp điểm P không: trong biên độ quay đầu, ra qua ô kính, không bị thân xe chắn. */
export function directSees(sc: Scene, e: V3, P: V3): boolean {
  const D = sub(P, e);
  const dist = Math.hypot(...D);
  const d: V3 = [D[0] / dist, D[1] / dist, D[2] / dist];
  if (!withinYaw(sc, d)) return false;
  const tExit = exitsThroughGlass(sc, e, d);
  if (tExit === null || tExit >= dist) return false;
  return !blocked(sc, e, d, tExit + 1e-6, dist - 1e-6, true);
}

/**
 * Mỗi điểm đặc trưng có kích thước: đoạn đứng cao ±FEATURE_TOL quanh độ cao của nó (đầu / mũ, vai… dày cỡ 20 cm) –
 * GIẢ ĐỊNH, ghi trong tài liệu phương pháp. Không có kích thước thì tia gần nằm ngang (gương cao ~2,3 m nhìn tới đầu
 * người ~1,6 m) chỉ cắt độ cao đúng một điểm ở rất xa → bản đồ lốm đốm, không hội tụ.
 */
export const FEATURE_TOL = 0.1;

/**
 * Dải độ cao của điểm đặc trưng k (k = 0 là đỉnh đầu / mũ): đỉnh đầu là điểm CAO NHẤT của người nên dải chỉ đi XUỐNG
 * [z − 2·tol, z] – không được coi "thấy khoảng không phía trên đầu" là thấy người (lỗi trước 11/11/2026: dải ±tol đẩy
 * đỉnh mũ lên 10 cm, làm vùng mù phía trước / sát cửa cabin bị co nhỏ). Điểm khác: [z − tol, z + tol].
 */
export function featureBand(k: number, z: number): [number, number] {
  return k === 0 ? [z - 2 * FEATURE_TOL, z] : [z - FEATURE_TOL, z + FEATURE_TOL];
}
/** Ba độ cao đại diện của dải (giữa, mép trên, mép dưới) – dùng cho phép thử từng điểm (nhìn trực tiếp, truy vấn). */
export function featureSamples(k: number, z: number): number[] {
  const [lo, hi] = featureBand(k, z);
  return [(lo + hi) / 2, hi, lo];
}

/** Điểm đầu tiên tia o + t·r chạm vật che (t > 0), Infinity nếu không chạm. */
function firstHit(sc: Scene, o: V3, r: V3): number {
  let best = Infinity;
  for (const b of sc.occluders) {
    const h = rayBox(o, r, b);
    if (h && h[1] > 1e-6) {
      const t = h[0] > 1e-6 ? h[0] : 1e-6; // gốc tia nằm trong hộp → chắn ngay
      if (t < best) best = t;
    }
  }
  return best;
}

/**
 * Tia o + t·r (dò thuận từ gương / camera): với mỗi điểm đặc trưng k, đoạn tia có độ cao trong [z_k ± FEATURE_TOL] (trước
 * khi chạm vật che) đi qua những ô nào thì đánh dấu ô đó thấy điểm k, kèm vết chùm r0 + t·halfAngle.
 */
function castToHeights(sc: Scene, g: GridSpec, mask: Uint8Array, o: V3, r: V3, heights: number[], r0 = 0, halfAngle = 0) {
  // tia đi tối đa 100 m: đủ phủ lưới tới 60 m sau đuôi xe dài nhất (container 16 m, gương ở đầu xe)
  const tEnd = Math.min(firstHit(sc, o, r), 100);
  const fp = sc.footprint;
  const horiz = Math.hypot(r[0], r[1]);
  for (let k = 0; k < heights.length; k++) {
    let tA: number;
    let tB: number;
    if (Math.abs(r[2]) < 1e-9) {
      const [lo0, hi0] = featureBand(k, heights[k]);
      if (o[2] < lo0 || o[2] > hi0) continue;
      tA = 1e-6;
      tB = tEnd;
    } else {
      const [lo, hi] = featureBand(k, heights[k]);
      const a = (lo - o[2]) / r[2];
      const c = (hi - o[2]) / r[2];
      tA = Math.max(1e-6, Math.min(a, c));
      tB = Math.min(tEnd, Math.max(a, c));
    }
    if (tB <= tA) continue;
    // đi dọc đoạn [tA, tB] theo bước nửa ô (theo phương ngang)
    const step = horiz > 1e-9 ? (g.cell * 0.5) / horiz : tB - tA;
    for (let t = tA; t <= tB + 1e-9; t += step) {
      const tt = Math.min(t, tB);
      const u = o[0] + r[0] * tt;
      const v = o[1] + r[1] * tt;
      if (u > fp.uMin && u < fp.uMax && v > fp.vMin && v < fp.vMax) continue;
      mark(mask, g, u, v, k, r0 + tt * halfAngle);
      if (tt === tB) break;
    }
  }
}

// ------------------------------------------------------------------------------------------------------------
// Phân loại ô theo cấu hình gương + tiêu chí nhìn thấy
// ------------------------------------------------------------------------------------------------------------
export const STATE = { BODY: 0, DIRECT: 1, MIRROR: 2, CAMERA: 3, BLIND: 4 } as const;
export type Rule = keyof typeof VISIBLE_RULES;

function bits(x: number) {
  let n = 0;
  for (; x; x &= x - 1) n++;
  return n;
}
export function meets(mask: number, nPoints: number, rule: Rule): boolean {
  const r = VISIBLE_RULES[rule];
  const head = (mask & 1) === 1;
  const share = bits(mask) / nPoints;
  if (r.needHead && !head) return false;
  if (r.headAlone && head) return true;
  return share >= r.minShare - 1e-9;
}

/**
 * Thấy GIÁN TIẾP (qua gương / camera – mặt nạ gộp cả điểm thấy trực tiếp): tiêu chí mặc định KHÔNG cho "chỉ thấy đỉnh
 * mũ" là đủ – phải thấy ≥ minShare số điểm đặc trưng (người dùng chốt 11/11/2026: một vệt mũ ở mép gương lồi, hình rất
 * nhỏ, tài xế rất dễ bỏ sót). Tiêu chí "chat" giữ nguyên.
 */
export function meetsIndirect(mask: number, nPoints: number, rule: Rule): boolean {
  const r = VISIBLE_RULES[rule];
  if (r.needHead && (mask & 1) !== 1) return false;
  return bits(mask) / nPoints >= r.minShare - 1e-9;
}

/** Trạng thái từng ô (STATE) cho một cấu hình gương. */
export function classify(map: VisionMap, setup: MirrorSetup, rule: Rule = "macDinh"): Uint8Array {
  const s = MIRROR_SETUPS[setup];
  const mirrorCls = s.classes as MirrorClass[];
  const out = new Uint8Array(map.body.length);
  for (let i = 0; i < out.length; i++) {
    if (map.body[i]) {
      out[i] = STATE.BODY;
      continue;
    }
    const direct = map.masks.direct[i];
    if (meets(direct, map.nPoints, rule)) {
      out[i] = STATE.DIRECT;
      continue;
    }
    let m = direct;
    for (const c of mirrorCls) m |= map.masks[c][i];
    if (meetsIndirect(m, map.nPoints, rule)) {
      out[i] = STATE.MIRROR;
      continue;
    }
    if (s.camera && meetsIndirect(m | map.masks.camera[i], map.nPoints, rule)) {
      out[i] = STATE.CAMERA;
      continue;
    }
    out[i] = STATE.BLIND;
  }
  return out;
}

/** Diện tích vùng mù (m²) trong toàn lưới. */
export function blindArea(states: Uint8Array, g: GridSpec): number {
  let n = 0;
  for (const s of states) if (s === STATE.BLIND) n++;
  return n * g.cell * g.cell;
}
