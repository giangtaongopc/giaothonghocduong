// THUẬT TOÁN E – MÔ HÌNH CẢNH NƠI GIAO NHAU + QUỸ ĐẠO + MA TRẬN XUNG ĐỘT (đặc tả prompt 2 mục E1, E2).
// TypeScript thuần, tất định (sin / cos tự tính – detCos2Pi), chạy ở trình duyệt, Deno, Node.
//
// Toạ độ: x Đông, y Bắc (m), góc đo NGƯỢC chiều kim đồng hồ từ hướng Đông (độ). Đi bên PHẢI (Việt Nam).
// Mỗi NHÁNH có một góc (hướng từ tâm nút giao ra nhánh). Xe đến từ nhánh a đi vào tâm theo hướng a + 180°.
// Hướng đi: so góc nhánh ra với hướng đi vào: ≈ 0° đi thẳng, > 0 rẽ trái, < 0 rẽ phải, 180° quay đầu.

import { detCos2Pi, detSin2Pi } from "../prng.ts";

export type JunctionKind = "nga-ba" | "nga-tu" | "nga-nam" | "vong-xuyen";
/** Màu đèn của một nhánh (đèn chính – hướng đi thẳng / rẽ như nhau). */
export type Light = "xanh" | "vang" | "do" | "vang-nhap-nhay" | "tat";
export type Move = "thang" | "trai" | "phai" | "quay-dau";
/** Xe ưu tiên theo Luật 36 Điều 27 khoản 2 (a: chữa cháy; b: quân sự, công an, kiểm sát làm nhiệm vụ khẩn cấp, đoàn xe
 * có CSGT dẫn đường; c: cứu thương; d: hộ đê, cứu nạn…; đ: đoàn xe tang). */
export type EmergencyClass = "a" | "b" | "c" | "d" | "dd";
export type VehicleKind =
  | "xe-con"
  | "xe-tai"
  | "xe-khach"
  | "xe-buyt"
  | "mo-to"
  | "xe-gan-may"
  | "xe-may-dien"
  | "xe-dap"
  | "xe-dap-dien"
  | "xich-lo"
  | "xe-bon"
  | "xe-container"
  | "xe-cong-an"
  | "xe-quan-su"
  | "xe-chua-chay"
  | "xe-cuu-thuong";

/**
 * Xe thô sơ (Luật 36 Điều 15 khoản 3 chỉ buộc NGƯỜI LÁI XE cơ giới chuyển hướng nhường xe đi ngược chiều). Luật 36 Điều 34
 * khoản 2 điểm b: xe thô sơ gồm "xe đạp máy, gồm cả xe đạp điện" (trợ lực ngắt khi dừng đạp hoặc tới 25 km/h); điểm c: xe xích lô.
 * Xe máy điện (động cơ điện ≤ 4 kW, ≤ 50 km/h) là XE GẮN MÁY (Điều 34 khoản 1 điểm g) – xe cơ giới.
 */
export const NON_MOTOR: readonly VehicleKind[] = ["xe-dap", "xe-dap-dien", "xich-lo"];

export interface Arm {
  id: string;
  /** Góc nhánh (độ, ngược chiều kim đồng hồ từ hướng Đông). */
  angle: number;
  /** Biển QCVN 41 cắm cho xe ĐI VÀO nút từ nhánh này (I.401, W.207x: đường ưu tiên; W.208, R.122: đường không ưu tiên…). */
  signs?: readonly string[];
  /** Đèn tín hiệu cho xe đi vào từ nhánh này (không có: không có đèn). */
  light?: Light;
  /**
   * Đèn hình mũi tên theo từng hướng (QCVN 41 mục 6.4, Phụ lục A Dạng 1 kiểu 2–4 / Dạng 2). Có mũi tên cho hướng của xe →
   * theo mũi tên; quay đầu theo mũi tên rẽ trái (6.4.1). Nhánh chỉ có đèn mũi tên (không có đèn tròn) mà hướng của xe
   * không có mũi tên → không được đi.
   */
  arrows?: Partial<Record<ArrowDir, Light>>;
}

