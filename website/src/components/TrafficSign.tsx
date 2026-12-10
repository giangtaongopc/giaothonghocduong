import type { ReactNode } from "react";
import { useTx } from "@/i18n/tx";

// Biển báo vẽ bằng SVG (đơn giản hoá để minh hoạ – không thay thế hình mẫu trong quy chuẩn).
const RED = "#D7262B";
const YELLOW = "#FFD200";
const BLUE = "#0058A9";
const BLACK = "#111";

export type SignKind = "tre-em" | "nguoi-di-bo" | "cam-nguoc-chieu" | "cho-qua-duong" | "di-thang" | "cam-xe-tai";

export const SIGN_NAMES: Record<SignKind, string> = {
  "tre-em": "Biển cảnh báo: Trẻ em",
  "nguoi-di-bo": "Biển cảnh báo: Đường người đi bộ cắt ngang",
  "cam-nguoc-chieu": "Biển cấm: Cấm đi ngược chiều",
  "cho-qua-duong": "Biển chỉ dẫn: Nơi người đi bộ sang đường",
  "di-thang": "Biển hiệu lệnh: Hướng đi phải theo (đi thẳng)",
  "cam-xe-tai": "Biển cấm: Cấm xe tải",
};

function Walker({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} stroke={BLACK} strokeWidth="5" strokeLinecap="round" fill="none">
      <circle cx="0" cy="-26" r="6" fill={BLACK} stroke="none" />
      <path d="M0 -18 L-2 4" />
      <path d="M-2 4 L-10 22 M-2 4 L8 22" />
      <path d="M0 -14 L-10 -2 M0 -14 L10 -4" />
    </g>
  );
}

function Triangle({ children }: { children: ReactNode }) {
  return (
    <>
      <path d="M50 6 L95 88 Q97 93 91 93 L9 93 Q3 93 5 88 Z" fill={YELLOW} stroke={RED} strokeWidth="8" strokeLinejoin="round" />
      {children}
    </>
  );
}

export function TrafficSign({ kind, className = "" }: { kind: SignKind; className?: string }) {
  const tx = useTx("kienThuc");
  return (
    <svg viewBox="0 0 100 100" className={className} role="img" aria-label={tx(SIGN_NAMES[kind])}>
      {kind === "tre-em" && (
        <Triangle>
          <Walker x={42} y={66} s={0.85} />
          <Walker x={60} y={72} s={0.6} />
          <path d="M44 56 L58 60" stroke={BLACK} strokeWidth="3" />
        </Triangle>
      )}
      {kind === "nguoi-di-bo" && (
        <Triangle>
          <Walker x={50} y={64} s={0.85} />
          <path d="M28 84 H72" stroke={BLACK} strokeWidth="4" strokeDasharray="6 4" />
        </Triangle>
      )}
      {kind === "cam-nguoc-chieu" && (
        <>
          <circle cx="50" cy="50" r="46" fill={RED} />
          <rect x="16" y="41" width="68" height="18" rx="2" fill="#fff" />
        </>
      )}
      {kind === "cho-qua-duong" && (
        <>
          <rect x="4" y="4" width="92" height="92" rx="8" fill={BLUE} />
          <path d="M50 14 L86 82 H14 Z" fill="#fff" />
          <g fill={BLACK}>
            {[0, 1, 2, 3, 4].map((i) => (
              <rect key={i} x={26 + i * 10} y="72" width="6" height="7" />
            ))}
          </g>
          <Walker x={50} y={60} s={0.62} />
        </>
      )}
      {kind === "di-thang" && (
        <>
          <circle cx="50" cy="50" r="46" fill={BLUE} />
          <path d="M50 18 L70 42 H57 V82 H43 V42 H30 Z" fill="#fff" />
        </>
      )}
      {kind === "cam-xe-tai" && (
        <>
          <circle cx="50" cy="50" r="44" fill="#fff" stroke={RED} strokeWidth="9" />
          <g fill={BLACK}>
            <rect x="22" y="38" width="36" height="22" rx="2" />
            <path d="M60 44 H70 L78 52 V60 H60 Z" />
            <circle cx="32" cy="64" r="5" />
            <circle cx="68" cy="64" r="5" />
          </g>
        </>
      )}
    </svg>
  );
}
