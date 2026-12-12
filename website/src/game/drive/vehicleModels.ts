// Mô hình xe cho giao thông nền, vẽ bằng instancing: mỗi loại xe gộp thành 2 hình học
// (phần "sơn" đổi màu theo từng xe + phần cố định: kính, lốp, đèn…) → mỗi loại chỉ 2 draw call.
// Quy ước giống Truck.tsx: gốc toạ độ tại tâm CẢN TRƯỚC trên mặt đất, đầu xe hướng −Z, thân kéo về +Z.
// Loại "container" = XE LỚN đang chọn (logic/heavy.ts): container dựng lại đúng các khối của Truck.tsx (đầu kéo gốc
// cản trước, rơ-moóc gốc chốt kéo); xe tải: cabin gốc cản trước + thùng kín gốc trục sau. Mô hình dựng khi tạo cảnh
// (trang đã chọn xe trước đó).

import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { VehicleType } from "../traffic/types";
import { ACTIVE, ACTIVE_TRAILER_RECT, onHeavyChange } from "../logic/heavy";
import type { SkinId } from "../skins/specs";
import { getSkin } from "../skins/store";
import { detailedBike } from "./detailedBikeStore";

type V3 = [number, number, number];

interface Part {
  /** dome: nửa cầu trên (mũ bảo hiểm); arc: nửa dưới vòng xuyến trong mặt phẳng ngang thân xe (quai mũ dưới cằm). */
  kind: "box" | "wheel" | "ball" | "dome" | "arc";
  /** Tâm khối. */
  p: V3;
  /** box: kích thước; wheel: [bán kính, bề rộng, số cạnh]; ball / dome: [bán kính, số đoạn, số tầng]; arc: [bán kính, độ dày, số đoạn]. */
  s: V3;
  /** Màu đỉnh. Phần "sơn" nên để trắng/xám để màu từng xe hiện đúng. */
  c: string;
  paint?: boolean;
  /** Xoay quanh trục X (rad). */
  rx?: number;
}

const DARK = "#2B3140";
const TYRE = "#1B1D22";
const GLASS = "#22304A";
const CHROME = "#C9CED8";
const HEAD = "#FFFDF2";
const TAIL = "#9B1C1F";

const box = (p: V3, s: V3, c: string, paint = false, rx = 0): Part => ({ kind: "box", p, s, c, paint, rx });
const wheel = (p: V3, r: number, w: number): Part => ({ kind: "wheel", p, s: [r, w, 12], c: TYRE });
const pairX = (x: number, f: (sx: number) => Part): Part[] => [f(-x), f(x)];

function motorbikeParts(): Part[] {
  return [
    wheel([0, 0.29, 0.32], 0.29, 0.12),
    wheel([0, 0.29, 1.6], 0.29, 0.12),
    box([0, 0.5, 0.98], [0.34, 0.32, 1.05], "#FFFFFF", true),
    box([0, 0.82, 0.42], [0.18, 0.72, 0.16], "#FFFFFF", true, -0.25),
    box([0, 1.15, 0.36], [0.66, 0.06, 0.08], DARK),
    box([0, 0.98, 0.27], [0.18, 0.12, 0.06], HEAD),
    box([0, 0.75, 1.18], [0.3, 0.1, 0.55], DARK),
    box([0, 0.66, 1.88], [0.16, 0.08, 0.05], TAIL),
    ...riderParts(),
  ];
}

/** Người lái xe máy / xe đạp điện: quần, áo, tay, đầu, mũ bảo hiểm nửa đầu cùng màu xe, quai cài dưới cằm. */
function riderParts(): Part[] {
  return [
    // Người lái: quần, áo, tay, mũ bảo hiểm (mũ cùng màu xe)
    box([0, 0.92, 1.02], [0.32, 0.18, 0.5], "#24407A", false, 0.6),
    box([0, 1.32, 1.14], [0.36, 0.5, 0.26], "#F5F5F0", false, -0.15),
    ...pairX(0.2, (x) => box([x, 1.22, 0.78], [0.1, 0.1, 0.45], "#F5F5F0", false, 0.5)),
    { kind: "ball", p: [0, 1.66, 1.12], s: [0.15, 10, 8], c: "#F2C49B" },
    // mũ bảo hiểm nửa đầu (lộ mặt) cùng màu xe, lưỡi trai, quai cài dưới cằm + khoá
    { kind: "dome", p: [0, 1.69, 1.12], s: [0.18, 12, 6], c: "#E8E8E8", paint: true },
    box([0, 1.69, 0.98], [0.28, 0.03, 0.12], "#E8E8E8", true, -0.3),
    { kind: "arc", p: [0, 1.69, 1.08], s: [0.175, 0.016, 14], c: DARK, rx: 0.25 },
    box([0, 1.52, 1.04], [0.05, 0.03, 0.03], DARK),
  ];
}

