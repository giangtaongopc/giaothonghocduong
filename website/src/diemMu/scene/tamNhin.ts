// TẦM NHÌN THẬT (vùng mù thống nhất MT-045, GĐ2 – docs/diem-mu/vung-mu-thong-nhat.md). TypeScript thuần, không ngẫu nhiên.
//   * MẶT ĐI ĐƯỢC: chỗ người / xe có thể có mặt = các nền đường, vỉa hè, cỏ, sỏi… TRỪ nhà, tường, vách núi, trụ, mặt nước; trong dải
//     cầu (scene.terrain) ở khoảng trên sông chỉ tính mặt cầu. Vùng khuất chỉ vẽ trên mặt này – không tràn lên nhà, ra sông.
//   * VÙNG MÙ của xe (đỏ): vùng của loại xe (diemMu/vungMu.ts) ∩ mặt đi được.
//   * BÓNG CHE (màu thứ hai): chỗ mắt người lái không nhìn tới vì nhà, tường, bụi cây, trụ, xe khác, đỉnh dốc che – CÓ tính chiều
//     cao (vật thấp hơn tầm mắt chỉ che một đoạn ngắn phía sau; người cao hơn vật thì vẫn thấy).
//   * NHÌN NHAU hai chiều: A thấy B khi B không ở vùng mù của A và không bị che với A (và ngược lại).
// Tính theo DẢI NGANG cao `DY` m (mỗi dải một danh sách khoảng [x0, x1]) – phép hợp / giao / trừ chỉ còn trên một chiều: nhanh,
// chính xác theo x, bậc thang theo y ≤ DY. Không dùng thư viện ngoài.
import { angDiff, caoDo, chonDai, dangLui, hienXe, khungRoMooc, observerZones, pointInPoly, poseOf, quanSat, xiNhan, type Pose } from "./engine";
import type { Pt, Scene, SceneActor, SceneObject, VariantId, Vocab } from "./types";
import { thayDiemMoi, vungNhinMoi } from "./moiTruong";

/** Màu vùng mù (đỏ) và bóng che (tím) – dùng chung 2D / 3D / chú giải. */
export const MAU_MU = "#E11D48";
export const MAU_CHE = "#7C3AED";
/** Màu vùng thân sau / rơ-moóc quét vào trong cua khi xe lớn rẽ (GĐ3). */
export const MAU_QUET = "#F59E0B";

/** Lớp nào đang hiện (nút bật / tắt trong chú giải): vùng mù đỏ, bóng che tím, vùng quét cam. */
export interface LopHien {
  mu: boolean;
  che: boolean;
  quet: boolean;
}
export const LOP_HIEN_DU: LopHien = { mu: true, che: true, quet: true };

/** Bề cao một dải (m). */
export const DY = 0.2;
/** Bóng che chỉ tính trong bán kính này quanh mắt người lái (m). */
export const BAN_KINH_CHE = 40;
/** Chiều cao người / xe cần thấy khi tính chỗ BẠN không nhìn thấy (≈ mui ô tô con, đầu người nhỏ): vật thấp hơn thì không che. */
export const CAO_CAN_THAY = 1.4;

// ---------------------------------------------------------------------------------------------------- khoảng một chiều
/** Danh sách khoảng rời nhau, tăng dần. */
export type Khoang = [number, number][];

/** Các khoảng đường nằm ngang y cắt trong đa giác (chẵn – lẻ, đúng cả đa giác lõm). */
export function khoangDaGiac(poly: Pt[], y: number): Khoang {
  const xs: number[] = [];
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > y !== yj > y) xs.push(xi + ((y - yi) * (xj - xi)) / (yj - yi));
  }
  xs.sort((a, b) => a - b);
  const out: Khoang = [];
  for (let k = 0; k + 1 < xs.length; k += 2) if (xs[k + 1] > xs[k]) out.push([xs[k], xs[k + 1]]);
  return out;
}

export function hopKhoang(...ds: Khoang[]): Khoang {
  const all = ds.flat().sort((a, b) => a[0] - b[0]);
  const out: Khoang = [];
  for (const [a, b] of all) {
    const l = out[out.length - 1];
    if (l && a <= l[1] + 1e-9) l[1] = Math.max(l[1], b);
    else out.push([a, b]);
  }
  return out;
}

export function giaoKhoang(p: Khoang, q: Khoang): Khoang {
  const out: Khoang = [];
  let i = 0;
  let j = 0;
  while (i < p.length && j < q.length) {
    const a = Math.max(p[i][0], q[j][0]);
    const b = Math.min(p[i][1], q[j][1]);
    if (b > a) out.push([a, b]);
    if (p[i][1] < q[j][1]) i++;
    else j++;
  }
  return out;
}

export function truKhoang(p: Khoang, q: Khoang): Khoang {
  const out: Khoang = [];
  for (const [a0, b] of p) {
    let a = a0;
    for (const [c, d] of q) {
      if (d <= a || c >= b) continue;
      if (c > a) out.push([a, c]);
      a = Math.max(a, d);
      if (a >= b) break;
    }
    if (a < b) out.push([a, b]);
  }
  return out;
}

const trongKhoang = (k: Khoang, x: number) => k.some(([a, b]) => x >= a && x <= b);

// ---------------------------------------------------------------------------------------------------- hình học nhỏ
/** Đáy (hình chiếu xuống đất) của vật: hộp quay theo rot, trụ tròn coi như hộp, đa giác giữ nguyên. */
export function dayVat(o: SceneObject): Pt[] {
  if (o.shape === "poly" && o.poly) return o.poly;
  const c = Math.cos(o.rot);
  const s = Math.sin(o.rot);
  const l = o.l / 2;
  const w = o.w / 2;
  return [
    [-l, -w],
    [l, -w],
    [l, w],
    [-l, w],
  ].map(([u, v]) => [o.x + u * c - v * s, o.y + u * s + v * c]);
}

