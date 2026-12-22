// Chọn hướng đặt máy quay "Toàn cảnh" sao cho không bị khối nhà tiền cảnh che (thuần TS, không ngẫu nhiên).
// Thử các hướng quanh tâm khung hình, đếm số điểm trên đường ngắm (máy → tâm) lọt vào trong một khối nhà (hoặc xe lớn
// đang đứng trong cảnh – xe tải, xe buýt che người phía trước đầu xe) thấp hơn đỉnh khối; chọn hướng ít bị che nhất, hoà thì lấy hướng gần hướng ưu tiên (sau lưng người chơi) nhất.
import type { Scene } from "./types";

/** Vật che thêm (xe lớn đứng trong cảnh): hộp theo mặt bằng, tâm (x, y), dài l theo hướng rot, rộng w, cao h. */
export interface VatChe {
  x: number;
  y: number;
  l: number;
  w: number;
  h: number;
  rot: number;
}

export interface DatMay {
  /** khoảng lùi theo mặt bằng (m) */
  lui: number;
  /** độ cao máy (m) */
  cao: number;
}

/**
 * Tỉ lệ 0..1 khung hình bị nhà che: bắn tia từ máy tới lưới 5×5 điểm mặt đất quanh tâm (bán kính `r` – phần lòng đường
 * cần thấy), đếm tia đi xuyên khối nhà (tia lọt vào khối khi còn thấp hơn mái).
 */
export function doChe(
  scene: Scene,
  tx: number,
  ty: number,
  yaw: number,
  { lui, cao }: DatMay,
  r = 8,
  diem: [number, number][] = [],
  vatChe: VatChe[] = [],
): number {
  const cx = tx - Math.cos(yaw) * lui;
  const cy = ty - Math.sin(yaw) * lui;
  // chỉ xét nhà nằm gần vùng giữa máy và tâm (lọc thô theo vòng tròn bao)
  const R = lui / 2 + r * 1.5 + diem.reduce((m, [x, y]) => Math.max(m, Math.hypot(x - tx, y - ty)), 0);
  const ox = (cx + tx) / 2;
  const oy = (cy + ty) / 2;
  const gan = [...khoiNha(scene), ...vatChe.map(khoi)].filter((b) => Math.hypot(b.x - ox, b.y - oy) <= R + b.rb);
  if (!gan.length) return 0;
  // đích: lưới 5×5 quanh tâm + các điểm chính (xe / người / điểm xung đột) – điểm chính nặng gấp 4
  const dich: [number, number, number][] = [];
  for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) dich.push([tx + (a / 2) * r, ty + (b / 2) * r, 1]);
  for (const [x, y] of diem) dich.push([x, y, 4]);
  let bi = 0;
  let tong = 0;
  for (const [gx, gy, w] of dich) {
    {
      tong += w;
      // bỏ đoạn cuối sát điểm đích (điểm nằm sát chân tường vẫn tính là thấy)
      let che = false;
      for (let k = 0; k < 0.9 && !che; k += 1 / 24) {
        const x = cx + (gx - cx) * k;
        const y = cy + (gy - cy) * k;
        const z = cao * (1 - k);
        for (const o of gan) {
          if (z > o.h) continue;
          const dx = x - o.x;
          const dy = y - o.y;
          if (Math.abs(dx * o.c - dy * o.s) <= o.hl && Math.abs(dx * o.s + dy * o.c) <= o.hw) {
            che = true;
            break;
          }
        }
      }
      if (che) bi += w;
    }
  }
  return bi / tong;
}

