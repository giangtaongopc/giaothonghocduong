// Vẽ 2D (canvas thường) nhìn từ trên cao: mặt đường theo bố cục roadLayout, thân xe theo tư thế mô phỏng.
// Dùng chung cho bản 2D dự phòng của trang demo (TrafficCanvas2D) và màn phát lại khoảnh khắc nguy hiểm (GĐ5).

import { TRACTOR_RECT, TRAILER_RECT } from "../logic/truck";
import { VEHICLE_SPECS } from "../traffic/specs";
import type { VehicleType } from "../traffic/types";
import type { VehiclePose } from "../traffic/vehicle";
import type { RoadLayout, Strip } from "./roadLayout";

/** Đổi toạ độ thế giới (m) → điểm ảnh trên canvas. */
export type Project = (x: number, y: number) => [number, number];

export const ROAD_COLORS = {
  grass: "#D8E6C2",
  sidewalk: "#D6D1C4",
  asphalt: "#4A5160",
  white: "#F5F5F0",
  yellow: "#FFC20E",
} as const;

export const TYPE_COLORS: Record<VehicleType, string> = {
  motorbike: "#E63946",
  car: "#1E5AA8",
  bus: "#2E8B57",
  truck: "#7A7F8A",
  container: "#E0A800",
};

export const LIGHT_COLORS = { red: "#E5383B", yellow: "#FFC20E", green: "#2BA84A" } as const;

/** Đa giác từ dãy toạ độ thế giới (x0, y0, x1, y1, …). */
export function fillPoly(ctx: CanvasRenderingContext2D, P: Project, pts: readonly number[]): void {
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 2) {
    const [px, py] = P(pts[i], pts[i + 1]);
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
}

function stripPts(r: Strip): number[] {
  const tx = Math.cos(r.rot);
  const ty = Math.sin(r.rot);
  const ax = (tx * r.w) / 2;
  const ay = (ty * r.w) / 2;
  const bx = (ty * r.d) / 2;
  const by = (-tx * r.d) / 2;
  return [r.x + ax + bx, r.y + ay + by, r.x + ax - bx, r.y + ay - by, r.x - ax - bx, r.y - ay - by, r.x - ax + bx, r.y - ay + by];
}

/** Vỉa hè, mặt đường, mặt nút giao, vạch kẻ trắng / vàng. */
export function drawRoad(ctx: CanvasRenderingContext2D, P: Project, layout: RoadLayout): void {
  const strips = (list: readonly Strip[], color: string) => {
    ctx.fillStyle = color;
    for (const r of list) fillPoly(ctx, P, stripPts(r));
  };
  strips(layout.sidewalk, ROAD_COLORS.sidewalk);
  strips(layout.asphalt, ROAD_COLORS.asphalt);
  ctx.fillStyle = ROAD_COLORS.asphalt;
  for (const j of layout.junctions) fillPoly(ctx, P, j.polygon.flatMap((p) => [p.x, p.y]));
  strips(layout.white, ROAD_COLORS.white);
  strips(layout.yellow, ROAD_COLORS.yellow);
}

function rect(cx: number, cy: number, h: number, hl: number, hw: number, out: number[]): void {
  const fx = Math.cos(h);
  const fy = Math.sin(h);
  // Phải của hướng h: (fy, −fx)
  out.push(
    cx + fx * hl + fy * hw,
    cy + fy * hl - fx * hw,
    cx + fx * hl - fy * hw,
    cy + fy * hl + fx * hw,
    cx - fx * hl - fy * hw,
    cy - fy * hl + fx * hw,
    cx - fx * hl + fy * hw,
    cy - fy * hl - fx * hw,
  );
}

const TRACTOR_HL = (TRACTOR_RECT.vMax - TRACTOR_RECT.vMin) / 2;
const TRAILER_HL = (TRAILER_RECT.vMax - TRAILER_RECT.vMin) / 2;
const TRAILER_CENTER = (TRAILER_RECT.vMax + TRAILER_RECT.vMin) / 2;

/**
 * Các góc thân xe (mặt bằng) từ tư thế – cùng cách tính với hình học của mô phỏng (vehicle.ts): mỗi khối 4 góc,
 * theo thứ tự trước-phải, trước-trái, sau-trái, sau-phải. Container có 2 khối: đầu kéo và rơ-moóc.
 */
export function bodyCorners(type: VehicleType, p: VehiclePose): number[][] {
  const spec = VEHICLE_SPECS[type];
  const hw = spec.width / 2;
  if (type === "container") {
    const tractor: number[] = [];
    const trailer: number[] = [];
    rect(p.x - Math.cos(p.h) * TRACTOR_HL, p.y - Math.sin(p.h) * TRACTOR_HL, p.h, TRACTOR_HL, hw, tractor);
    rect(p.kx + Math.cos(p.th) * TRAILER_CENTER, p.ky + Math.sin(p.th) * TRAILER_CENTER, p.th, TRAILER_HL, hw, trailer);
    return [tractor, trailer];
  }
  const half = spec.bodyLength / 2;
  const body: number[] = [];
  rect(p.x - Math.cos(p.h) * half, p.y - Math.sin(p.h) * half, p.h, half, hw, body);
  return [body];
}