/** Đáy thân xe tại tư thế p (khung xe: x tiến về trước, y sang trái), đoạn x từ sau → truoc. */
function dayThan(p: Pose, sau: number, truoc: number, nua: number): Pt[] {
  const c = Math.cos(p.h);
  const s = Math.sin(p.h);
  return [
    [sau, -nua],
    [truoc, -nua],
    [truoc, nua],
    [sau, nua],
  ].map(([u, v]) => [p.x + u * c - v * s, p.y + u * s + v * c]);
}

/** Bao lồi (chuỗi đơn điệu). */
export function baoLoi(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cross = (o: Pt, a: Pt, b: Pt) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo: Pt[] = [];
  for (const q of p) {
    while (lo.length >= 2 && cross(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop();
    lo.push(q);
  }
  const hi: Pt[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    while (hi.length >= 2 && cross(hi[hi.length - 2], hi[hi.length - 1], p[i]) <= 0) hi.pop();
    hi.push(p[i]);
  }
  return [...lo.slice(0, -1), ...hi.slice(0, -1)];
}

// ---------------------------------------------------------------------------------------------------- mặt đi được (tĩnh)
// chỉ làn đường (nhựa, bê tông, bãi đỗ) + vỉa hè, đảo giao thông: cỏ, ruộng, lề sỏi, đất không vẽ vùng (chủ dự án 20/12/2026, BM041:
// "ngoài làn đường là phải ẩn"); nền đường ray có tính: đó là chỗ tàu tới (nhóm 20)
const NEN_DI_DUOC = new Set(["asphalt", "sidewalk", "concrete", "parking", "island", "deck", "rail_bed"]);
/** Bạn đi ghe (BM070): "mặt đi được" là mặt nước, không phải bờ. */
const THUYEN = new Set(["ghe", "tau_hang"]);
const diThuyen = (scene: Scene) => scene.actors.some((a) => a.role === "player" && THUYEN.has(a.type));
/** Vật đặc – không ai đứng trong đó. */
const VAT_DAC = new Set(["building", "wall", "cliff", "mound", "pillar", "tunnel_wall", "ramp_wall", "container_stack"]);
/** Vật che tầm nhìn (đặc hoặc rậm). Cây: tán cao hơn tầm mắt, thân nhỏ → không tính. Lan can thấp (≤ 1 m) → không tính. */
const VAT_CHE = new Set([...VAT_DAC, "hedge", "bush", "bus_shelter", "booth", "stall", "planter", "crowd"]);

export interface MatDiDuoc {
  y0: number;
  /** khoảng đi được trên đường ngang thứ i (y = y0 + i·DY) */
  dai: Khoang[];
}

/** Có tính nền này ở dải y không: trong dải cầu, khoảng trên sông (gam) chỉ tính mặt cầu (nền doc). */
function nenTaiDai(scene: Scene, y: number) {
  const tr = scene.terrain;
  const trongCau = !!tr && y >= tr.y0 && y <= tr.y1;
  const gam = trongCau ? tr!.gam : undefined;
  return { trongCau, gam };
}

/**
 * Vật nằm DƯỚI mặt đường dốc / mặt cầu (vd. trụ cầu dưới gầm): chân vật đặt ở cao độ tuyệt đối `z0` (mặc định 0 – như hình 3D vẽ),
 * đỉnh thấp hơn mặt đường tại tâm vật → không chắn ai trên mặt đường, không che tầm nhìn trên cầu.
 */
function duoiMatDuong(scene: Scene, o: SceneObject): boolean {
  return !!scene.terrain && (o.z0 ?? 0) + o.h < caoDo(scene, o.x, o.y) - 0.05;
}

const _cacheMat = new WeakMap<Scene, MatDiDuoc>();
export function matDiDuoc(scene: Scene): MatDiDuoc {
  const c = _cacheMat.get(scene);
  if (c) return c;
  const [, by0, , by1] = scene.bounds;
  const y0 = Math.floor(by0 / DY) * DY;
  const n = Math.ceil((by1 - y0) / DY) + 1;
  const thuyen = diThuyen(scene);
  const nen = scene.ground.filter((g) => (thuyen ? g.kind === "water" : NEN_DI_DUOC.has(g.kind)));
  const nuoc = thuyen ? [] : scene.ground.filter((g) => g.kind === "water");
  const dac = scene.objects.filter((o) => VAT_DAC.has(o.kind) && !(o.z0 && o.z0 > 2) && !duoiMatDuong(scene, o)).map(dayVat);
  const dai: Khoang[] = [];
  for (let i = 0; i < n; i++) {
    const y = y0 + i * DY;
    const { trongCau, gam } = nenTaiDai(scene, y);
    const cat = (ds: typeof nen) => hopKhoang(...ds.map((g) => khoangDaGiac(g.poly, y)));
    // dải cầu có khoảng trên sông (gam): ở khoảng đó chỉ tính mặt cầu (nền doc), bờ / nước dưới gầm cầu bỏ
    let k = gam ? hopKhoang(cat(nen.filter((g) => g.doc)), truKhoang(cat(nen.filter((g) => !g.doc)), [[gam[0], gam[1]]])) : cat(nen);
    // nước: trừ đi, trừ phần nằm dưới mặt cầu (khoảng gam của dải cầu) – trước đây trừ cả phần này nên mặt cầu thành rỗng
    const nk = cat(nuoc.filter((g) => !trongCau || !g.doc));
    k = truKhoang(k, gam ? truKhoang(nk, [[gam[0], gam[1]]]) : nk);
    k = truKhoang(k, hopKhoang(...dac.map((p) => khoangDaGiac(p, y))));
    dai.push(k);
  }
  const m = { y0, dai };
  _cacheMat.set(scene, m);
  return m;
}

// ---------------------------------------------------------------------------------------------------- mắt + vật che
export interface Mat {
  x: number;
  y: number;
  /** cao độ tuyệt đối của mắt (m) */
  z: number;
  /** cao độ mặt đất dưới mắt */
  dat: number;
}

/** Vị trí mắt người lái / người đi bộ: xe hai bánh ở giữa xe, ô tô / xe lớn ngồi bên TRÁI phía trước. */
export function matCua(scene: Scene, vocab: Vocab, variant: VariantId, a: SceneActor, t: number): Mat {
  const p = poseOf(scene, variant, a, t);
  const d = vocab.vehicles[a.type];
  const L = d?.L ?? 0.5;
  const W = d?.W ?? 0.5;
  const haiBanh = !d || d.kind !== "vehicle" || L < 2.2;
  const u = haiBanh ? 0 : L / 2 - Math.min(1.6, 0.35 * L);
  const v = haiBanh ? 0 : Math.min(0.5, W / 4);
  const c = Math.cos(p.h);
  const s = Math.sin(p.h);
  const x = p.x + u * c - v * s;
  const y = p.y + u * s + v * c;
  const dat = caoDo(scene, x, y);
  return { x, y, z: dat + (d?.eye ?? 1.5), dat };
}

export interface VatChe {
  /** id xe (vật tĩnh: không có) – để bỏ qua chính xe đang xét */
  id?: string;
  day: Pt[];
  /** cao độ tuyệt đối đỉnh vật */
  dinh: number;
}

const _cacheTinh = new WeakMap<Scene, VatChe[]>();
function vatCheTinh(scene: Scene, vocab: Vocab): VatChe[] {
  const c = _cacheTinh.get(scene);
  if (c) return c;
  const out = scene.objects
    .filter((o) => VAT_CHE.has(o.kind) && !(o.z0 && o.z0 > 2) && !duoiMatDuong(scene, o))
    // chân vật ở cao độ tuyệt đối z0 (mặc định 0, như hình 3D vẽ)
    .map((o) => ({ day: dayVat(o), dinh: (o.z0 ?? 0) + Math.max(o.h || vocab.objects[o.kind]?.h || 1, 0.05) }));
  _cacheTinh.set(scene, out);
  return out;
}

/** Thân các xe đang hiện (kể cả rơ-moóc) – vật che động. Người đi bộ, động vật quá nhỏ → không tính. */
function vatCheXe(scene: Scene, vocab: Vocab, variant: VariantId, t: number): VatChe[] {
  const out: VatChe[] = [];
  for (const a of scene.actors) {
    const d = vocab.vehicles[a.type];
    if (!d || (d.kind !== "vehicle" && d.kind !== "boat") || !hienXe(scene, variant, a, t)) continue;
    const p = poseOf(scene, variant, a, t);
    const z = caoDo(scene, p.x, p.y);
    out.push({ id: a.id, day: dayThan(p, -d.L / 2, d.L / 2, d.W / 2), dinh: z + d.H });
    const kr = khungRoMooc(d.trailer, p);
    if (d.trailer && kr) out.push({ id: a.id, day: dayThan(kr, -d.trailer.L, 0, d.trailer.W / 2), dinh: z + d.trailer.H });
  }
  return out;
}

/**
 * BÓNG CHE của một vật nhìn từ mắt: vùng sau vật (bao lồi của đáy + đáy chiếu ra xa) mà người cao `cao` đứng trong đó không được
 * thấy. Vật cao hơn cả mắt và người: bóng dài tới `R`. Vật thấp hơn mắt nhưng cao hơn người: bóng chỉ dài tới chỗ tia nhìn lướt
 * qua đỉnh vật chạm đỉnh đầu người. Vật thấp hơn người: không che.
 */
export function bongChe(mat: Mat, v: VatChe, cao: number, R = BAN_KINH_CHE): Pt[] | null {
  if (pointInPoly([mat.x, mat.y], v.day)) return null;
  const day = v.day;
  const d = Math.min(...day.map((p) => Math.hypot(p[0] - mat.x, p[1] - mat.y)));
  if (d > R) return null;
  const dau = mat.dat + cao; // đỉnh đầu người (cao độ tuyệt đối; coi mặt đất quanh mắt phẳng)
  if (v.dinh < dau) return null; // vật thấp hơn đầu người → không che
  // vật cao hơn mắt: che tới R; thấp hơn mắt: tia lướt qua đỉnh vật chạm đầu người ở khoảng d·(mắt − đầu)/(mắt − đỉnh)
  const D = v.dinh >= mat.z ? R : Math.min(R, (d * (mat.z - dau)) / (mat.z - v.dinh));
  if (D <= d + 0.05) return null;
  const xa = day.map(([x, y]): Pt => {
    const r = Math.hypot(x - mat.x, y - mat.y) || 1;
    const k = Math.max(D, r) / r;
    return [mat.x + (x - mat.x) * k, mat.y + (y - mat.y) * k];
  });
  return baoLoi([...day, ...xa]);
}

/** Đỉnh dốc che (cảnh có địa hình): đường ngắm từ mắt tới đỉnh đầu người tại (x, y) có chui xuống dưới mặt đường không. */
export function docChe(scene: Scene, mat: Mat, x: number, y: number, cao: number): boolean {
  if (!scene.terrain) return false;
  const zt = caoDo(scene, x, y) + cao;
  const n = Math.max(6, Math.ceil(Math.hypot(x - mat.x, y - mat.y) / 2));
  for (let k = 1; k < n; k++) {
    const s = k / n;
    const px = mat.x + (x - mat.x) * s;
    const py = mat.y + (y - mat.y) * s;
    if (caoDo(scene, px, py) > mat.z + (zt - mat.z) * s + 0.05) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------------------------------- tính cho một thời điểm
export interface LopQuanSat {
  id: string;
  mat: Mat;
  /** khoảng VÙNG MÙ theo dải (chỉ trên mặt đi được) – vùng che được người / xe cao `observer.targetH` */
  mu: Map<number, Khoang>;
  /** vùng mù THẤP: chỉ che người thấp hơn mục tiêu (vẽ nhạt), đã trừ `mu` */
  muThap: Map<number, Khoang>;
  /** phần vùng mù ở BÊN ĐANG XI NHAN (tô đậm thêm, nằm trong `mu`); rỗng khi không xi nhan */
  muNoi: Map<number, Khoang>;
  /** hướng xi nhan của người quan sát lúc t: 1 trái, −1 phải, 0 không */
  xiNhan: -1 | 0 | 1;
  /** khoảng BÓNG CHE theo dải (đã trừ vùng mù) */
  che: Map<number, Khoang>;
  /** các đa giác bóng che (để tra điểm) */
  bong: { id?: string; poly: Pt[] }[];
}
export interface KetQuaTamNhin {
  y0: number;
  /** vùng mù của từng người quan sát (`che` rỗng – bóng che tính từ mắt Bạn ở `ban`) */
  lop: LopQuanSat[];
  /** chỗ BẠN không nhìn thấy: `che` + `bong` (null khi Bạn chưa vào cảnh / không tính) */
  ban: LopQuanSat | null;
}

/** Vùng nằm bên trái (1) / phải (−1) của xe – theo độ lệch ngang của tâm vùng so với trục xe; ở giữa (trước / sau): 0. */
function benVung(poly: Pt[], p: Pose): -1 | 0 | 1 {
  const cx = poly.reduce((s, q) => s + q[0], 0) / poly.length - p.x;
  const cy = poly.reduce((s, q) => s + q[1], 0) / poly.length - p.y;
  const ngang = -cx * Math.sin(p.h) + cy * Math.cos(p.h);
  return ngang > 0.5 ? 1 : ngang < -0.5 ? -1 : 0;
}

/** Người quan sát có đang vẽ vùng không (xe đã vào cảnh, tài xế không xuống xe). */
function dangQuanSat(scene: Scene, variant: VariantId, a: SceneActor, t: number) {
  return hienXe(scene, variant, a, t) && !scene.actors.some((x) => x.taiXeCua === a.id && hienXe(scene, variant, x, t));
}

export function tinhTamNhin(scene: Scene, vocab: Vocab, variant: VariantId, t: number, opt: { R?: number; che?: boolean } = {}): KetQuaTamNhin {
  const md = matDiDuoc(scene);
  const cao = scene.observer.targetH;
  const off = new Set(scene.zonesOff?.[variant] ?? []);
  const lop: LopQuanSat[] = [];
  for (const id of quanSat(scene)) {
    const a = scene.actors.find((x) => x.id === id);
    if (!a || !dangQuanSat(scene, variant, a, t)) continue;
    const o = observerZones(scene, vocab, variant, t, id);
    const zs = (o?.zones ?? []).filter((z) => !off.has(z.name));
    const zones = zs.filter((z) => z.hmax >= cao);
    const thap = zs.filter((z) => z.hmax < cao);
    // xi nhan bật → vùng nằm hẳn về bên rẽ (tâm vùng lệch ngang > 0,5 m về phía đó, tính theo khung xe / rơ-moóc) tô đậm thêm
    const xi = xiNhan(scene, variant, a, t);
    const noi = xi && o ? zones.filter((z) => benVung(z.poly, o.pose) === xi) : [];
    const mat = matCua(scene, vocab, variant, a, t);
    const ys = zs.flatMap((z) => z.poly.map((p) => p[1]));
    const mu = new Map<number, Khoang>();
    const muThap = new Map<number, Khoang>();
    const muNoi = new Map<number, Khoang>();
    if (ys.length) {
      const i0 = Math.max(0, Math.floor((Math.min(...ys) - md.y0) / DY));
      const i1 = Math.min(md.dai.length - 1, Math.ceil((Math.max(...ys) - md.y0) / DY));
      for (let i = i0; i <= i1; i++) {
        const di = md.dai[i];
        if (!di.length) continue;
        const y = md.y0 + i * DY;
        const m = giaoKhoang(hopKhoang(...zones.map((z) => khoangDaGiac(z.poly, y))), di);
        if (m.length) mu.set(i, m);
        if (noi.length && m.length) {
          const mn = giaoKhoang(hopKhoang(...noi.map((z) => khoangDaGiac(z.poly, y))), m);
          if (mn.length) muNoi.set(i, mn);
        }
        if (thap.length) {
          const mt = truKhoang(giaoKhoang(hopKhoang(...thap.map((z) => khoangDaGiac(z.poly, y))), di), m);
          if (mt.length) muThap.set(i, mt);
        }
      }
    }
    lop.push({ id, mat, mu, muThap, muNoi, xiNhan: xi, che: new Map(), bong: [] });
  }
  return { y0: md.y0, lop, ban: opt.che === false ? null : tamNhinBan(scene, vocab, variant, t, opt.R ?? BAN_KINH_CHE) };
}

/** "Bạn" của cảnh (người chơi). */
export function banCua(scene: Scene): SceneActor | undefined {
  return scene.actors.find((a) => a.role === "player");
}

/**
 * CHỖ BẠN KHÔNG NHÌN THẤY (tím): bóng che nhìn từ mắt "Bạn" – nhà, tường, trụ, bồn cây, xe khác, đỉnh dốc – trong bán kính R, chỉ
 * trên mặt đi được. Người / xe cao `CAO_CAN_THAY` đứng trong đó thì Bạn không thấy.
 */
export function tamNhinBan(scene: Scene, vocab: Vocab, variant: VariantId, t: number, R = BAN_KINH_CHE): LopQuanSat | null {
  const ban = banCua(scene);
  if (!ban || !hienXe(scene, variant, ban, t)) return null;
  const md = matDiDuoc(scene);
  const cao = CAO_CAN_THAY;
  const mat = matCua(scene, vocab, variant, ban, t);
  if (scene.khongTim) return { id: ban.id, mat, mu: new Map(), muThap: new Map(), muNoi: new Map(), xiNhan: 0, che: new Map(), bong: [] };
  const bong = [...vatCheTinh(scene, vocab), ...vatCheXe(scene, vocab, variant, t).filter((v) => v.id !== ban.id)]
    .map((v) => ({ id: v.id, poly: bongChe(mat, v, cao, R) }))
    .filter((b): b is { id: string | undefined; poly: Pt[] } => !!b.poly);
  const moi = scene.moiTruong && vungNhinMoi(scene.moiTruong, variant, t, mat, poseOf(scene, variant, ban, t).h);
  const che = new Map<number, Khoang>();
  const i0 = Math.max(0, Math.floor((mat.y - R - md.y0) / DY));
  const i1 = Math.min(md.dai.length - 1, Math.ceil((mat.y + R - md.y0) / DY));
  for (let i = i0; i <= i1; i++) {
    const di = md.dai[i];
    if (!di.length) continue;
    const y = md.y0 + i * DY;
    const dy = y - mat.y;
    if (Math.abs(dy) >= R) continue;
    const nua = Math.sqrt(R * R - dy * dy);
    const vung = giaoKhoang(di, [[mat.x - nua, mat.x + nua]]);
    let c = giaoKhoang(hopKhoang(...bong.map((b) => khoangDaGiac(b.poly, y))), vung);
    // đỉnh dốc: lấy mẫu 1 m trên phần đi được trong dải địa hình
    if (scene.terrain && y >= scene.terrain.y0 && y <= scene.terrain.y1) {
      const doc: Khoang = [];
      for (const [a0, b0] of vung)
        for (let x = a0 + 0.5; x < b0; x += 1)
          if (docChe(scene, mat, x, y, cao)) {
            const l = doc[doc.length - 1];
            if (l && x - 0.5 <= l[1] + 1e-6) l[1] = Math.min(b0, x + 0.5);
            else doc.push([Math.max(a0, x - 0.5), Math.min(b0, x + 0.5)]);
          }
      c = hopKhoang(c, doc);
    }
    // mưa, sương, chói, đường tối: ngoài quãng nhìn cũng là chỗ Bạn không thấy
    if (moi) {
      const k = khoangDaGiac(moi.poly, y);
      c = hopKhoang(c, moi.trong ? truKhoang(vung, k) : giaoKhoang(k, vung));
    }
    if (c.length) che.set(i, c);
  }
  return { id: ban.id, mat, mu: new Map(), muThap: new Map(), muNoi: new Map(), xiNhan: 0, che, bong };
}

// ---------------------------------------------------------------------------------------------------- tra điểm / nhìn nhau
/** Điểm (x, y) có bị che với mắt không (bóng của vật khác `boQua`, hoặc đỉnh dốc). */
export function biCheTai(scene: Scene, l: LopQuanSat, x: number, y: number, boQua?: string, cao = scene.observer.targetH): boolean {
  if (l.bong.some((b) => b.id !== boQua && pointInPoly([x, y], b.poly))) return true;
  return docChe(scene, l.mat, x, y, cao);
}

/** Cả thân người / xe `b` nằm ngoài quãng nhìn của Bạn vì mưa, sương, chói, đường tối (cảnh không có điều kiện đó: luôn false). */
export function ngoaiQuangNhin(scene: Scene, vocab: Vocab, variant: VariantId, t: number, b: SceneActor): boolean {
  const mt = scene.moiTruong;
  const ban = banCua(scene);
  if (!mt || !ban || ban.id === b.id) return false;
  const p = poseOf(scene, variant, b, t);
  const d = vocab.vehicles[b.type];
  const mat = matCua(scene, vocab, variant, ban, t);
  const h = poseOf(scene, variant, ban, t).h;
  const diem: Pt[] = [[p.x, p.y], ...(d ? dayThan(p, -d.L / 2, d.L / 2, d.W / 2) : [])];
  return !diem.some((q) => thayDiemMoi(mt, variant, t, mat, h, q));
}

export type LyDo = "vung_mu" | "bi_che";
export interface TrangThaiKhuat {
  /** người / xe khác bị khuất với người quan sát nào, vì sao */
  ds: { actor: SceneActor; nguoiQuanSat: string; lyDo: LyDo }[];
}

/**
 * Người / xe nào đang bị khuất lúc t: trong vùng mù của người quan sát (ưu tiên, đỏ) hoặc bị vật / xe khác / đỉnh dốc che khỏi mắt
 * BẠN (tím).
 */
export function trangThaiKhuat(scene: Scene, vocab: Vocab, variant: VariantId, t: number, kq = tinhTamNhin(scene, vocab, variant, t)): TrangThaiKhuat {
  const ds: TrangThaiKhuat["ds"] = [];
  const cao = scene.observer.targetH;
  for (const l of kq.lop) {
    const o = observerZones(scene, vocab, variant, t, l.id);
    const off = new Set(scene.zonesOff?.[variant] ?? []);
    const zones = (o?.zones ?? []).filter((z) => !off.has(z.name) && z.hmax >= cao);
    for (const a of scene.actors) {
      if (a.id === l.id || a.role === "obstacle" || !hienXe(scene, variant, a, t) || ds.some((d) => d.actor.id === a.id)) continue;
      const p = poseOf(scene, variant, a, t);
      if (zones.some((z) => pointInPoly([p.x, p.y], z.poly))) ds.push({ actor: a, nguoiQuanSat: l.id, lyDo: "vung_mu" });
    }
  }
  const b = kq.ban;
  if (b)
    for (const a of scene.actors) {
      if (a.id === b.id || a.role === "obstacle" || a.type === "toa_tau" || !hienXe(scene, variant, a, t) || ds.some((d) => d.actor.id === a.id)) continue;
      const p = { ...poseOf(scene, variant, a, t) };
      if (a.khuatMui) {
        const nua = (vocab.vehicles[a.type]?.L ?? 0) / 2;
        p.x += nua * Math.cos(p.h);
        p.y += nua * Math.sin(p.h);
      }
      if (
        Math.hypot(p.x - b.mat.x, p.y - b.mat.y) < BAN_KINH_CHE &&
        (biCheTai(scene, b, p.x, p.y, a.id, CAO_CAN_THAY) || ngoaiQuangNhin(scene, vocab, variant, t, a))
      )
        ds.push({ actor: a, nguoiQuanSat: b.id, lyDo: "bi_che" });
    }
  return { ds };
}

/**
 * A có thấy B không (một chiều): B ngoài vùng mù của A (bộ vùng theo chiều cao `cao`) và đường ngắm từ mắt A tới B không bị vật,
 * xe khác hay đỉnh dốc che. Trả lý do khi không thấy.
 */
export function thay(scene: Scene, vocab: Vocab, variant: VariantId, t: number, a: SceneActor, b: SceneActor, cao?: number): { thay: boolean; lyDo?: LyDo } {
  const h = cao ?? caoMucTieu(vocab, b) ?? scene.observer.targetH;
  const p = poseOf(scene, variant, b, t);
  const d = vocab.vehicles[a.type];
  const pa = poseOf(scene, variant, a, t);
  const zones = chonDai(d?.zones ?? [], h).map((z) =>
    z.poly.map((q) => [pa.x + q[0] * Math.cos(pa.h) - q[1] * Math.sin(pa.h), pa.y + q[0] * Math.sin(pa.h) + q[1] * Math.cos(pa.h)] as Pt),
  );
  const kr = khungRoMooc(d?.trailer, pa);
  if (d?.trailer && kr)
    for (const z of chonDai(d.trailer.zones, h))
      zones.push(z.poly.map((q) => [kr.x + q[0] * Math.cos(kr.h) - q[1] * Math.sin(kr.h), kr.y + q[0] * Math.sin(kr.h) + q[1] * Math.cos(kr.h)] as Pt));
  if (zones.some((z) => pointInPoly([p.x, p.y], z))) return { thay: false, lyDo: "vung_mu" };
  if (a.id === banCua(scene)?.id && ngoaiQuangNhin(scene, vocab, variant, t, b)) return { thay: false, lyDo: "bi_che" };
  // đường ngắm: thấy được MỘT phần thân B (tâm hoặc một góc thân) là thấy
  const mat = matCua(scene, vocab, variant, a, t);
  const che = [...vatCheTinh(scene, vocab), ...vatCheXe(scene, vocab, variant, t).filter((v) => v.id !== a.id && v.id !== b.id)];
  const db = vocab.vehicles[b.type];
  const diem: Pt[] = [[p.x, p.y], ...(db && db.kind === "vehicle" ? dayThan(p, -db.L / 2, db.L / 2, db.W / 2) : [])];
  const bong = che.map((v) => bongChe(mat, v, h, 200)).filter((x): x is Pt[] => !!x);
  const khuat = (q: Pt) => bong.some((bo) => pointInPoly(q, bo)) || docChe(scene, mat, q[0], q[1], h);
  if (diem.every(khuat)) return { thay: false, lyDo: "bi_che" };
  return { thay: true };
}

/** Chiều cao cần thấy của một người / xe: xe hai bánh tính tới đầu người lái (mắt + 0,1 m), còn lại theo chiều cao thân. */
export function caoMucTieu(vocab: Vocab, a: SceneActor): number | undefined {
  const d = vocab.vehicles[a.type];
  if (!d) return undefined;
  return d.kind === "vehicle" && d.L < 2.2 ? d.eye + 0.1 : d.H;
}

/** Hai chiều: A thấy B? B thấy A? */
export function nhinNhau(scene: Scene, vocab: Vocab, variant: VariantId, t: number, a: SceneActor, b: SceneActor) {
  return { aThayB: thay(scene, vocab, variant, t, a, b), bThayA: thay(scene, vocab, variant, t, b, a) };
}

export { trongKhoang };

// ---------------------------------------------------------------------------------------------------- vùng quét khi rẽ (GĐ3)
/** Xe từ dài này trở lên (hoặc có rơ-moóc) mới tính vùng quét. */
export const DAI_XE_QUET = 5;
/** Nhìn trước bao nhiêu giây. */
export const GIAY_QUET = 3;

export interface VungQuet {
  id: string;
  /** khoảng theo đường ngang (cùng lưới với mặt đi được): chỗ thân sau / rơ-moóc sắp đè lên mà đầu xe KHÔNG đi qua */
  dai: Map<number, Khoang>;
}

/**
 * VÙNG QUÉT VÀO TRONG CUA (chênh lệch vết bánh): khi xe dài rẽ, bánh sau và rơ-moóc không đi theo vết bánh trước mà cắt vào phía
 * trong cua; đuôi xe cũng văng ra phía ngoài một chút. Tính từ quỹ đạo: vùng thân xe (kể cả rơ-moóc) sẽ đè lên trong GIAY_QUET giây
 * tới, TRỪ hành lang đầu xe đã / sẽ đi qua (đoạn đầu 1 m, từ lúc đầu xe đi qua chỗ đuôi đang đứng tới hết GIAY_QUET) → phần còn lại
 * là chỗ người đứng "ngoài đường xe đi" vẫn bị thân sau quét trúng. Đi thẳng: rỗng. Chỉ trên mặt đi được.
 */
export function vungQuet(scene: Scene, vocab: Vocab, variant: VariantId, t: number): VungQuet[] {
  const md = matDiDuoc(scene);
  const out: VungQuet[] = [];
  const tr = scene.variants[variant].tracks;
  for (const a of scene.actors) {
    const d = vocab.vehicles[a.type];
    if (!d || d.kind !== "vehicle" || (d.L < DAI_XE_QUET && !d.trailer) || !hienXe(scene, variant, a, t) || (tr[a.id]?.length ?? 0) < 2) continue;
    const p0 = poseOf(scene, variant, a, t);
    const p1 = poseOf(scene, variant, a, t + GIAY_QUET);
    const daiTong = d.L + (d.trailer ? d.trailer.L : 0);
    // chỉ xe đang / sắp đổi hướng và có di chuyển
    const quay = Math.max(Math.abs(angDiff(p0.h, p1.h)), Math.abs(angDiff(p0.h2 ?? p0.h, p1.h2 ?? p1.h)));
    if (quay < 0.2 || Math.hypot(p1.x - p0.x, p1.y - p0.y) < 1) continue;
    const lui = dangLui(scene, variant, a, t);
    const than = (p: Pose): Pt[][] => {
      const ds = [dayThan(p, -d.L / 2, d.L / 2, d.W / 2)];
      const kr = khungRoMooc(d.trailer, p);
      if (d.trailer && kr) ds.push(dayThan(kr, -d.trailer.L, 0, d.trailer.W / 2));
      return ds;
    };
    // đầu dẫn đường: mũi xe (đi lùi: đuôi xe / đuôi rơ-moóc)
    const dau = (p: Pose): Pt[] => {
      if (!lui) return dayThan(p, d.L / 2 - 1, d.L / 2, d.W / 2);
      const kr = khungRoMooc(d.trailer, p);
      return d.trailer && kr ? dayThan(kr, -d.trailer.L, -d.trailer.L + 1, d.trailer.W / 2) : dayThan(p, -d.L / 2, -d.L / 2 + 1, d.W / 2);
    };
    const B = 0.1;
    const thanTo: Pt[][] = [];
    for (let k = 0; k <= GIAY_QUET + 1e-9; k += B) thanTo.push(...than(poseOf(scene, variant, a, t + k)));
    // hành lang đầu xe: bao lồi hai vị trí liền nhau (không hở giữa hai mẫu); lùi về trước đủ để đầu xe đi qua chỗ đuôi đang đứng
    const v = Math.max(0.5, Math.hypot(p1.x - p0.x, p1.y - p0.y) / GIAY_QUET);
    const tLui = Math.min(15, (daiTong + 2) / v);
    const hanhLang: Pt[][] = [];
    let truoc = dau(poseOf(scene, variant, a, t - tLui));
    for (let k = -tLui + 2 * B; k <= GIAY_QUET + 1e-9; k += 2 * B) {
      const moi = dau(poseOf(scene, variant, a, t + k));
      hanhLang.push(baoLoi([...truoc, ...moi]));
      truoc = moi;
    }
    const hienTai = than(p0);
    const ys = thanTo.flatMap((q) => q.map((x) => x[1]));
    const i0 = Math.max(0, Math.floor((Math.min(...ys) - md.y0) / DY));
    const i1 = Math.min(md.dai.length - 1, Math.ceil((Math.max(...ys) - md.y0) / DY));
    const dai = new Map<number, Khoang>();
    for (let i = i0; i <= i1; i++) {
      const y = md.y0 + i * DY;
      const cat = (ds: Pt[][]) => hopKhoang(...ds.map((q) => khoangDaGiac(q, y)));
      let k = truKhoang(cat(thanTo), cat(hanhLang));
      k = truKhoang(k, cat(hienTai));
      k = giaoKhoang(k, md.dai[i]).filter(([x0, x1]) => x1 - x0 > 0.15);
      if (k.length) dai.set(i, k);
    }
    // bỏ mảnh vụn (cả vùng dưới ~0,5 m²)
    let dt = 0;
    for (const k of dai.values()) for (const [x0, x1] of k) dt += (x1 - x0) * DY;
    if (dt > 0.5) out.push({ id: a.id, dai });
  }
  return out;
}

/** Người / xe đang đứng trong vùng quét của xe khác lúc t. */
export function trongVungQuet(scene: Scene, variant: VariantId, t: number, vq: VungQuet[], y0: number): { actor: SceneActor; xe: string }[] {
  const out: { actor: SceneActor; xe: string }[] = [];
  for (const q of vq)
    for (const a of scene.actors) {
      if (a.id === q.id || a.role === "obstacle" || !hienXe(scene, variant, a, t) || out.some((o) => o.actor.id === a.id)) continue;
      const p = poseOf(scene, variant, a, t);
      if (trongKhoang(q.dai.get(Math.round((p.y - y0) / DY)) ?? [], p.x)) out.push({ actor: a, xe: q.id });
    }
  return out;
}

// ---------------------------------------------------------------------------------------------------- dùng cho hình vẽ (mỗi khung)
/**
 * Tầm nhìn để VẼ lúc t: vùng mù tính đúng t (bám theo xe, ~1 ms), bóng che + vùng quét khi rẽ tính theo t làm tròn 1/30 s, máy yếu 0,1 s (đắt hơn)
 * rồi nhớ lại. Trạng thái khuất (vòng đỏ / vòng xám quanh người, xe) nhớ theo đúng t để mỗi xe trong một khung dùng chung.
 */
let _che: { scene: Scene; vocab: Vocab; variant: VariantId; tq: number; kq: KetQuaTamNhin; quet: VungQuet[] } | null = null;
let _ve: {
  scene: Scene;
  vocab: Vocab;
  variant: VariantId;
  t: number;
  kq: KetQuaTamNhin;
  tt: TrangThaiKhuat;
  quet: VungQuet[];
  trongQuet: { actor: SceneActor; xe: string }[];
} | null = null;

/**
 * Bóng che tím tính ở mốc tq (thưa) – giữa hai mốc DỜI theo mắt Bạn (lúc t so với lúc tq) để lớp tím đi liền với xe, không nhảy
 * từng bậc; cắt lại theo mặt đi được.
 */
function dichBan(scene: Scene, vocab: Vocab, variant: VariantId, t: number, b: LopQuanSat | null): LopQuanSat | null {
  const ban = banCua(scene);
  if (!b || !ban || !hienXe(scene, variant, ban, t)) return b;
  const m = matCua(scene, vocab, variant, ban, t);
  const dx = m.x - b.mat.x;
  const di = Math.round((m.y - b.mat.y) / DY);
  if (Math.abs(dx) < 1e-3 && di === 0) return b;
  const md = matDiDuoc(scene);
  const che = new Map<number, Khoang>();
  for (const [i, k] of b.che) {
    const j = i + di;
    const nen = md.dai[j];
    if (!nen?.length) continue;
    const c = giaoKhoang(
      k.map(([a, c2]) => [a + dx, c2 + dx] as [number, number]),
      nen,
    );
    if (c.length) che.set(j, c);
  }
  const dy = m.y - b.mat.y;
  const bong = b.bong.map((x) => ({ ...x, poly: x.poly.map(([px, py]) => [px + dx, py + dy] as Pt) }));
  return { ...b, mat: m, che, bong };
}

export function tamNhinVe(
  scene: Scene,
  vocab: Vocab,
  variant: VariantId,
  t0: number,
  /** máy yếu: bóng che tím + vùng quét tính 10 lần / giây (vùng mù đỏ luôn tính đúng t) */
  nhe = false,
): { kq: KetQuaTamNhin; tt: TrangThaiKhuat; quet: VungQuet[]; trongQuet: { actor: SceneActor; xe: string }[] } {
  const t = t0;
  if (_ve && _ve.scene === scene && _ve.vocab === vocab && _ve.variant === variant && _ve.t === t) return _ve;
  // bóng che tím: máy yếu 10 lần / giây; máy mạnh 30 lần / giây (10 lần thì xe 45 km/h nhảy 1,25 m mỗi lần – trông giật)
  const tq = nhe ? Math.round(t * 10) / 10 : Math.round(t * 30) / 30;
  if (!_che || _che.scene !== scene || _che.vocab !== vocab || _che.variant !== variant || _che.tq !== tq)
    _che = { scene, vocab, variant, tq, kq: tinhTamNhin(scene, vocab, variant, tq), quet: vungQuet(scene, vocab, variant, tq) };
  const mu = tinhTamNhin(scene, vocab, variant, t, { che: false });
  // chỗ Bạn không thấy (lúc tq, thay đổi chậm) + vùng mù đúng lúc t
  const kq: KetQuaTamNhin = { y0: mu.y0, lop: mu.lop, ban: dichBan(scene, vocab, variant, t, _che.kq.ban) };
  const quet = _che.quet;
  _ve = { scene, vocab, variant, t, kq, tt: trangThaiKhuat(scene, vocab, variant, t, kq), quet, trongQuet: trongVungQuet(scene, variant, t, quet, kq.y0) };
  return _ve;
}

/**
 * Duyệt các HÌNH THANG của một lớp khoảng: khoảng trên đường ngang i nối với khoảng tương ứng trên đường i + 1 (cùng số khoảng, từng
 * cặp chồng nhau) → mép xiên trơn, không răng cưa. Chỗ đổi số khoảng (vùng tách / nhập quanh nhà): vẽ ô chữ nhật cao nửa dải mỗi bên.
 * cb(a0, b0, ya, a1, b1, yb): đáy dưới [a0, b0] ở ya, đáy trên [a1, b1] ở yb.
 */
export function hinhThang(
  y0: number,
  m: Map<number, Khoang>,
  cb: (a0: number, b0: number, ya: number, a1: number, b1: number, yb: number) => void,
  /** nối đường i với đường i + buoc (máy yếu: 2 → một nửa số hình) */
  buoc = 1,
) {
  const h = DY * buoc;
  for (const [i, k] of m) {
    if (i % buoc) continue;
    const ya = y0 + i * DY;
    const tren = m.get(i + buoc);
    if (tren && tren.length === k.length && k.every(([a, b], j) => a < tren[j][1] && tren[j][0] < b)) {
      k.forEach(([a, b], j) => cb(a, b, ya, tren[j][0], tren[j][1], ya + h));
      continue;
    }
    // không nối được: nửa dải phía trên của đường i, và nửa dải phía dưới của đường i + buoc
    for (const [a, b] of k) cb(a, b, ya, a, b, ya + h / 2);
    if (tren) for (const [a, b] of tren) cb(a, b, ya + h / 2, a, b, ya + h);
  }
}
