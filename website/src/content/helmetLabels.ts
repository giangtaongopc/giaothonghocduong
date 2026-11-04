// Trò "Soi nhãn mũ" (chuyên đề Mũ bảo hiểm): các chiếc mũ với nhãn MINH HOẠ (tên công ty, số chứng nhận là giả). Dữ liệu
// trong code là bản dự phòng; quản trị sửa được trên database (migration 042, loại "helmet-label").
// Nội dung bắt buộc của nhãn – chữ cái theo QCVN 2:2021/BKHCN mục 2.3.1 (điểm i "nếu có" không bắt buộc).

export const LABEL_ITEMS = ["a", "b", "c", "d", "đ", "e", "g", "h"] as const;
export type LabelItem = (typeof LABEL_ITEMS)[number];

/** Chữ minh hoạ của từng mục trên nhãn. */
export const LABEL_SAMPLE: Record<LabelItem, string> = {
  a: "Mũ bảo hiểm dùng cho người đi mô tô, xe máy",
  b: "Công ty Mũ An Toàn Minh Hoạ – số 1 đường Hoa Sữa",
  c: "Xuất xứ: Việt Nam",
  d: "Chu vi vòng đầu: 540 mm",
  đ: "Sản xuất: 08/2026",
  e: "Kiểu mũ: MH-34",
  g: "Khối lượng: 0,85 kg ± 0,05 kg",
  h: "Hướng dẫn sử dụng: xem mặt trong mũ",
};

export interface LabelRound {
  id: string;
  title: string;
  /** Màu viền nhãn (#RRGGBB). */
  color: string;
  items: readonly LabelItem[];
  /** Chữ thay cho mục a (ví dụ ghi "mũ thời trang") – coi như thiếu tên hàng quy định. */
  overrideA?: string;
  /** Có dấu hợp quy CR. */
  cr: boolean;
}

export const LABEL_ROUNDS: readonly LabelRound[] = [
  { id: "mu-1", title: "Mũ số 1", color: "#E5383B", items: LABEL_ITEMS, cr: true },
  { id: "mu-2", title: "Mũ số 2", color: "#1E6FD9", items: LABEL_ITEMS, cr: false },
  { id: "mu-3", title: "Mũ số 3", color: "#2BA84A", items: ["b", "c", "đ", "e", "h"], cr: true },
  { id: "mu-4", title: "Mũ số 4", color: "#9B59B6", items: ["a", "c"], overrideA: "Mũ thời trang – đi phố, dã ngoại", cr: false },
];

/** Mục bắt buộc mà nhãn thiếu (mục a bị thay chữ khác tên hàng quy định cũng coi là thiếu). */
export function missingItems(r: LabelRound): LabelItem[] {
  return LABEL_ITEMS.filter((i) => !r.items.includes(i) || (i === "a" && r.overrideA !== undefined));
}
