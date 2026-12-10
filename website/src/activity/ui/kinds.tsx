// 5 loại nội dung Hoạt động – mỗi loại một nhãn, một màu, một biểu tượng, dùng thống nhất trên mọi trang (đặc tả mục 1).
// Màu theo design-tokens: vàng (banner), xanh dương (album), xanh than (bài viết), đỏ (video – nút phát), xanh lá (học sinh gửi).
import { Images, Megaphone, Newspaper, PencilLine, PlayCircle, type LucideIcon } from "lucide-react";
import type { ContentKind } from "../publicApi";
import { useTx } from "@/i18n/tx";

export type AnyKind = ContentKind | "banner";

export const KIND: Record<AnyKind, { label: string; plural: string; icon: LucideIcon; chip: string; ring: string }> = {
  banner: { label: "Thông báo", plural: "Thông báo", icon: Megaphone, chip: "bg-primary text-ink", ring: "border-primary" },
  album: { label: "Album", plural: "Album ảnh", icon: Images, chip: "bg-info text-white", ring: "border-line" },
  post: { label: "Bài viết", plural: "Bài viết", icon: Newspaper, chip: "bg-ink text-white", ring: "border-line" },
  video: { label: "Video", plural: "Video", icon: PlayCircle, chip: "bg-danger-ink text-white", ring: "border-line" },
  submission: { label: "Học sinh gửi", plural: "Học sinh gửi", icon: PencilLine, chip: "bg-safe-ink text-white", ring: "border-safe border-2 border-dashed" },
};

export function KindChip({ kind, className = "" }: { kind: AnyKind; className?: string }) {
  const tx = useTx("hoatDong");
  const k = KIND[kind];
  const Icon = k.icon;
  return (
    <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[13px] font-extrabold ${k.chip} ${className}`}>
      <Icon className="size-4" aria-hidden />
      {tx(k.label)}
    </span>
  );
}
