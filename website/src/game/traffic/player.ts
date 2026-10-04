// Xe của người chơi trong mô phỏng (đặc tả mục 3 và 6.7). Thuần TypeScript.
//
// Tách lớp điều khiển khỏi lớp mô phỏng: bàn phím, nút cảm ứng (sau này tay cầm WebXR) chỉ GHI lệnh vào
// PlayerCommand; mô phỏng ĐỌC lệnh ở mỗi bước cố định 1/60 s. Nhờ vậy cùng một chuỗi lệnh luôn cho cùng
// một kết quả, và thêm cách điều khiển mới không phải sửa mô phỏng.
//
// Luật lái của người chơi:
//  - Ga / phanh theo mức 0–1; nhả ga thì xe tự chậm dần; không bao giờ vượt tốc độ tối đa đặt trong cấu hình.
//  - Chuyển làn THEO TỪNG BƯỚC: mỗi lệnh lượn sang làn con kế bên trong laneChangeDuration giây; đang lượn
//    thì bỏ qua lệnh mới. Chỉ đi trong các làn loại xe mình được phép (xe máy: làn sát lề, 2 làn con).
//  - Không lượn trong nút giao, không lượn vắt qua vạch dừng.
//  - Ở nút giao: qua vạch dừng lúc đang bật xi nhan rẽ thì rẽ hướng đó (nếu làn có hướng rẽ ấy), không thì đi thẳng.
//  - Xi nhan tự tắt khi lượn xong / rẽ xong (như cần xi nhan ô tô tự trả về).

import type { ArticulatedParams, ArticulatedState } from "./articulated";
import type { Lane } from "./network";
import { kmh } from "./specs";
import type { Intent, Signal, VehicleType } from "./types";
import type { Vehicle } from "./vehicle";

export interface PlayerSettings {
  /** Tốc độ tối đa (m/s) – thông số trò chơi cho khu đô thị, không phải trích dẫn quy định. */
  maxSpeed: number;
  /** Gia tốc khi vặn hết ga ở tốc độ thấp (m/s²). */
  accel: number;
  /** Phanh hết cỡ (m/s²). */
  brake: number;
  /** Nhả ga: xe tự chậm dần (m/s²). */
  coast: number;
  /** Thời gian lượn sang làn con kế bên (s) – đặc tả: 0,8–1,2 s. */
  laneChangeDuration: number;
  /** Tự giảm tốc trước khúc cua quá nhanh (m/s², mức giảm tối đa dùng cho việc này). */
  curveBrake: number;
}

/** Xe máy của người chơi. Tốc độ tối đa bằng tốc độ xe máy trong game (đã chốt 40 km/h). */
export const MOTORBIKE_PLAYER: PlayerSettings = {
  maxSpeed: kmh(40),
  accel: 2.6,
  brake: 6,
  coast: 0.7,
  laneChangeDuration: 1.0,
  curveBrake: 3,
};

/**
 * Xe container của người chơi: tăng tốc chậm, quãng phanh dài (cảm giác xe nặng – động học, không vật lý).
 * Chuyển làn mất 4,5 s như xe lớn thật; tốc độ tối đa bằng tốc độ container trong game.
 */
export const CONTAINER_PLAYER: PlayerSettings = {
  maxSpeed: kmh(36),
  accel: 0.75,
  brake: 3.2,
  coast: 0.35,
  laneChangeDuration: 4.5,
  curveBrake: 1.8,
};

export interface PlayerCommand {
  /** Mức ga 0–1 (giữ nút). */
  throttle: number;
  /** Mức phanh 0–1 (giữ nút) – phanh luôn thắng ga. */
  brake: number;
  /** Lệnh một lần: lượn sang làn con bên trái / phải (mô phỏng xử lý ở bước kế tiếp rồi xoá). */
  lane: "left" | "right" | null;
  /** Lệnh một lần: bật / tắt xi nhan trái / phải. */
  blinker: "left" | "right" | null;
}

export function emptyCommand(): PlayerCommand {
  return { throttle: 0, brake: 0, lane: null, blinker: null };
}

/** Lý do bỏ qua lệnh chuyển làn. */
export type LaneBlockReason = "maneuvering" | "no_lane" | "junction" | "too_close" | "solid_line";

/** Trạng thái riêng của xe người chơi (xe là một Vehicle bình thường với controller = "player"). */
export interface PlayerState {
  readonly vehicle: Vehicle;
  settings: PlayerSettings;
  /** Lệnh hiện tại – lớp điều khiển ghi, mô phỏng đọc. */
  readonly cmd: PlayerCommand;
  /** Thời điểm bật xi nhan đang sáng (s, thời gian mô phỏng). */
  blinkerSince: number;
  /** Các xe đang chạm thân xe người chơi (cập nhật mỗi bước). */
  readonly contacts: Vehicle[];
  /** Xe container: trạng thái động học đầu kéo + rơ-moóc (null với xe máy – xe máy bám làn trực tiếp). */
  truck: ArticulatedState | null;
  kin: ArticulatedParams | null;
  /**
   * Mức xe phải TỰ phanh hộ ở bước vừa rồi vì người chơi vào cua quá nhanh (m/s², 0 nếu không) – để chấm
   * điểm "vào cua quá nhanh" (GĐ5). Người chơi tự giảm tốc sớm thì luôn bằng 0.
   */
  assist: number;
}

const clamp01 = (x: number) => (x > 0 ? (x < 1 ? x : 1) : 0);

/**
 * Gia tốc dọc theo lệnh ga / phanh (m/s²). Ga dùng dạng tự do của IDM: a·(1 − (v/vmax)⁴) → tiến dần tới
 * tốc độ tối đa mà không bao giờ vượt.
 */
export function playerAccel(v: number, cmd: PlayerCommand, s: PlayerSettings): number {
  const brk = clamp01(cmd.brake);
  if (brk > 0) return -s.brake * brk;
  const thr = clamp01(cmd.throttle);
  if (thr > 0) return s.accel * thr * (1 - Math.pow(v / s.maxSpeed, 4));
  return v > 0 ? -s.coast : 0;
}

/** Hướng đi qua nút theo xi nhan đang bật. */
export function intentOf(signal: Signal): Intent {
  return signal === "none" ? "straight" : signal;
}

/**
 * Làn đi tiếp của người chơi khi hết làn hiện tại: ở nút giao chọn làn nối đúng hướng xi nhan
 * (không có hướng đó thì đi thẳng); làn thường thì làn nối tiếp duy nhất.
 */
export function playerRoute(lane: Lane, signal: Signal, type: VehicleType): Lane | null {
  const ok = lane.next.filter((n) => n.allowed.has(type));
  const list = ok.length > 0 ? ok : lane.next;
  if (list.length === 0) return null;
  if (list.length === 1) return list[0];
  const want = intentOf(signal);
  return list.find((n) => n.turn === want) ?? list.find((n) => n.turn === "straight") ?? list[0];
}