interface Khoi {
  x: number;
  y: number;
  c: number;
  s: number;
  hl: number;
  hw: number;
  h: number;
  rb: number;
}
const khoi = (o: VatChe): Khoi => ({
  x: o.x,
  y: o.y,
  c: Math.cos(-o.rot),
  s: Math.sin(-o.rot),
  hl: o.l / 2,
  hw: o.w / 2,
  h: o.h,
  rb: Math.hypot(o.l, o.w) / 2,
});
const khoiCache = new WeakMap<Scene, Khoi[]>();
function khoiNha(scene: Scene): Khoi[] {
  let k = khoiCache.get(scene);
  if (!k) {
    k = scene.objects.filter((o) => o.kind === "building" && o.shape === "box").map((o) => ({ ...khoi(o), h: Math.max(o.h, 3) }));
    khoiCache.set(scene, k);
  }
  return k;
}

const lechGoc = (a: number, b: number) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

/**
 * Hướng máy quay (rad, theo hệ cảnh: 0 = nhìn về phía đông) cho các tâm khung hình đã cho.
 * `uuTien`: hướng mong muốn (thường là hướng đi của người chơi – máy đứng sau lưng).
 */
export function chonHuongMay(scene: Scene, tam: { x: number; y: number; dat: DatMay; diem?: [number, number][]; vatChe?: VatChe[] }[], uuTien: number): number {
  let tot = uuTien;
  let diemTot = Infinity;
  for (let k = 0; k < 24; k++) {
    const yaw = uuTien + (k * Math.PI) / 12;
    const che = tam.reduce((s, t) => s + doChe(scene, t.x, t.y, yaw, t.dat, 8, t.diem, t.vatChe), 0) / Math.max(1, tam.length);
    // làm tròn để hai hướng che gần như nhau thì ưu tiên hướng gần sau lưng
    const d = Math.round(che * 20) / 20 + lechGoc(yaw, uuTien) * 0.01;
    if (d < diemTot) {
      diemTot = d;
      tot = yaw;
    }
  }
  return tot;
}

type Diem3 = readonly [number, number, number];

/**
 * Hệ số lùi máy (1 = giữ nguyên, tối đa `toiDa`) để mọi `diem` nằm trong phần khung KHÔNG bị nút / thanh thời gian che. Máy lùi thẳng ra xa
 * điểm nhìn, giữ nguyên hướng nhìn. Toạ độ three.js (y lên trên). `le` = mép bị che theo tỉ lệ 0..1 của khung.
 */
export function heSoLui(
  may: Diem3,
  nhin: Diem3,
  fov: number,
  tiLe: number,
  diem: readonly Diem3[],
  le: { tren: number; duoi: number; ngang: number },
  toiDa = 1.8,
): number {
  const f: Diem3 = [nhin[0] - may[0], nhin[1] - may[1], nhin[2] - may[2]];
  const xa = Math.hypot(...f);
  const ngang = Math.hypot(f[0], f[2]);
  if (xa < 1e-6 || ngang < 1e-6) return 1;
  const n: Diem3 = [f[0] / xa, f[1] / xa, f[2] / xa];
  // phải = n × (0,1,0); lên = phải × n
  const p: Diem3 = [-f[2] / ngang, 0, f[0] / ngang];
  const u: Diem3 = [p[1] * n[2] - p[2] * n[1], p[2] * n[0] - p[0] * n[2], p[0] * n[1] - p[1] * n[0]];
  const tan = Math.tan((fov * Math.PI) / 360);
  const cham = (a: Diem3, b: Diem3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  let k = 1;
  for (const d of diem) {
    const v: Diem3 = [d[0] - nhin[0], d[1] - nhin[1], d[2] - nhin[2]];
    const x = Math.abs(cham(v, p));
    const y = cham(v, u);
    const z = cham(v, n);
    // cần: x ≤ gx·(kx·xa + z), và y nằm giữa mép dưới / mép trên ở cùng độ sâu đó
    const gx = tan * tiLe * (1 - 2 * le.ngang);
    const gy = tan * (y >= 0 ? 1 - 2 * le.tren : 1 - 2 * le.duoi);
    k = Math.max(k, (x / gx - z) / xa, (Math.abs(y) / gy - z) / xa);
  }
  return Math.min(toiDa, k);
}
