// Khung xem lớn một huy hiệu chủ đề (bấm huy hiệu nhỏ trong bộ sưu tập / trang hồ sơ): khiên lớn kéo xoay được + 3 bậc với
// câu chứng nhận và tiến độ. Hiện giữa màn hình (không phụ thuộc vị trí cuộn), đóng bằng nút, Esc hoặc bấm ra ngoài.
import { useEffect, useRef } from "react";
import { X } from "lucide-react";
import type { BadgeColors, TopicBadge } from "@/lib/badgeApi";
import { BadgeShield } from "./BadgeShield";
import { topicView } from "./topicView";
import { useTx } from "@/i18n/tx";

export function TopicDetail({
  topic,
  colors,
  player,
  onClose,
}: {
  topic: TopicBadge;
  colors: [BadgeColors, BadgeColors, BadgeColors];
  player: string;
  onClose: () => void;
}) {
  const v = topicView(topic, colors);
  const tx = useTx("huyHieu");
  const closeBtn = useRef<HTMLButtonElement>(null);
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    closeBtn.current?.focus();
    const key = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", key);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", key);
      document.body.style.overflow = overflow;
      before?.focus?.();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-50 grid place-items-center overflow-y-auto bg-ink/60 p-4" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="topic-detail-title"
        className="relative grid w-full max-w-xl gap-4 rounded-2xl bg-white p-5 shadow-xl sm:p-6"
      >
        <button
          ref={closeBtn}
          type="button"
          onClick={onClose}
          className="absolute top-3 right-3 grid size-11 place-items-center rounded-full hover:bg-primary-soft"
          aria-label={tx("Đóng")}
        >
          <X className="size-6" aria-hidden />
        </button>
        <div className="grid justify-items-center pt-2 pb-4">
          <BadgeShield key={`${topic.source}:${topic.ref}`} tier={v.tier} step={v.step} player={player} size={220} locked={v.locked} progress={v.progress} />
        </div>
        <div className="grid gap-2">
          <p className="text-sm font-bold tracking-wide text-muted uppercase">{topic.family}</p>
          <h3 id="topic-detail-title" className="text-2xl">
            {topic.name}
          </h3>
          <ol className="grid gap-1.5">
            {[0, 1, 2].map((i) => (
              <li key={i} className={`flex items-start gap-2 ${topic.level > i ? "font-bold" : "text-muted"}`}>
                <span
                  className="mt-0.5 inline-grid size-6 shrink-0 place-items-center rounded-full text-xs font-black"
                  style={{ background: colors[i].base, color: colors[i].text }}
                >
                  {i + 1}
                </span>
                <span>
                  {topic.certs[i]} {topic.level > i ? "✓" : `(${Math.min(topic.have[i], topic.need[i])}/${topic.need[i]})`}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}