function carParts(): Part[] {
  return [
    box([0, 0.6, 2.25], [1.8, 0.64, 4.42], "#FFFFFF", true),
    box([0, 1.14, 2.45], [1.62, 0.5, 2.3], GLASS),
    box([0, 1.42, 2.5], [1.56, 0.07, 1.9], "#F0F0F0", true),
    box([0, 0.36, 0.08], [1.82, 0.2, 0.14], DARK),
    box([0, 0.36, 4.42], [1.82, 0.2, 0.14], DARK),
    ...pairX(0.6, (x) => box([x, 0.74, 0.03], [0.38, 0.12, 0.04], HEAD)),
    ...pairX(0.62, (x) => box([x, 0.8, 4.47], [0.36, 0.12, 0.04], TAIL)),
    ...pairX(0.8, (x) => wheel([x, 0.33, 0.95], 0.33, 0.24)),
    ...pairX(0.8, (x) => wheel([x, 0.33, 3.6], 0.33, 0.24)),
  ];
}

// ---- KIỂU XE CÙNG KHUNG (giao diện xe "dong-o-to" / "dong-xe-may" chọn kiểu nào xuất hiện) ----
// Cùng dài / rộng / gốc toạ độ với xe gốc → mô phỏng giao thông, va chạm, đèn không đổi.

/** Ô tô con có đèn mui "TAXI" (hộp đèn vàng trên nóc). */
function taxiParts(): Part[] {
  return [...carParts(), box([0, 1.56, 2.45], [0.62, 0.2, 0.28], "#FFC20E"), box([0, 1.48, 2.45], [0.66, 0.04, 0.32], DARK)];
}

/** SUV / xe 7 chỗ: thân và cabin cao hơn, kính dài, bánh to (cùng dài 4,4 m, rộng 1,8 m). */
function suvParts(): Part[] {
  return [
    box([0, 0.72, 2.22], [1.82, 0.78, 4.4], "#FFFFFF", true),
    box([0, 1.38, 2.55], [1.66, 0.56, 3.0], GLASS),
    box([0, 1.7, 2.6], [1.64, 0.08, 2.9], "#F0F0F0", true),
    ...pairX(0.72, (x) => box([x, 1.78, 2.6], [0.05, 0.05, 2.4], CHROME)),
    box([0, 0.4, 0.06], [1.84, 0.24, 0.12], DARK),
    box([0, 0.4, 4.4], [1.84, 0.24, 0.12], DARK),
    ...pairX(0.6, (x) => box([x, 0.86, 0.01], [0.38, 0.12, 0.04], HEAD)),
    ...pairX(0.66, (x) => box([x, 0.98, 4.43], [0.3, 0.16, 0.04], TAIL)),
    ...pairX(0.8, (x) => wheel([x, 0.38, 0.95], 0.38, 0.26)),
    ...pairX(0.8, (x) => wheel([x, 0.38, 3.55], 0.38, 0.26)),
  ];
}

/** Xe bán tải: cabin phía trước, thùng hở phía sau (cùng dài 4,4 m, rộng 1,8 m). */
function pickupParts(): Part[] {
  return [
    box([0, 0.62, 2.22], [1.8, 0.62, 4.4], "#FFFFFF", true),
    box([0, 1.2, 1.55], [1.64, 0.56, 1.7], GLASS),
    box([0, 1.5, 1.6], [1.6, 0.07, 1.5], "#F0F0F0", true),
    // thùng hở: hai thành bên + thành sau, sàn thùng tối
    ...pairX(0.86, (x) => box([x, 1.08, 3.38], [0.08, 0.32, 2.0], "#FFFFFF", true)),
    box([0, 1.08, 4.36], [1.8, 0.32, 0.08], "#FFFFFF", true),
    box([0, 0.95, 3.38], [1.64, 0.04, 1.9], DARK),
    box([0, 0.38, 0.06], [1.82, 0.22, 0.12], DARK),
    box([0, 0.38, 4.42], [1.82, 0.22, 0.12], DARK),
    ...pairX(0.6, (x) => box([x, 0.76, 0.01], [0.38, 0.12, 0.04], HEAD)),
    ...pairX(0.7, (x) => box([x, 0.86, 4.45], [0.2, 0.22, 0.04], TAIL)),
    ...pairX(0.8, (x) => wheel([x, 0.35, 0.95], 0.35, 0.25)),
    ...pairX(0.8, (x) => wheel([x, 0.35, 3.55], 0.35, 0.25)),
  ];
}

