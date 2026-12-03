/**
 * Biển báo đường bộ QCVN 41:2024/BGTVT trên đoạn chơi Nguyễn Huệ (04/12/2026, chủ dự án yêu cầu "việc A – biển báo").
 *
 * - Mã, tên, ý nghĩa, hình vẽ biển: dùng chung `src/signs/` (chép từ Phụ lục QCVN 41:2024, có test so OCR).
 * - OSM khu này KHÔNG có nút traffic_sign → không biết vị trí cột biển thật. Biển chọn theo dữ liệu có thật (đoạn một chiều,
 *   lối qua đường của OSM) và quy tắc của quy chuẩn; VỊ TRÍ CỘT là MINH HỌA (ghi trong `basis`). R.305 ở mép phố đi bộ cũng là
 *   minh họa (phố đi bộ có thật, biển tại đó chưa đối chiếu thực địa).
 * - Đặt theo Điều 16: bên phải theo chiều đi, mặt biển quay về phía xe tới; mép ngoài biển cách mép phần đường xe chạy
 *   0,5–1,7 m → chân cột cách mép đường 1,0 m. Đô thị: hệ số kích thước 1 (Bảng 2).
 *
 * Toạ độ cảnh V2 (slice.ts): +Z về UBND, +X bên trái khi nhìn về UBND. Làn phía Tây (x ≈ 18,2) một chiều, xe chạy −Z.
 */
import type { SignCode } from "@/signs/qcvn41";
import { OUTWARD, ROAD_HALF_WIDTH, WEST_ROAD_CENTER } from "./slice";

export interface V2RoadSign {
  id: string;
  /** 1–3 biển trên một cột (QCVN 41 Điều 18). */
  codes: readonly SignCode[];
  x: number;
  z: number;
  /** Góc quay quanh trục đứng: mặt biển nhìn theo (sin rotY, cos rotY) trên mặt X–Z. */
  rotY: number;
  /** Căn cứ chọn biển / vị trí. */
  basis: string;
}

/** Chân cột bên phải chiều đi (−Z) của làn phía Tây: mép đường + 1,0 m. */
const WEST_RIGHT_X = WEST_ROAD_CENTER + OUTWARD * (ROAD_HALF_WIDTH + 1.0);
/** Mặt biển nhìn về +Z (đón xe chạy −Z). */
const FACE_PLUS_Z = 0;

export const V2_ROAD_SIGNS: readonly V2RoadSign[] = [
  {
    id: "west-oneway",
    codes: ["I.407a"],
    x: WEST_RIGHT_X,
    z: 186,
    rotY: FACE_PLUS_Z,
    basis: "OSM way 341504312 (Nguyễn Huệ, làn phía Tây) oneway=yes; vị trí cột minh họa",
  },
  {
    id: "west-crossing-198",
    codes: ["I.423a"],
    x: WEST_RIGHT_X,
    z: 200.9,
    rotY: FACE_PLUS_Z,
    basis: "OSM nút crossing 7500135744 (16,76; 198,63); vị trí cột minh họa",
  },
  {
    id: "west-crossing-ahead-116",
    codes: ["W.224"],
    x: WEST_RIGHT_X,
    z: 151,
    rotY: FACE_PLUS_Z,
    basis: "Báo trước lối qua đường có đèn – OSM nút crossing 6534620924 (16,94; 115,72); khoảng cách ~35 m minh họa",
  },
  {
    id: "west-crossing-116",
    codes: ["I.423a"],
    x: WEST_RIGHT_X + OUTWARD * 0.5,
    z: 121.8,
    rotY: FACE_PLUS_Z,
    basis: "OSM nút crossing 6534620924 (16,94; 115,72); vị trí cột minh họa",
  },
  {
    id: "plaza-pedestrian",
    codes: ["R.305"],
    x: 12.6,
    z: 195.4,
    rotY: OUTWARD * (Math.PI / 2),
    basis: "Mép phố đi bộ Nguyễn Huệ, mặt biển quay ra làn xe phía Tây – biển và vị trí minh họa",
  },
];

/**
 * Biển gần nhất ở PHÍA TRƯỚC người chơi mà mặt biển đang quay về phía người chơi (nhìn thấy chữ / hình), trong `maxDist` m.
 * Dùng để hiện thẻ giải thích biển trên HUD.
 */
export function signAheadOf(actor: { x: number; z: number; heading: number }, signs: readonly V2RoadSign[] = V2_ROAD_SIGNS, maxDist = 26): V2RoadSign | null {
  const fx = Math.sin(actor.heading);
  const fz = Math.cos(actor.heading);
  let best: V2RoadSign | null = null;
  let bestD = Infinity;
  for (const s of signs) {
    const dx = s.x - actor.x;
    const dz = s.z - actor.z;
    const d = Math.hypot(dx, dz);
    if (d > maxDist || d < 0.5) continue;
    // ở phía trước (trong ±60°) và mặt biển quay về phía người chơi
    if ((dx * fx + dz * fz) / d < 0.5) continue;
    if (Math.sin(s.rotY) * fx + Math.cos(s.rotY) * fz > -0.3) continue;
    if (d < bestD) {
      best = s;
      bestD = d;
    }
  }
  return best;
}
