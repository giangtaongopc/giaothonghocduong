// VÙNG QUÉT KHI XE RẼ (đặc tả Doc/promptvungmumoi.md mục 5 – "vùng thứ 4" theo khuyến cáo): thân xe đi qua những chỗ
// mà đầu xe KHÔNG đi qua. TypeScript thuần, dùng chung thông số specs.ts.
//   - Xe thân liền: mô hình xe đạp động học – tâm cầu sau đi theo quỹ đạo (thẳng → cung tròn → thẳng), thân xe theo hướng.
//   - Đầu kéo + sơ mi rơ moóc: chốt kéo trên đầu kéo, trục rơ moóc "đuổi theo" chốt kéo (đường đuổi – tractrix) nên rơ moóc
//     cắt vào phía trong cua.
//   - Vùng quét = (mọi ô thân xe từng phủ) − (hành lang rộng bằng thân xe dọc theo đường đi của tâm cản trước).
//     Phía TRONG cua: ô gần tâm quay hơn bán kính quỹ đạo tâm cản trước; còn lại là phía NGOÀI cua.
// Bán kính quay = bán kính nhỏ nhất theo góc lái tối đa (R = chiều dài cơ sở / tan(góc lái)) – trường hợp quét nhiều nhất.

import type { VehicleSpec } from "./specs";

export type Maneuver = "re-phai" | "quay-dau";
type Pt = { x: number; y: number };

export interface SweepResult {
  maneuver: Maneuver;
  radius: number;
  cell: number;
  x0: number;
  y0: number;
  nx: number;
  ny: number;
  /** 0 ngoài · 1 hành lang đầu xe · 2 quét phía trong cua · 3 quét phía ngoài cua */
  cells: Uint8Array;
  inner: number;
  outer: number;
  /** độ sâu lớn nhất thân xe cắt vào phía trong / văng ra phía ngoài, tính từ mép hành lang của đầu xe (m) */
  innerDepth: number;
  outerDepth: number;
  /** khung thân xe ở vài thời điểm (để vẽ hoạt cảnh / hình) */
  frames: Pt[][];
  /** đường đi tâm cản trước */
  frontPath: Pt[];
  center: Pt;
}

export function minTurnRadius(spec: VehicleSpec): number {
  const k = spec.kinematics;
  return k.wheelbase.v / Math.tan((k.maxSteerDeg.v * Math.PI) / 180);
}

const rect = (cx: number, cy: number, h: number, front: number, back: number, halfW: number): Pt[] => {
  const c = Math.cos(h);
  const s = Math.sin(h);
  const P = (a: number, b: number) => ({ x: cx + a * c - b * s, y: cy + a * s + b * c });
  return [P(front, -halfW), P(front, halfW), P(back, halfW), P(back, -halfW)];
};

function inQuad(q: Pt[], x: number, y: number): boolean {
  let sign = 0;
  for (let i = 0; i < 4; i++) {
    const a = q[i];
    const b = q[(i + 1) % 4];
    const cr = (b.x - a.x) * (y - a.y) - (b.y - a.y) * (x - a.x);
    // điểm nằm đúng trên cạnh (sai số làm tròn ~1e-16) luôn tính là TRONG – tránh ô biên lúc trong lúc ngoài
    if (Math.abs(cr) > 1e-9) {
      const sg = Math.sign(cr);
      if (sign === 0) sign = sg;
      else if (sg !== sign) return false;
    }
  }
  return true;
}

/**
 * Mô phỏng một lần rẽ. Toạ độ thế giới: xe đi theo +y, rẽ phải = quay về +x (tâm quay ở bên phải), quay đầu = rẽ trái 180°.
 * Tâm cầu sau bắt đầu ở (0, 0).
 */
