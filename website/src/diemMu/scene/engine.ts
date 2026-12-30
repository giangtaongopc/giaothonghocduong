// Động cơ phát lại tình huống: chỉ đọc dữ liệu đã mô phỏng sẵn, nội suy tuyến tính giữa các mốc, KHÔNG tự mô phỏng thêm.
// TypeScript thuần, không ngẫu nhiên.
import type { DenTinHieu, Pt, Scene, SceneActor, SceneEvent, SceneObject, TrackPt, TrailerDef, Variant, VariantId, Vocab, Zone } from "./types";
import type { Tx } from "@/i18n/tx";
import { dien } from "../dien";

export interface Pose {
  x: number;
  y: number;
  h: number;
  v: number;
  /** hướng rơ-moóc (chỉ xe có rơ-moóc) */
  h2?: number;
}

export const angDiff = (a: number, b: number) => {
  let d = (b - a) % (2 * Math.PI);
  if (d > Math.PI) d -= 2 * Math.PI;
  if (d < -Math.PI) d += 2 * Math.PI;
  return d;
};

/** Vị trí tại thời điểm t; ngoài khoảng thì giữ mốc đầu/cuối. */
export function sampleTrack(tr: TrackPt[], t: number): Pose {
  if (!tr.length) return { x: 0, y: 0, h: 0, v: 0 };
  const mot = (q: TrackPt): Pose => (q.length > 5 ? { x: q[1], y: q[2], h: q[3], v: q[4], h2: q[5] } : { x: q[1], y: q[2], h: q[3], v: q[4] });
  if (t <= tr[0][0] || tr.length === 1) return mot(tr[0]);
  const last = tr[tr.length - 1];
  if (t >= last[0]) return mot(last);
  // bước đều 0,25 s nên tìm gần đúng rồi chỉnh
  let i = Math.min(tr.length - 2, Math.max(0, Math.floor((t - tr[0][0]) / 0.25)));
  while (i > 0 && tr[i][0] > t) i--;
  while (i < tr.length - 2 && tr[i + 1][0] < t) i++;
  const a = tr[i];
  const b = tr[i + 1];
  const k = (t - a[0]) / (b[0] - a[0] || 1);
  const p: Pose = { x: a[1] + (b[1] - a[1]) * k, y: a[2] + (b[2] - a[2]) * k, h: a[3] + angDiff(a[3], b[3]) * k, v: a[4] + (b[4] - a[4]) * k };
  if (a.length > 5 && b.length > 5) p.h2 = (a[5] as number) + angDiff(a[5] as number, b[5] as number) * k;
  return p;
}

/** Khung rơ-moóc (gốc tại chốt kéo, hướng rơ-moóc) từ tư thế đầu kéo; xe không có rơ-moóc → null. */
export function khungRoMooc(tl: TrailerDef | null | undefined, p: Pose): Pose | null {
  if (!tl) return null;
  return { x: p.x + tl.hitch * Math.cos(p.h), y: p.y + tl.hitch * Math.sin(p.h), h: p.h2 ?? p.h, v: p.v };
}

/** Cao độ mặt đường (m) tại (x, y): trong dải dốc cầu `terrain` nội suy theo x; ngoài dải = 0. */
export function caoDo(scene: Scene, x: number, y: number): number {
  const tr = scene.terrain;
  if (!tr || y < tr.y0 || y > tr.y1) return 0;
  const p = tr.profile;
  if (x <= p[0][0]) return p[0][1];
  for (let i = 0; i + 1 < p.length; i++)
    if (x <= p[i + 1][0]) {
      const [xa, za] = p[i];
      const [xb, zb] = p[i + 1];
      return za + ((zb - za) * (x - xa)) / (xb - xa || 1);
    }
  return p[p.length - 1][1];
}
/** Góc dốc (rad, dương = lên) dọc hướng h tại (x, y) – để nghiêng xe theo mặt cầu. */
export function gocDoc(scene: Scene, x: number, y: number, h: number): number {
  if (!scene.terrain) return 0;
  const c = Math.cos(h);
  const s = Math.sin(h);
  return Math.atan2(caoDo(scene, x + c * 0.8, y + s * 0.8) - caoDo(scene, x - c * 0.8, y - s * 0.8), 1.6);
}

export function poseOf(scene: Scene, variant: VariantId, actor: SceneActor, t: number): Pose {
  const tr = scene.variants[variant].tracks[actor.id];
  if (tr?.length) return sampleTrack(tr, t);
  if (actor.static) return { x: actor.static[0], y: actor.static[1], h: actor.static[2], v: 0 };
  return { x: 0, y: 0, h: 0, v: 0 };
}

/** Đang phanh: tốc độ giảm so với 0,25 s trước. */
export function dangPhanh(scene: Scene, variant: VariantId, actor: SceneActor, t: number): boolean {
  const tr = scene.variants[variant].tracks[actor.id];
  if (!tr || tr.length < 2) return false;
  return sampleTrack(tr, t).v < sampleTrack(tr, t - 0.25).v - 0.15;
}

