// Vị trí biển trong cảnh (thuần TypeScript – dùng cho cảnh 3D, dữ liệu tình huống, test).
// QCVN 41 Điều 16: biển đặt bên phải theo chiều đi, mặt biển quay về phía xe tới; mép ngoài biển cách mép phần đường xe
// chạy 0,5–1,7 m.
import type { SignCode } from "./qcvn41";

export interface SignSpot {
  /** Các biển trên cùng một cột (tối đa 3 – Điều 18); thứ tự trên cột tự sắp theo nhóm. */
  codes: readonly SignCode[];
  /** Chân cột (bản đồ: x Đông, y Bắc). */
  x: number;
  y: number;
  /** Hướng mặt biển nhìn về (rad) – ngược chiều xe đang tới. */
  face: number;
  /** Hệ số kích thước (Bảng 2) – mặc định 1,25. */
  factor?: number;
}

/**
 * Cột biển cho xe đi theo hướng `heading` (rad), đặt ngang điểm (x, y) trên tim làn bên phải: dời sang phải `side` m
 * (tính từ điểm đó tới chân cột). Mặt biển quay ngược hướng đi.
 */
export function signAhead(codes: readonly SignCode[], x: number, y: number, heading: number, side: number): SignSpot {
  if (codes.length < 1 || codes.length > 3) throw new Error("một cột có 1–3 biển (QCVN 41 Điều 18)");
  return { codes, x: x + Math.sin(heading) * side, y: y - Math.cos(heading) * side, face: heading + Math.PI };
}
