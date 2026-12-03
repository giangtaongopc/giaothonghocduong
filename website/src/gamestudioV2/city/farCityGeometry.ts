/**
 * THÀNH PHỐ GĐ3 – dựng hình học một ô vùng xa từ kế hoạch farCity.planFarTile (Three thuần, không React).
 * Mỗi ô gộp thành 3 lưới: nhà (tường + mái, màu đỉnh pastel, UV theo mét cho texture cửa sổ), đường, vùng cây/nước.
 */
import * as THREE from "three";
import type { P2 } from "../world/mapData";
import type { FarTilePlan } from "./farCity";

const ROOF = new THREE.Color("#B9B4AB");
const ROAD_MAJOR = new THREE.Color("#666B73");
const ROAD_MINOR = new THREE.Color("#7C8087");
const PARK = new THREE.Color("#86BE6A");
const WATER = new THREE.Color("#7DB4D6");
const Y = { water: 0.006, park: 0.008, roadMinor: 0.011, roadMajor: 0.013 };

class Buf {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  uv: number[] = [];
  v(x: number, y: number, z: number, n: [number, number, number], c: THREE.Color, u = 1.8, w = 0.05) {
    this.pos.push(x, y, z);
    this.nor.push(n[0], n[1], n[2]);
    this.col.push(c.r, c.g, c.b);
    this.uv.push(u, w);
  }
  geometry(withUv: boolean): THREE.BufferGeometry | null {
    if (!this.pos.length) return null;
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("normal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(this.col, 3));
    if (withUv) g.setAttribute("uv", new THREE.Float32BufferAttribute(this.uv, 2));
    g.computeBoundingSphere();
    return g;
  }
}

const signedArea = (r: readonly P2[]) => {
  let a = 0;
  for (let i = 0; i < r.length; i++) {
    const p = r[i];
    const q = r[(i + 1) % r.length];
    a += p[0] * q[1] - q[0] * p[1];
  }
  return a / 2;
};

/** Mặt phẳng ngang (mái / vùng) – tam giác hoá có lỗ, pháp tuyến hướng lên. */
function flat(b: Buf, ring: readonly P2[], holes: readonly P2[][], y: number, c: THREE.Color) {
  const contour = ring.map(([x, z]) => new THREE.Vector2(x, z));
  const hs = holes.filter((h) => h.length >= 3).map((h) => h.map(([x, z]) => new THREE.Vector2(x, z)));
  const all = contour.concat(...hs);
  let faces: number[][];
  try {
    faces = THREE.ShapeUtils.triangulateShape(contour, hs);
  } catch {
    return;
  }
  for (const [i, j, k] of faces) {
    const A = all[i];
    let B = all[j];
    let C = all[k];
    // pháp tuyến lên (+Y) ⇔ tích chéo (x,z) âm
    if ((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0) [B, C] = [C, B];
    for (const P of [A, B, C]) b.v(P.x, y, P.y, [0, 1, 0], c);
  }
}

function walls(b: Buf, ring: readonly P2[], h: number, c: THREE.Color) {
  const r = signedArea(ring) < 0 ? [...ring].reverse() : ring; // ngược chiều kim đồng hồ ⇒ pháp tuyến ngoài (dz, −dx)
  let s = 0;
  for (let i = 0; i < r.length; i++) {
    const [ax, az] = r[i];
    const [bx, bz] = r[(i + 1) % r.length];
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 0.05) continue;
    const n: [number, number, number] = [(bz - az) / L, 0, -(bx - ax) / L];
    const s1 = s + L;
    // (a0, a1, b0) + (b0, a1, b1)
    b.v(ax, 0, az, n, c, s, 0);
    b.v(ax, h, az, n, c, s, h);
    b.v(bx, 0, bz, n, c, s1, 0);
    b.v(bx, 0, bz, n, c, s1, 0);
    b.v(ax, h, az, n, c, s, h);
    b.v(bx, h, bz, n, c, s1, h);
    s = s1;
  }
}

function ribbon(b: Buf, pts: readonly P2[], w: number, y: number, c: THREE.Color) {
  const hw = w / 2;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1];
    const [bx, bz] = pts[i];
    const L = Math.hypot(bx - ax, bz - az);
    if (L < 0.05) continue;
    // nối dài nửa bề rộng mỗi đầu để che khe ở chỗ gấp khúc
    const dx = (bx - ax) / L;
    const dz = (bz - az) / L;
    const nx = -dz * hw;
    const nz = dx * hw;
    const ex = dx * hw * 0.5;
    const ez = dz * hw * 0.5;
    const p = [
      [ax - ex + nx, az - ez + nz],
      [ax - ex - nx, az - ez - nz],
      [bx + ex - nx, bz + ez - nz],
      [bx + ex + nx, bz + ez + nz],
    ];
    for (const k of [0, 2, 1, 0, 3, 2]) b.v(p[k][0], y, p[k][1], [0, 1, 0], c);
  }
}

export interface FarTileGeometry {
  buildings: THREE.BufferGeometry | null;
  ground: THREE.BufferGeometry | null;
  /** số nhà, số đỉnh – cho thống kê */
  stats: { buildings: number; vertices: number };
}

export function buildFarTileGeometry(plan: FarTilePlan): FarTileGeometry {
  const bb = new Buf();
  const gb = new Buf();
  const col = new THREE.Color();
  for (const b of plan.buildings) {
    col.set(b.color);
    walls(bb, b.ring, b.height, col);
    flat(bb, b.ring, [], b.height, ROOF);
  }
  for (const a of plan.areas) flat(gb, a.ring, a.holes, a.kind === "water" ? Y.water : Y.park, a.kind === "water" ? WATER : PARK);
  for (const r of plan.roads) ribbon(gb, r.pts, r.width, r.major ? Y.roadMajor : Y.roadMinor, r.major ? ROAD_MAJOR : ROAD_MINOR);
  const buildings = bb.geometry(true);
  const ground = gb.geometry(false);
  return {
    buildings,
    ground,
    stats: { buildings: plan.buildings.length, vertices: (buildings?.getAttribute("position").count ?? 0) + (ground?.getAttribute("position").count ?? 0) },
  };
}
