// HIỆU CHỈNH HƯỚNG GƯƠNG theo QCVN 33:2024/BGTVT Phụ lục A "Phạm vi quan sát" (QCVN 09:2024/BGTVT Phụ lục C mục C.3:
// phạm vi quan sát của gương lắp trên xe phải phù hợp Phụ lục A của QCVN 33:2024). Thay góc chỉnh gương giả định bằng góc
// làm cho người lái THẤY ĐƯỢC TRỌN phần mặt đường quy chuẩn bắt buộc với loại gương đó (có tính thân xe che khuất).
//
// Vùng bắt buộc (khoảng cách tính từ điểm mắt người lái về phía sau; "mép xe" = điểm ngoài cùng của ô tô bên đó):
//   loại II (gương chính – A.2): dải rộng 1 m sát mép xe từ 4 m phía sau mắt; dải rộng 5 m sát mép xe từ 30 m phía sau mắt
//     – quy chuẩn ghi "tới đường chân trời": lấy mẫu tới HORIZON m (giả định cách lấy mẫu, ghi trong báo cáo);
//   loại IV (góc rộng – A.4): dải rộng 15 m từ 10 m đến 25 m phía sau mắt; dải rộng 4,5 m từ 1,5 m phía sau mắt (lấy tới 10 m
//     – chỗ bắt đầu dải 15 m; cách hiểu ghi trong báo cáo);
//   loại V (sát thân – A.5): từ mép ngoài bên phải cabin ra 2 m; từ 1,75 m sau tới 1 m trước mặt phẳng qua mắt (không quá
//     cản trước);
//   loại VI (trước đầu xe – A.6): từ cản trước ra 2 m; từ mép xe bên người lái tới cách mép xe bên phải 2 m; góc trước bên
//     phải được làm tròn bán kính 2 m.
// "Phần đường" là MẶT ĐƯỜNG (z = 0). Mắt = tâm vùng mắt (điểm mắt quan sát).

import { resolveMirror, type Scene, type V3 } from "./scene";
import { seesViaMirror } from "./query";
import type { MirrorClass, MirrorSpec, VehicleSpec } from "./specs";

/** Lấy mẫu "tới đường chân trời" của gương loại II tới cách mắt bao nhiêu mét (giả định cách lấy mẫu). */
export const HORIZON = 60;

/** Các điểm mặt đường [u, v, 0] bắt buộc thấy qua một gương (theo loại + bên). */
export function requiredField(spec: VehicleSpec, m: Pick<MirrorSpec, "cls" | "side">): V3[] {
  const ve = spec.eye.center[1].v;
  const W = spec.dims.width.v / 2;
  const s = m.side === "left" ? -1 : 1;
  const pts: V3[] = [];
  const strip = (inner: number, outer: number, from: number, to: number, du: number, dv: number) => {
    for (let back = from; back <= to + 1e-9; back += dv) for (let w = 0; w <= outer - inner + 1e-9; w += du) pts.push([s * (inner + w), ve - back, 0]);
  };
  switch (m.cls as MirrorClass) {
    case "main":
      strip(W, W + 1, 4, HORIZON, 0.5, 2);
      strip(W, W + 5, 30, HORIZON, 1, 5);
      break;
    case "wide":
      strip(W, W + 4.5, 1.5, 10, 0.75, 1);
      strip(W, W + 15, 10, 25, 2.5, 2.5);
      break;
    case "close": {
      const hw = spec.cab.halfWidth.v;
      for (let v = ve - 1.75; v <= Math.min(ve + 1, 0) + 1e-9; v += 0.25) for (let w = 0; w <= 2 + 1e-9; w += 0.5) pts.push([hw + w, v, 0]);
      break;
    }
    case "front":
      for (let v = 0; v <= 2 + 1e-9; v += 0.5)
        for (let u = -W; u <= W + 2 + 1e-9; u += 0.5) {
          // góc trước bên phải làm tròn bán kính 2 m (tâm tại mép phải, mặt cản)
          if (u > W && Math.hypot(u - W, v) > 2 + 1e-9) continue;
          pts.push([u, v, 0]);
        }
      break;
  }
  return pts;
}

export interface Calibration {
  id: string;
  cls: MirrorClass;
  /** bán kính cong chọn được (m); null = gương phẳng */
  radius: number | null;
  /** hướng chỉnh (tia phản xạ ở tâm gương) sau hiệu chỉnh */
  aim: [number, number, number];
  /** độ lệch so với hướng giả định ban đầu (độ): quay ngang, ngẩng / cúi */
  dYawDeg: number;
  dPitchDeg: number;
  /** tỉ lệ điểm bắt buộc thấy được với hướng đã chọn (1 = đạt quy chuẩn) */
  coverage: number;
  /** tỉ lệ thấy được với hướng giả định ban đầu */
  coverageBefore: number;
  points: number;
  /** số hướng thử đạt 100% */
  feasible: number;
}

