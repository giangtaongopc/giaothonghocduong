// Lỗi của học sinh trên đường đến trường: định nghĩa (chữ hiển thị + căn cứ) và vùng mù xe lớn.
// Căn cứ luật chỉ dùng mã đã trích nguyên văn và đối chiếu trong src/content/law36.ts. Phần "Kỹ năng an toàn" là
// lời khuyên, không phải câu chữ của luật.

import { pointInPolygon, toLocal, type Vec2 } from "@/game/logic/geometry";
import { HEAVY, type HeavyId } from "@/game/logic/heavy";
import type { VehicleType } from "@/game/traffic/types";
import type { Vehicle } from "@/game/traffic/vehicle";

export type MistakeCode = "di-duoi-long-duong" | "qua-duong-den-do" | "vung-mu-xe-lon" | "va-cham" | "xe-dap-tren-via-he";

export interface MistakeDef {
  title: string;
  /** Một dòng hiện ngay lúc sai. */
  short: string;
  /** Giải thích trong sổ lỗi. */
  explain: string;
  /** Cách làm đúng. */
  fix: string;
  /** Mã điều luật trong law36.ts (đã đối chiếu). */
  law: string[];
}

export const MISTAKES: Record<MistakeCode, MistakeDef> = {
  "di-duoi-long-duong": {
    title: "Đi bộ dưới lòng đường",
    short: "Em đang đi dưới lòng đường, không phải chỗ qua đường.",
    explain: "Lòng đường dành cho xe. Đi bộ ở đây, tài xế không lường trước được và rất dễ va chạm.",
    fix: "Đi trên vỉa hè; chỉ qua đường ở vạch kẻ đường hoặc nơi có đèn tín hiệu cho người đi bộ.",
    law: ["D30_K1_A", "D30_K1_B"],
  },
  "qua-duong-den-do": {
    title: "Qua đường khi đèn chưa cho phép",
    short: "Xe hướng này đang được đi – em qua đường lúc này rất nguy hiểm.",
    explain: "Ở nút có đèn, người đi bộ phải chờ tới lượt mình. Xe đang chạy với đèn xanh sẽ không kịp dừng.",
    fix: "Đứng chờ trên vỉa hè, khi xe hướng cắt ngang vạch đã dừng hẳn mới qua, vừa đi vừa quan sát.",
    law: ["D30_K1_B"],
  },
  "vung-mu-xe-lon": {
    title: "Đứng trong vùng mù xe lớn",
    short: "Tài xế xe lớn không thể thấy em ở chỗ này!",
    explain: "Quanh xe tải, xe buýt có những vùng tài xế không thể nhìn thấy dù đã nhìn gương. Khi xe rẽ hoặc lăn bánh, em ở đó sẽ bị cuốn vào.",
    fix: "Tránh xa hai bên và sát đầu, sát đuôi xe lớn. Đứng ở chỗ em nhìn thấy mặt tài xế hoặc gương của xe.",
    law: ["D15_K3"],
  },
  "va-cham": {
    title: "Va chạm với xe",
    short: "Va chạm! Em đã bị xe va vào.",
    explain: "Ngoài đời, va chạm với xe đang chạy có thể gây chấn thương nặng.",
    fix: "Quan sát kỹ, giữ khoảng cách với xe đang chạy, không băng qua trước đầu xe.",
    law: [],
  },
  "xe-dap-tren-via-he": {
    title: "Đạp xe trên vỉa hè",
    short: "Vỉa hè dành cho người đi bộ – em đang đạp xe trên vỉa hè.",
    explain: "Người điều khiển xe đạp không được đi xe vào phần đường dành cho người đi bộ.",
    fix: "Đạp xe sát mép đường bên phải theo chiều đi của mình.",
    law: ["D31_K2", "D33_K3_B"],
  },
};

export interface MistakeEvent {
  code: MistakeCode;
  /** Thời điểm trong lượt chơi (s). */
  t: number;
  x: number;
  y: number;
  /** Xe liên quan (vùng mù / va chạm). */
  vehicle?: number;
  vehicleType?: VehicleType;
}

/** Loại xe lớn của mô phỏng → số liệu vùng mù (src/game/vision qua heavy.ts). */
const HEAVY_OF: Partial<Record<VehicleType, HeavyId>> = { truck: "xe-tai", bus: "xe-buyt", container: "container" };

export function heavyOf(type: VehicleType): HeavyId | null {
  return HEAVY_OF[type] ?? null;
}

/** Điểm p có nằm trong vùng mù của xe lớn (thân liền) không. Gốc vùng mù = cản trước, như tư thế xe của mô phỏng. */
export function inBlindZone(p: Vec2, v: Vehicle): boolean {
  const id = HEAVY_OF[v.type];
  if (!id) return false;
  const pose = { x: v.pose.x, y: v.pose.y, theta: v.pose.h };
  const local = toLocal(p, pose);
  let found = false;
  let holed = false;
  for (const part of HEAVY[id].blindParts) {
    if (part.body !== "tractor") continue;
    if (pointInPolygon(local, part.polygon)) {
      if (part.hole) holed = true;
      else found = true;
    }
  }
  return found && !holed;
}
