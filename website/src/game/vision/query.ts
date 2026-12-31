// TRUY VẤN TẦM NHÌN TỪNG ĐIỂM (GĐ4 – dùng thời gian thực ở chế độ lái 3D, màn chơi, thuật toán A): cùng cảnh hình học,
// cùng phép thử che khuất như bản đồ tính sẵn (trace.ts) – chỉ đổi chiều dò tia cho từng điểm:
//   - Nhìn trực tiếp: directSees (dò ngược, giống hệt trace.ts).
//   - Gương phẳng: phương pháp ẢNH ẢO – lấy đối xứng điểm qua mặt gương, đường mắt → ảnh ảo cắt mặt gương ở đâu thì đó
//     là điểm phản xạ (nếu nằm trong mặt gương).
//   - Gương cầu lồi: lặp tìm điểm phản xạ m trên mặt cầu – pháp tuyến tại m là phân giác của (m → mắt) và (m → vật).
//   - Camera: điểm nằm trong hình chóp góc nhìn và không bị chắn.
// Đồng nhất 2D–3D (đặc tả 8.7): test so 1.000 điểm ngẫu nhiên giữa bản đồ và hàm này.

import { add, blocked, dot, exitsThroughGlass, mirrorPoint, mul, norm, rayBox, sub, type ResolvedMirror, type Scene, type V3 } from "./scene";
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
  // GƯƠNG LỒI: tìm (s, t) trên mặt gương sao cho tia mắt → điểm gương, phản xạ, đi qua P. (Bản cũ lặp "pháp tuyến = phân
  // giác" không hội tụ khi đường nhìn dốc – trả null dù gương thấy P: sửa 11/11/2026.) Dò thô lưới 13×13 rồi tinh chỉnh
  // bằng tìm kiếm mẫu (bước co dần); nhận nghiệm khi tia phản xạ cách P < 1 mm.
  // Hai vòng lặp dưới chạy hàng trăm lần mỗi điểm → tính bằng số rời, không tạo mảng tạm (cùng công thức với mirrorPoint / reflect).
  const { c, r } = m.sphere;
  const [cx, cy, cz] = c;
  const [ex, ey, ez] = e;
  const [Px, Py, Pz] = P;
  const miss = (s: number, t: number) => {
    const a = s * m.half[0];
    const b = t * m.half[1];
    let nx = m.center[0] + m.t1[0] * a + m.t2[0] * b - cx;
    let ny = m.center[1] + m.t1[1] * a + m.t2[1] * b - cy;
    let nz = m.center[2] + m.t1[2] * a + m.t2[2] * b - cz;
    let l = Math.sqrt(nx * nx + ny * ny + nz * nz) || 1;
    nx /= l;
    ny /= l;
    nz /= l;
    const px = cx + nx * r;
    const py = cy + ny * r;
    const pz = cz + nz * r;
    let dx = px - ex;
    let dy = py - ey;
    let dz = pz - ez;
    l = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1;
    dx /= l;
    dy /= l;
    dz /= l;
    const k = 2 * (dx * nx + dy * ny + dz * nz);
    const rx = dx - nx * k;
    const ry = dy - ny * k;
    const rz = dz - nz * k;
    const wx = Px - px;
    const wy = Py - py;
    const wz = Pz - pz;
    const along = wx * rx + wy * ry + wz * rz;
    if (along <= 0) return Infinity;
    const qx = wx - rx * along;
    const qy = wy - ry * along;
    const qz = wz - rz * along;
    return Math.sqrt(qx * qx + qy * qy + qz * qz);
  };
  // ĐƯỜNG NHANH: lặp "pháp tuyến = phân giác" CÓ GIẢM CHẤN (đi nửa đường mỗi bước) – hội tụ cả khi đường nhìn dốc
  {
    let [nx, ny, nz] = m.normal;
    for (let i = 0; i < 80; i++) {
      const x = cx + nx * r;
      const y = cy + ny * r;
      const z = cz + nz * r;
      const ax = ex - x;
      const ay = ey - y;
      const az = ez - z;
      const la = Math.sqrt(ax * ax + ay * ay + az * az) || 1;
      const bx = Px - x;
      const by = Py - y;
      const bz = Pz - z;
      const lb = Math.sqrt(bx * bx + by * by + bz * bz) || 1;
      const hx = ax / la + bx / lb;
      const hy = ay / la + by / lb;
      const hz = az / la + bz / lb;
      const lh = Math.sqrt(hx * hx + hy * hy + hz * hz) || 1;
      const gx = nx + hx / lh;
      const gy = ny + hy / lh;
      const gz = nz + hz / lh;
      const lg = Math.sqrt(gx * gx + gy * gy + gz * gz) || 1;
      const dn = Math.abs(gx / lg - nx) + Math.abs(gy / lg - ny) + Math.abs(gz / lg - nz);
      nx = gx / lg;
      ny = gy / lg;
      nz = gz / lg;
      if (dn < 1e-12) break;
    }
    const n: V3 = [nx, ny, nz];
    const pt = add(c, mul(n, r));
    // ngược của mirrorPoint: chiếu từ tâm cầu lên mặt phẳng tiếp xúc tại tâm gương
    const cos0 = dot(n, m.normal);
    if (cos0 <= 1e-6) return null;
    const x = add(c, mul(n, r / cos0));
    const q = sub(x, m.center);
    const s0 = dot(q, m.t1) / m.half[0];
    const t0 = dot(q, m.t2) / m.half[1];
    if (Math.abs(s0) <= 1 && Math.abs(t0) <= 1 && miss(s0, t0) < 1e-3) {
      if (dot(sub(e, pt), n) <= 0 || dot(sub(P, pt), n) <= 0) return null;
      return pt;
    }
    // nghiệm của mặt cầu nằm ngoài viền gương → P không hiện trong gương (không cần dò lưới)
    if (miss(Math.max(-1, Math.min(1, s0)), Math.max(-1, Math.min(1, t0))) > 0.5 && (Math.abs(s0) > 1.5 || Math.abs(t0) > 1.5)) return null;
  }
  // ĐƯỜNG DỰ PHÒNG: dò lưới rồi tinh chỉnh
  let bs = 0;
  let bt = 0;
  let best = Infinity;
  const N = 12;
  for (let i = 0; i <= N; i++)
    for (let j = 0; j <= N; j++) {
      const s = -1 + (2 * i) / N;
      const t = -1 + (2 * j) / N;
      const f = miss(s, t);
      if (f < best) [best, bs, bt] = [f, s, t];
    }
  for (let step = 2 / N; step > 1e-7;) {
    let moved = false;
    for (const [ds, dt] of [
      [step, 0],
      [-step, 0],
      [0, step],
      [0, -step],
      [step, step],
      [-step, -step],
      [step, -step],
      [-step, step],
    ]) {
      const s = Math.max(-1, Math.min(1, bs + ds));
      const t = Math.max(-1, Math.min(1, bt + dt));
      const f = miss(s, t);
      if (f < best) {
        [best, bs, bt] = [f, s, t];
        moved = true;
      }
    }
    if (!moved) step /= 2;
  }
  if (best > 1e-3) return null; // điểm phản xạ nằm ngoài viền gương
  const pt = mirrorPoint(m, bs, bt);
  // nghiệm phải là phản xạ thật (mắt và P cùng phía ngoài mặt gương)
  if (dot(sub(e, pt.p), pt.n) <= 0 || dot(sub(P, pt.p), pt.n) <= 0) return null;
  return pt.p;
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