/**
 * Đang lùi: trong 0,6 s quanh thời điểm t, xe dịch chuyển ngược hướng đầu xe (dữ liệu chỉ ghi tốc độ dương, không ghi số lùi).
 * Dùng để bật đèn lùi; xe đứng yên hoặc chạy tới → false.
 */
export function dangLui(scene: Scene, variant: VariantId, actor: SceneActor, t: number): boolean {
  const tr = scene.variants[variant].tracks[actor.id];
  if (!tr || tr.length < 2) return false;
  const a = sampleTrack(tr, t - 0.3);
  const b = sampleTrack(tr, t + 0.3);
  const h = sampleTrack(tr, t).h;
  return (b.x - a.x) * Math.cos(h) + (b.y - a.y) * Math.sin(h) < -0.08;
}

/**
 * Xi nhan ô tô/xe tải theo HƯỚNG ĐÁNH LÁI trong 2 s tới (dữ liệu không ghi xi nhan): 1 = trái, −1 = phải, 0 = tắt.
 * Chạy tới mà đầu xe quay trái → đánh lái trái; chạy lùi thì ngược lại (đầu quay phải = đuôi xe đánh sang trái).
 * Xe dời < 0,3 m hoặc đầu xe quay < 0,12 rad (≈7°) trong 2 s → tắt. Bật trước khi bắt đầu quay đầu xe tới 2 s.
 */
export function xiNhan(scene: Scene, variant: VariantId, actor: SceneActor, t: number): -1 | 0 | 1 {
  const ghi = xiNhanGhi(scene, variant, actor, t);
  if (ghi !== null) return ghi;
  const tr = scene.variants[variant].tracks[actor.id];
  if (!tr || tr.length < 2) return 0;
  const a = sampleTrack(tr, t);
  const b = sampleTrack(tr, t + 2);
  const dh = angDiff(a.h, b.h);
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  if (Math.abs(dh) < 0.12 || Math.hypot(dx, dy) < 0.3) return 0;
  const m = sampleTrack(tr, t + 1).h;
  const toi = dx * Math.cos(m) + dy * Math.sin(m) >= 0;
  return dh > 0 === toi ? 1 : -1;
}

/** Nhịp nháy chung của xi nhan và đèn khẩn cấp (s): sáng nửa chu kỳ. */
export const nhayDen = (t: number) => t % 0.66 < 0.33;
/** Đèn khẩn cấp (cả hai bên cùng nháy) của xe gặp sự cố đang sáng lúc t? */
export const denKhanCap = (actor: SceneActor, t: number) => !!actor.suCo && nhayDen(t);

/** Xi nhan ghi sẵn trong dữ liệu (`variant.xiNhan`): null = xe này không ghi, để đoán theo quỹ đạo. */
export function xiNhanGhi(scene: Scene, variant: VariantId, actor: SceneActor, t: number): -1 | 0 | 1 | null {
  const ds = scene.variants[variant].xiNhan?.[actor.id];
  if (!ds) return null;
  for (const [a, b, h] of ds) if (t >= a && t < b) return h;
  return 0;
}

/**
 * Có ghi nhãn chữ cho xe/người này không: xe chạy nền (traffic) không ghi; nhiều xe đỗ CÙNG nhãn (bãi xe, dãy xe ven
 * đường) chỉ ghi ở chiếc đầu tiên – tránh 7 nhãn "Ô tô đang đỗ" chồng lên nhau.
 */
const nhanDaGhi = new WeakMap<Scene, Set<string>>();
export function ghiNhan(scene: Scene, actor: SceneActor): boolean {
  if (actor.taiXeCua) return true; // tài xế xuống xe kiểm tra – nhân vật chính của phương án
  if (actor.type === "tau_hoa") return true; // đầu máy: ghi "Tàu thứ nhất", "Tàu thứ hai"
  if (actor.role === "traffic" || actor.khongNhan) return false;
  if (actor.role !== "obstacle") return true;
  let ds = nhanDaGhi.get(scene);
  if (!ds) {
    const thay = new Set<string>();
    ds = new Set(scene.actors.filter((x) => x.role === "obstacle" && !thay.has(x.label) && thay.add(x.label)).map((x) => x.id));
    nhanDaGhi.set(scene, ds);
  }
  return ds.has(actor.id);
}

export const toWorld = (p: Pose, q: Pt): Pt => {
  const c = Math.cos(p.h);
  const s = Math.sin(p.h);
  return [p.x + q[0] * c - q[1] * s, p.y + q[0] * s + q[1] * c];
};

export function pointInPoly(p: Pt, poly: Pt[]): boolean {
  let in_ = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) in_ = !in_;
  }
  return in_;
}

export interface ZoneWorld {
  name: string;
  label: string;
  poly: Pt[];
  hmax: number;
}

