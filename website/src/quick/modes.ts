// 5 chế độ Chơi nhanh (đặc tả mục 2). Mỗi chế độ lấy câu từ đúng phần của kho đã duyệt (quick_mode_part_ok – migration 023).
import { BookOpenCheck, Car, Layers, Siren, TriangleAlert, type LucideIcon } from "lucide-react";
import type { QuickMode } from "@/lib/quickApi";

export const QUICK_MODES: { mode: QuickMode; title: string; desc: string; icon: LucideIcon }[] = [
  { mode: "sign", title: "Biển báo", desc: "Nhận biết biển báo – cả biển đầy đủ và biển 4 mảnh mở dần.", icon: TriangleAlert },
  { mode: "knowledge", title: "Câu hỏi", desc: "Trắc nghiệm kiến thức và quy tắc an toàn giao thông.", icon: BookOpenCheck },
  { mode: "situation", title: "Tình huống", desc: "Sa hình, ngã ba, ngã tư – ai đi trước, ai nhường?", icon: Car },
  { mode: "priority", title: "Sắp xếp xe", desc: "Thứ tự và chức năng xe ưu tiên – đúng hoàn toàn mới có điểm.", icon: Siren },
  { mode: "mixed", title: "Tổng hợp", desc: "Trộn câu của cả 4 chế độ trên.", icon: Layers },
];

export const modeTitle = (m: QuickMode) => QUICK_MODES.find((x) => x.mode === m)?.title ?? m;

export const DIFFICULTIES: { value: number | null; label: string }[] = [
  { value: null, label: "Mọi mức" },
  { value: 1, label: "Dễ" },
  { value: 2, label: "Vừa" },
  { value: 3, label: "Khó" },
];
