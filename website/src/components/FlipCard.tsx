import { useState, type ReactNode } from "react";
import { RotateCcw } from "lucide-react";
import { useT } from "@/i18n";

interface Props {
  front: ReactNode;
  back: ReactNode;
  /** Màu viền mặt sau: an toàn (xanh) hay cảnh báo (vàng). */
  tone?: "safe" | "warn" | "danger";
  index?: number;
}

const backTone = {
  safe: "border-safe/50 bg-safe-soft",
  warn: "border-primary-dark/50 bg-primary-soft",
  danger: "border-danger/40 bg-danger-soft",
};

export function FlipCard({ front, back, tone = "warn", index }: Props) {
  const [flipped, setFlipped] = useState(false);
  const { t } = useT();
  return (
    <button type="button" className="flip block w-full text-left" data-flipped={flipped} aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}>
      <span className="flip-inner">
        <span
          className="flip-face flip-front flex min-h-52 flex-col rounded-[var(--radius-card)] border-2 border-line bg-white p-5 shadow-[var(--shadow-card)]"
          aria-hidden={flipped}
        >
          {index !== undefined && (
            <span className="mb-3 inline-flex size-9 items-center justify-center rounded-full bg-primary font-extrabold text-ink">{index}</span>
          )}
          <span className="flex-1 text-lg font-bold leading-snug">{front}</span>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted">
            <RotateCcw className="size-4" aria-hidden /> {t("common.flipTap")}
          </span>
        </span>
        <span
          className={`flip-face flip-back flex min-h-52 flex-col rounded-[var(--radius-card)] border-2 p-5 shadow-[var(--shadow-card)] ${backTone[tone]}`}
          aria-hidden={!flipped}
        >
          <span className="flex-1 text-base leading-relaxed">{back}</span>
          <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted">
            <RotateCcw className="size-4" aria-hidden /> {t("common.flipBack")}
          </span>
        </span>
      </span>
    </button>
  );
}
