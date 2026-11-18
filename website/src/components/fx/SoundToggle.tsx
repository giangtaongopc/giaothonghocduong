// Nút BẬT / TẮT TIẾNG (🔊 / 🔇) – trên thanh menu và trong các màn chơi toàn màn hình. Nhớ lựa chọn trên máy này.
import { Volume2, VolumeX } from "lucide-react";
import { playSource } from "@/fx/sound";
import { setSoundOn, useSoundOn } from "@/fx/store";

interface Props {
  /** "light": nền trắng (thanh menu vàng) · "dark": nền tối trong suốt (đè lên cảnh 3D). */
  tone?: "light" | "dark";
  className?: string;
}

export function SoundToggle({ tone = "light", className = "" }: Props) {
  const on = useSoundOn();
  const cls = tone === "dark" ? "bg-ink/70 text-white hover:bg-ink/85 backdrop-blur-sm" : "bg-white text-ink hover:bg-cream";
  return (
    <button
      type="button"
      onClick={() => {
        setSoundOn(!on);
        if (!on) playSource("synth:tap", 0.6);
      }}
      aria-pressed={on}
      aria-label={on ? "Đang bật tiếng – bấm để tắt" : "Đang tắt tiếng – bấm để bật"}
      title={on ? "Tắt tiếng" : "Bật tiếng"}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-3 focus-visible:outline-info ${cls} ${className}`}
    >
      {on ? <Volume2 className="size-5" aria-hidden /> : <VolumeX className="size-5" aria-hidden />}
    </button>
  );
}
