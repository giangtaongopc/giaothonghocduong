// Biểu tượng tự vẽ cho huy hiệu (thư viện lucide không có): biển nhường đường, đèn giao thông, vòng xoay, mũ bảo hiểm xe
// máy, đi thẳng giữa hai vạch. Cùng kiểu nét với lucide (khung 24 × 24, nét tròn) để đặt lẫn với các biểu tượng khác.
import type { ReactNode } from "react";

export interface IconProps {
  x?: number;
  y?: number;
  width?: number;
  height?: number;
  color?: string;
  strokeWidth?: number;
}

function make(children: ReactNode, name: string) {
  const C = ({ x, y, width = 24, height = 24, color = "currentColor", strokeWidth = 2 }: IconProps) => (
    <svg
      x={x}
      y={y}
      width={width}
      height={height}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
  C.displayName = name;
  return C;
}

/** Biển nhường đường: tam giác ngược viền kép. */
export const YieldSign = make(
  <>
    <path d="M3 4.5h18L12 20.5Z" />
    <path d="M7.6 7.2h8.8L12 15Z" />
  </>,
  "YieldSign",
);

/** Đèn giao thông 3 ngọn có mái che. */
export const TrafficLight = make(
  <>
    <rect x="8" y="2" width="8" height="17" rx="2.5" />
    <circle cx="12" cy="6.2" r="1.6" />
    <circle cx="12" cy="10.5" r="1.6" />
    <circle cx="12" cy="14.8" r="1.6" />
    <path d="M8 5H5.5L8 7.5M8 9.5H5.5L8 12M16 5h2.5L16 7.5M16 9.5h2.5L16 12M12 19v3" />
  </>,
  "TrafficLight",
);

/** Vòng xoay: đảo giữa + 3 mũi tên chạy vòng. */
export const Roundabout = make(
  <>
    <circle cx="12" cy="12" r="3.2" />
    {[0, 120, 240].map((r) => (
      <g key={r} transform={`rotate(${r} 12 12)`}>
        <path d="M4.6 8.2A8.5 8.5 0 0 1 13.6 3.6" />
        <path d="M13.6 3.6 10.9 2.2M13.6 3.6 11.6 6" />
      </g>
    ))}
  </>,
  "Roundabout",
);

/** Mũ bảo hiểm xe máy: vỏ mũ, kính chắn, quai. */
export const MotoHelmet = make(
  <>
    <path d="M3.5 17v-2.5a8.5 8.5 0 0 1 17 0V19H8.5" />
    <path d="M11 11.5h9.3" />
    <path d="M11 11.5c-1.2 0-2 .9-2 2s.8 2 2 2h9.4" />
    <path d="M8.5 19 6 22" />
  </>,
  "MotoHelmet",
);

/** Đi thẳng giữa hai vạch: hai vạch dọc + mũi tên giữa. */
export const StraightLane = make(
  <>
    <path d="M5 2v20M19 2v20" />
    <path d="M12 19V6M8.5 9.5 12 6l3.5 3.5" />
  </>,
  "StraightLane",
);
