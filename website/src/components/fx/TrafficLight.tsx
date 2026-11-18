// Cột ĐÈN TÍN HIỆU dùng chung (SVG thuần, không 3D – máy yếu vẫn nhẹ): màn chờ tải, đếm ngược, logo.
//   lit: đèn đang sáng ("red" | "yellow" | "green" | null = tắt hết) hoặc "cycle" = tự đổi đỏ → vàng → xanh liên tục.
//   Máy bật "giảm chuyển động": "cycle" đứng yên ở đèn xanh, không nhấp nháy.
import { useEffect, useState } from "react";

export type Lamp = "red" | "yellow" | "green";
export const LAMP_COLOR: Record<Lamp, string> = { red: "#E5383B", yellow: "#FFC20E", green: "#2BA84A" };
const ORDER: Lamp[] = ["red", "yellow", "green"];

export function reducedMotion(): boolean {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

interface Props {
  lit: Lamp | null | "cycle";
  /** Dọc (mặc định) hoặc ngang. */
  horizontal?: boolean;
  className?: string;
  /** Mỗi đèn sáng bao lâu khi "cycle" (ms). */
  stepMs?: number;
  title?: string;
}

export function TrafficLight({ lit, horizontal = false, className = "", stepMs = 450, title }: Props) {
  const cycle = lit === "cycle";
  const [step, setStep] = useState(0);
  useEffect(() => {
    if (!cycle || reducedMotion()) return;
    const id = window.setInterval(() => setStep((s) => (s + 1) % 3), stepMs);
    return () => window.clearInterval(id);
  }, [cycle, stepMs]);
  const on: Lamp | null = cycle ? (reducedMotion() ? "green" : ORDER[step]) : lit;

  const w = horizontal ? 84 : 32;
  const h = horizontal ? 32 : 84;
  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      <rect x="1" y="1" width={w - 2} height={h - 2} rx="9" fill="#1F2A44" />
      {ORDER.map((lamp, i) => {
        const cx = horizontal ? 16 + i * 26 : 16;
        const cy = horizontal ? 16 : 16 + i * 26;
        const active = on === lamp;
        return (
          <g key={lamp}>
            {active && <circle cx={cx} cy={cy} r="12.5" fill={LAMP_COLOR[lamp]} opacity="0.35" />}
            <circle
              cx={cx}
              cy={cy}
              r="9"
              fill={active ? LAMP_COLOR[lamp] : "#3A4560"}
              style={{ transition: "fill 120ms linear" }}
              stroke={active ? "#FFFFFF" : "none"}
              strokeOpacity="0.5"
              strokeWidth="1.5"
            />
          </g>
        );
      })}
    </svg>
  );
}

/** Màn chờ tải: đèn tự đổi màu + dòng chữ. */
export function TrafficLoader({ label = "Đang tải…" }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-3 py-12 text-muted" role="status">
      <TrafficLight lit="cycle" horizontal className="h-6 w-auto" />
      <span>{label}</span>
    </div>
  );
}