export function sweep(spec: VehicleSpec, maneuver: Maneuver, opt: { cell?: number; radius?: number; ds?: number } = {}): SweepResult {
  const k = spec.kinematics;
  const cell = opt.cell ?? 0.1;
  const ds = opt.ds ?? 0.05;
  const R = opt.radius ?? minTurnRadius(spec);
  const W = spec.dims.width.v;
  const fo = k.frontOverhang.v;
  const wb = k.wheelbase.v;
  const ro = k.rearOverhang.v;
  const dir = maneuver === "re-phai" ? -1 : 1; // −1: quay theo chiều kim đồng hồ (sang phải)
  const angle = maneuver === "re-phai" ? Math.PI / 2 : Math.PI;
  const lead = 4 + spec.dims.length.v;
  const tail = 6 + spec.dims.length.v;
  const center: Pt = { x: -dir * R, y: lead };

  // quỹ đạo tâm cầu sau: thẳng lead m → cung tròn → thẳng tail m
  const poses: { x: number; y: number; h: number }[] = [];
  for (let s = 0; s <= lead; s += ds) poses.push({ x: 0, y: s, h: Math.PI / 2 });
  const arcLen = R * angle;
  for (let s = ds; s <= arcLen; s += ds) {
    const a = s / R;
    const h = Math.PI / 2 + dir * a;
    // điểm trên cung: tâm + R·(hướng vuông góc)
    poses.push({ x: center.x + dir * R * Math.cos(dir * a), y: center.y + R * Math.sin(a), h });
  }
  const last = poses[poses.length - 1];
  const hEnd = Math.PI / 2 + dir * angle;
  for (let s = ds; s <= tail; s += ds) poses.push({ x: last.x + Math.cos(hEnd) * s, y: last.y + Math.sin(hEnd) * s, h: hEnd });

  // thân xe theo từng tư thế
  const bodies: Pt[][][] = [];
  const frontPath: Pt[] = [];
  let trailerAxle: Pt | null = null;
  const kingOff = k.kingpinBack ? k.kingpinBack.v - (fo + wb) : 0; // chốt kéo sau cầu sau bao nhiêu
  const L2 = k.kingpinToTrailerAxle?.v ?? 0;
  for (const p of poses) {
    const c = Math.cos(p.h);
    const s = Math.sin(p.h);
    frontPath.push({ x: p.x + c * (wb + fo), y: p.y + s * (wb + fo) });
    if (spec.articulated && k.trailerLength) {
      const tractor = rect(p.x, p.y, p.h, wb + fo, -ro, W / 2);
      const K = { x: p.x - c * kingOff, y: p.y - s * kingOff };
      const prev: Pt = trailerAxle ?? { x: K.x - c * L2, y: K.y - s * L2 };
      // trục rơ moóc đuổi theo chốt kéo, giữ khoảng cách L2
      const dx: number = K.x - prev.x;
      const dy: number = K.y - prev.y;
      const d: number = Math.hypot(dx, dy) || 1;
      const axle: Pt = { x: K.x - (dx / d) * L2, y: K.y - (dy / d) * L2 };
      trailerAxle = axle;
      const psi = Math.atan2(K.y - axle.y, K.x - axle.x);
      // GIẢ ĐỊNH như scene.ts: đầu thùng rơ moóc nhô 1,2 m trước chốt kéo
      const trailer = rect(K.x, K.y, psi, 1.2, -(k.trailerLength.v - 1.2), W / 2);
      bodies.push([tractor, trailer]);
    } else {
      bodies.push([rect(p.x, p.y, p.h, wb + fo, -ro, W / 2)]);
    }
  }

  // lưới bao quanh
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const b of bodies)
    for (const q of b)
      for (const v of q) {
        minX = Math.min(minX, v.x);
        maxX = Math.max(maxX, v.x);
        minY = Math.min(minY, v.y);
        maxY = Math.max(maxY, v.y);
      }
  const x0 = Math.floor((minX - 1) / cell) * cell;
  const y0 = Math.floor((minY - 1) / cell) * cell;
  const nx = Math.ceil((maxX + 1 - x0) / cell);
  const ny = Math.ceil((maxY + 1 - y0) / cell);
  const cells = new Uint8Array(nx * ny);

  // hành lang của đầu xe: các ô cách đường đi tâm cản trước ≤ nửa bề rộng xe
  const r2 = (W / 2) ** 2;
  for (let i = 0; i < frontPath.length; i += 2) {
    const f = frontPath[i];
    const ia = Math.max(0, Math.floor((f.x - W / 2 - x0) / cell));
    const ib = Math.min(nx - 1, Math.floor((f.x + W / 2 - x0) / cell));
    const ja = Math.max(0, Math.floor((f.y - W / 2 - y0) / cell));
    const jb = Math.min(ny - 1, Math.floor((f.y + W / 2 - y0) / cell));
    for (let j = ja; j <= jb; j++)
      for (let ii = ia; ii <= ib; ii++) {
        const cx = x0 + (ii + 0.5) * cell;
        const cy = y0 + (j + 0.5) * cell;
        if ((cx - f.x) ** 2 + (cy - f.y) ** 2 <= r2) cells[j * nx + ii] = 1;
      }
  }
  // phần thân xe lúc bắt đầu cũng không tính (đặc tả 5: "trừ phần thân lúc đầu")
  const fill = (q: Pt[], val: number, onlyEmpty: boolean, classify?: (cx: number, cy: number) => number) => {
    const xs = q.map((v) => v.x);
    const ys = q.map((v) => v.y);
    const ia = Math.max(0, Math.floor((Math.min(...xs) - x0) / cell));
    const ib = Math.min(nx - 1, Math.floor((Math.max(...xs) - x0) / cell));
    const ja = Math.max(0, Math.floor((Math.min(...ys) - y0) / cell));
    const jb = Math.min(ny - 1, Math.floor((Math.max(...ys) - y0) / cell));
    for (let j = ja; j <= jb; j++)
      for (let ii = ia; ii <= ib; ii++) {
        const idx = j * nx + ii;
        if (onlyEmpty && cells[idx]) continue;
        const cx = x0 + (ii + 0.5) * cell;
        const cy = y0 + (j + 0.5) * cell;
        if (inQuad(q, cx, cy)) cells[idx] = classify ? classify(cx, cy) : val;
      }
  };
  for (const q of bodies[0]) fill(q, 1, false);
  // phía trong / ngoài cua: ô nằm bên nào của đường đi tâm cản trước (điểm gần nhất). Rẽ phải: trong = bên phải;
  // quay đầu (rẽ trái): trong = bên trái.
  const path = frontPath.filter((_, i) => i % 4 === 0);
  let innerDepth = 0;
  let outerDepth = 0;
  const side = (cx: number, cy: number) => {
    let best = Infinity;
    let bi = 0;
    for (let i = 0; i < path.length; i++) {
      const d = (path[i].x - cx) ** 2 + (path[i].y - cy) ** 2;
      if (d < best) {
        best = d;
        bi = i;
      }
    }
    const a = path[Math.max(0, bi - 1)];
    const b = path[Math.min(path.length - 1, bi + 1)];
    const cr = (b.x - a.x) * (cy - path[bi].y) - (b.y - a.y) * (cx - path[bi].x); // > 0: bên trái đường đi
    const left = cr > 0;
    const inner = maneuver === "re-phai" ? !left : left;
    const depth = Math.sqrt(best) - W / 2;
    if (inner) innerDepth = Math.max(innerDepth, depth);
    else outerDepth = Math.max(outerDepth, depth);
    return inner ? 2 : 3;
  };
  // thân xe phủ ô nào ngoài hành lang → vùng quét (trong / ngoài cua)
  for (const b of bodies) for (const q of b) fill(q, 0, true, side);
  let inner = 0;
  let outer = 0;
  for (const c of cells) {
    if (c === 2) inner++;
    if (c === 3) outer++;
  }
  const step = Math.max(1, Math.floor(bodies.length / 8));
  return {
    maneuver,
    radius: R,
    cell,
    x0,
    y0,
    nx,
    ny,
    cells,
    inner: inner * cell * cell,
    outer: outer * cell * cell,
    innerDepth,
    outerDepth,
    frames: bodies.filter((_, i) => i % step === 0).flat(),
    frontPath,
    center,
  };
}

