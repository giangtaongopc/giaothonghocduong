// ĐẾM NGƯỢC bằng đèn tín hiệu trước khi chơi: đỏ … vàng … XANH – ĐI! (số giây do quản trị đặt, 0 = bỏ qua).
// Mỗi nhịp kêu "tít", đèn xanh kêu "tít dài". Phủ lên khung chơi (absolute) – đặt trong khung có position relative.
import { useEffect, useRef, useState } from "react";
import { playSound } from "@/fx/sound";
import { useFxSettings } from "@/fx/store";
import { TrafficLight, type Lamp } from "./TrafficLight";

interface Props {
  onDone: () => void;
  /** Ghi đè số giây (mặc định theo cài đặt quản trị). */
  seconds?: number;
  /** Dòng chữ nhỏ dưới đèn, vd. "Chuẩn bị lái". */
  caption?: string;
}

/** Đèn của nhịp thứ i (đếm từ 0) trong n nhịp: nhịp cuối xanh, áp chót vàng, còn lại đỏ. */
export function countdownLamp(i: number, n: number): Lamp {
  return i >= n - 1 ? "green" : i === n - 2 ? "yellow" : "red";
}

export function Countdown({ onDone, seconds, caption }: Props) {
  const fx = useFxSettings();
  const n = seconds ?? fx.countdown;
  const [i, setI] = useState(0);
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    if (n <= 0) {
      done.current();
      return;
    }
    // mỗi nhịp kêu đúng một lần khi đèn đổi
    playSound(countdownLamp(i, n) === "green" ? "ui.go" : "ui.tick");
    const last = i + 1 >= n;
    const id = window.setTimeout(() => (last ? done.current() : setI(i + 1)), last ? 650 : 900);
    return () => window.clearTimeout(id);
  }, [i, n]);

  if (n <= 0) return null;
  const lamp = countdownLamp(i, n);
  const left = n - 1 - i;
  return (
    <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-ink/55 text-white" role="status" aria-live="assertive">
      <TrafficLight lit={lamp} horizontal className="h-20 w-auto drop-shadow-xl sm:h-24" />
      <p key={i} className="fx-pop text-5xl font-black drop-shadow sm:text-6xl">
        {lamp === "green" ? "ĐI!" : left}
      </p>
      {caption && <p className="text-lg font-bold">{caption}</p>}
    </div>
  );
}
