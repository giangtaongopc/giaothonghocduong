// ĐẾM NGƯỢC ĐÈN TÍN HIỆU theo GIỜ MÁY CHỦ (Chơi nhanh / Thi đấu: câu hiện đúng lúc máy chủ định, không theo đồng hồ máy em).
// Còn ≥ 3 giây: đèn đỏ · còn 2 giây: đèn vàng · còn 1 giây: đèn xanh. Mỗi lần đổi đèn kêu "tít".
import { useEffect, useRef } from "react";
import { playSound } from "@/fx/sound";
import { TrafficLight, type Lamp } from "./TrafficLight";
import { useTx } from "@/i18n/tx";

export function serverLamp(left: number): Lamp {
  return left >= 3 ? "red" : left === 2 ? "yellow" : "green";
}

export function ServerCountdown({ untilMs, nowMs, caption = "Chuẩn bị…" }: { untilMs: number; nowMs: number; caption?: string }) {
  const tx = useTx("choiNhanh");
  const left = Math.max(0, Math.ceil((untilMs - nowMs) / 1000));
  const lamp = serverLamp(left);
  const last = useRef<Lamp | null>(null);
  useEffect(() => {
    if (left <= 0 || last.current === lamp) return;
    last.current = lamp;
    playSound(lamp === "green" ? "ui.go" : "ui.tick");
  }, [lamp, left]);
  return (
    <div className="card grid justify-items-center gap-3 p-6 text-center" role="status" aria-live="polite">
      <TrafficLight lit={lamp} horizontal className="h-16 w-auto" />
      <p className="text-4xl font-black tabular-nums">{left > 0 ? left : tx("ĐI!")}</p>
      <p className="text-lg font-bold">{tx(caption)}</p>
    </div>
  );
}
