// Khung nhìn của hình 2D (thuần TS, không ngẫu nhiên): xe / người của Bạn LUÔN nằm trong phần nhìn thấy, theo đúng tỉ lệ khung thật
// (điện thoại dọc gần vuông, máy tính 16:9) và chừa phần bị thanh thời gian / nút đè lên. Xe khác vào khung dần theo khoảng cách
// (không nhảy khung): xe còn ở xa hàng chục mét thì chưa kéo khung đi – trước đây khung lấy trung điểm hai xe nên chỉ thấy bãi cỏ (BM044).
import { hienXe, poseOf, quanSat } from "./engine";
import type { Scene, VariantId, Vocab } from "./types";

export interface Khung2D {
  /** góc trên trái theo toạ độ SVG (x, −y) */
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Mép khung bị che (tỉ lệ 0..1 chiều cao): hàng nút phía trên, thanh thời gian phía dưới. */
export interface LeKhung {
  tren: number;
  duoi: number;
}

const GAN = 32; // m: trong khoảng này xe khác được đưa trọn vào khung
const XA = 50; // m: xa hơn thì chưa tính
const RONG_MIN = 30;
const CAO_MIN = 20;

const muot = (a: number, b: number, x: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

/** Hộp cần thấy lúc t, tính theo độ lệch so với điểm bám (xe bạn): [trái, dưới, phải, trên]. */
function hopCanThay(scene: Scene, vocab: Vocab, variant: VariantId, t: number): { x: number; y: number; hop: [number, number, number, number] } {
  const ban = scene.actors.find((a) => a.role === "player") ?? scene.actors[0];
  const nua = (type: string) => (vocab.vehicles[type]?.L ?? 2) / 2;
  let p = poseOf(scene, variant, ban, t);
  let leBan = nua(ban.type) + 3;
  // mở đầu bám theo xe khác (vd. xe buýt vào bến) rồi trượt về bạn, giống góc Toàn cảnh 3D
  const theo = scene.camera?.theo;
  const xeTheo = theo && scene.actors.find((a) => a.id === theo.id);
  if (theo && xeTheo && t < theo.den + 0.75) {
    const q = poseOf(scene, variant, xeTheo, t);
    const k = muot(theo.den - 0.75, theo.den + 0.75, t);
    leBan = nua(xeTheo.type) + 3 + (leBan - nua(xeTheo.type) - 3) * k;
    p = { ...p, x: q.x + (p.x - q.x) * k, y: q.y + (p.y - q.y) * k };
  }
  let [x0, y0, x1, y1] = [p.x - leBan, p.y - leBan, p.x + leBan, p.y + leBan];
  const them = (x: number, y: number, r: number, gan = GAN, xa = XA) => {
    const k = 1 - muot(gan, xa, Math.hypot(x - p.x, y - p.y));
    if (k <= 0) return;
    const cx = p.x + (x - p.x) * k;
    const cy = p.y + (y - p.y) * k;
    const rk = r * k;
    x0 = Math.min(x0, cx - rk);
    y0 = Math.min(y0, cy - rk);
    x1 = Math.max(x1, cx + rk);
    y1 = Math.max(y1, cy + rk);
  };
  const nhin = new Set([...quanSat(scene), ...(scene.camera?.om ?? [])]);
  for (const a of scene.actors) {
    if (a.id === ban.id || (a.role === "traffic" && !nhin.has(a.id)) || !hienXe(scene, variant, a, t)) continue;
    const q = poseOf(scene, variant, a, t);
    them(q.x, q.y, nua(a.type) + 1.5);
  }
  if (scene.conflict) them(scene.conflict.x, scene.conflict.y, 3, 18, 34);
  for (const d of scene.camera?.diem ?? []) them(d[0], d[1], 3, 18, 34);
  // cột đèn của hướng xe bạn (mặt đèn quay về phía xe)
  for (const d of scene.den ?? []) if (Math.cos(d.huong - p.h) < -0.7) them(d.x, d.y, 2.5, 22, 38);

  return { x: p.x, y: p.y, hop: [x0 - p.x, y0 - p.y, x1 - p.x, y1 - p.y] };
}

const MUOT_S = 0.7; // s: lấy trung bình quanh thời điểm t → khung trượt êm khi xe khác vừa vào / vừa ra khỏi cảnh
const BUOC = 6;

/** `tiLe` = rộng / cao của khung trên màn hình. */
export function khung2D(scene: Scene, vocab: Vocab, variant: VariantId, t: number, tiLe: number, le: LeKhung = { tren: 0, duoi: 0 }): Khung2D {
  const T = scene.variants[variant].duration;
  const goc = hopCanThay(scene, vocab, variant, t);
  const tb = [0, 0, 0, 0];
  for (let i = -BUOC; i <= BUOC; i++) {
    const { hop } = hopCanThay(scene, vocab, variant, Math.min(T, Math.max(0, t + (i / BUOC) * MUOT_S)));
    for (let k = 0; k < 4; k++) tb[k] += hop[k] / (2 * BUOC + 1);
  }
  const [x0, y0, x1, y1] = [goc.x + tb[0], goc.y + tb[1], goc.x + tb[2], goc.y + tb[3]];
  const dung = Math.max(0.4, 1 - le.tren - le.duoi);
  const h = Math.max(CAO_MIN / dung, (y1 - y0) / dung, Math.max(RONG_MIN, x1 - x0) / tiLe);
  const w = h * tiLe;
  const cx = (x0 + x1) / 2;
  const cy = -(y0 + y1) / 2;
  return { x: cx - w / 2, y: cy - h * (le.tren + dung / 2), w, h };
}