/** Xe số: không có sàn để chân, khung + bình xăng cao, máy lộ dưới, ống xả bên phải. */
function underboneParts(): Part[] {
  return [
    wheel([0, 0.3, 0.3], 0.3, 0.1),
    wheel([0, 0.3, 1.6], 0.3, 0.11),
    box([0, 0.78, 0.62], [0.16, 0.7, 0.14], "#FFFFFF", true, -0.35),
    box([0, 0.78, 0.92], [0.26, 0.18, 0.5], "#FFFFFF", true),
    box([0, 0.42, 1.0], [0.24, 0.24, 0.38], DARK),
    box([0.16, 0.36, 1.3], [0.07, 0.07, 0.7], CHROME),
    box([0, 0.62, 1.55], [0.22, 0.12, 0.42], "#FFFFFF", true),
    box([0, 1.13, 0.36], [0.66, 0.05, 0.07], DARK),
    box([0, 0.98, 0.28], [0.16, 0.12, 0.06], HEAD),
    box([0, 0.82, 1.18], [0.26, 0.1, 0.55], DARK),
    box([0, 0.7, 1.86], [0.14, 0.07, 0.05], TAIL),
    ...riderParts(),
  ];
}

/** Xe đạp điện: bánh nhỏ, khung mảnh, giỏ phía trước, pin dưới yên, có bàn đạp. */
function eBikeParts(): Part[] {
  return [
    wheel([0, 0.27, 0.35], 0.27, 0.07),
    wheel([0, 0.27, 1.55], 0.27, 0.07),
    box([0, 0.52, 0.95], [0.08, 0.08, 1.0], "#FFFFFF", true, 0.12),
    box([0, 0.78, 0.45], [0.07, 0.6, 0.07], "#FFFFFF", true, -0.25),
    box([0, 0.86, 0.22], [0.32, 0.22, 0.24], DARK),
    box([0, 0.52, 1.12], [0.22, 0.2, 0.4], "#FFFFFF", true),
    box([0, 0.36, 0.95], [0.3, 0.04, 0.1], DARK),
    box([0, 1.1, 0.4], [0.6, 0.05, 0.06], DARK),
    box([0, 0.95, 0.3], [0.14, 0.1, 0.05], HEAD),
    box([0, 0.75, 1.15], [0.24, 0.08, 0.42], DARK),
    box([0, 0.55, 1.75], [0.12, 0.06, 0.04], TAIL),
    ...riderParts(),
  ];
}

export const CAR_STYLES = ["sedan", "taxi", "suv", "ban-tai"] as const;
export const BIKE_STYLES = ["tay-ga", "xe-so", "xe-dap-dien"] as const;
export type CarStyle = (typeof CAR_STYLES)[number];
export type BikeStyle = (typeof BIKE_STYLES)[number];
const STYLE_PARTS: Record<CarStyle | BikeStyle, () => Part[]> = {
  sedan: carParts,
  taxi: taxiParts,
  suv: suvParts,
  "ban-tai": pickupParts,
  "tay-ga": motorbikeParts,
  "xe-so": underboneParts,
  "xe-dap-dien": eBikeParts,
};

/** Mô hình một kiểu xe (ô tô / xe máy). Xe hai bánh: dùng mô hình chi tiết đã nướng (detailedBikes.tsx) khi có – bản sao riêng. */
export function createStyledModel(style: CarStyle | BikeStyle): ModelPair {
  const d = detailedBike(style);
  if (d) return { paint: d.paint.clone(), fixed: d.fixed.clone() };
  return build(STYLE_PARTS[style]());
}

