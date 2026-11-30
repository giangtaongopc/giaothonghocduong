// Màn tải của Hành trình đến trường (lớp HTML nhẹ, hiện ngay – không chờ cảnh 3D): thanh tiến trình theo dữ liệu đã tải
// thật (chỉ mục ô bản đồ, đoạn đường quanh trường, mạng đường cả vùng, bản đồ toàn cảnh), số %, mẹo an toàn ngẫu nhiên.
// Tải xong (+300 ms) → nút "Bắt đầu hành trình": bấm mới vào trò chơi và mở khoá âm thanh (trình duyệt chỉ cho phát
// tiếng sau một thao tác bấm). Mẹo lấy từ phần "Cách làm đúng" của sổ lỗi (mistakes.ts – đã đối chiếu), không tự viết thêm.

import { useEffect, useMemo, useState } from "react";
import { Play, ScrollText } from "lucide-react";
import { MISTAKES } from "../mistakes";

const TIPS = [...new Set(Object.values(MISTAKES).map((m) => m.fix))];

export function LoadingScreen({ progress, ready, onStart, onCredits }: { progress: number; ready: boolean; onStart: () => void; onCredits: () => void }) {
  const [tip, setTip] = useState(() => Math.floor(Math.random() * TIPS.length));
  useEffect(() => {
    const id = setInterval(() => setTip((t) => (t + 1) % TIPS.length), 5000);
    return () => clearInterval(id);
  }, []);
  // thanh tiến trình chạy mượt tới giá trị thật
  const [shown, setShown] = useState(0);
  useEffect(() => {
    let raf = 0;
    const step = () => {
      setShown((s) => {
        const next = s + (progress - s) * 0.18;
        if (Math.abs(progress - next) > 0.002) raf = requestAnimationFrame(step);
        return Math.abs(progress - next) <= 0.002 ? progress : next;
      });
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [progress]);
  const pct = Math.round(shown * 100);
  const label = useMemo(
    () =>
      progress < 0.3
        ? "Đang tải bản đồ quanh trường…"
        : progress < 0.85
          ? "Đang tải mạng đường cả vùng 10 km…"
          : progress < 1
            ? "Đang tải bản đồ toàn cảnh…"
            : "Đã sẵn sàng",
    [progress],
  );

  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-b from-[#0E1A2B] to-[#1B3350] p-6 text-white">
      <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#7CF0FF]">My journey to school</p>
      <h1 className="mt-1 text-center text-3xl font-extrabold md:text-4xl">Hành trình đến trường</h1>
      <p className="mt-2 max-w-md text-center text-sm text-white/80">
        Đi học an toàn trên đường phố thật quanh Trường Trần Đại Nghĩa – tránh xa điểm mù xe lớn.
      </p>

      <div className="mt-8 w-full max-w-md">
        {!ready ? (
          <>
            <div
              className="h-4 overflow-hidden rounded-full bg-white/15 ring-1 ring-white/20"
              role="progressbar"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={pct}
              aria-label="Tiến trình tải"
            >
              <div className="h-full rounded-full bg-gradient-to-r from-[#FFC20E] to-[#FFE27A] transition-[width] duration-100" style={{ width: `${pct}%` }} />
            </div>
            <div className="mt-2 flex justify-between text-sm">
              <span className="text-white/80">{label}</span>
              <span className="font-extrabold tabular-nums">{pct}%</span>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={onStart}
            autoFocus
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#FFC20E] px-6 py-4 text-lg font-extrabold text-ink shadow-lg ring-4 ring-[#FFC20E]/30 hover:bg-[#FFD54A]"
          >
            <Play className="size-6" aria-hidden /> Bắt đầu hành trình
          </button>
        )}
      </div>

      <div className="mt-8 max-w-md rounded-2xl bg-white/10 px-5 py-3 text-center ring-1 ring-white/15" aria-live="polite">
        <p className="text-xs font-bold uppercase tracking-wide text-[#FFC20E]">Mẹo an toàn</p>
        <p className="mt-1 text-sm">{TIPS[tip]}</p>
      </div>

      <button
        type="button"
        onClick={onCredits}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-sm font-bold ring-1 ring-white/20 hover:bg-white/20"
      >
        <ScrollText className="size-4" aria-hidden /> Bản quyền & Nguồn tài nguyên
      </button>
    </div>
  );
}
