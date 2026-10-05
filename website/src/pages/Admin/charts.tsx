// Ô số liệu (stat tile) và biểu đồ cột "lượt chơi mỗi ngày" cho trang quản trị.
// Một chuỗi số liệu → một màu (xanh #1e6fd9, đã kiểm tra tương phản ≥ 3:1 trên nền trắng), không cần chú giải;
// cột mảnh ≤ 24px, bo 4px ở đầu, lưới mảnh liền; chỉ ghi số ở cột cao nhất; rê chuột / Tab vào cột để xem chi tiết;
// có nút xem dạng bảng (cho trình đọc màn hình và khi cần số chính xác).

import { useState, type ReactNode } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import type { DailyAttempts } from "@/lib/api";
import { formatNumber, niceTicks, shortDay } from "@/lib/chart";

export function StatTile({ label, value, delta, note }: { label: string; value: string; delta?: { diff: number; period: string } | null; note?: ReactNode }) {
  return (
    <div className="card grid content-start gap-1 p-4">
      <p className="text-sm font-bold text-muted">{label}</p>
      <p className="text-3xl font-extrabold">{value}</p>
      {delta && delta.diff !== 0 && (
        <p className={`flex items-center gap-1 text-sm font-bold ${delta.diff > 0 ? "text-safe-ink" : "text-danger-ink"}`}>
          {delta.diff > 0 ? <TrendingUp className="size-4" aria-hidden /> : <TrendingDown className="size-4" aria-hidden />}
          {delta.diff > 0 ? "+" : "−"}
          {formatNumber(Math.abs(delta.diff))} <span className="font-normal text-muted">so với {delta.period}</span>
        </p>
      )}
      {delta && delta.diff === 0 && <p className="text-sm text-muted">Không đổi so với {delta.period}</p>}
      {note && <p className="text-sm text-muted">{note}</p>}
    </div>
  );
}

const BAR = "#1e6fd9";
const BAR_HOVER = "#4a8ce6";

export function DailyAttemptsChart({ data }: { data: DailyAttempts[] }) {
  const [asTable, setAsTable] = useState(false);
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(0, ...data.map((d) => d.attempts));
  const ticks = niceTicks(max);
  const top = ticks[ticks.length - 1];
  const peak = max > 0 ? data.findIndex((d) => d.attempts === max) : -1;
  const pct = (v: number) => `${(v / top) * 100}%`;

  return (
    <figure className="card p-4 md:p-5">
      <figcaption className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg">Lượt chơi mỗi ngày</h2>
          <p className="text-sm text-muted">{data.length} ngày gần nhất, theo giờ Việt Nam</p>
        </div>
        <button
          type="button"
          aria-pressed={asTable}
          onClick={() => setAsTable((v) => !v)}
          className="min-h-11 rounded-full border-2 border-line px-4 text-sm font-bold hover:bg-cream"
        >
          {asTable ? "Xem biểu đồ" : "Xem dạng bảng"}
        </button>
      </figcaption>

      {asTable ? (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[420px] text-left text-sm">
            <thead className="text-muted">
              <tr>
                <th className="py-2 pr-3">Ngày</th>
                <th className="py-2 pr-3 text-right">Lượt chơi</th>
                <th className="py-2 pr-3 text-right">Học sinh</th>
                <th className="py-2 text-right">Điểm TB</th>
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {data.map((d) => (
                <tr key={d.day} className="border-t border-line">
                  <td className="py-2 pr-3">{shortDay(d.day)}</td>
                  <td className="py-2 pr-3 text-right">{formatNumber(d.attempts)}</td>
                  <td className="py-2 pr-3 text-right">{formatNumber(d.players)}</td>
                  <td className="py-2 text-right">{d.attempts ? formatNumber(d.avg_score) : "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-2">
          {/* Trục dọc */}
          <div className="relative h-48 w-8 text-right text-xs text-muted tabular-nums" aria-hidden>
            {ticks.map((t) => (
              <span key={t} className="absolute right-0 translate-y-1/2" style={{ bottom: pct(t) }}>
                {formatNumber(t)}
              </span>
            ))}
          </div>
          <div className="relative h-48">
            {ticks.map((t) => (
              <div key={t} className={`absolute inset-x-0 border-t ${t === 0 ? "border-[#c3c2b7]" : "border-[#ece9df]"}`} style={{ bottom: pct(t) }} aria-hidden />
            ))}
            <ol className="absolute inset-0 flex items-end" aria-label="Lượt chơi theo ngày">
              {data.map((d, i) => {
                const edge = i < 2 ? "left-0" : i > data.length - 3 ? "right-0" : "left-1/2 -translate-x-1/2";
                return (
                  <li key={d.day} className="relative flex h-full flex-1 items-end justify-center px-px">
                    <button
                      type="button"
                      className="absolute inset-0 rounded-md focus-visible:outline-3 focus-visible:outline-info"
                      aria-label={`${shortDay(d.day)}: ${d.attempts} lượt chơi, ${d.players} học sinh${d.attempts ? `, điểm trung bình ${formatNumber(d.avg_score)}` : ""}`}
                      onPointerEnter={() => setHover(i)}
                      onPointerLeave={() => setHover((h) => (h === i ? null : h))}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                    />
                    <span
                      className="pointer-events-none w-[70%] max-w-6 rounded-t-[4px] transition-colors"
                      style={{ height: pct(d.attempts), background: hover === i ? BAR_HOVER : BAR }}
                      aria-hidden
                    />
                    {i === peak && (
                      <span className="pointer-events-none absolute text-xs font-bold" style={{ bottom: `calc(${pct(d.attempts)} + 4px)` }} aria-hidden>
                        {formatNumber(d.attempts)}
                      </span>
                    )}
                    {hover === i && (
                      <span
                        aria-hidden // nội dung đã có trong aria-label của cột
                        className={`pointer-events-none absolute z-10 w-max max-w-48 rounded-xl bg-ink px-3 py-2 text-left text-sm text-white shadow-[var(--shadow-pop)] ${edge}`}
                        style={{ bottom: `calc(${pct(d.attempts)} + 24px)` }}
                      >
                        <strong className="block text-base">{formatNumber(d.attempts)} lượt chơi</strong>
                        <span className="block text-white/80">
                          {formatNumber(d.players)} học sinh{d.attempts ? ` · điểm TB ${formatNumber(d.avg_score)}` : ""}
                        </span>
                        <span className="block text-white/60">Ngày {shortDay(d.day)}</span>
                      </span>
                    )}
                  </li>
                );
              })}
            </ol>
          </div>
          <div aria-hidden />
          <ol className="mt-1 flex text-xs text-muted tabular-nums" aria-hidden>
            {data.map((d, i) => (
              <li key={d.day} className={`flex min-w-0 flex-1 justify-center whitespace-nowrap ${(data.length - 1 - i) % 2 === 1 ? "invisible sm:visible" : ""}`}>
                <span>{shortDay(d.day)}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </figure>
  );
}