function busParts(): Part[] {
  return [
    box([0, 1.65, 5.25], [2.5, 2.5, 10.45], "#FFFFFF", true),
    box([0, 2.12, 5.6], [2.53, 0.85, 9.1], GLASS),
    box([0, 1.95, 0.02], [2.3, 1.3, 0.06], GLASS),
    box([0, 2.95, 5.25], [2.4, 0.14, 10.2], "#E9EEF5"),
    box([0, 2.75, 0.0], [1.6, 0.26, 0.05], "#FFC20E"),
    box([0, 0.55, 0.06], [2.5, 0.3, 0.14], DARK),
    ...pairX(0.9, (x) => box([x, 0.85, 0.0], [0.36, 0.14, 0.05], HEAD)),
    ...pairX(0.95, (x) => box([x, 1.0, 10.48], [0.3, 0.2, 0.05], TAIL)),
    ...pairX(1.05, (x) => wheel([x, 0.5, 2.2], 0.5, 0.32)),
    ...pairX(1.05, (x) => wheel([x, 0.5, 8.0], 0.5, 0.32)),
  ];
}

function truckParts(): Part[] {
  return [
    box([0, 1.6, 1.0], [2.3, 2.2, 1.9], "#FFFFFF", true),
    box([0, 2.1, 0.03], [2.1, 0.8, 0.06], GLASS),
    ...pairX(1.16, (x) => box([x, 2.1, 0.7], [0.03, 0.7, 0.9], GLASS)),
    box([0, 2.05, 4.9], [2.3, 2.45, 5.2], "#D9DEE7"),
    box([0, 0.75, 3.75], [1.2, 0.3, 7.2], DARK),
    box([0, 0.65, 0.08], [2.3, 0.3, 0.16], DARK),
    ...pairX(0.85, (x) => box([x, 0.85, 0.0], [0.34, 0.14, 0.05], HEAD)),
    ...pairX(0.9, (x) => box([x, 0.9, 7.48], [0.3, 0.16, 0.05], TAIL)),
    ...pairX(1.0, (x) => wheel([x, 0.48, 1.3], 0.48, 0.32)),
    ...pairX(1.0, (x) => wheel([x, 0.48, 5.4], 0.48, 0.5)),
    ...pairX(1.0, (x) => wheel([x, 0.48, 6.4], 0.48, 0.5)),
  ];
}

/** Cabin xe tải hạng trung (gốc tại cản trước) – như Truck.tsx (RigidTruck). */
function truckCabParts(): Part[] {
  const hw = ACTIVE.halfWidth;
  const front = -ACTIVE.tractor.frontAxle;
  return [
    box([0, 2.12, 1.08], [hw * 2 - 0.05, 2.06, 2.1], "#FFFFFF", true),
    box([0, 3.2, 1.25], [hw * 2 - 0.25, 0.12, 1.5], "#D8D8D8", true),
    box([0, 2.5, 0.025], [hw * 2 - 0.3, 0.9, 0.06], GLASS),
    ...pairX(hw - 0.01, (x) => box([x, 2.45, 0.8], [0.04, 0.85, 1.0], GLASS)),
    box([0, 1.55, 0.02], [1.5, 0.6, 0.06], DARK),
    box([0, 0.75, 0.18], [hw * 2, 0.38, 0.36], DARK),
    ...pairX(0.9, (x) => box([x, 0.82, -0.01], [0.38, 0.17, 0.04], HEAD)),
    ...pairX(hw + 0.17, (x) => box([x, 2.3, 0.35], [0.3, 0.05, 0.05], DARK)),
    ...pairX(hw + 0.36, (x) => box([x, 2.3, 0.4], [0.07, 0.55, 0.26], DARK)),
    box([0, 0.95, 1.4], [hw * 2 - 0.1, 0.12, 2.0], DARK),
    ...pairX(hw - 0.2, (x) => wheel([x, 0.48, front], 0.48, 0.3)),
  ];
}

