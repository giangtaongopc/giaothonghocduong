// THANH TIẾN ĐỘ hình CON ĐƯỜNG (GĐ3 – người dùng chốt 19/11): đoạn đường có vạch kẻ, mỗi câu một mốc, xe đạp điện nhỏ
// chạy tới câu đang làm, cuối đường là cổng trường. Vẫn ghi chữ "Câu i/n" để ai cũng đọc được.
import { School } from "lucide-react";
import { useT } from "@/i18n";

interface Props {
  /** Câu đang làm (bắt đầu từ 1). */
  current: number;
  total: number;
  /** Đã làm xong hết (xe tới cổng trường). */
  done?: boolean;
  /** Mốc đã trả lời: true đúng / false sai / undefined chưa làm – tô màu mốc. */
  marks?: readonly (boolean | undefined)[];
  className?: string;
}

/** Vị trí xe trên đường (0 = đầu đường, 1 = cổng trường). */
export function roadPos(current: number, total: number, done = false): number {
  if (total <= 0) return 0;
  if (done) return 1;
  return Math.min(1, Math.max(0, (current - 1) / total));
}

export function RoadProgress({ current, total, done = false, marks, className = "" }: Props) {
  const pos = roadPos(current, total, done);
  const { t } = useT();
  return (
    <div className={`grid gap-1 ${className}`}>
      <div className="flex items-center justify-between text-sm font-bold text-muted">
        <span>{done ? t("progress.arrived") : t("progress.q", { i: current, n: total })}</span>
      </div>
      <div
        role="progressbar"
        aria-label={t("progress.label")}
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={done ? total : current - 1}
        aria-valuetext={done ? t("progress.doneText", { n: total }) : t("progress.nowText", { i: current, n: total })}
        className="relative mr-9 h-7 rounded-full bg-[#4A5263]"
      >
        {/* vạch giữa đường */}
        <div
          className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 bg-[repeating-linear-gradient(90deg,#fff_0_10px,transparent_10px_18px)] opacity-80"
          aria-hidden
        />
        {/* mốc từng câu */}
        {Array.from({ length: total }, (_, i) => {
          const m = marks?.[i];
          return (
            <span
              key={i}
              aria-hidden
              className="absolute top-1/2 size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white"
              style={{ left: `${((i + 0.5) / total) * 100}%`, background: m === true ? "#2BA84A" : m === false ? "#E5383B" : "#C9CED8" }}
            />
          );
        })}
        {/* xe đạp điện của em */}
        <span
          aria-hidden
          className="absolute top-1/2 grid size-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 border-white bg-primary text-base shadow-md transition-[left] duration-500 ease-out motion-reduce:transition-none"
          style={{ left: `${pos * 100}%` }}
        >
          🛵
        </span>
        {/* cổng trường */}
        <span aria-hidden className="absolute -right-9 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-lg bg-safe text-white">
          <School className="size-5" />
        </span>
      </div>
    </div>
  );
}