/**
 * DẢI CHIỀU CAO (vùng mù thống nhất MT-045, diemMu/vungMu.ts): vùng cùng tên có nhiều mức hmax là các bộ vùng tính cho người
 * cao khác nhau (người càng thấp vùng càng rộng) → chỉ giữ bộ có hmax NHỎ NHẤT mà vẫn ≥ chiều cao mục tiêu; không bộ nào đủ
 * cao thì bỏ. Vùng tên chỉ có một mức hmax (vùng vẽ tay của ngân hàng) giữ nguyên như cũ.
 */
export function chonDai(zones: Zone[], targetH: number): Zone[] {
  const muc = new Map<string, Set<number>>();
  for (const z of zones) (muc.get(z.name) ?? muc.set(z.name, new Set()).get(z.name)!).add(z.hmax);
  const chon = new Map<string, number | null>();
  for (const [ten, s] of muc) {
    if (s.size < 2) continue;
    const du = [...s].filter((h) => h >= targetH - 1e-9);
    chon.set(ten, du.length ? Math.min(...du) : null);
  }
  return zones.filter((z) => !chon.has(z.name) || chon.get(z.name) === z.hmax);
}

/** Các xe được vẽ vùng khuất: người quan sát chính + `observer.them` (bản vá web – vd. xe tải và ô tô cùng hiện vùng mù). */
export const quanSat = (scene: Scene): string[] => [scene.observer.actor, ...(scene.observer.them ?? [])];

/** Vùng khuất của người quan sát (mặc định người quan sát chính) tại t: vùng theo loại xe + vùng riêng của tình huống, trừ vùng đã tắt trong kịch bản, đặt theo vị trí xe. */
export function observerZones(
  scene: Scene,
  vocab: Vocab,
  variant: VariantId,
  t: number,
  id: string = scene.observer.actor,
): { actor: SceneActor; pose: Pose; zones: ZoneWorld[] } | null {
  const actor = scene.actors.find((a) => a.id === id);
  if (!actor) return null;
  const pose = poseOf(scene, variant, actor, t);
  const off = new Set(scene.zonesOff?.[variant] ?? []);
  const all: Zone[] = chonDai([...(vocab.vehicles[actor.type]?.zones ?? []), ...(actor.extraZones ?? [])], scene.observer.targetH).filter(
    (z) => !off.has(z.name) && t < (z.den?.[variant] ?? Infinity) && t >= (z.tu?.[variant] ?? -Infinity),
  );
  const zones = all.map((z) => ({ name: z.name, label: z.label, hmax: z.hmax, poly: z.poly.map((q) => toWorld(pose, q)) }));
  // xe container: vùng mù của rơ-moóc đặt theo khung rơ-moóc (gập theo góc khớp nối khi rẽ)
  const tl = vocab.vehicles[actor.type]?.trailer;
  const kr = khungRoMooc(tl, pose);
  if (tl && kr)
    for (const z of chonDai(tl.zones, scene.observer.targetH))
      if (!off.has(z.name)) zones.push({ name: z.name, label: z.label, hmax: z.hmax, poly: z.poly.map((q) => toWorld(kr, q)) });
  return { actor, pose, zones };
}

/** Các xe/người khác đang nằm trong vùng khuất của (các) người quan sát (tính theo tâm và chiều cao mục tiêu). */
export function trongVungKhuat(scene: Scene, vocab: Vocab, variant: VariantId, t: number): { actor: SceneActor; zone: string }[] {
  const out: { actor: SceneActor; zone: string }[] = [];
  for (const id of quanSat(scene)) {
    const o = observerZones(scene, vocab, variant, t, id);
    if (!o) continue;
    // tài xế đã xuống xe đi kiểm tra: ghế lái trống, không ai "không nhìn thấy" từ trong xe → không khoanh đỏ
    if (scene.actors.some((a) => a.taiXeCua === o.actor.id && hienXe(scene, variant, a, t))) continue;
    for (const a of scene.actors) {
      if (a.id === o.actor.id || a.role === "obstacle" || !hienXe(scene, variant, a, t)) continue;
      const p = poseOf(scene, variant, a, t);
      const z = o.zones.find((zz) => zz.hmax >= scene.observer.targetH && pointInPoly([p.x, p.y], zz.poly));
      if (z && !out.some((x) => x.actor.id === a.id)) out.push({ actor: a, zone: z.label });
    }
  }
  return out;
}

const nhan = (s: Scene, id?: string) => s.actors.find((a) => a.id === id)?.label ?? id ?? "";

/**
 * Ẩn nhãn vì đã có nhãn tài xế đang ở ngoài xe (BM007, BM013): người đang đi sát tài xế (được dắt tay), hoặc chính
 * chiếc xe khi tài xế của nó đang đi bộ bên cạnh – tránh hai nhãn chồng lên nhau.
 */