/** SVG vùng quét: hành lang đầu xe xám nhạt, quét phía trong cua cam + chấm, phía ngoài cua tím + gạch. */
export function sweepSvg(r: SweepResult, title: string, px = 10): string {
  const W = r.nx * r.cell * px;
  const H = r.ny * r.cell * px;
  const cw = r.cell * px;
  const col = ["", "#ECEAE3", "url(#trong)", "url(#ngoai)"];
  const parts: string[] = [];
  for (let j = 0; j < r.ny; j++) {
    const y = (r.ny - 1 - j) * cw;
    let i = 0;
    while (i < r.nx) {
      const s = r.cells[j * r.nx + i];
      let k = i + 1;
      while (k < r.nx && r.cells[j * r.nx + k] === s) k++;
      if (s)
        parts.push(
          `<rect x="${(i * cw).toFixed(1)}" y="${y.toFixed(1)}" width="${((k - i) * cw + 0.3).toFixed(1)}" height="${(cw + 0.3).toFixed(1)}" fill="${col[s]}"/>`,
        );
      i = k;
    }
  }
  const X = (x: number) => ((x - r.x0) * px).toFixed(1);
  const Y = (y: number) => (H - (y - r.y0) * px).toFixed(1);
  const frames = r.frames.map(
    (q) => `<polygon points="${q.map((v) => `${X(v.x)},${Y(v.y)}`).join(" ")}" fill="none" stroke="#1F2A44" stroke-width="1" opacity="0.55"/>`,
  );
  const path = `<polyline points="${r.frontPath
    .filter((_, i) => i % 4 === 0)
    .map((v) => `${X(v.x)},${Y(v.y)}`)
    .join(" ")}" fill="none" stroke="#1E6FD9" stroke-width="2" stroke-dasharray="6 4"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W.toFixed(0)} ${(H + 26).toFixed(0)}" width="${W.toFixed(0)}" height="${(H + 26).toFixed(0)}">
<defs><pattern id="trong" width="6" height="6" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#FDBA74"/><circle cx="3" cy="3" r="1.2" fill="#C2410C"/></pattern>
<pattern id="ngoai" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="6" height="6" fill="#D8B4FE"/><line x1="0" y1="0" x2="0" y2="6" stroke="#7E22CE" stroke-width="2"/></pattern></defs>
<rect width="${W}" height="${H}" fill="#fff" stroke="#ccc"/>${parts.join("")}${frames.join("")}${path}
<text x="${W / 2}" y="${H + 18}" text-anchor="middle" font-family="system-ui" font-size="13" font-weight="700" fill="#1F2A44">${title}</text></svg>`;
}