export type ArrowDir = "trai" | "thang" | "phai";

export interface Vehicle {
  id: string;
  kind: VehicleKind;
  /** Tên hiển thị như trong câu hỏi ("Xe con (A)"). */
  label: string;
  arm: string;
  /** Nhánh ra (ưu tiên) hoặc hướng đi. */
  exit?: string;
  move?: Move;
  /** Xe ưu tiên ĐANG làm nhiệm vụ, có tín hiệu (còi, đèn) – Điều 27 khoản 3. */
  emergency?: EmergencyClass;
  /** Thứ tự trong hàng chờ cùng nhánh (0 = đầu hàng). */
  queue?: number;
  /** Xe đã vào trong nơi giao nhau (qua vạch / đang ở giữa nút) – chỉ quy tắc ĐỀ XUẤT dùng. */
  entered?: boolean;
}

export interface Officer {
  /** Tư thế (Luật 36 Điều 11 khoản 3): a – tay phải giơ thẳng đứng; b – hai tay / một tay dang ngang; c – tay phải giơ về
   * phía trước. */
  pose: "a" | "b" | "c";
  /** Hướng mặt người điều khiển nhìn tới (góc nhánh phía trước mặt) – cần cho tư thế b, c. */
  facing?: number;
}

export interface Scene {
  kind: JunctionKind;
  arms: readonly Arm[];
  vehicles: readonly Vehicle[];
  officer?: Officer;
  /** Vòng xuyến có biển R.303 / W.206 (Luật 36 Điều 22 khoản 3) – false: không có báo hiệu đi theo vòng xuyến. */
  ringSigned?: boolean;
}

// ---------------------------------------------------------------------------------------------------------------------
// Góc
// ---------------------------------------------------------------------------------------------------------------------
/** Chuẩn hoá góc về (−180, 180]. */
export function norm180(a: number): number {
  let x = ((a % 360) + 360) % 360;
  if (x > 180) x -= 360;
  return x;
}
export const cosD = (deg: number) => detCos2Pi((((deg % 360) + 360) % 360) / 360);
export const sinD = (deg: number) => detSin2Pi((((deg % 360) + 360) % 360) / 360);

export function armOf(scene: Scene, id: string): Arm {
  const a = scene.arms.find((x) => x.id === id);
  if (!a) throw new Error(`không có nhánh ${id}`);
  return a;
}

/** Góc rẽ khi đi từ nhánh `from` ra nhánh `to` (độ, (−180, 180]): 0 thẳng, + trái, − phải, 180 quay đầu. */
export function turnAngle(fromAngle: number, toAngle: number): number {
  if (norm180(toAngle - fromAngle) === 0) return 180;
  return norm180(toAngle - (fromAngle + 180));
}

export function moveOfTurn(turn: number): Move {
  if (turn === 180) return "quay-dau";
  if (Math.abs(turn) <= 30) return "thang";
  return turn > 0 ? "trai" : "phai";
}

const TARGET: Record<Move, number> = { thang: 0, trai: 90, phai: -90, "quay-dau": 180 };

/** Nhánh ra của xe: theo `exit` nếu có, nếu không chọn nhánh có góc rẽ gần hướng đi nhất. */
export function exitOf(scene: Scene, v: Vehicle): Arm {
  if (v.exit) return armOf(scene, v.exit);
  const from = armOf(scene, v.arm);
  const want = TARGET[v.move ?? "thang"];
  let best: Arm | null = null;
  let bestD = Infinity;
  for (const a of scene.arms) {
    const t = turnAngle(from.angle, a.angle);
    const d = Math.abs(norm180(t - want));
    if (d < bestD - 1e-9) {
      best = a;
      bestD = d;
    }
  }
  if (!best || bestD > 45) throw new Error(`xe ${v.id}: không có nhánh cho hướng ${v.move}`);
  return best;
}