export function diCungTaiXe(scene: Scene, variant: VariantId, actor: SceneActor, t: number): boolean {
  if (scene.actors.some((a) => a.taiXeCua === actor.id && hienXe(scene, variant, a, t))) return true;
  if (actor.taiXeCua || actor.role === "obstacle") return false;
  const p = poseOf(scene, variant, actor, t);
  return scene.actors.some((a) => {
    if (!a.taiXeCua || a.taiXeCua === actor.id || !hienXe(scene, variant, a, t)) return false;
    const q = poseOf(scene, variant, a, t);
    return Math.hypot(p.x - q.x, p.y - q.y) < 1.5;
  });
}

/** Câu tiếng Việt cho một sự kiện (có phương án thì phân biệt "đi tiếp" với "lùi xe"). */
export function chuSuKien(s: Scene, e: SceneEvent, variant?: VariantId, tx: Tx = dien): string {
  switch (e.type) {
    case "seen":
      return tx("{a} nhìn thấy {b}", { a: nhan(s, e.by), b: nhan(s, e.target) });
    case "detect":
      return tx("{a} phát hiện {b}", { a: nhan(s, e.by), b: nhan(s, e.target) });
    case "brake":
      return e.kmh ? tx("{a} phanh ({v} km/h)", { a: nhan(s, e.by), v: Math.round(e.kmh) }) : tx("{a} phanh", { a: nhan(s, e.by) });
    case "wait":
      return tx("{a} dừng chờ", { a: nhan(s, e.by) });
    case "go": {
      const a = s.actors.find((x) => x.id === e.by);
      if (variant && a && dangLui(s, variant, a, e.t + 0.6)) return tx("{a} bắt đầu lùi xe (chậm)", { a: nhan(s, e.by) });
      // đứng yên từ đầu cảnh tới lúc này → "bắt đầu đi"
      if (a && variant && s.variants[variant].tracks[a.id]?.every((q) => q[0] >= e.t || Math.abs(q[4]) < 0.05 || (a.type === "tre_em" && q[0] > e.t - 0.3)))
        return a.type === "tre_em" ? tx("{a} chạy sang đường", { a: nhan(s, e.by) }) : tx("{a} bắt đầu đi", { a: nhan(s, e.by) });
      return tx("{a} đi tiếp", { a: nhan(s, e.by) });
    }
    case "den_xanh":
      return tx("Đèn tín hiệu chuyển xanh");
    case "den_vang":
      return tx("Đèn tín hiệu chuyển vàng");
    case "den_do":
      return tx("Đèn tín hiệu chuyển đỏ");
    case "xi_nhan":
      return e.huong === 1 ? tx("{a} bật xi nhan trái", { a: nhan(s, e.by) }) : tx("{a} bật xi nhan phải", { a: nhan(s, e.by) });
    case "coi":
      return tx("{a} bấm còi", { a: nhan(s, e.by) });
    case "xep_hang":
      return tx("Bạn xếp lại đồ cho gọn, buộc chắc");
    case "chinh_guong":
      return tx("{a} chỉnh gương cho thấy làn đường phía sau", { a: nhan(s, e.by) });
    case "khuat_cot":
      return tx("{a} lọt vào sau cột A: Bạn không nhìn thấy", { a: nhan(s, e.by) });
    case "khuat_vali":
      return tx("{a} ở ngay sau đuôi xe, vali che kín: Bạn không nhìn thấy", { a: nhan(s, e.by) });
    case "nhich":
      return tx("{a} nhích ra thật chậm tới chỗ nhìn rõ", { a: nhan(s, e.by) });
    case "nhin_hai_ben":
      return tx("{a} quan sát kỹ cả hai bên", { a: nhan(s, e.by) });
    case "bat_den":
      return tx("{a} bật đèn chiếu gần", { a: nhan(s, e.by) });
    case "den_xa":
      return tx("{a} bật đèn chiếu xa", { a: nhan(s, e.by) });
    case "den_gan":
      return tx("{a} chuyển sang đèn chiếu gần", { a: nhan(s, e.by) });
    case "loa":
      return tx("{a} bị lóa mắt, gần như không thấy phía trước", { a: nhan(s, e.by) });
    case "che_nang":
      return tx("{a} hạ tấm chắn nắng", { a: nhan(s, e.by) });
    case "giam_toc":
      return tx("{a} giảm tốc độ", { a: nhan(s, e.by) });
    case "giu_khoang_cach":
      return tx("{a} giữ khoảng cách, không vượt", { a: nhan(s, e.by) });
    case "nhin_den":
      return tx("{a} nhìn đèn báo đường ngang", { a: nhan(s, e.by) });
    case "tau_qua":
      return tx("{a} đã qua hết", { a: nhan(s, e.by) });
    case "mo_chan":
      return tx("Đèn đỏ tắt, cần chắn mở");
    case "bao_tau":
      return tx("Đèn đỏ nhấp nháy, chuông kêu: tàu sắp tới");
    case "ha_chan":
      return tx("Cần chắn bắt đầu hạ xuống");
    case "lach_chan":
      return tx("{a} lách qua dưới cần chắn đang hạ", { a: nhan(s, e.by) });
    case "gac_chan":
      return tx("{a} chạy ra chặn {b} lại", { a: nhan(s, e.by), b: nhan(s, e.target) });
    case "nhap_lan":
      return tx("{a} nhập vào làn cao tốc", { a: nhan(s, e.by) });
    case "cat_lan":
      return tx("{a} cắt ngang nhiều làn để kịp lối ra", { a: nhan(s, e.by) });
    case "chuyen_lan":
      return e.huong === 1 ? tx("{a} chuyển sang làn bên trái", { a: nhan(s, e.by) }) : tx("{a} chuyển sang làn bên phải", { a: nhan(s, e.by) });
    case "vao_giam_toc":
      return tx("{a} chuyển vào làn giảm tốc", { a: nhan(s, e.by) });
    case "ra_cao_toc":
      return tx("{a} theo nhánh ra khỏi cao tốc", { a: nhan(s, e.by) });
    case "den_khan_cap":
      return tx("{a} bật đèn khẩn cấp", { a: nhan(s, e.by) });
    case "dat_rao":
      return tx("{a} đặt cọc và dây rào sau xe", { a: nhan(s, e.by) });
    case "dat_canh_bao":
      return tx("{a} đặt biển cảnh báo phía sau xe", { a: nhan(s, e.by) });
    case "roi_xa":
      return tx("{a} ra ngoài hộ lan, xa làn xe chạy", { a: nhan(s, e.by) });
    case "goi_bao":
      return tx("{a} gọi báo Cảnh sát giao thông hoặc đơn vị quản lý đường", { a: nhan(s, e.by) });
    case "tuong_trong":
      return tx("{a} nhìn thoáng qua, tưởng vòng xuyến đang trống", { a: nhan(s, e.by) });
    case "vao_vong":
      return tx("{a} đi vào vòng xuyến", { a: nhan(s, e.by) });
    case "cat_ra":
      return tx("{a} từ làn trong cắt thẳng ra lối thoát, không xi nhan", { a: nhan(s, e.by) });
    case "ra_vong":
      return tx("{a} ra khỏi vòng xuyến từ làn ngoài", { a: nhan(s, e.by) });
    case "tang_toc":
      return tx("{a} tăng tốc ngay trước khúc cong", { a: nhan(s, e.by) });
    case "lan_tim":
      return tx("{a} cua rộng, lấn qua vạch liền sang làn ngược chiều", { a: nhan(s, e.by) });
    case "thay_guong":
      return tx("{a} nhìn gương cầu lồi, thấy {b}", { a: nhan(s, e.by), b: nhan(s, e.target) });
    case "lao_ra":
      return tx("{a} lao ra khỏi hàng đỗ, không dừng quan sát", { a: nhan(s, e.by) });
    case "di_tat":
      return tx("{a} rời lối đi bộ, đi tắt vào chỗ xe đang làm việc", { a: nhan(s, e.by) });
    case "len_khe":
      return tx("{a} len vào khe giữa hai xe container", { a: nhan(s, e.by) });
    case "bao_nguoi_lai":
      return tx("{a} gọi bộ đàm báo người lái mình đang chờ ở vạch", { a: nhan(s, e.by) });
    case "nghe_canh_gioi":
      return tx("{a} dừng ngoài vùng lùi theo hiệu của người cảnh giới", { a: nhan(s, e.by) });
    case "xe_vao_cho":
      return tx("{a} đã vào chỗ và dừng hẳn", { a: nhan(s, e.by) });
    case "ra_cong":
      return tx("{a} ra cổng mà không giảm tốc, không quan sát", { a: nhan(s, e.by) });
    case "chay_tien_khuat":
      return tx("{a} vẫn chạy tiến khi hàng che kín phía trước", { a: nhan(s, e.by) });
    case "vao_loi":
      return tx("{a} bước vào lối xe nâng, tưởng người lái đã thấy mình", { a: nhan(s, e.by) });
    case "chay_lui":
      return tx("{a} chạy lùi thật chậm vì hàng che phía trước", { a: nhan(s, e.by) });
    case "dung_xa":
      return tx("{a} đứng chờ ngoài lối xe nâng", { a: nhan(s, e.by) });
    case "bam_theo":
      return tx("{a} bám theo xe phía trước, không nhìn hai bên", { a: nhan(s, e.by) });
    case "theo_bao_ve":
      return tx("{a} dừng theo hiệu của bảo vệ cổng", { a: nhan(s, e.by) });
    case "vao_ham":
      return tx("{a} vào hầm, mắt chưa quen với bóng tối", { a: nhan(s, e.by) });
    case "choi_cua_ham":
      return tx("{a} bị chói ở cửa ra của hầm", { a: nhan(s, e.by) });
    case "suyt":
      return tx("{a} lao qua ngay trước mặt {b}", { a: nhan(s, e.by), b: nhan(s, e.target) });
    case "nhin_lui":
      return tx("{a} nhìn đủ các gương và kính sau trước khi lùi", { a: nhan(s, e.by) });
    case "nhin":
      if (s.actors.find((x) => x.id === e.by)?.trangBi?.loai === "cot_a")
        return e.huong === 1
          ? tx("{a} nghiêng người nhìn hai phía cột A bên trái", { a: nhan(s, e.by) })
          : tx("{a} nghiêng người nhìn hai phía cột A bên phải", { a: nhan(s, e.by) });
      return e.huong === 1 ? tx("{a} quay đầu nhìn sang bên trái", { a: nhan(s, e.by) }) : tx("{a} quay đầu nhìn sang bên phải", { a: nhan(s, e.by) });
    case "collision":
      return e.kmh
        ? tx("Va chạm: {a} và {b}, {v} km/h", { a: nhan(s, e.a), b: nhan(s, e.b), v: Math.round(e.kmh) })
        : tx("Va chạm: {a} và {b}", { a: nhan(s, e.a), b: nhan(s, e.b) });
  }
}

