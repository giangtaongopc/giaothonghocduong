// Chế độ Chơi nhanh (đặc tả mục 2 + migration 043). Kho đề đã duyệt: mỗi chế độ lấy đúng phần (quick_mode_part_ok);
// Ghép biển lấy từ nội dung học tập (042); Xe nào đi trước do máy tự sinh mỗi lượt (Thuật toán E).
import { BookOpenCheck, Box, Car, Layers, Merge, Puzzle, Siren, TriangleAlert, type LucideIcon } from "lucide-react";
import type { QuickMode } from "@/lib/quickApi";

export const QUICK_MODES: { mode: QuickMode; title: string; desc: string; icon: LucideIcon }[] = [
  { mode: "sign", title: "Biển báo", desc: "Nhận biết biển báo – cả biển đầy đủ và biển 4 mảnh mở dần.", icon: TriangleAlert },
  { mode: "match", title: "Ghép biển", desc: "Ghép đúng biển vào cảnh đường đến trường; biển này cấm xe nào?", icon: Puzzle },
  { mode: "knowledge", title: "Câu hỏi", desc: "Trắc nghiệm kiến thức và quy tắc an toàn giao thông.", icon: BookOpenCheck },
  { mode: "situation", title: "Tình huống", desc: "Sa hình, ngã ba, ngã tư – ai đi trước, ai nhường?", icon: Car },
  { mode: "scene3d", title: "Tình huống 3D", desc: "Cảnh 3D máy tự sinh mỗi lượt – xe, tốc độ, vị trí đổi; em xử lý thế nào cho an toàn?", icon: Box },
  { mode: "yield", title: "Xe nào đi trước", desc: "Máy tự sinh ngã tư mới mỗi lượt – xe nào được đi trước theo luật?", icon: Merge },
  { mode: "priority", title: "Sắp xếp xe", desc: "Thứ tự và chức năng xe ưu tiên – đúng hoàn toàn mới có điểm.", icon: Siren },
  { mode: "mixed", title: "Tổng hợp", desc: "Trộn tất cả: kho đề, Ghép biển, Tình huống 3D, Sắp xếp xe, Xe nào đi trước.", icon: Layers },
];

export const modeTitle = (m: QuickMode) => QUICK_MODES.find((x) => x.mode === m)?.title ?? m;

export const DIFFICULTIES: { value: number | null; label: string }[] = [
  { value: null, label: "Mọi mức" },
  { value: 1, label: "Dễ" },
  { value: 2, label: "Vừa" },
  { value: 3, label: "Khó" },
];
