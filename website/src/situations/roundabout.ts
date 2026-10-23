// VÒNG XOAY (bùng binh) – hình học dùng chung cho cảnh 3D và đường đi của xe. Việt Nam đi bên phải → xe chạy NGƯỢC
// chiều kim đồng hồ quanh đảo tròn. Tâm tại (0, 0); 4 nhánh: Đông (0°), Bắc (90°), Tây (180°), Nam (−90°).
// Mỗi nhánh 2 làn mỗi chiều (làn ô tô sát tim đường, làn xe máy / xe thô sơ sát lề); vòng xoay 2 làn.
// Kích thước là THÔNG SỐ MINH HOẠ (không trích quy chuẩn).
import { PathBuilder, type Path } from "./timeline";

export const RB = {
  /** Bán kính đảo tròn giữa (bồn hoa), mép ngoài mặt đường vòng xoay. */
  island: 8,
  outer: 16.5,
  /** Tâm làn trong / làn ngoài của vòng xoay. */
  inner: 10.2,
  ring: 14.4,
  /** Nhánh: bề rộng mỗi làn, nửa bề rộng đường (tim đường → lề), độ dài nhánh vẽ. */
  lane: 3.5,
  half: 7,
  armLength: 70,
  /** Vỉa hè */
  sidewalk: 4,
} as const;

export type Arm = "dong" | "bac" | "tay" | "nam";
export const ARM_ANGLE: Record<Arm, number> = { dong: 0, bac: 90, tay: 180, nam: -90 };

/** Làn: lệch so với tim đường (m, về bên phải theo chiều đi) + bán kính chạy trong vòng xoay + bán kính cua nhập / tách. */
export interface LaneSpec {
  offset: number;
  ringR: number;
  turnR: number;
}
/** Xe máy / xe đạp điện: làn sát lề, chạy vòng ngoài. Ô tô: làn sát tim đường, chạy vòng trong. */
export const MOTO_LANE: LaneSpec = { offset: 5.25, ringR: 15.2, turnR: 6 };
export const CAR_LANE: LaneSpec = { offset: 1.75, ringR: 11.5, turnR: 9 };
export const CAR_OUTER: LaneSpec = { offset: 1.75, ringR: 13.6, turnR: 8 };
/** Ô tô chạy sát mép ngoài vòng xoay (chung chỗ với xe máy nhập vào). */
export const CAR_RIM: LaneSpec = { offset: 1.75, ringR: 14.6, turnR: 7 };

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

/**
 * Hình học cua nhập (nhánh Nam, khung cục bộ): đi lên phía Bắc ở x = offset, rẽ phải cung bán kính ρ, tiếp tuyến ngoài với
 * vòng tròn bán kính r (tâm cua C, |C| = r + ρ). Trả về: y bắt đầu cua, góc rẽ (độ), góc vị trí điểm nhập trên vòng.
 */
export function entryGeometry(l: LaneSpec): { yStart: number; turn: number; phiIn: number } {
  const cx = l.offset + l.turnR;
  const cy = -Math.sqrt((l.ringR + l.turnR) ** 2 - cx * cx);
  const phiIn = Math.atan2(cy, cx); // điểm nhập nằm trên đường nối tâm vòng xoay → tâm cua
  // hướng đi lúc vào vòng = phiIn + 90°; xuất phát hướng Bắc (90°) → rẽ phải một góc 90° − (phiIn + 90°) = −phiIn
  return { yStart: cy, turn: deg(-phiIn), phiIn: deg(phiIn) };
}

/**
 * Đường đi từ nhánh `from` vào vòng xoay, chạy ngược chiều kim đồng hồ, ra nhánh `to` (cùng làn xe). `before` / `after`:
 * độ dài đoạn thẳng trên nhánh trước khi bắt đầu cua nhập / sau khi tách ra (m).
 */
export function route(from: Arm, to: Arm, lane: LaneSpec, before = 40, after = 40): Path {
  const g = entryGeometry(lane);
  const rot = rad(ARM_ANGLE[from] + 90); // khung cục bộ (nhánh Nam) → nhánh `from`
  const cos = Math.cos(rot);
  const sin = Math.sin(rot);
  const lx = lane.offset;
  const ly = g.yStart - before;
  const b = new PathBuilder(lx * cos - ly * sin, lx * sin + ly * cos, rad(90) + rot);
  b.straight(before).arc(lane.turnR, -g.turn);
  // chạy trên vòng: từ góc nhập của nhánh from tới góc tách của nhánh to (đối xứng góc nhập qua trục nhánh)
  const inAt = g.phiIn + ARM_ANGLE[from] + 90;
  // điểm tách = điểm nhập lấy đối xứng qua trục nhánh (khung cục bộ: góc 180° − phiIn), rồi xoay sang nhánh `to`
  const outAt = 180 - g.phiIn + ARM_ANGLE[to] + 90;
  let sweep = (((outAt - inAt) % 360) + 360) % 360;
  if (sweep < 5) sweep += 360;
  b.arc(lane.ringR, sweep).arc(lane.turnR, -g.turn).straight(after);
  return b.build();
}

/** Góc (độ, ngược chiều kim đồng hồ từ hướng Đông) của một điểm trên mặt phẳng. */
export const angleOf = (x: number, y: number) => deg(Math.atan2(y, x));