/** Màu đèn tín hiệu lúc t: đỏ tới mốc xanh của phương án, xanh, vàng rồi lại đỏ (đỏ → xanh không qua vàng). */
export function mauDen(d: DenTinHieu, variant: VariantId, t: number): "do" | "xanh" | "vang" {
  return phaDen(d, variant, t).mau;
}

const GIAY_VANG = 3;
/**
 * Pha đèn + số giây còn lại của pha (bảng đếm lùi cạnh đèn, làm tròn lên): đỏ đếm tới lúc xanh; xanh `giayXanh` (mặc
 * định 20) s; vàng 3 s; rồi đỏ (sau đó không đếm, con = 0). Phương án không ghi `xanh` → đỏ suốt, không đếm.
 * Đèn `doLuc` + `xanhLai`: xanh → vàng → đỏ `giayDo` s → xanh lại `giayXanh` s → vàng → đỏ.
 */
export function phaDen(d: DenTinHieu, variant: VariantId, t: number): { mau: "do" | "xanh" | "vang"; con: number } {
  const dl = d.doLuc?.[variant];
  if (dl !== undefined) {
    // ngược pha: xanh → vàng 3 s → đỏ tại dl, đỏ đếm lùi tới lượt xanh kế tiếp
    if (t < dl - GIAY_VANG) return { mau: "xanh", con: Math.ceil(dl - GIAY_VANG - t - 1e-9) };
    if (t < dl) return { mau: "vang", con: Math.ceil(dl - t - 1e-9) };
    const hetDo = dl + (d.giayDo ?? 23);
    if (t < hetDo || !d.xanhLai) return { mau: "do", con: t < hetDo ? Math.ceil(hetDo - t - 1e-9) : 0 };
    // xanh lại: xanh giayXanh s → vàng 3 s → đỏ (không đếm)
    const hetXanh2 = hetDo + (d.giayXanh ?? 20);
    if (t < hetXanh2) return { mau: "xanh", con: Math.ceil(hetXanh2 - t - 1e-9) };
    if (t < hetXanh2 + GIAY_VANG) return { mau: "vang", con: Math.ceil(hetXanh2 + GIAY_VANG - t - 1e-9) };
    return { mau: "do", con: 0 };
  }
  const x = d.xanh[variant];
  if (x === undefined) return { mau: "do", con: 0 };
  if (t < x) return { mau: "do", con: Math.ceil(x - t - 1e-9) };
  const hetXanh = x + (d.giayXanh ?? 20);
  if (t < hetXanh) return { mau: "xanh", con: Math.ceil(hetXanh - t - 1e-9) };
  if (t < hetXanh + GIAY_VANG) return { mau: "vang", con: Math.ceil(hetXanh + GIAY_VANG - t - 1e-9) };
  return { mau: "do", con: 0 };
}

