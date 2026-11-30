// Lỗi của học sinh trên đường đến trường: định nghĩa (chữ hiển thị + căn cứ) và vùng mù xe lớn.
// Căn cứ luật chỉ dùng mã đã trích nguyên văn và đối chiếu trong src/content/law36.ts. Phần "Kỹ năng an toàn" là
// lời khuyên, không phải câu chữ của luật.

import { pointInPolygon, toLocal, type Vec2 } from "@/game/logic/geometry";
import { HEAVY, type HeavyId } from "@/game/logic/heavy";
import type { VehicleType } from "@/game/traffic/types";
import type { Vehicle } from "@/game/traffic/vehicle";
import type { PersonId } from "@/game/vision/specs";
import { visionTable } from "@/game/vision/visionData";

export type MistakeCode =
  | "di-duoi-long-duong"
  | "qua-duong-den-do"
  | "vung-mu-xe-lon"
  | "va-cham"
  | "xe-dap-tren-via-he"
  | "xe-may-tren-via-he"
  | "khong-doi-mu"
  | "khong-cai-quai"
  | "khong-that-day"
  | "mo-cua-phia-duong"
  | "xuong-xe-phia-duong"
  | "khong-kiem-tra-xe";

export interface MistakeDef {
  title: string;
  /** Một dòng hiện ngay lúc sai. */
  short: string;
  /** Giải thích trong sổ lỗi. */
  explain: string;
  /** Cách làm đúng. */
  fix: string;
  /** Mã điều luật trong law36.ts (đã đối chiếu). Rỗng: lời khuyên kỹ năng an toàn, không phải quy định. */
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
  "xe-may-tren-via-he": {
    title: "Đi xe máy trên vỉa hè",
    short: "Vỉa hè dành cho người đi bộ – em đang chạy xe máy trên vỉa hè.",
    explain: "Người lái xe gắn máy không được đi xe vào phần đường dành cho người đi bộ.",
    fix: "Chạy xe dưới lòng đường, sát bên phải theo chiều đi của mình; dắt xe khi phải đi qua vỉa hè.",
    law: ["D33_K3_B"],
  },
  "khong-doi-mu": {
    title: "Không đội mũ bảo hiểm",
    short: "Em chưa đội mũ bảo hiểm đạt chuẩn!",
    explain: "Mũ lưỡi trai hay mũ vải không bảo vệ được đầu khi ngã. Đi xe đạp điện, ngồi sau xe máy đều phải đội mũ bảo hiểm đúng quy chuẩn.",
    fix: "Đội mũ bảo hiểm có dấu hợp quy CR, vừa đầu, cài quai trước khi lên xe.",
    law: ["D33_K2"],
  },
  "khong-cai-quai": {
    title: "Đội mũ nhưng không cài quai",
    short: "Mũ không cài quai sẽ văng ra khi ngã!",
    explain: "Mũ không cài quai rất dễ tuột khỏi đầu khi xe phanh gấp hoặc ngã, gần như không còn tác dụng bảo vệ.",
    fix: "Cài quai, chỉnh dây vừa khít dưới cằm (khoảng một ngón tay).",
    law: ["D33_K2"],
  },
  "khong-that-day": {
    title: "Không thắt dây đai an toàn",
    short: "Ngồi ô tô phải thắt dây đai an toàn!",
    explain: "Khi xe phanh gấp, người không thắt dây đai bị lao về phía trước, va vào ghế, kính hoặc văng ra ngoài.",
    fix: "Lên xe là thắt dây đai ngay, kể cả khi ngồi ghế sau và đi quãng ngắn.",
    law: ["D10_K2"],
  },
  "mo-cua-phia-duong": {
    title: "Mở cửa xe phía lòng đường",
    short: "Mở cửa ra lòng đường – xe máy phía sau có thể đâm vào cửa!",
    explain: "Xe máy, xe đạp chạy sát bên trái ô tô đang dừng. Mở cửa phía lòng đường mà không quan sát rất dễ gây tai nạn cho họ và cho chính em.",
    fix: "Xuống ở cửa phía vỉa hè. Trước khi mở cửa, nhìn ra phía sau và hai bên, thấy an toàn mới mở.",
    law: ["D19_K2"],
  },
  "xuong-xe-phia-duong": {
    title: "Xuống xe máy phía lòng đường",
    short: "Xuống xe phía lòng đường – xe phía sau đang tới!",
    explain: "Xe máy dừng sát lề phải; bên trái là dòng xe đang chạy. Bước xuống phía đó em có thể bị xe phía sau va vào.",
    fix: "Chờ xe dừng hẳn, xuống phía vỉa hè, lên hẳn vỉa hè rồi mới tháo mũ.",
    law: [],
  },
  "khong-kiem-tra-xe": {
    title: "Lên xe công nghệ chưa kiểm tra",
    short: "Em chưa đối chiếu biển số với ứng dụng!",
    explain: "Lên nhầm xe, hoặc xe của người lạ giả làm tài xế, có thể đưa em đi nơi khác.",
    fix: "Đối chiếu biển số, loại xe, tên và ảnh tài xế với ứng dụng; báo cho phụ huynh khi đã lên xe và khi đã đến nơi.",
    law: [],
  },
};

/** Điểm trừ mỗi lỗi (bản thử). */
export const MISTAKE_WEIGHT: Record<MistakeCode, number> = {
  "va-cham": 30,
  "vung-mu-xe-lon": 15,
  "qua-duong-den-do": 15,
  "di-duoi-long-duong": 10,
  "xe-dap-tren-via-he": 10,
  "xe-may-tren-via-he": 10,
  "khong-doi-mu": 15,
  "khong-cai-quai": 10,
  "khong-that-day": 15,
  "mo-cua-phia-duong": 15,
  "xuong-xe-phia-duong": 10,
  "khong-kiem-tra-xe": 10,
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
  /** Điều luật riêng cho lần này (ví dụ mũ bảo hiểm xe đạp điện: Điều 31 thay vì Điều 33). */
  law?: string[];
}

/** Loại xe lớn của mô phỏng → số liệu vùng mù (src/game/vision qua heavy.ts). */
const HEAVY_OF: Partial<Record<VehicleType, HeavyId>> = { truck: "xe-tai", bus: "xe-buyt", container: "container" };

export function heavyOf(type: VehicleType): HeavyId | null {
  return HEAVY_OF[type] ?? null;
}

/**
 * Điểm p có nằm trong vùng mù của xe lớn không. Gốc vùng mù = cản trước, như tư thế xe của mô phỏng.
 * Có loại người (person) + bảng vùng mù tính sẵn của xe đã tải (loadVisionTable): tra đúng ô của loại người đó – trẻ đi bộ
 * thấp hơn nên vùng mù rộng hơn người đi xe đạp. Không thì dùng đa giác vùng mù chung (người đi xe đạp) của heavy.ts.
 * Container (thân khớp nối): luôn dùng đa giác của đầu kéo.
 */
export function inBlindZone(p: Vec2, v: Vehicle, person?: PersonId | null): boolean {
  const id = HEAVY_OF[v.type];
  if (!id) return false;
  const pose = { x: v.pose.x, y: v.pose.y, theta: v.pose.h };
  const local = toLocal(p, pose);
  const table = person && !HEAVY[id].articulated ? visionTable(id) : null;
  if (table) return table.isBlind(person!, local.u, local.v);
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
