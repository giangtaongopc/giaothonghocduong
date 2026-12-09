// Bảng đèn hình mũi tên của các nhánh (QCVN 41 mục 6.4): mỗi nhánh có đèn mũi tên → một hàng "Từ Tây: ← đỏ ↑ xanh → xanh".
// Dùng chung cho cảnh 3D (chồng lên góc cảnh) và trang luyện tập.
import { ArrowLeft, ArrowRight, ArrowUp } from "lucide-react";
import type { ArrowDir, Scene } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { useTx } from "@/i18n/tx";

const NAME: Record<number, string> = { 0: "Đông", 90: "Bắc", 180: "Tây", 270: "Nam" };
const ICON = { trai: ArrowLeft, thang: ArrowUp, phai: ArrowRight } as const;
const DIR_TEXT: Record<ArrowDir, string> = { trai: "rẽ trái", thang: "đi thẳng", phai: "rẽ phải" };
const BG: Record<string, string> = { xanh: "bg-safe text-white", vang: "bg-primary text-ink", do: "bg-danger text-white" };
const COLOR_TEXT: Record<string, string> = { xanh: "xanh", vang: "vàng", do: "đỏ" };

export function ArrowLights({ scene, className = "" }: { scene: Scene; className?: string }) {
  const tx = useTx("nhuongDuong");
  const arms = scene.arms.filter((a) => a.arrows && Object.keys(a.arrows).length);
  if (!arms.length) return null;
  return (
    <div className={`grid gap-1 text-sm font-extrabold ${className}`}>
      {arms.map((a) => (
        <span key={a.id} className="flex items-center gap-1 rounded-full bg-ink/85 px-3 py-1 text-white">
          {tx("Đèn xe từ {huong}:", { huong: tx(NAME[Math.round(a.angle)] ?? a.id) })}
          {(["trai", "thang", "phai"] as const).map((d) => {
            const c = a.arrows?.[d];
            if (!c) return null;
            const Icon = ICON[d];
            return (
              <span
                key={d}
                className={`inline-grid size-6 place-items-center rounded-md ${BG[c] ?? "bg-muted"}`}
                title={`${tx(DIR_TEXT[d])}: ${tx(COLOR_TEXT[c] ?? c)}`}
              >
                <Icon className="size-4" aria-label={tx("Mũi tên {huong} {mau}", { huong: tx(DIR_TEXT[d]), mau: tx(COLOR_TEXT[c] ?? c) })} />
              </span>
            );
          })}
        </span>
      ))}
    </div>
  );
}