export const thoiDiemVaCham = (v: Variant): number | null => v.events.find((e) => e.type === "collision")?.t ?? null;

/** Khoảng cách (m) giữa hai xe tại t, theo tâm. */
export function khoangCach(scene: Scene, variant: VariantId, a: SceneActor, b: SceneActor, t: number): number {
  const p = poseOf(scene, variant, a, t);
  const q = poseOf(scene, variant, b, t);
  return Math.hypot(p.x - q.x, p.y - q.y);
}

/** Bỏ các đỉnh thẳng hàng liên tiếp (đường nền có hàng trăm đỉnh) để vẽ và dựng hình nhẹ hơn. */
export function gonDinh(poly: Pt[]): Pt[] {
  if (poly.length < 4) return poly;
  const out: Pt[] = [poly[0]];
  for (let i = 1; i < poly.length - 1; i++) {
    const a = out[out.length - 1];
    const b = poly[i];
    const c = poly[i + 1];
    const cross = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(cross) > 1e-6) out.push(b);
  }
  out.push(poly[poly.length - 1]);
  return out;
}

export function gonDuongKe(pts: Pt[]): Pt[] {
  return gonDinh(pts);
}

/** Điểm nằm trong khung cảnh (bounds), nới thêm `le` mét. */
export function trongKhung(scene: Scene, p: { x: number; y: number }, le = 1): boolean {
  const [x0, y0, x1, y1] = scene.bounds;
  return p.x >= x0 - le && p.x <= x1 + le && p.y >= y0 - le && p.y <= y1 + le;
}