/** Thùng kín xe tải (gốc tại trục sau; đầu thùng z = −vMax, đuôi z = −vMin). */
function truckBoxParts(): Part[] {
  const hw = ACTIVE.halfWidth;
  const boxFront = ACTIVE_TRAILER_RECT.vMax;
  const boxRear = -ACTIVE_TRAILER_RECT.vMin;
  const len = boxFront + boxRear;
  const z = (boxRear - boxFront) / 2;
  const ribs: Part[] = [];
  for (let rz = -boxFront + 0.3; rz <= boxRear - 0.3; rz += 0.58) {
    for (const x of [-(hw - 0.005), hw - 0.005]) ribs.push(box([x, 2.3, rz], [0.03, 2.2, 0.16], "#C4C4C4", true));
  }
  return [
    box([0, 2.3, z], [hw * 2 - 0.04, 2.3, len], "#FFFFFF", true),
    ...ribs,
    box([0, 0.9, -boxFront / 2], [0.9, 0.24, len + 1.6], DARK),
    box([-0.85, 0.75, -boxFront + 1.3], [0.45, 0.45, 0.9], CHROME),
    ...pairX(hw - 0.25, (x) => wheel([x, 0.48, 0], 0.48, 0.55)),
    box([0, 0.62, boxRear - 0.05], [hw * 2 - 0.2, 0.16, 0.12], DARK),
    ...pairX(0.9, (x) => box([x, 1.0, boxRear + 0.01], [0.28, 0.15, 0.04], TAIL)),
    // Dải vàng "CHÚ Ý ĐIỂM MÙ" phía sau (bản instancing không vẽ chữ)
    box([0, 2.0, boxRear + 0.015], [1.7, 0.42, 0.03], "#FFC20E"),
  ];
}

/** Đầu xe lớn đang chọn: đầu kéo container hoặc cabin xe tải. */
function heavyFrontParts(): Part[] {
  return ACTIVE.articulated ? tractorParts() : truckCabParts();
}

/** Thân sau xe lớn đang chọn: rơ-moóc container hoặc thùng xe tải. */
function heavyRearParts(): Part[] {
  return ACTIVE.articulated ? trailerParts() : truckBoxParts();
}

/** Đầu kéo container – khối lấy từ Truck.tsx (gốc tại cản trước). */
function tractorParts(): Part[] {
  return [
    box([0, 2.35, 1.25], [2.5, 2.5, 2.3], "#FFFFFF", true),
    box([0, 3.78, 1.5], [2.3, 0.36, 1.6], "#D8D8D8", true),
    box([0, 2.75, 0.08], [2.2, 1.0, 0.06], GLASS),
    ...pairX(1.26, (x) => box([x, 2.75, 0.85], [0.04, 0.9, 1.1], GLASS)),
    box([0, 1.25, 1.25], [2.52, 0.14, 2.32], DARK),
    box([0, 1.65, 0.07], [1.6, 0.75, 0.06], DARK),
    box([0, 0.8, 0.2], [2.5, 0.4, 0.4], DARK),
    ...pairX(0.95, (x) => box([x, 0.85, -0.01], [0.42, 0.18, 0.04], HEAD)),
    ...pairX(1.42, (x) => box([x, 2.6, 0.4], [0.32, 0.06, 0.06], DARK)),
    ...pairX(1.6, (x) => box([x, 2.6, 0.45], [0.08, 0.62, 0.3], DARK)),
    box([0, 1.0, 4.2], [1.0, 0.3, 3.6], DARK),
    box([-1.0, 0.85, 3.0], [0.5, 0.55, 1.1], CHROME),
    box([0, 1.22, 5.0], [1.5, 0.12, 1.2], DARK),
    box([0, 1.12, 5.0], [2.45, 0.08, 1.3], DARK),
    ...pairX(1.05, (x) => wheel([x, 0.5, 1.4], 0.5, 0.32)),
    ...pairX(0.98, (x) => wheel([x, 0.5, 5.0], 0.5, 0.55)),
  ];
}

/** Rơ-moóc container – khối lấy từ Truck.tsx (gốc tại chốt kéo; thùng từ z = −1.2 tới z = 11). */
function trailerParts(): Part[] {
  const ribs: Part[] = [];
  // Gân thùng container (thay cho texture gân của Truck.tsx – instancing chỉ dùng màu đỉnh)
  for (let z = -0.9; z <= 10.7; z += 0.58) {
    for (const x of [-1.236, 1.236]) ribs.push(box([x, 2.65, z], [0.03, 2.5, 0.16], "#C4C4C4", true));
  }
  return [
    box([0, 2.65, 4.9], [2.45, 2.6, 12.2], "#FFFFFF", true),
    ...ribs,
    box([0, 1.2, 4.9], [1.1, 0.3, 12.0], DARK),
    ...pairX(0.85, (x) => box([x, 0.7, 1.0], [0.12, 0.9, 0.12], DARK)),
    ...[8.6, 9.4, 10.2].flatMap((z) => pairX(0.98, (x) => wheel([x, 0.5, z], 0.5, 0.55))),
    box([0, 0.65, 10.92], [2.3, 0.18, 0.12], DARK),
    ...pairX(0.95, (x) => box([x, 1.15, 11.02], [0.3, 0.16, 0.04], TAIL)),
    // Dải vàng "CHÚ Ý ĐIỂM MÙ" phía sau (bản instancing không vẽ chữ)
    box([0, 2.2, 11.02], [1.8, 0.45, 0.03], "#FFC20E"),
  ];
}