export function moveOf(scene: Scene, v: Vehicle): Move {
  return moveOfTurn(turnAngle(armOf(scene, v.arm).angle, exitOf(scene, v).angle));
}

/**
 * Nhánh `b` ở BÊN PHẢI xe đến từ nhánh `a`: xe từ a đi vào theo hướng a + 180°, bên phải là hướng a + 90° → nhánh b nằm
 * trong nửa vòng ngược chiều kim đồng hồ kể từ a (0° < b − a < 180°). Nhánh đối diện (180°) không ở bên nào.
 */
export function isOnRight(aAngle: number, bAngle: number): boolean {
  const d = (((bAngle - aAngle) % 360) + 360) % 360;
  return d > 1e-9 && d < 180 - 1e-9;
}

// ---------------------------------------------------------------------------------------------------------------------
// Quỹ đạo + xung đột (E2)
// ---------------------------------------------------------------------------------------------------------------------
/** Bán kính miệng nút giao (m) và lệch làn (tâm làn cách tim đường). Thông số hình học CHUẨN – không phải số đo thật. */
export const GEOM = { R: 8, lane: 1.75, steps: 24 } as const;

export interface Pt {
  x: number;
  y: number;
}

/** Quỹ đạo chuẩn (Bézier bậc 2 rời rạc hoá) của một xe từ vạch vào tới vạch ra; vòng xuyến không dùng hàm này. */
export function trajectory(scene: Scene, v: Vehicle): Pt[] {
  const a = armOf(scene, v.arm).angle;
  const b = exitOf(scene, v).angle;
  const { R, lane, steps } = GEOM;
  // điểm vào: trên nhánh a, lệch sang phải chiều đi vào (hướng a + 90°); điểm ra: trên nhánh b, lệch sang phải chiều đi ra
  const p0 = { x: R * cosD(a) + lane * cosD(a + 90), y: R * sinD(a) + lane * sinD(a + 90) };
  const p2 = { x: R * cosD(b) + lane * cosD(b - 90), y: R * sinD(b) + lane * sinD(b - 90) };
  const turn = turnAngle(a, b);
  let c: Pt;
  if (Math.abs(turn) <= 30) c = { x: (p0.x + p2.x) / 2, y: (p0.y + p2.y) / 2 };
  else if (turn === 180) c = { x: 0, y: 0 };
  else {
    // giao của tia vào (từ p0 theo hướng a + 180) và tia ra (về p2 theo hướng b)
    const d0 = { x: cosD(a + 180), y: sinD(a + 180) };
    const d1 = { x: cosD(b), y: sinD(b) };
    const den = d0.x * d1.y - d0.y * d1.x;
    const t = ((p2.x - p0.x) * d1.y - (p2.y - p0.y) * d1.x) / den;
    c = { x: p0.x + d0.x * t, y: p0.y + d0.y * t };
  }
  const out: Pt[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const u = 1 - t;
    out.push({ x: u * u * p0.x + 2 * u * t * c.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * c.y + t * t * p2.y });
  }
  return out;
}

function segCross(p: Pt, q: Pt, r: Pt, s: Pt): boolean {
  const o = (a: Pt, b: Pt, c: Pt) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
  const d1 = o(r, s, p);
  const d2 = o(r, s, q);
  const d3 = o(p, q, r);
  const d4 = o(p, q, s);
  return d1 * d2 < 0 && d3 * d4 < 0;
}

export type ConflictKind = "cat-ngang" | "hop-dong" | "vong-xuyen" | "khong";

/**
 * Hai xe có XUNG ĐỘT không (E2): cùng nhánh vào → không xét luật nhường đường (theo hàng chờ); cùng nhánh ra → hợp dòng;
 * quỹ đạo cắt nhau → cắt ngang. Vòng xuyến: xe B đi qua miệng vào của A trên vòng (hoặc ngược lại) / cùng nhánh ra.
 */
