// Huy hiệu CHỦ ĐỀ → dữ liệu vẽ khiên (dùng chung khuôn với hạng tổng): màu theo bậc đạt (1 đồng · 2 bạc · 3 vàng – quản trị
// sửa), biểu tượng theo nhóm, ruy băng "TÊN CHỦ ĐỀ + bậc", sao = số bậc đã đạt, câu chứng nhận của bậc đã đạt (chưa đạt: bậc 1).
import type { BadgeColors, TopicBadge } from "@/lib/badgeApi";
import type { BadgeView } from "./BadgeShield";
import { unitText } from "./badgeText";

export function topicView(
  t: TopicBadge,
  colors: [BadgeColors, BadgeColors, BadgeColors],
): { tier: BadgeView; step: number; locked: boolean; progress: number } {
  const lv = Math.max(1, Math.min(3, t.level));
  return {
    tier: { name: t.name, icon: t.icon, colors: colors[lv - 1], cert_text: t.certs[lv - 1], steps: 3, label: t.level > 0 ? `${t.name} ${t.level}` : t.name },
    step: t.level,
    locked: t.level === 0,
    // chưa mở: phần màu dâng lên theo tiến độ tới bậc 1
    progress: t.level === 0 ? Math.min(1, t.have[0] / Math.max(1, t.need[0])) : 1,
  };
}

/** Tiến độ tới bậc kế (0–1); 1 khi đã đạt bậc 3. */
export function nextRatio(t: TopicBadge): number {
  if (t.level >= 3) return 1;
  return Math.min(1, t.have[t.level] / Math.max(1, t.need[t.level]));
}

/** Còn thiếu gì cho bậc kế: "12/30 câu đúng" – null khi đã đạt bậc 3. */
export function nextStep(t: TopicBadge, unit: [string, string, string], tr: (s: string) => string = (s) => s): string | null {
  if (t.level >= 3) return null;
  const i = t.level;
  return `${Math.min(t.have[i], t.need[i])}/${t.need[i]} ${tr(unitText(unit[i]))}`;
}
