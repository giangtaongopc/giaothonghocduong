// Quyền của người đang mở trang quản trị (super admin có tất cả; admin chỉ có các mục super admin bật).
// SECURITY: chỉ để ẩn/hiện giao diện – mọi hàm SQL tự kiểm tra lại quyền.
import { createContext, useContext } from "react";
import {
  Footprints,
  Award,
  Bike,
  BookOpenText,
  ChartColumn,
  FilePenLine,
  Palette,
  TrafficCone,
  ChartLine,
  IdCard,
  LayoutDashboard,
  Newspaper,
  Library,
  Scale,
  School,
  Shuffle,
  ScrollText,
  ShieldCheck,
  UserCog,
  Users,
  Volume2,
  Clapperboard,
  Waypoints,
  type LucideIcon,
} from "lucide-react";
import type { AdminPerm, Role } from "@/lib/api";

export interface AdminAccess {
  role: Role;
  isSuper: boolean;
  has: (perm: AdminPerm) => boolean;
}

export const AdminAccessContext = createContext<AdminAccess | null>(null);

export function useAdminAccess(): AdminAccess {
  const ctx = useContext(AdminAccessContext);
  if (!ctx) throw new Error("useAdminAccess phải nằm trong AdminLayout");
  return ctx;
}

export interface AdminNavItem {
  to: string;
  label: string;
  icon: LucideIcon;
  /** Cần ít nhất một trong các quyền này. */
  any?: AdminPerm[];
  superOnly?: boolean;
}

export const ADMIN_NAV: AdminNavItem[] = [
  { to: "/admin/tong-quan", label: "Tổng quan", icon: LayoutDashboard, any: ["overview"] },
  { to: "/admin/truong", label: "Trường học", icon: School, any: ["schools_view", "schools_edit"] },
  { to: "/admin/giao-vien", label: "Giáo viên", icon: ShieldCheck, any: ["teachers"] },
  { to: "/admin/hoc-sinh", label: "Tài khoản học sinh", icon: IdCard, any: ["students"] },
  { to: "/admin/diem-so", label: "Điểm số", icon: ChartColumn, any: ["scores"] },
  { to: "/admin/sa-hinh", label: "Sa hình A1", icon: Bike, any: ["scores"] },
  { to: "/admin/hanh-trinh", label: "Hành trình đến trường", icon: Footprints, any: ["scores"] },
  { to: "/admin/tinh-huong", label: "Thống kê tình huống", icon: TrafficCone, any: ["scores"] },
  { to: "/admin/huy-hieu", label: "Huy hiệu", icon: Award, any: ["scores"] },
  { to: "/admin/noi-dung-tinh-huong", label: "Nội dung tình huống", icon: FilePenLine, any: ["contest_bank"] },
  { to: "/admin/noi-dung-hoc-tap", label: "Nội dung học tập", icon: BookOpenText, any: ["contest_bank"] },
  { to: "/admin/hoat-dong", label: "Hoạt động", icon: Newspaper, any: ["activity"] },
  { to: "/admin/giao-dien-xe", label: "Giao diện xe", icon: Palette, any: ["skins"] },
  { to: "/admin/am-thanh-hieu-ung", label: "Âm thanh & hiệu ứng", icon: Volume2, any: ["sound"] },
  { to: "/admin/phan-mo-dau-game", label: "Phần mở đầu Game 3D", icon: Clapperboard, any: ["sound"] },
  { to: "/admin/kho-de", label: "Kho đề thi đấu", icon: Library, any: ["contest_bank", "contest_review"] },
  { to: "/admin/kho-can-cu", label: "Kho căn cứ pháp lý", icon: Scale, any: ["legal", "contest_bank", "contest_review"] },
  { to: "/admin/mau-tinh-huong", label: "Mẫu tình huống", icon: Shuffle, any: ["contest_bank", "contest_review"] },
  { to: "/admin/nga-tu-tu-dung", label: "Xe nào đi trước", icon: Waypoints, any: ["contest_bank", "contest_review"] },
  { to: "/admin/nguoi-dung", label: "Người dùng", icon: Users, any: ["users"] },
  { to: "/admin/thong-ke", label: "Thống kê Chơi nhanh", icon: ChartLine, any: ["stats"] },
  { to: "/admin/nhat-ky", label: "Nhật ký hệ thống", icon: ScrollText, any: ["audit_log"] },
  { to: "/admin/quan-tri-vien", label: "Quản trị viên", icon: UserCog, superOnly: true },
];

export function canOpen(item: AdminNavItem, access: AdminAccess): boolean {
  if (item.superOnly) return access.isSuper;
  return !item.any || item.any.some((p) => access.has(p));
}
