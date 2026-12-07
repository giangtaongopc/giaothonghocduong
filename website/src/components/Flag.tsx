// Lá cờ nhỏ cho nút chọn ngôn ngữ (MT-015) – vẽ bằng SVG vì Windows không hiện emoji cờ (chỉ ra chữ "VN").
// Tỉ lệ khung chung 3:2; cờ Anh (2:1) cắt hai bên cho vừa khung. Hình đơn giản hoá cho cỡ nhỏ ~20 px.
import { useId } from "react";

export type FlagCode = "VN" | "GB" | "CN" | "JP" | "KR";

/** Toạ độ ngôi sao 5 cánh tâm (cx, cy), bán kính ngoài r, cánh đầu chỉ theo góc `deg` (−90 = thẳng lên). */
function star(cx: number, cy: number, r: number, deg = -90): string {
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const a = ((deg + i * 36) * Math.PI) / 180;
    const rr = i % 2 ? r * 0.382 : r;
    pts.push(`${(cx + rr * Math.cos(a)).toFixed(2)},${(cy + rr * Math.sin(a)).toFixed(2)}`);
  }
  return pts.join(" ");
}

/** Sao nhỏ cờ Trung Quốc: cánh đầu hướng về tâm sao lớn (5, 5). */
const toBig = (x: number, y: number) => (Math.atan2(5 - y, 5 - x) * 180) / Math.PI;

/** Quẻ cờ Hàn Quốc: 3 vạch, true = vạch liền, false = vạch đứt (từ trong ra ngoài). */
const TRIGRAMS: { deg: number; bars: boolean[] }[] = [
  { deg: -146.31, bars: [true, true, true] }, // trên trái – Càn ☰
  { deg: -33.69, bars: [false, true, false] }, // trên phải – Khảm ☵
  { deg: 146.31, bars: [true, false, true] }, // dưới trái – Ly ☲
  { deg: 33.69, bars: [false, false, false] }, // dưới phải – Khôn ☷
];

export function Flag({ code, className = "h-4 w-6" }: { code: FlagCode; className?: string }) {
  const uid = useId().replace(/:/g, "");
  const box = "overflow-hidden rounded-[3px] shadow-[0_0_0_1px_rgb(31_42_68/0.18)]";
  if (code === "VN")
    return (
      <svg viewBox="0 0 30 20" className={`${box} ${className}`} aria-hidden>
        <rect width="30" height="20" fill="#DA251D" />
        <polygon points={star(15, 10, 6)} fill="#FFFF00" />
      </svg>
    );
  if (code === "CN")
    return (
      <svg viewBox="0 0 30 20" className={`${box} ${className}`} aria-hidden>
        <rect width="30" height="20" fill="#EE1C25" />
        <polygon points={star(5, 5, 3)} fill="#FFFF00" />
        {[
          [10, 2],
          [12, 4],
          [12, 7],
          [10, 9],
        ].map(([x, y]) => (
          <polygon key={`${x}-${y}`} points={star(x, y, 1, toBig(x, y))} fill="#FFFF00" />
        ))}
      </svg>
    );
  if (code === "JP")
    return (
      <svg viewBox="0 0 30 20" className={`${box} ${className}`} aria-hidden>
        <rect width="30" height="20" fill="#FFFFFF" />
        <circle cx="15" cy="10" r="6" fill="#BC002D" />
      </svg>
    );
  if (code === "KR")
    return (
      <svg viewBox="0 0 36 24" className={`${box} ${className}`} aria-hidden>
        <rect width="36" height="24" fill="#FFFFFF" />
        <g transform="rotate(33.69 18 12)">
          <circle cx="18" cy="12" r="6" fill="#0047A0" />
          <path d="M12 12 A6 6 0 0 1 24 12 A3 3 0 0 1 18 12 A3 3 0 0 0 12 12 Z" fill="#CD2E3A" />
        </g>
        {TRIGRAMS.map((t) => (
          <g key={t.deg} transform={`rotate(${t.deg} 18 12) translate(27 12)`} fill="#000">
            {t.bars.map((solid, i) =>
              solid ? (
                <rect key={i} x={i * 1.1 - 1.4} y={-2.2} width={0.7} height={4.4} />
              ) : (
                <g key={i}>
                  <rect x={i * 1.1 - 1.4} y={-2.2} width={0.7} height={1.9} />
                  <rect x={i * 1.1 - 1.4} y={0.3} width={0.7} height={1.9} />
                </g>
              ),
            )}
          </g>
        ))}
      </svg>
    );
  // GB – Union Jack (2:1), cắt hai bên cho vừa khung 3:2
  return (
    <svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" className={`${box} ${className}`} aria-hidden>
      <clipPath id={`${uid}t`}>
        <path d="M30,15 h30 v15 z v15 h-30 z h-30 v-15 z v-15 h30 z" />
      </clipPath>
      <rect width="60" height="30" fill="#012169" />
      <path d="M0,0 L60,30 M60,0 L0,30" stroke="#FFFFFF" strokeWidth="6" />
      <path d="M0,0 L60,30 M60,0 L0,30" clipPath={`url(#${uid}t)`} stroke="#C8102E" strokeWidth="4" />
      <path d="M30,0 v30 M0,15 h60" stroke="#FFFFFF" strokeWidth="10" />
      <path d="M30,0 v30 M0,15 h60" stroke="#C8102E" strokeWidth="6" />
    </svg>
  );
}
