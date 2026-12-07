// Hình biển 2D – QCVN 41 (draw.ts) hoặc báo hiệu đường thủy QCVN 39 (qcvn39.ts), vẽ bằng canvas, có chữ thay thế cho
// trình đọc màn hình.
import { useEffect, useRef } from "react";
import { useTx } from "@/i18n/tx";
import { signInfo, type AnySign } from "./anySign";
import { QCVN41 } from "./qcvn41";
import { drawSign } from "./draw";
import { drawWaterSign, isWaterSign } from "./qcvn39";

/** `fluid`: hình co giãn theo khung chứa (size chỉ quyết định độ nét). */
export function SignIcon({ code, size = 56, className, fluid }: { code: AnySign; size?: number; className?: string; fluid?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const tx = useTx("bienBao");
  const label =
    code in QCVN41
      ? tx("Biển số {so} – {ten}", { so: code, ten: tx(QCVN41[code as keyof typeof QCVN41].name) })
      : tx("Báo hiệu số {so} – {ten}", { so: code, ten: tx(signInfo(code).name) });
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const n = Math.round(size * dpr);
    c.width = n;
    c.height = n;
    if (isWaterSign(code)) drawWaterSign(ctx, code, n);
    else drawSign(ctx, code, n);
  }, [code, size]);
  return (
    <canvas
      ref={ref}
      role="img"
      aria-label={label}
      style={fluid ? { width: "100%", height: "auto", aspectRatio: "1" } : { width: size, height: size }}
      className={className}
    />
  );
}
