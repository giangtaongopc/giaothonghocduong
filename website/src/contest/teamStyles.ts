// Màu + hình đội (đội có cả hình dạng để học sinh mù màu vẫn phân biệt – đặc tả mục 2, 14).
import type { TeamColor } from "@/lib/contestRoomsApi";

export const TEAM_STYLES: Record<TeamColor, { label: string; chip: string; bar: string; shape: string }> = {
  red: { label: "Đỏ", chip: "bg-[#C62828] text-white", bar: "bg-[#C62828]", shape: "▲" },
  blue: { label: "Xanh dương", chip: "bg-[#1565C0] text-white", bar: "bg-[#1565C0]", shape: "◆" },
  yellow: { label: "Vàng", chip: "bg-primary text-ink", bar: "bg-primary", shape: "●" },
  green: { label: "Xanh lá", chip: "bg-[#2E7D32] text-white", bar: "bg-[#2E7D32]", shape: "■" },
  orange: { label: "Cam", chip: "bg-[#E65100] text-white", bar: "bg-[#E65100]", shape: "★" },
  purple: { label: "Tím", chip: "bg-[#6A1B9A] text-white", bar: "bg-[#6A1B9A]", shape: "⬟" },
  teal: { label: "Xanh ngọc", chip: "bg-[#00695C] text-white", bar: "bg-[#00695C]", shape: "⬢" },
  pink: { label: "Hồng", chip: "bg-[#AD1457] text-white", bar: "bg-[#AD1457]", shape: "♥" },
};

export const DEFAULT_COLORS: TeamColor[] = ["red", "blue", "yellow", "green"];