/**
 * Xe/người có hiện trong cảnh lúc t không: vật đứng yên và xe của Bạn luôn hiện (khung hình bám theo Bạn, ẩn thì chỉ thấy đường
 * trống – BM003, 004, 005); xe khác chạy ra khỏi khung cảnh thì ẩn; người có khoảng `hien`
 * (tài xế xuống xe, trẻ được dắt vào nhà) chỉ hiện trong khoảng đó.
 */
export function hienXe(scene: Scene, variant: VariantId, actor: SceneActor, t: number): boolean {
  if (actor.hien) {
    const k = actor.hien[variant];
    if (!k || t < k[0] || t > k[1]) return false;
  }
  const tr = scene.variants[variant].tracks[actor.id];
  if (!tr || tr.length < 2 || actor.role === "player") return true;
  // tàu hoả hiện suốt đoạn đường ray đã dựng, không mất ở mép khung cảnh
  if (laTau(actor.type)) return Math.abs(poseOf(scene, variant, actor, t).x) < 111;
  return trongKhung(scene, poseOf(scene, variant, actor, t));
}
/** Vật có đang ở trong cảnh lúc t không (`SceneObject.hien`; không ghi = luôn có). */
export function hienVat(o: SceneObject, variant: VariantId, t: number): boolean {
  if (!o.hien) return true;
  const k = o.hien[variant];
  return !!k && t >= k[0] && t <= k[1];
}
/** Đầu máy (`tau_hoa`) và từng toa (`toa_tau`) là các đối tượng riêng nối đuôi nhau. */
export const laTau = (type: string) => type === "tau_hoa" || type === "toa_tau";
/** Thời gian cần chắn đường ngang hạ hết (s, số giả định). */
export const GIAY_HA_CHAN = 4;
/**
 * Đèn báo + cần chắn đường ngang lúc t: bóng đang sáng (1 / 2 thay nhau, 0 = tắt) và mức nâng cần 0..1 (nâng trong 3 s, nâng xong thì đèn tắt).
 * Có `dong` thì lúc đầu chắn mở, đèn tắt; đèn nháy trước rồi cần mới hạ.
 */
export function chanNgang(o: SceneObject, variant: VariantId, t: number): { den: 0 | 1 | 2; nang: number } {
  const mo = Math.min(1, Math.max(0, (t - (o.mo?.[variant] ?? Infinity)) / 3));
  const d = o.dong?.[variant];
  const nang = Math.max(mo, d ? 1 - Math.min(1, Math.max(0, (t - d[1]) / GIAY_HA_CHAN)) : 0);
  return { nang, den: mo >= 1 || (d && t < d[0]) ? 0 : t % 1 < 0.5 ? 1 : 2 };
}

/** Trang bị còn đang che / lệch lúc t không (hành lý chưa xếp gọn, gương chưa chỉnh, hàng còn cồng kềnh). */
export const trangBiConLoi = (actor: SceneActor, variant: VariantId, t: number): boolean => !!actor.trangBi && t < (actor.trangBi.xong?.[variant] ?? Infinity);

/** Góc quay đầu tối đa khi người đi xe hai bánh nhìn sang bên (rad, ~65°) và thời gian quay đầu / quay lại (s). */
export const GOC_QUAY_DAU = 1.15;
const T_QUAY_DAU = 0.35;

/**
 * Tư thế người lái xe hai bánh lúc t: `chongChan` – xe đứng yên thì chống chân trái xuống đường; `quayDau` – đang trong sự kiện
 * `nhin` thì quay đầu sang bên (rad, dương = trái, âm = phải), vào / ra mượt trong 0,35 s; `nhin_hai_ben` thì nhìn trái rồi nhìn phải.
 */
export function tuTheNguoiLai(scene: Scene, variant: VariantId, actor: SceneActor, t: number): { chongChan: boolean; quayDau: number } {
  const chongChan = poseOf(scene, variant, actor, t).v < 0.15;
  let quayDau = 0;
  for (const e of scene.variants[variant].events) {
    if (e.by !== actor.id || e.den === undefined || t < e.t || t > e.den) continue;
    if (e.type === "nhin_hai_ben") {
      // trái rồi phải: một chu kỳ sin trọn trong khoảng nhìn
      quayDau = GOC_QUAY_DAU * Math.sin((2 * Math.PI * (t - e.t)) / (e.den - e.t));
      continue;
    }
    if (e.type !== "nhin") continue;
    const k = Math.min(1, (t - e.t) / T_QUAY_DAU, (e.den - t) / T_QUAY_DAU);
    quayDau = (e.huong ?? 1) * GOC_QUAY_DAU * (k * k * (3 - 2 * k));
  }
  return { chongChan, quayDau };
}

