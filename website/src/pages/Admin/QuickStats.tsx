// Thống kê Chơi nhanh (GĐ-E, đặc tả mục 11): người chơi / lượt / tỉnh / trường theo ngày-tuần-tháng; tỉ lệ đúng theo chế độ /
// phần / nhãn; tiến bộ theo tuần; câu sai nhiều nhất; xuất Excel nhiều trang tính.
// SECURITY: chỉ số liệu tổng hợp – máy chủ không trả tên / email / mã người dùng cho các hàm này (cần quyền "stats" + 2 lớp).
import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import {
  statsCorrect,
  statsHardest,
  statsOverview,
  statsProgress,
  type CorrectRow,
  type Grain,
  type HardRow,
  type Progress,
  type StatsOverview,
} from "@/lib/adminUsersApi";
import { correctLabel, pct, statsSheets } from "@/lib/adminStatsQuick";
import { formatNumber } from "@/lib/chart";
import { downloadXlsxBook } from "@/lib/xlsx";
import { AdminHeader } from "./AdminLayout";
import { QuickAdminGate } from "./QuickAdminGate";
import { QuickGenStats } from "./QuickGenStats";
import { SaTrials } from "./SaTrials";

const PERIODS = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: 365, label: "1 năm" },
];
const GRAINS: { id: Grain; label: string }[] = [
  { id: "day", label: "Theo ngày" },
  { id: "week", label: "Theo tuần" },
  { id: "month", label: "Theo tháng" },
];

/** Ngày theo giờ Việt Nam (UTC+7), dạng YYYY-MM-DD. */
const vnDay = (offsetDays = 0) => new Date(Date.now() + 7 * 3600_000 - offsetDays * 86400_000).toISOString().slice(0, 10);

interface Data {
  overview: StatsOverview;
  byMode: CorrectRow[];
  byPart: CorrectRow[];
  byTag: CorrectRow[];
  progress: Progress;
  hardest: HardRow[];
}

export default function QuickStats() {
  return (
    <>
      <AdminHeader title="Thống kê Chơi nhanh" intro="Chỉ số liệu tổng hợp (không có tên, email). Tiến bộ theo tuần tính trên tài khoản đã đăng nhập." />
      <QuickAdminGate need="stats">
        <StatsBody />
        <div className="mt-6">
          <SaTrials />
        </div>
      </QuickAdminGate>
    </>
  );
}

