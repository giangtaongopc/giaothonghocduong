// Bục 1–2–3 + bảng xếp hạng phòng Chơi nhanh (chỉ biệt danh + điểm). Hiệu ứng nhô lên tôn trọng prefers-reduced-motion
// (lớp podium-rise trong index.css tự tắt chuyển động).
import { Trophy } from "lucide-react";
import type { RankRow } from "@/lib/quickApi";
import { useTx } from "@/i18n/tx";

const H = ["h-40", "h-28", "h-20"] as const;
const BG = ["bg-primary", "bg-[#cfd8dc]", "bg-[#ffcc80]"] as const;

export function Podium({ rows, me }: { rows: RankRow[]; me?: string }) {
  const tx = useTx("choiNhanh");
  const top = rows.filter((r) => r.rank <= 3).slice(0, 3);
  const order = [top[1], top[0], top[2]].filter((x): x is RankRow => !!x);
  return (
    <div className="grid gap-4">
      <ol className="flex items-end justify-center gap-3" aria-label={tx("Bục trao giải")}>
        {order.map((r) => {
          const i = Math.min(3, r.rank) - 1;
          return (
            <li key={`${r.rank}-${r.nickname}`} className="flex w-28 flex-col items-center gap-1 sm:w-36">
              {r.rank === 1 && <Trophy className="size-8" aria-hidden />}
              <span className={`max-w-full truncate text-center font-black ${r.nickname === me ? "underline underline-offset-4" : ""}`}>{r.nickname}</span>
              <span className="text-sm font-bold tabular-nums">{tx("{p} điểm", { p: r.score })}</span>
              <span className={`podium-rise grid w-full place-items-start justify-center rounded-t-2xl pt-2 text-3xl font-black ${BG[i]} ${H[i]}`}>
                {r.rank}
              </span>
            </li>
          );
        })}
      </ol>
      {rows.length > 3 && (
        <ol className="card grid gap-1 p-4">
          {rows.slice(3).map((r) => (
            <li key={`${r.rank}-${r.nickname}`} className={`flex justify-between gap-2 ${r.nickname === me ? "font-black" : ""}`}>
              <span>
                <span className="inline-block w-8 tabular-nums">{r.rank}.</span> {r.nickname}
              </span>
              <span className="tabular-nums">{r.score}</span>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
