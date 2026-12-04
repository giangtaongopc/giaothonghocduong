import { lazy, type ComponentType, type LazyExoticComponent } from "react";
import type { LabSlotId } from "../acceptance";

/**
 * KHU CODEX – đăng ký bản mẫu cho /game-3d-lab. Đọc README.md cùng thư mục trước khi làm.
 *
 * Mỗi bản mẫu là một component React (mặc định export) CÓ SafeCanvas riêng, tải lười:
 *   { slot: "fps", title: "…", version: "0.1.0", status: "NOP_THU", Component: lazy(() => import("./fps/FpsPrototype")), … }
 * `status`: Codex chỉ đặt "NOP_THU" (nộp thử) hoặc "DANG_LAM". "CAN_SUA" / "DAT" do chủ dự án quyết.
 */
export type PrototypeStatus = "DANG_LAM" | "NOP_THU" | "CAN_SUA" | "DAT";

export interface LabPrototype {
  slot: LabSlotId;
  title: string;
  version: string;
  status: PrototypeStatus;
  Component: LazyExoticComponent<ComponentType>;
  /** Hướng dẫn thao tác ngắn hiện trên trang (phím, nút). */
  controls?: string;
  /** Đường dẫn ảnh / video bằng chứng (trong GameStudio-V2/evidence/lab/…). */
  evidence?: readonly string[];
  /** Nguồn + giấy phép thư viện / model bên ngoài đã dùng. */
  credits?: readonly string[];
}

const RidePreview = lazy(() => import("./RidePreview"));

const slots = [
  ["fps", "Lái xe và nhận cuốc mô phỏng"],
  ["hand-ik", "Neo tay theo tay lái"],
  ["finger", "Chuyển động ngón tay"],
  ["phone", "Điện thoại 3D"],
  ["ride-hailing", "Ba cuốc mô phỏng"],
] as const satisfies readonly (readonly [LabSlotId, string])[];

export const CODEX_PROTOTYPES: readonly LabPrototype[] = slots.map(([slot, title]) => ({
  slot,
  title,
  version: "0.0.2",
  status: "NOP_THU",
  Component: RidePreview,
  evidence: ["GameStudio-V2/evidence/lab/fps-0.0.2/codex-0.0.2-three-jobs.webm"],
  credits: ["VEH-MOTO-001 và nhân vật học sinh – GameStudio V2 Asset Registry"],
}));
