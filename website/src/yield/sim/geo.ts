// HÌNH HỌC CẢNH "XE NÀO ĐI TRƯỚC" TRÊN BẢN ĐỒ 3D – TypeScript thuần, dùng chung cho hình vẽ (YieldScene3D: mũi tên, chỗ
// đứng xe) và động cơ chạy (simulate.ts). Xe chạy TRÊN ĐÚNG đường của mũi tên vì cả hai lấy từ pathOf ở đây.
// Toạ độ bản đồ: x Đông, y Bắc (m). Thông số là hình học chuẩn của cảnh vẽ, không phải số đo thật.
import { cosD, exitOf, sinD, type Scene, type Vehicle, type VehicleKind } from "../../../supabase/functions/_shared/algo/yield/scene.ts";
import type { RigidVehicleId } from "@/game/components/BigVehicles";
import { BIG_VEHICLES } from "@/game/logic/bigVehicles";
import { NB } from "@/situations/roads";
import { RB } from "@/situations/roundabout";

export interface Pt {
  x: number;
  y: number;
}

/** Xe lớn vẽ bằng mô hình Điểm mù (đặt theo cản trước). */
export const RIGID_OF: Partial<Record<VehicleKind, RigidVehicleId>> = {
  "xe-tai": "xe-tai",
  "xe-bon": "xe-bon-xang-dau",
  "xe-khach": "xe-giuong-nam",
  "xe-buyt": "xe-buyt",
};
/** Xe hai bánh / xe nhỏ: thân ngắn, đi làn sát lề. */
export const SMALL_KINDS: readonly VehicleKind[] = ["mo-to", "xe-gan-may", "xe-may-dien", "xe-dap", "xe-dap-dien", "xich-lo"];
export const BIG_KINDS: readonly VehicleKind[] = ["xe-tai", "xe-bon", "xe-container", "xe-quan-su", "xe-khach", "xe-buyt", "xe-chua-chay"];
export const isSmall = (k: VehicleKind) => SMALL_KINDS.includes(k);

/** Chiều dài xe (m) – xếp hàng chờ, bóng, máy quay, động cơ chạy. */
export function lengthOf(kind: VehicleKind): number {
  const rigid = RIGID_OF[kind];
  if (rigid) return BIG_VEHICLES[rigid].length;
  if (kind === "xe-container") return BIG_VEHICLES.container.length;
  if (kind === "xich-lo") return 2.6;
  if (SMALL_KINDS.includes(kind)) return 1.9;
  if (kind === "xe-chua-chay") return 7.8;
  if (kind === "xe-quan-su") return 7.2;
  if (kind === "xe-cuu-thuong") return 5.4;
  return 4.6;
}

const WIDTH: Partial<Record<VehicleKind, number>> = { "xe-con": 1.8, "xe-cong-an": 1.8, "xe-cuu-thuong": 2, "xich-lo": 1.3 };
/** Bề rộng xe (m) – cỡ bóng tròn, kiểm tra va chạm. */
export const widthOf = (kind: VehicleKind) => (kind === "xich-lo" ? 1.3 : isSmall(kind) ? 0.7 : (WIDTH[kind] ?? 2.4));

export interface Geo {
  /** Khoảng cách vạch dừng tới tâm theo từng nhánh. */
  stop: (angle: number) => number;
  /** Lệch ngang của tâm làn (xe nhỏ / xe lớn) theo nhánh. */
  lane: (angle: number, small: boolean) => number;
  /** Bề rộng nửa mặt đường của nhánh (đặt biển). */
  half: (angle: number) => number;
}

export function geoOf(kind: Scene["kind"]): Geo {
  if (kind === "nga-ba") {
    const branch = (a: number) => Math.round(((a % 360) + 360) % 360) === 270;
    return {
      stop: (a) => (branch(a) ? -NB.stopY : NB.branchHalf + 3),
      lane: (a, small) => (branch(a) ? (small ? 2.6 : 1.75) : small ? 4.5 : 1.5),
      half: (a) => (branch(a) ? NB.branchHalf : NB.half),
    };
  }
  if (kind === "vong-xuyen") return { stop: () => RB.outer + 1.5, lane: (_a, small) => (small ? 5.25 : 1.75), half: () => RB.half };
  return { stop: () => 11, lane: (_a, small) => (small ? 5.25 : 1.75), half: () => 7 };
}