/**
 * Quỹ đạo CÒN LẠI của một xe (để vẽ vệt mũi tên): từ vị trí lúc t tới hết đường, cắt ở mép khung cảnh và ở lúc va chạm.
 * Rỗng khi: vật đứng yên, xe đã ra khỏi cảnh, xe đã đi hết đường (không còn di chuyển), hoặc đã va chạm.
 * Nhờ vậy mũi tên luôn mất cùng xe – không để sót vệt sau khi mô phỏng xong.
 */
export function quyDaoConLai(scene: Scene, variant: VariantId, actor: SceneActor, t: number): Pt[] {
  const v = scene.variants[variant];
  const tr = v.tracks[actor.id];
  if (!tr || tr.length < 2 || actor.role === "obstacle" || actor.type === "toa_tau" || !hienXe(scene, variant, actor, t)) return [];
  const het = actor.hien?.[variant]?.[1] ?? Infinity; // người vào nhà / lên xe: vệt dừng ở đó
  const tc = thoiDiemVaCham(v);
  if (tc !== null && t >= tc) return [];
  const p = sampleTrack(tr, t);
  if (!trongKhung(scene, p)) return [];
  const out: Pt[] = [[p.x, p.y]];
  let dai = 0;
  for (const q of tr) {
    if (q[0] <= t) continue;
    if (tc !== null && q[0] > tc) break;
    if (q[0] > het) break;
    if (!trongKhung(scene, { x: q[1], y: q[2] })) break;
    const a = out[out.length - 1];
    const d = Math.hypot(q[1] - a[0], q[2] - a[1]);
    if (d < 0.05) continue;
    dai += d;
    out.push([q[1], q[2]]);
  }
  return dai < 0.8 ? [] : out;
}

/** Mốc sự kiện cho thanh thời gian: gộp các sự kiện cùng lúc (cách nhau < 0,3 s) thành một mốc, giữ câu tiếng Việt. */
export function mocSuKien(scene: Scene, variant: VariantId, tx: Tx = dien): { t: number; loai: SceneEvent["type"]; chu: string[] }[] {
  const out: { t: number; loai: SceneEvent["type"]; chu: string[] }[] = [];
  for (const e of [...scene.variants[variant].events].sort((a, b) => a.t - b.t)) {
    const c = chuSuKien(scene, e, variant, tx);
    const m = out[out.length - 1];
    if (m && e.t - m.t < 0.3) {
      if (!m.chu.includes(c)) m.chu.push(c);
      if (e.type === "collision") m.loai = "collision";
    } else out.push({ t: e.t, loai: e.type, chu: [c] });
  }
  return out;
}

/** Chữ sự kiện cho khung nhỏ (điện thoại): bỏ phần chú trong ngoặc sau chữ Bạn, vd. "Bạn (xe máy từ đường nhánh)" → "Bạn". */
export const chuGon = (chu: string, ban = "Bạn") => chu.replace(new RegExp(`${ban} ?[(（][^()（）]*[)）]`, "g"), ban);

/** Người đi bộ (kể cả học sinh, trẻ em, công nhân) – không vẽ như xe. */
export const laNguoiDiBo = (type: string, vocab: Vocab) =>
  vocab.vehicles[type]?.kind === "person" || ["nguoi_di_bo", "hoc_sinh", "tre_em", "cong_nhan"].includes(type);

/** Có người đi bộ đi trên đường công cộng (lòng đường, vỉa hè) mà cảnh KHÔNG có vạch kẻ đường cho người đi bộ → cần ghi chú rõ. */
export function khongVachDiBo(scene: Scene, vocab: Vocab): boolean {
  if (scene.caoToc) return false;
  // chỉ người đi bộ có DI CHUYỂN (≥ 2 m) và có lúc ở trên lòng đường / vỉa hè – trẻ ngồi chơi rồi được dắt vào nhà trong
  // sân (BM007), tài xế xuống xe đi quanh xe không phải người đi đường
  const duong = scene.ground.filter((g) => g.kind === "asphalt" || g.kind === "sidewalk");
  const quaDuong = (a: SceneActor) =>
    Object.values(scene.variants).some((v) => {
      const tr = v.tracks[a.id];
      return (
        !!tr &&
        tr.length > 1 &&
        tr.some((q) => Math.hypot(q[1] - tr[0][1], q[2] - tr[0][2]) >= 2) &&
        tr.some((q) => duong.some((g) => pointInPoly([q[1], q[2]], g.poly)))
      );
    });
  const coNguoi = scene.actors.some((a) => a.role !== "obstacle" && !a.taiXeCua && laNguoiDiBo(a.type, vocab) && quaDuong(a));
  const coVach = scene.markings.some((m) => m.style === "zebra") || scene.objects.some((o) => /crosswalk|zebra/.test(o.kind));
  return coNguoi && !coVach;
}