const DEG = Math.PI / 180;
function rotateAim(a: readonly number[], dYaw: number, dPitch: number): [number, number, number] {
  const l = Math.hypot(a[0], a[1], a[2]);
  const th = Math.atan2(a[1], a[0]) + dYaw * DEG;
  const ph = Math.asin(a[2] / l) + dPitch * DEG;
  return [Math.cos(ph) * Math.cos(th), Math.cos(ph) * Math.sin(th), Math.sin(ph)];
}

function coverageOf(sc: Scene, m: MirrorSpec, aim: readonly number[], pts: V3[]): number {
  const rm = resolveMirror(m, sc.eyeCenter, aim as [number, number, number]);
  let ok = 0;
  for (const p of pts) if (seesViaMirror(sc, rm, sc.eyeCenter, p)) ok++;
  return ok / pts.length;
}

/**
 * Tìm hướng gương: thử quay hướng giả định ±range° (ngang, dọc) bước step°. Trong các hướng thấy được 100% vùng bắt buộc,
 * chọn hướng ở GIỮA vùng đạt (tâm khối đạt, lấy hướng đạt gần tâm nhất – bền với sai số chỉnh tay); không hướng nào đạt
 * thì chọn hướng thấy nhiều nhất (báo cáo ghi rõ là KHÔNG ĐẠT – gương giả định quá nhỏ / sai vị trí).
 */
export function calibrateMirror(sc: Scene, m: MirrorSpec, base: readonly number[], range = 30, step = 1): Calibration {
  const pts = requiredField(sc.spec, m);
  const before = coverageOf(sc, m, base, pts);
  const ok: [number, number][] = [];
  let best = { c: -1, y: 0, p: 0 };
  for (let dy = -range; dy <= range; dy += step)
    for (let dp = -range; dp <= range; dp += step) {
      const c = coverageOf(sc, m, rotateAim(base, dy, dp), pts);
      if (c >= 1) ok.push([dy, dp]);
      if (c > best.c + 1e-12 || (Math.abs(c - best.c) < 1e-12 && Math.hypot(dy, dp) < Math.hypot(best.y, best.p))) best = { c, y: dy, p: dp };
    }
  let pick: [number, number] = [best.y, best.p];
  if (ok.length) {
    const cy = ok.reduce((s, q) => s + q[0], 0) / ok.length;
    const cp = ok.reduce((s, q) => s + q[1], 0) / ok.length;
    pick = ok.reduce((a, q) => (Math.hypot(q[0] - cy, q[1] - cp) < Math.hypot(a[0] - cy, a[1] - cp) ? q : a));
  }
  const aim = rotateAim(base, pick[0], pick[1]).map((x) => Math.round(x * 1e4) / 1e4) as [number, number, number];
  return {
    id: m.id,
    cls: m.cls,
    radius: m.shape === "convex" && m.radius ? m.radius.v : null,
    aim,
    dYawDeg: pick[0],
    dPitchDeg: pick[1],
    coverage: ok.length ? 1 : best.c,
    coverageBefore: before,
    points: pts.length,
    feasible: ok.length,
  };
}

/**
 * Bán kính cong được thử theo QCVN 33:2024/BGTVT mục 2.1.3.1–2.1.3.2 (gương phẳng hoặc lồi; lồi thì r không nhỏ hơn
 * 1200 mm với loại II, 300 mm với loại IV và V, 200 mm với loại VI) – từ ít cong tới cong nhất (null = phẳng). Mốc trung
 * gian là bước thử (giả định cách lấy mẫu).
 */
export const RADII: Record<MirrorClass, (number | null)[]> = {
  main: [null, 3, 2, 1.5, 1.2],
  wide: [1.2, 1, 0.8, 0.6, 0.5, 0.4, 0.3],
  close: [1.2, 1, 0.8, 0.6, 0.5, 0.4, 0.3],
  front: [1, 0.8, 0.6, 0.5, 0.4, 0.3, 0.25, 0.2],
};

/**
 * Gương ÍT CONG NHẤT (trong khoảng quy chuẩn cho phép) mà vẫn có hướng chỉnh thấy trọn vùng bắt buộc – "gương yếu nhất còn
 * đạt quy chuẩn" (vùng mù lớn nhất có thể – nghiêng về phía an toàn cho học sinh). Không bán kính nào đạt: lấy kết quả
 * thấy nhiều nhất (báo cáo ghi KHÔNG ĐẠT).
 */
export function calibrateMirrorRadius(sc: Scene, m: MirrorSpec, base: readonly number[], range = 30, step = 1): Calibration {
  let best: Calibration | null = null;
  for (const r of RADII[m.cls]) {
    const mm: MirrorSpec = r === null ? { ...m, shape: "flat", radius: undefined } : { ...m, shape: "convex", radius: { v: r, s: "qcvn33-2024-2132" } };
    const c = calibrateMirror(sc, mm, base, range, step);
    if (c.feasible > 0) return c;
    if (!best || c.coverage > best.coverage) best = c;
  }
  return best!;
}