/** Điểm cách tâm d (m) theo hướng a, lệch ngang lat theo hướng latA. */
export const pt = (d: number, a: number, lat: number, latA: number): Pt => ({ x: d * cosD(a) + lat * cosD(latA), y: d * sinD(a) + lat * sinD(latA) });

/** Lệch ngang làn của xe ở nhánh vào: hai xe đứng song song cùng hàng → mỗi xe một làn (xe nhỏ / xe lớn). */
export function laneIn(scene: Scene, v: Vehicle, g: Geo): number {
  const a = scene.arms.find((x) => x.id === v.arm)!.angle;
  const sameRow = scene.vehicles.filter((o) => o.arm === v.arm && (o.queue ?? 0) === (v.queue ?? 0));
  return sameRow.length > 1 ? g.lane(a, sameRow.indexOf(v) % 2 === 1) : g.lane(a, isSmall(v.kind));
}

/** Đường đi của xe trong nút giao (toạ độ bản đồ) = MŨI TÊN: từ ngay sau vạch dừng nhánh vào tới qua vạch nhánh ra 3 m. */
export function pathOf(scene: Scene, v: Vehicle, g: Geo): Pt[] {
  const a = scene.arms.find((x) => x.id === v.arm)!.angle;
  const b = exitOf(scene, v).angle;
  const small = isSmall(v.kind);
  const p0 = pt(g.stop(a) - 0.5, a, laneIn(scene, v, g), a + 90);
  const p2 = pt(g.stop(b) + 3, b, g.lane(b, small), b - 90);
  if (scene.kind === "vong-xuyen") {
    const r = small ? 15.2 : 11.5;
    const span = (((b - a) % 360) + 360) % 360 || 360;
    const out = [p0];
    for (let d = 18; d <= span - 18; d += 6) out.push({ x: r * cosD(a + d), y: r * sinD(a + d) });
    // vào hẳn làn ra trước vạch – mũi tên không cắt chéo qua chỗ xe đang chờ vào vòng ở nhánh ra
    out.push(pt(g.stop(b) - 1, b, g.lane(b, small), b - 90), p2);
    return out;
  }
  const d0 = { x: cosD(a + 180), y: sinD(a + 180) };
  const d1 = { x: cosD(b), y: sinD(b) };
  const den = d0.x * d1.y - d0.y * d1.x;
  let c = { x: (p0.x + p2.x) / 2, y: (p0.y + p2.y) / 2 };
  if (Math.abs(den) > 1e-6) {
    const t = ((p2.x - p0.x) * d1.y - (p2.y - p0.y) * d1.x) / den;
    c = { x: p0.x + d0.x * t, y: p0.y + d0.y * t };
  } else if (Math.abs(((b - a + 360) % 360) - 0) < 1) c = { x: 0, y: 0 };
  const out: Pt[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const u = 1 - t;
    out.push({ x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y });
  }
  return out;
}

/** Chỗ đứng ban đầu của một xe: cản trước p, hướng (rad), tâm thân xe (cx, cy). */
export function placeOf(scene: Scene, v: Vehicle, g: Geo) {
  const a = scene.arms.find((x) => x.id === v.arm)!.angle;
  const small = isSmall(v.kind);
  // hàng chờ: mỗi hàng lùi sau hàng trước đúng chiều dài xe dài nhất hàng đó + 2 m (container 16 m không đè xe sau)
  let front = g.stop(a) + 1.2;
  for (let q = 0; q < (v.queue ?? 0); q++) {
    const row = scene.vehicles.filter((o) => o.arm === v.arm && (o.queue ?? 0) === q);
    front += Math.max(1.9, ...row.map((o) => lengthOf(o.kind))) + 2;
  }
  const p = pt(front, a, laneIn(scene, v, g), a + 90);
  const heading = ((a + 180) * Math.PI) / 180;
  const len = lengthOf(v.kind);
  const cx = p.x - (Math.cos(heading) * len) / 2;
  const cy = p.y - (Math.sin(heading) * len) / 2;
  return { a, small, p, heading, len, cx, cy };
}
