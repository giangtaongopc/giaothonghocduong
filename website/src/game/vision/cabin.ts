// Cabin + gương của CHẾ ĐỘ LÁI 3D sinh TỪ bảng thông số vùng mù (specs.ts) – GĐ4: hình 3D (TruckRig, cabinModel) và phép
// tính tầm nhìn (driverView → query.ts) dùng chung một nguồn số, không còn hai bộ số khác nhau.
// Đổi hệ toạ độ: specs [u phải, v trước, z lên] → khung xe 3D [x phải, y lên, z ra SAU] : x = u, y = z, z = −v.

import type { TruckCabinConfig } from "../drive/truckCabin";
import type { MirrorSpec as RigMirror } from "../drive/mirrorRig";
import type { VehicleSpec } from "./specs";

/** 3 gương của chế độ lái: gương chính trái, gương chính phải, gương cầu lồi phải (đúng mã trong specs). */
export const DRIVE_MIRRORS = { left: "left-main", right: "right-main", convex: "right-wide" } as const;

/** Tham số camera ghế lái (thuộc giao diện, không phải hình học xe). */
export interface DriverViewParams {
  pitch: number;
  yaw: number;
  fov: number;
  minHFov: number;
  portraitBack: number;
  portraitYaw: number;
  refAspect: number;
}

export function cabinFromVision(spec: VehicleSpec, view: DriverViewParams): TruckCabinConfig {
  const c = spec.cab;
  const eye: [number, number, number] = [spec.eye.center[0].v, spec.eye.center[2].v, -spec.eye.center[1].v];
  const rig = (key: keyof typeof DRIVE_MIRRORS): RigMirror => {
    const m = spec.mirrors.find((x) => x.id === DRIVE_MIRRORS[key]);
    if (!m) throw new Error(`${spec.id}: thiếu gương ${DRIVE_MIRRORS[key]}`);
    const center: [number, number, number] = [m.center[0].v, m.center[2].v, -m.center[1].v];
    const h = m.size[1].v;
    const dist = Math.hypot(center[0] - eye[0], center[1] - eye[1], center[2] - eye[2]);
    // góc nhìn dọc của ảnh trong gương: góc mặt gương chắn tầm mắt + độ toả do độ cong (gương cầu lồi: 2·h/R rad)
    const fov = ((2 * Math.atan(h / 2 / dist) + (m.shape === "convex" && m.radius ? (2 * h) / m.radius.v : 0)) * 180) / Math.PI;
    return {
      id: key,
      center,
      radius: 0,
      size: [m.size[0].v, h],
      look: [m.aim[0], m.aim[2], -m.aim[1]],
      fov,
      far: m.shape === "convex" ? 40 : 75,
      near: 1,
    };
  };
  return {
    eye,
    ...view,
    cab: { halfWidth: c.halfWidth.v, front: c.front.v, back: c.back.v, floor: c.floor.v, roof: c.roof.v },
    dashY: c.dash.z.v,
    windshieldTop: c.windshieldTop.v,
    pillar: { width: c.pillarA.width.v, depth: c.pillarA.depth.v },
    sideWindow: { sillLeft: c.sideWindow.sillLeft.v, sillRight: c.sideWindow.sillRight.v, top: c.sideWindow.top.v, rearZ: c.sideWindow.back.v },
    body: { bottom: spec.body.bottom.v, tractorTop: spec.articulated ? c.roof.v + 0.3 : c.roof.v, trailerTop: spec.body.top.v },
    mirrors: [rig("left"), rig("right"), rig("convex")],
  };
}
