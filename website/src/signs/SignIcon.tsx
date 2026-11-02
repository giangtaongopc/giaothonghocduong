// Hình biển QCVN 41 (2D) – vẽ bằng canvas từ draw.ts, có chữ thay thế cho trình đọc màn hình.
import { useEffect, useRef } from "react";
import { drawSign } from "./draw";
import { signLabel, type SignCode } from "./qcvn41";

/** `fluid`: hình co giãn theo khung chứa (size chỉ quyết định độ nét). */
export function SignIcon({ code, size = 56, className, fluid }: { code: SignCode; size?: number; className?: string; fluid?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const n = Math.round(size * dpr);
    c.width = n;
    c.height = n;
    drawSign(ctx, code, n);
  }, [code, size]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={signLabel(code)}
      style={fluid ? { width: "100%", height: "auto", aspectRatio: "1" } : { width: size, height: size }}
      className={className}
    />
  );
}