function partGeometry(part: Part): THREE.BufferGeometry {
  let g: THREE.BufferGeometry;
  if (part.kind === "box") g = new THREE.BoxGeometry(part.s[0], part.s[1], part.s[2]);
  else if (part.kind === "wheel") {
    g = new THREE.CylinderGeometry(part.s[0], part.s[0], part.s[1], part.s[2]);
    g.rotateZ(Math.PI / 2); // trục bánh xe nằm ngang
  } else if (part.kind === "dome") g = new THREE.SphereGeometry(part.s[0], part.s[1], part.s[2], 0, Math.PI * 2, 0, Math.PI / 2);
  else if (part.kind === "arc") {
    g = new THREE.TorusGeometry(part.s[0], part.s[1], 5, part.s[2], Math.PI);
    g.rotateZ(Math.PI); // nửa dưới: từ bên trái vòng qua dưới cằm sang bên phải
  } else g = new THREE.SphereGeometry(part.s[0], part.s[1], part.s[2]);
  if (part.rx) g.rotateX(part.rx);
  g.translate(part.p[0], part.p[1], part.p[2]);
  const color = new THREE.Color(part.c);
  const n = g.getAttribute("position").count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    arr[3 * i] = color.r;
    arr[3 * i + 1] = color.g;
    arr[3 * i + 2] = color.b;
  }
  g.setAttribute("color", new THREE.BufferAttribute(arr, 3));
  return g;
}

/** Bề dày viền hoạt hình (m) – vỏ lật mặt phình ra mỗi phía. */
export const HULL_T = 0.05;

/** Khối "vỏ viền" của một phần: cùng hình, phình ra HULL_T mỗi phía (không có màu đỉnh). Quai mũ (arc) bỏ qua. */
function hullGeometry(part: Part): THREE.BufferGeometry | null {
  const t = HULL_T;
  let g: THREE.BufferGeometry;
  if (part.kind === "box") g = new THREE.BoxGeometry(part.s[0] + 2 * t, part.s[1] + 2 * t, part.s[2] + 2 * t);
  else if (part.kind === "wheel") {
    g = new THREE.CylinderGeometry(part.s[0] + t, part.s[0] + t, part.s[1] + 2 * t, part.s[2]);
    g.rotateZ(Math.PI / 2);
  } else if (part.kind === "dome") g = new THREE.SphereGeometry(part.s[0] + t, part.s[1], part.s[2], 0, Math.PI * 2, 0, Math.PI / 2);
  else if (part.kind === "ball") g = new THREE.SphereGeometry(part.s[0] + t, part.s[1], part.s[2]);
  else return null;
  if (part.rx) g.rotateX(part.rx);
  g.translate(part.p[0], part.p[1], part.p[2]);
  return g;
}

function buildHull(parts: Part[]): THREE.BufferGeometry {
  const geos = parts.map(hullGeometry).filter((g): g is THREE.BufferGeometry => !!g);
  const merged = mergeGeometries(geos);
  for (const g of geos) g.dispose();
  return merged;
}

/** Vỏ viền của một loại xe nền / một kiểu xe (vẽ bằng InstancedMesh mặt sau màu tối, cùng ma trận với thân xe). */
export function createHull(key: ModelKey | CarStyle | BikeStyle): THREE.BufferGeometry {
  const d = detailedBike(key);
  if (d) return d.hull.clone();
  return buildHull(key in STYLE_PARTS ? STYLE_PARTS[key as CarStyle | BikeStyle]() : PARTS[key as ModelKey]());
}

export interface ModelPair {
  paint: THREE.BufferGeometry;
  fixed: THREE.BufferGeometry;
}

