// Hình hộp có hướng (OBB) 2D trên mặt đường + kiểm tra giao nhau bằng định lý trục phân tách (SAT).
// Dùng để: kiểm tra bất biến "không chồng xe", va chạm của xe người chơi (GĐ3), hiển thị phát lại (GĐ5).

export interface Obb {
  /** Tâm hộp. */
  cx: number;
  cy: number;
  /** Hướng trục dọc (đơn vị). */
  fx: number;
  fy: number;
  /** Nửa chiều dài, nửa chiều rộng. */
  hl: number;
  hw: number;
}

export function makeObb(): Obb {
  return { cx: 0, cy: 0, fx: 1, fy: 0, hl: 0.5, hw: 0.5 };
}

export function setObb(o: Obb, cx: number, cy: number, theta: number, hl: number, hw: number): Obb {
  o.cx = cx;
  o.cy = cy;
  o.fx = Math.cos(theta);
  o.fy = Math.sin(theta);
  o.hl = hl;
  o.hw = hw;
  return o;
}

/** 4 góc của hộp, ghi nối tiếp vào out (x0, y0, x1, y1, …) bắt đầu từ vị trí offset. */
export function obbCorners(o: Obb, out: number[], offset = 0): void {
  // trục ngang (bên phải) = (fy, −fx)
  const ax = o.fx * o.hl;
  const ay = o.fy * o.hl;
  const bx = o.fy * o.hw;
  const by = -o.fx * o.hw;
  out[offset] = o.cx + ax + bx;
  out[offset + 1] = o.cy + ay + by;
  out[offset + 2] = o.cx + ax - bx;
  out[offset + 3] = o.cy + ay - by;
  out[offset + 4] = o.cx - ax - bx;
  out[offset + 5] = o.cy - ay - by;
  out[offset + 6] = o.cx - ax + bx;
  out[offset + 7] = o.cy - ay + by;
}

function separatedOn(axisX: number, axisY: number, a: Obb, b: Obb, dx: number, dy: number, margin: number): boolean {
  const ra = a.hl * Math.abs(a.fx * axisX + a.fy * axisY) + a.hw * Math.abs(a.fy * axisX - a.fx * axisY);
  const rb = b.hl * Math.abs(b.fx * axisX + b.fy * axisY) + b.hw * Math.abs(b.fy * axisX - b.fx * axisY);
  return Math.abs(dx * axisX + dy * axisY) >= ra + rb + margin;
}

/** Hai hộp có phần trong chung không (chạm mép không tính là giao). margin > 0: nới rộng mỗi hộp. */
export function obbOverlap(a: Obb, b: Obb, margin = 0): boolean {
  const dx = b.cx - a.cx;
  const dy = b.cy - a.cy;
  if (separatedOn(a.fx, a.fy, a, b, dx, dy, margin)) return false;
  if (separatedOn(a.fy, -a.fx, a, b, dx, dy, margin)) return false;
  if (separatedOn(b.fx, b.fy, a, b, dx, dy, margin)) return false;
  if (separatedOn(b.fy, -b.fx, a, b, dx, dy, margin)) return false;
  return true;
}

/** Bán kính đường tròn bao hộp (để lọc nhanh các cặp ở xa). */
export function obbRadius(o: Obb): number {
  return Math.hypot(o.hl, o.hw);
}