export function conflict(scene: Scene, a: Vehicle, b: Vehicle): ConflictKind {
  if (a.arm === b.arm) return "khong";
  if (exitOf(scene, a).id === exitOf(scene, b).id) return "hop-dong";
  if (scene.kind === "vong-xuyen") return passesEntry(scene, a, b) || passesEntry(scene, b, a) ? "vong-xuyen" : "khong";
  const ta = trajectory(scene, a);
  const tb = trajectory(scene, b);
  for (let i = 0; i < ta.length - 1; i++) for (let j = 0; j < tb.length - 1; j++) if (segCross(ta[i], ta[i + 1], tb[j], tb[j + 1])) return "cat-ngang";
  return "khong";
}

/** Vòng xuyến: các nhánh mà xe đi QUA (chạy ngược chiều kim đồng hồ từ nhánh vào tới nhánh ra, không kể hai đầu). */
export function ringPassed(scene: Scene, v: Vehicle): string[] {
  const from = armOf(scene, v.arm).angle;
  const to = exitOf(scene, v).angle;
  const span = (((to - from) % 360) + 360) % 360 || 360;
  return scene.arms
    .filter((x) => {
      const d = (((x.angle - from) % 360) + 360) % 360;
      return d > 1e-9 && d < span - 1e-9;
    })
    .map((x) => x.id);
}

/** Trên vòng xuyến, xe `b` chạy qua miệng vào của xe `a` (b tới chỗ a nhập vòng – b ở BÊN TRÁI a). */
export function passesEntry(scene: Scene, a: Vehicle, b: Vehicle): boolean {
  return ringPassed(scene, b).includes(a.arm);
}

// ---------------------------------------------------------------------------------------------------------------------
// Kiểm tra hợp lệ (E1)
// ---------------------------------------------------------------------------------------------------------------------
export function validateScene(scene: Scene): string[] {
  const errs: string[] = [];
  const armIds = new Set(scene.arms.map((a) => a.id));
  if (armIds.size !== scene.arms.length) errs.push("trùng mã nhánh");
  const want = { "nga-ba": 3, "nga-tu": 4, "nga-nam": 5 } as Record<string, number>;
  if (want[scene.kind] && scene.arms.length !== want[scene.kind]) errs.push(`${scene.kind} phải có ${want[scene.kind]} nhánh`);
  if (scene.kind === "vong-xuyen" && scene.arms.length < 3) errs.push("vòng xuyến phải có ít nhất 3 nhánh");
  for (let i = 0; i < scene.arms.length; i++)
    for (let j = i + 1; j < scene.arms.length; j++)
      if (Math.abs(norm180(scene.arms[i].angle - scene.arms[j].angle)) < 30) errs.push(`nhánh ${scene.arms[i].id}, ${scene.arms[j].id} quá gần nhau`);
  const ids = new Set<string>();
  for (const v of scene.vehicles) {
    if (ids.has(v.id)) errs.push(`trùng mã xe ${v.id}`);
    ids.add(v.id);
    if (!armIds.has(v.arm)) errs.push(`xe ${v.id}: không có nhánh ${v.arm}`);
    else
      try {
        exitOf(scene, v);
      } catch (e) {
        errs.push((e as Error).message);
      }
  }
  // đèn: hai nhánh vuông góc (trục cắt nhau) không được cùng xanh
  const lit = scene.arms.filter((a) => a.light === "xanh" || a.light === "vang");
  for (let i = 0; i < lit.length; i++)
    for (let j = i + 1; j < lit.length; j++) {
      const d = Math.abs(norm180(lit[i].angle - lit[j].angle));
      if (d > 45 && d < 135) errs.push(`đèn mâu thuẫn: nhánh ${lit[i].id} và ${lit[j].id} cùng được đi`);
    }
  for (const a of scene.arms)
    for (const k of Object.keys(a.arrows ?? {})) if (!["trai", "thang", "phai"].includes(k)) errs.push(`nhánh ${a.id}: mũi tên lạ ${k}`);
  return errs;
}