function build(parts: Part[]): ModelPair {
  const merge = (list: Part[]) => {
    const geos = list.map(partGeometry);
    const merged = mergeGeometries(geos);
    for (const g of geos) g.dispose();
    return merged;
  };
  return { paint: merge(parts.filter((p) => p.paint)), fixed: merge(parts.filter((p) => !p.paint)) };
}

export type ModelKey = VehicleType | "trailer";
export type VehicleModels = Record<ModelKey, ModelPair>;

const PARTS: Record<ModelKey, () => Part[]> = {
  motorbike: motorbikeParts,
  car: carParts,
  bus: busParts,
  truck: truckParts,
  container: heavyFrontParts,
  trailer: heavyRearParts,
};

/** Một mô hình riêng lẻ (vd. đầu kéo + rơ-moóc của xe người chơi hiện trong gương). */
export function createModel(key: ModelKey): ModelPair {
  return build(PARTS[key]());
}

/** Tạo một lần cho cả cảnh; nhớ gọi disposeVehicleModels khi rời màn. */
export function createVehicleModels(): VehicleModels {
  return {
    motorbike: build(motorbikeParts()),
    car: build(carParts()),
    bus: build(busParts()),
    truck: build(truckParts()),
    container: build(heavyFrontParts()),
    trailer: build(heavyRearParts()),
  };
}

export function disposeVehicleModels(m: VehicleModels): void {
  for (const pair of Object.values(m)) {
    pair.paint.dispose();
    pair.fixed.dispose();
  }
}

/** Bảng màu sơn của dòng xe nền theo GIAO DIỆN XE (quản trị đổi được – skins/specs.ts "dong-…"). */
const PALETTE_SKIN: Record<ModelKey, SkinId> = {
  motorbike: "dong-xe-may",
  car: "dong-o-to",
  bus: "dong-xe-buyt",
  truck: "dong-xe-tai",
  container: "dong-xe-lon-dau",
  trailer: "dong-xe-lon-thung",
};

/** Màu sơn theo loại xe (chọn theo vehicle.variant). Container: [đầu kéo, thùng]. Đọc mỗi lần truy cập → luôn theo giao diện đang dùng. */
export const PALETTES = {} as Record<ModelKey, readonly string[]>;
for (const k of Object.keys(PALETTE_SKIN) as ModelKey[]) {
  Object.defineProperty(PALETTES, k, { enumerable: true, get: () => getSkin(PALETTE_SKIN[k]).palette });
}

export interface LampSpot {
  /** Đèn xi nhan trước/sau phía PHẢI (x dương); phía trái lấy đối xứng. */
  front: V3;
  rear: V3;
  /** Đèn sau gắn trên rơ-moóc (container). */
  rearOnTrailer: boolean;
  /** Chiều cao nóc xe – để đặt dấu xi nhan phóng to khi nhìn từ trên cao. */
  roof: number;
}

export const LAMPS: Record<VehicleType, LampSpot> = {
  // xe máy khối hộp (lúc chưa nướng xong xe chi tiết – xe chi tiết lấy bóng xi nhan riêng: detailedBike(kiểu).lamps)
  motorbike: { front: [0.22, 1.0, 0.3], rear: [0.18, 0.8, 1.85], rearOnTrailer: false, roof: 1.9 },
  car: { front: [0.8, 0.74, 0.05], rear: [0.82, 0.8, 4.45], rearOnTrailer: false, roof: 1.46 },
  bus: { front: [1.18, 1.0, 0.05], rear: [1.18, 1.0, 10.45], rearOnTrailer: false, roof: 3.02 },
  truck: { front: [1.1, 1.0, 0.05], rear: [1.1, 1.0, 7.45], rearOnTrailer: false, roof: 3.28 },
  container: { front: [1.12, 1.3, 0.05], rear: [1.17, 1.15, 11.05], rearOnTrailer: true, roof: 3.96 },
};

// Đèn của xe lớn đang chọn (xe tải: đèn sau ở đuôi thùng, tính từ trục sau)
onHeavyChange(() => {
  LAMPS.container = ACTIVE.articulated
    ? { front: [1.12, 1.3, 0.05], rear: [1.17, 1.15, 11.05], rearOnTrailer: true, roof: 3.96 }
    : { front: [1.08, 1.22, 0.04], rear: [1.1, 1.0, -ACTIVE_TRAILER_RECT.vMin + 0.02], rearOnTrailer: true, roof: 3.45 };
});
