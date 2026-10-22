// Kích thước và thông số lái theo loại xe. Đây là THÔNG SỐ TRÒ CHƠI (chỉnh cho cảm giác hợp lý),
// không phải trích dẫn quy định pháp luật về tốc độ hay khoảng cách.

import { ACTIVE as TRUCK, activeL2, onHeavyChange } from "../logic/heavy";
import type { VehicleType } from "./types";

/** Tham số Intelligent Driver Model. */
export interface IdmParams {
  /** Tốc độ mong muốn (m/s). */
  v0: number;
  /** Gia tốc tối đa (m/s²). */
  aMax: number;
  /** Mức phanh thoải mái (m/s²). */
  b: number;
  /** Khoảng cách tối thiểu khi đứng yên (m). */
  s0: number;
  /** Thời gian giãn cách mong muốn (s). */
  T: number;
}

export interface LaneChangeParams {
  /** Thời gian lượn ngang (s). */
  duration: number;
  /** Ngưỡng lợi ích tối thiểu (m/s²) để chuyển làn (MOBIL). */
  threshold: number;
  /** Ưu tiên đi bên phải (m/s²): cộng khi sang phải, trừ khi sang trái. */
  keepRight: number;
  /** Mức "lịch sự" p của MOBIL (khoảng chọn ngẫu nhiên cho từng xe). */
  politeness: readonly [number, number];
  /** Xe phía sau ở làn đích không được phải phanh gắt hơn mức này (m/s²). */
  bSafe: number;
}

export interface VehicleSpec {
  /** Chiều dài toàn xe (container: đầu kéo + rơ-moóc), dùng cho khoảng cách đầu–đuôi. */
  length: number;
  width: number;
  /** Chiều dài thân cứng phía trước (container: chỉ đầu kéo). */
  bodyLength: number;
  /** Khoảng cách từ cản trước tới trục trước / trục sau (m) – để tính hướng thân xe trên đường cong. */
  frontAxle: number;
  rearAxle: number;
  idm: IdmParams;
  /** Hệ số nhân tốc độ mong muốn, chọn ngẫu nhiên cho từng xe để giao thông đa dạng. */
  v0Factor: readonly [number, number];
  laneChange: LaneChangeParams;
}

export const kmh = (x: number) => x / 3.6;


export const VEHICLE_SPECS: Record<VehicleType, VehicleSpec> = {
  motorbike: {
    length: 1.9,
    width: 0.8,
    bodyLength: 1.9,
    frontAxle: 0.32,
    rearAxle: 1.6,
    // Xe máy: s0 và T nhỏ hơn ô tô
    idm: { v0: kmh(40), aMax: 2.0, b: 3.0, s0: 1.2, T: 0.9 },
    v0Factor: [0.82, 1.05],
    laneChange: { duration: 1.6, threshold: 0.3, keepRight: 0, politeness: [0.2, 0.5], bSafe: 3.0 },
  },
  car: {
    length: 4.5,
    width: 1.8,
    bodyLength: 4.5,
    frontAxle: 0.9,
    rearAxle: 3.6,
    idm: { v0: kmh(50), aMax: 1.6, b: 2.5, s0: 2.0, T: 1.2 },
    v0Factor: [0.85, 1.05],
    laneChange: { duration: 3.2, threshold: 0.2, keepRight: 0.3, politeness: [0.2, 0.5], bSafe: 3.0 },
  },
  bus: {
    length: 10.5,
    width: 2.5,
    bodyLength: 10.5,
    frontAxle: 2.2,
    rearAxle: 8.0,
    idm: { v0: kmh(40), aMax: 1.0, b: 2.0, s0: 2.5, T: 1.5 },
    v0Factor: [0.85, 1.0],
    laneChange: { duration: 4.0, threshold: 0.25, keepRight: 0.3, politeness: [0.3, 0.6], bSafe: 2.5 },
  },
  truck: {
    length: 7.5,
    width: 2.3,
    bodyLength: 7.5,
    frontAxle: 1.3,
    rearAxle: 5.4,
    idm: { v0: kmh(40), aMax: 0.9, b: 2.0, s0: 2.5, T: 1.5 },
    v0Factor: [0.85, 1.0],
    laneChange: { duration: 4.0, threshold: 0.25, keepRight: 0.3, politeness: [0.3, 0.6], bSafe: 2.5 },
  },
  // "container" = XE LỚN của trang (heavy.ts: mặc định xe tải, hoặc container) – kích thước đồng bộ bên dưới để
  // vùng mù không lệch. a_max nhỏ, b nhỏ → tăng tốc chậm, phanh sớm và êm.
  container: {
    length: 0,
    width: 0,
    bodyLength: 0,
    frontAxle: 0,
    rearAxle: 0,
    idm: { v0: kmh(36), aMax: 0.6, b: 1.5, s0: 3.0, T: 1.8 },
    v0Factor: [0.85, 1.0],
    laneChange: { duration: 5.0, threshold: 0.2, keepRight: 0.3, politeness: [0.4, 0.7], bSafe: 2.0 },
  },
};

// Kích thước xe lớn đang chọn: thân cứng phía trước = đầu kéo (container) / cabin (xe tải), chốt kéo / điểm gắn thùng
// trùng trục sau.
onHeavyChange(() => {
  Object.assign(VEHICLE_SPECS.container, {
    length: TRUCK.length,
    width: TRUCK.width,
    bodyLength: -TRUCK.tractor.rear,
    frontAxle: -TRUCK.tractor.frontAxle,
    rearAxle: -TRUCK.tractor.rearAxle,
  });
});

/** Khoảng cách chốt kéo → cụm trục rơ-moóc (m) của xe lớn đang chọn, dùng cho động học rơ-moóc. */
export const trailerWheelbase = () => activeL2();

/** Phanh gấp tối đa về mặt vật lý (m/s²) – IDM không bao giờ vượt mức này. */
export const B_MAX = 9;

/** Tỉ lệ loại xe mặc định (đường phố Việt Nam: xe máy chiếm đa số). */
export const DEFAULT_MIX: Readonly<Record<VehicleType, number>> = {
  motorbike: 0.52,
  car: 0.24,
  bus: 0.06,
  truck: 0.07,
  container: 0.11,
};
