// Nội dung học tập lưu trên database (migration 042 – bảng learn_items): mỗi mục = loại + mã + dữ liệu (jsonb). Bản trong
// code (codeContent.ts) là bản gốc / dự phòng; database ghi đè khi tải được.

export const LEARN_KINDS = ["route-station", "route-question", "route-line", "vehicle", "sign-rule", "helmet-label", "explode-part"] as const;
export type LearnKind = (typeof LEARN_KINDS)[number];

export interface LearnItem {
  kind: LearnKind;
  id: string;
  /** Mục cha (câu ghép biển → mã trạm). */
  parent: string | null;
  /** Thứ tự hiển thị trong cùng loại (cùng cha). */
  ord: number;
  data: Record<string, unknown>;
}

/** Danh mục mã được phép dùng trong dữ liệu (database kiểm từng mã khi lưu). */
export const REF_KINDS = ["sign", "law36", "other", "backdrop", "road", "prop", "vehicle-group", "model", "blind-spot", "label-item", "explode-part"] as const;
export type RefKind = (typeof REF_KINDS)[number];

export interface LearnRef {
  kind: RefKind;
  key: string;
  label: string;
}