function Seg<T extends string | number>({
  items,
  value,
  onChange,
  legend,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  legend: string;
}) {
  return (
    <fieldset>
      <legend className="mb-1 font-bold">{legend}</legend>
      <div className="flex flex-wrap gap-1 rounded-2xl bg-cream p-1">
        {items.map((p) => (
          <button
            key={p.id}
            type="button"
            aria-pressed={value === p.id}
            onClick={() => onChange(p.id)}
            className={`min-h-10 rounded-xl px-3 text-sm font-bold ${value === p.id ? "bg-white shadow-[var(--shadow-card)]" : "text-muted hover:text-ink"}`}
          >
            {p.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

function StatsBody() {
  const [days, setDays] = useState(30);
  const [grain, setGrain] = useState<Grain>("day");
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const from = vnDay(days - 1);
  const to = vnDay();

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([
      statsOverview(from, to, grain),
      statsCorrect(from, to, "mode"),
      statsCorrect(from, to, "part"),
      statsCorrect(from, to, "tag"),
      statsProgress(8),
      statsHardest(from, to),
    ])
      .then(([overview, byMode, byPart, byTag, progress, hardest]) => {
        if (!alive) return;
        setData({
          overview,
          byMode: byMode ?? [],
          byPart: byPart ?? [],
          byTag: byTag ?? [],
          progress: { cohort: progress?.cohort ?? [], weekly: progress?.weekly ?? [] },
          hardest: hardest ?? [],
        });
        setError(null);
      })
      .catch((e) => alive && setError(e instanceof ApiError ? e.message : "Không tải được số liệu."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [from, to, grain]);

  function exportExcel() {
    if (!data) return;
    downloadXlsxBook(`thong-ke-choi-nhanh_${from}_${to}.xlsx`, statsSheets({ from, to, ...data }));
  }

  const t = data?.overview.totals;
  return (
    <>
      <section aria-label="Bộ lọc" className="card mb-6 flex flex-wrap items-end gap-4 p-4 md:p-5">
        <Seg legend="Khoảng thời gian" items={PERIODS.map((p) => ({ id: p.days, label: p.label }))} value={days} onChange={setDays} />
        <Seg legend="Gom theo" items={GRAINS} value={grain} onChange={setGrain} />
        <div className="ml-auto">
          <Button onClick={exportExcel} disabled={!data}>
            <Download className="size-5" aria-hidden /> Tải Excel (6 trang tính)
          </Button>
        </div>
      </section>

      {error && (
        <Notice tone="warn" className="mb-6">
          {error}
        </Notice>
      )}
      {!data ? (
        loading && <Spinner />
      ) : (
        <div className={`grid gap-6 transition-opacity ${loading ? "opacity-60" : ""}`} aria-busy={loading}>
          {t && (
            <section aria-label="Tổng" className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <Kpi label="Người chơi" value={t.players} hint={`${formatNumber(t.accounts)} tài khoản`} />
              <Kpi label="Lượt chơi" value={t.plays} />
              <Kpi
                label="Câu trả lời"
                value={t.answers}
                hint={pct(t.correct, t.answers) === null ? undefined : `${formatNumber(pct(t.correct, t.answers) ?? 0)}% đúng`}
              />
              <Kpi label="Tỉnh / trường" value={t.provinces} hint={`${formatNumber(t.schools)} trường`} />
            </section>
          )}

          <Table
            title={`Theo ${grain === "day" ? "ngày" : grain === "week" ? "tuần" : "tháng"}`}
            head={["Kỳ", "Người chơi", "Tài khoản", "Lượt", "Câu", "% đúng", "Tỉnh", "Trường"]}
            rows={data.overview.rows.map((r) => [r.period, r.players, r.accounts, r.plays, r.answers, rate(r.correct, r.answers), r.provinces, r.schools])}
          />

          <section className="card p-4 md:p-5" aria-labelledby="prog-h">
            <h2 id="prog-h" className="mb-1 text-lg">
              Tiến bộ theo tuần
            </h2>
            <p className="mb-3 text-sm text-muted">
              Mỗi tài khoản tính từ tuần đầu tiên chơi (tuần 1). Tỉ lệ đúng tăng dần qua các tuần = học sinh tiến bộ. 8 tuần gần nhất.
            </p>
            {data.progress.cohort.length === 0 ? (
              <p className="text-muted">Chưa có dữ liệu.</p>
            ) : (
              <ul className="grid gap-2">
                {data.progress.cohort.map((c) => {
                  const r = pct(c.correct, c.answers) ?? 0;
                  return (
                    <li key={c.week_index} className="grid grid-cols-[5rem_1fr_9rem] items-center gap-3 text-sm">
                      <span className="font-bold">Tuần {c.week_index + 1}</span>
                      <span className="h-4 overflow-hidden rounded-full bg-cream" aria-hidden>
                        <span className="block h-full rounded-full bg-safe" style={{ width: `${r}%` }} />
                      </span>
                      <span className="tabular-nums">
                        {formatNumber(r)}% · {formatNumber(c.users)} TK
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <div className="grid gap-6 lg:grid-cols-3">
            <CorrectTable title="Tỉ lệ đúng theo chế độ" dim="mode" rows={data.byMode} />
            <CorrectTable title="Theo phần" dim="part" rows={data.byPart} />
            <CorrectTable title="Theo nhãn chủ đề" dim="tag" rows={data.byTag} />
          </div>

          <Table
            title="Câu sai nhiều nhất (≥ 3 lượt trả lời)"
            head={["Mã", "Phần", "Nội dung", "Lượt", "% sai"]}
            rows={data.hardest.map((h) => [h.ref ?? "—", h.part, h.prompt, h.answers, `${formatNumber(Math.round(h.wrong_rate * 1000) / 10)}%`])}
          />

          <QuickGenStats from={from} to={to} />
        </div>
      )}
    </>
  );
}

const rate = (c: number, n: number) => {
  const p = pct(c, n);
  return p === null ? "—" : `${formatNumber(p)}%`;
};

function Kpi({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="card p-4">
      <span className="block text-sm text-muted">{label}</span>
      <strong className="block text-2xl tabular-nums">{formatNumber(value)}</strong>
      {hint && <span className="block text-sm text-muted">{hint}</span>}
    </div>
  );
}

function CorrectTable({ title, dim, rows }: { title: string; dim: "mode" | "part" | "tag"; rows: CorrectRow[] }) {
  return <Table title={title} head={["", "Câu", "% đúng"]} rows={rows.map((r) => [correctLabel(dim, r), r.answers, rate(r.correct, r.answers)])} />;
}

function Table({ title, head, rows }: { title: string; head: string[]; rows: (string | number)[][] }) {
  return (
    <section className="card p-4 md:p-5">
      <h2 className="mb-3 text-lg">{title}</h2>
      {rows.length === 0 ? (
        <p className="text-muted">Chưa có dữ liệu.</p>
      ) : (
        <div className="max-h-[28rem] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-white text-muted">
              <tr>
                {head.map((h, i) => (
                  <th key={i} className="py-1 pr-3">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="tabular-nums">
              {rows.map((r, i) => (
                <tr key={i} className="border-t border-line">
                  {r.map((c, j) => (
                    <td key={j} className="py-1 pr-3">
                      {typeof c === "number" ? formatNumber(c) : c}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
