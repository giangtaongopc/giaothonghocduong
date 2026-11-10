// TRUY VẤN TẦM NHÌN TỪNG ĐIỂM (GĐ4 – dùng thời gian thực ở chế độ lái 3D, màn chơi, thuật toán A): cùng cảnh hình học,
// cùng phép thử che khuất như bản đồ tính sẵn (trace.ts) – chỉ đổi chiều dò tia cho từng điểm:
//   - Nhìn trực tiếp: directSees (dò ngược, giống hệt trace.ts).
//   - Gương phẳng: phương pháp ẢNH ẢO – lấy đối xứng điểm qua mặt gương, đường mắt → ảnh ảo cắt mặt gương ở đâu thì đó
//     là điểm phản xạ (nếu nằm trong mặt gương).
//   - Gương cầu lồi: lặp tìm điểm phản xạ m trên mặt cầu – pháp tuyến tại m là phân giác của (m → mắt) và (m → vật).
//   - Camera: điểm nằm trong hình chóp góc nhìn và không bị chắn.
// Đồng nhất 2D–3D (đặc tả 8.7): test so 1.000 điểm ngẫu nhiên giữa bản đồ và hàm này.

import { add, blocked, dot, exitsThroughGlass, mul, norm, rayBox, sub, type ResolvedMirror, type Scene, type V3 } from "./scene";
import { directSees } from "./trace";

export type QueryChannel = "direct" | "camera" | string; // string = mã gương

export interface QueryOptions {
  /** gương được dùng (mã trong specs). Mặc định: mọi gương. */
  mirrors?: readonly string[];
  camera?: boolean;
  /** chỉ thử tâm vùng mắt (nhanh – thời gian thực); mặc định dùng đủ các điểm vùng mắt như bản đồ */
  eyeCenterOnly?: boolean;
}

/** Điểm P (khung xe [u, v, z]) có nằm trong thân xe không (đầu kéo, cabin, thùng / rơ moóc). */
export function insideBody(sc: Scene, P: V3): boolean {
  for (const b of sc.occluders) {
    const h = rayBox(P, [0, 0, 1], b);
    if (h && h[0] <= 0 && h[1] >= 0) return true;
  }
  return false;
}

/** Điểm phản xạ trên gương (nếu có) để mắt e thấy P; null nếu P không hiện trong gương. */
export function mirrorReflectPoint(m: ResolvedMirror, e: V3, P: V3): V3 | null {
  if (!m.sphere) {
    // ảnh ảo của P qua mặt phẳng gương
    const Pimg = sub(P, mul(m.normal, 2 * dot(sub(P, m.center), m.normal)));
    // P phải ở phía trước mặt gương (cùng phía với mắt)
    if (dot(sub(P, m.center), m.normal) <= 0 || dot(sub(e, m.center), m.normal) <= 0) return null;
    const d = sub(Pimg, e);
    const denom = dot(d, m.normal);
    if (Math.abs(denom) < 1e-12) return null;
    const t = dot(sub(m.center, e), m.normal) / denom;
    if (t <= 0 || t >= 1) return null;
    const hit = add(e, mul(d, t));
    const rel = sub(hit, m.center);
    return Math.abs(dot(rel, m.t1)) <= m.half[0] && Math.abs(dot(rel, m.t2)) <= m.half[1] ? hit : null;
  }
  const { c, r } = m.sphere;
  let n = m.normal;
  for (let i = 0; i < 40; i++) {
    const pt = add(c, mul(n, r));
    const n2 = norm(add(norm(sub(e, pt)), norm(sub(P, pt))));
    if (Math.abs(n2[0] - n[0]) + Math.abs(n2[1] - n[1]) + Math.abs(n2[2] - n[2]) < 1e-10) {
      n = n2;
      break;
    }
    n = n2;
  }
  const pt = add(c, mul(n, r));
  // trong viền gương: chiếu lên mặt phẳng tiếp xúc tại tâm gương
  const q = sub(pt, m.center);
  const s = dot(q, m.t1) / m.half[0];
  const t = dot(q, m.t2) / m.half[1];
  if (Math.abs(s) > 1 || Math.abs(t) > 1) return null;
  // nghiệm phải là phản xạ thật (P và mắt cùng phía ngoài mặt cầu)
  if (dot(sub(e, pt), n) <= 0 || dot(sub(P, pt), n) <= 0) return null;
  return pt;
}

/** Mắt e thấy P qua gương m không: tia mắt → gương ra qua ô kính, gương → P không bị chắn. */
export function seesViaMirror(sc: Scene, m: ResolvedMirror, e: V3, P: V3): boolean {
  const pt = mirrorReflectPoint(m, e, P);
  if (!pt) return false;
  const D = sub(pt, e);
  const dist = Math.hypot(...D);
  const d: V3 = [D[0] / dist, D[1] / dist, D[2] / dist];
  const h = Math.hypot(d[0], d[1]);
  if (h > 1e-9 && Math.acos(Math.max(-1, Math.min(1, d[1] / h))) > sc.maxYaw) return false;
  const tExit = exitsThroughGlass(sc, e, d);
  if (tExit === null || blocked(sc, e, d, tExit + 1e-6, dist - 1e-6, true)) return false;
  const R = sub(P, pt);
  const L = Math.hypot(...R);
  return !blocked(sc, pt, [R[0] / L, R[1] / L, R[2] / L], 1e-6, L - 1e-6);
}

export function seesViaCamera(sc: Scene, P: V3): boolean {
  const c = sc.camera;
  const D = sub(P, c.pos);
  const L = Math.hypot(...D);
  const d: V3 = [D[0] / L, D[1] / L, D[2] / L];
  let right: V3 = norm([c.dir[1], -c.dir[0], 0]);
  if (Math.hypot(...right) < 1e-6) right = [1, 0, 0];
  const up: V3 = norm([right[1] * c.dir[2] - right[2] * c.dir[1], right[2] * c.dir[0] - right[0] * c.dir[2], right[0] * c.dir[1] - right[1] * c.dir[0]]);
  const f = dot(d, c.dir);
  if (f <= 0) return false;
  if (Math.abs(dot(d, right) / f) > Math.tan(c.hFov / 2) || Math.abs(dot(d, up) / f) > Math.tan(c.vFov / 2)) return false;
  return !blocked(sc, c.pos, d, 1e-6, L - 1e-6);
}

/** Kênh đầu tiên thấy P (trực tiếp → từng gương → camera), null nếu không thấy. */
export function pointVisibility(sc: Scene, P: V3, opt: QueryOptions = {}): QueryChannel | null {
  return pointChannels(sc, P, opt, true)[0] ?? null;
}

/** Mọi kênh thấy P (một điểm có thể vừa ở gương chính vừa ở gương cầu lồi). */
export function pointChannels(sc: Scene, P: V3, opt: QueryOptions = {}, firstOnly = false): QueryChannel[] {
  if (insideBody(sc, P)) return [];
  const eyes = opt.eyeCenterOnly ? [sc.eyeCenter] : sc.eyes;
  const out: QueryChannel[] = [];
  if (eyes.some((e) => directSees(sc, e, P))) {
    out.push("direct");
    if (firstOnly) return out;
  }
  for (const m of sc.mirrors) {
    if (opt.mirrors && !opt.mirrors.includes(m.id)) continue;
    if (eyes.some((e) => seesViaMirror(sc, m, e, P))) {
      out.push(m.id);
      if (firstOnly) return out;
    }
  }
  if (opt.camera && seesViaCamera(sc, P)) out.push("camera");
  return out;
}
