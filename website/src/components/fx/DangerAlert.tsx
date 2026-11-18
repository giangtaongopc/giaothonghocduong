// CẢNH BÁO NGUY HIỂM dùng chung, hai mức:
//   crash – viền ĐỎ, chữ "Va chạm!", tiếng phanh rít + rầm, rung điện thoại;
//   near  – viền CAM, chữ "Suýt va chạm!" (+ khoảng cách), tiếng còi.
// Không máu me / hình ghê sợ. Viền nhấp nháy 2 lần mỗi giây (dưới ngưỡng 3 lần/giây của WCAG 2.3.1); máy bật "giảm
// chuyển động" thì viền đứng yên, không rung. Chữ & thời gian hiện do quản trị đặt (migration 066).
// Phủ lên khung cảnh (absolute) – đặt trong khung có position relative; không chặn chạm (pointer-events-none).
import { useEffect, useRef } from "react";
import { TriangleAlert } from "lucide-react";
import { fxVibrate, playSound } from "@/fx/sound";
import { getFxSettings, useFxSettings } from "@/fx/store";
import { reducedMotion } from "./TrafficLight";

export type DangerLevel = "crash" | "near";

interface Props {
  level: DangerLevel;
  /** Dòng giải thích ngắn, vd. "Thân xe chỉ cách 0,6 m". */
  detail?: string;
  /** Hết thời gian hiện (theo cài đặt) – để trang tự ẩn cảnh báo. */
  onDone?: () => void;
  /** Có phát tiếng / rung không (tắt khi cảnh đã tự có tiếng riêng). */
  sound?: boolean;
  /** Đổi giá trị này để báo lại lần nữa cùng mức. */
  trigger?: unknown;
}

const STYLE: Record<DangerLevel, { rgb: string; ink: string }> = {
  crash: { rgb: "229 56 59", ink: "#B42318" },
  near: { rgb: "245 130 32", ink: "#B45309" },
};

/** Rung khung hình được không (quản trị cho phép + máy không bật giảm chuyển động). */
export function shakeAllowed(): boolean {
  return getFxSettings().shake && !reducedMotion();
}

export function DangerAlert({ level, detail, onDone, sound = true, trigger }: Props) {
  const fx = useFxSettings();
  const doneRef = useRef(onDone);
  doneRef.current = onDone;
  const still = reducedMotion();

  useEffect(() => {
    if (sound) {
      playSound(level === "crash" ? "alert.crash" : "alert.near");
      if (level === "crash") fxVibrate([120, 60, 180]);
    }
    const id = window.setTimeout(() => doneRef.current?.(), getFxSettings().alertMs);
    return () => window.clearTimeout(id);
  }, [level, sound, trigger]);

  const s = STYLE[level];
  return (
    <div role="alert" className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center p-4">
      {/* chỉ viền + quầng màu nhấp nháy; hộp chữ luôn rõ */}
      <div
        aria-hidden
        className={`absolute inset-0 ${still ? "" : "fx-alert-pulse"}`}
        style={{
          background: `radial-gradient(ellipse at center, rgb(${s.rgb} / 0) 40%, rgb(${s.rgb} / 0.5) 100%)`,
          boxShadow: `inset 0 0 0 6px rgb(${s.rgb} / 0.9)`,
        }}
      />
      <div className={`relative flex max-w-xs flex-col items-center gap-1 rounded-3xl bg-white px-5 py-3 text-center shadow-xl ${still ? "" : "fx-pop"}`}>
        <TriangleAlert className="size-9" style={{ color: s.ink }} aria-hidden />
        <p className="text-xl font-black" style={{ color: s.ink }}>
          {level === "crash" ? fx.crashText : fx.nearText}
        </p>
        {detail && <p className="text-sm font-bold text-ink">{detail}</p>}
      </div>
    </div>
  );
}
