// Thống kê Tình huống trên đường (migration 031; quyền "scores" + 2 lớp): học sinh đã đăng nhập chọn cách xử lý nào ở
// từng tình huống – tỉ lệ chọn đúng ngay lần đầu, phân bố 3 lựa chọn, lọc theo trường; tình huống khó nhất; các lần chọn
// gần đây; tải Excel (quyền "export"). Kết quả an toàn / va chạm do máy chủ tra theo danh mục, không do trình duyệt gửi.
import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { adminSituationStats, type SitStats } from "@/lib/situationApi";
import { formatDateTime, formatNumber } from "@/lib/chart";
import { downloadXlsxBook } from "@/lib/xlsx";
import { SITUATIONS } from "@/situations/catalog";
import { useSituations } from "@/situations/content";
import { STAGES, type Outcome } from "@/situations/types";
import { AdminHeader } from "./AdminLayout";
import { useAdminAccess } from "./adminAccess";

const PERIODS = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: 365, label: "1 năm" },
];
const OUTCOME_TEXT: Record<Outcome, string> = { safe: "An toàn", near: "Suýt va chạm", crash: "Va chạm" };
const OUTCOME_BAR: Record<Outcome, string> = { safe: "bg-[#15803D]", near: "bg-[#D97706]", crash: "bg-[#B91C1C]" };
const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : null);

interface Row {
  id: string;
  stage: string;
  no: number;
  title: string;
  first: number;
  firstSafe: number;
  picks: number;
  users: number;
  choices: { id: string; outcome: Outcome; first: number }[];
}

export default function SituationStats() {
  const canExport = useAdminAccess().has("export");
  // tên tình huống / lựa chọn theo nội dung hiện tại (database), tình huống đang ẩn thì lấy chữ gốc trong code
  const shownList = useSituations().list;
  const known = useMemo(() => [...shownList, ...SITUATIONS.filter((b) => !shownList.some((s) => s.id === b.id))], [shownList]);
  const situationById = (id: string) => known.find((s) => s.id === id);
  const choiceText = (sid: string, cid: string) => situationById(sid)?.choices.find((c) => c.id === cid)?.text ?? cid;
  const [days, setDays] = useState(30);
  const [school, setSchool] = useState("");
  const [data, setData] = useState<SitStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setData(null);
    setError(null);
    adminSituationStats(days)
      .then(setData)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Không tải được."));
  }, [days]);

  const schools = useMemo(() => [...new Set((data?.groups ?? []).map((g) => g.school_name ?? "(Chưa có trường)"))].sort(), [data]);
  const groups = useMemo(() => (data?.groups ?? []).filter((g) => !school || (g.school_name ?? "(Chưa có trường)") === school), [data, school]);

  // gộp theo tình huống (giữ thứ tự tuyến đường), mỗi lựa chọn: số lần chọn NGAY lần đầu
  const rows = useMemo<Row[]>(
    () =>
      known.map((s) => {
        const mine = groups.filter((g) => g.situation_id === s.id);
        const first = mine.reduce((n, g) => n + g.first_picks, 0);
        return {
          id: s.id,
          stage: STAGES[s.stage].name,
          no: s.no,
          title: s.title,
          first,
          firstSafe: mine.filter((g) => g.outcome === "safe").reduce((n, g) => n + g.first_picks, 0),
          picks: mine.reduce((n, g) => n + g.picks, 0),
          users: mine.reduce((n, g) => n + g.users, 0),
          choices: s.choices.map((c) => ({ id: c.id, outcome: c.outcome, first: mine.filter((g) => g.choice_id === c.id).reduce((n, g) => n + g.first_picks, 0) })),
        };
      }),
    [groups, known],
  );
  const totals = useMemo(() => {
    const first = rows.reduce((n, r) => n + r.first, 0);
    const safe = rows.reduce((n, r) => n + r.firstSafe, 0);
    const hardest = rows.filter((r) => r.first >= 5).sort((a, b) => a.firstSafe / a.first - b.firstSafe / b.first).slice(0, 5);
    return { first, safe, picks: rows.reduce((n, r) => n + r.picks, 0), hardest };
  }, [rows]);
  const recent = useMemo(() => (data?.recent ?? []).filter((r) => !school || (r.school_name ?? "(Chưa có trường)") === school), [data, school]);

  function exportXlsx() {
    downloadXlsxBook(`thong-ke-tinh-huong_${new Date().toISOString().slice(0, 10)}.xlsx`, [
      {
        name: "Theo tình huống",
        header: ["Chặng", "Tình huống", "Tên", "Lượt chọn lần đầu", "Chọn đúng ngay lần đầu", "Tỉ lệ đúng lần đầu (%)", "Tổng số lần chọn", "Cách A", "Lần đầu chọn A", "Cách B", "Lần đầu chọn B", "Cách C", "Lần đầu chọn C"],
        rows: rows.map((r) => [
          r.stage,
          r.no,
          r.title,
          r.first,
          r.firstSafe,
          pct(r.firstSafe, r.first) ?? "",
          r.picks,
          ...r.choices.flatMap((c) => [`${choiceText(r.id, c.id)} (${OUTCOME_TEXT[c.outcome]})`, c.first]),
        ]),
        widths: [22, 10, 30, 16, 18, 16, 14, 50, 12, 50, 12, 50, 12],
      },
      {
        name: "Các lần chọn gần đây",
        header: ["Lúc", "Biệt danh", "Trường", "Lớp", "Tình huống", "Lựa chọn", "Kết quả", "Lần chọn thứ"],
        rows: recent.map((r) => [
          r.created_at.slice(0, 16).replace("T", " "),
          r.display_name,
          r.school_name ?? "",
          r.class_name ?? "",
          situationById(r.situation_id)?.title ?? r.situation_id,
          choiceText(r.situation_id, r.choice_id),
          OUTCOME_TEXT[r.outcome],
          r.attempt,
        ]),
        widths: [16, 18, 28, 8, 30, 60, 14, 12],
      },
    ]);
  }

  return (
    <>
      <AdminHeader
        title="Thống kê tình huống"
        intro="Học sinh đã đăng nhập chọn cách xử lý nào ở từng tình huống (khách không lưu). “Đúng ngay lần đầu” = lần chọn đầu tiên trong một lượt xem là cách an toàn – số đo hiệu quả cho hồ sơ “Học đường – Học từ đường”."
        actions={
          canExport && (
            <Button variant="secondary" onClick={exportXlsx} disabled={totals.picks === 0}>
              <Download className="size-4" aria-hidden /> Tải Excel
            </Button>
          )
        }
      />
      <div className="mb-5 flex flex-wrap items-center gap-2">
        {PERIODS.map((p) => (
          <Button key={p.days} variant={days === p.days ? "primary" : "secondary"} aria-pressed={days === p.days} onClick={() => setDays(p.days)}>
            {p.label}
          </Button>
        ))}
        <label className="ml-2 flex items-center gap-2 text-sm font-bold">
          Trường
          <select value={school} onChange={(e) => setSchool(e.target.value)} className="min-h-11 rounded-xl border-2 border-line bg-white px-2">
            <option value="">Tất cả</option>
            {schools.map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? (
        <Notice tone="danger">{error}</Notice>
      ) : data === null ? (
        <Spinner label="Đang tải…" />
      ) : (
        <div className="grid gap-5">
          <section aria-label="Tổng hợp" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Tile label="Học sinh" value={formatNumber(school ? new Set(recent.map((r) => r.display_name)).size : data.users)} sub={school ? "trong 500 lần chọn gần nhất" : undefined} />
            <Tile label="Lượt xem có chọn" value={formatNumber(totals.first)} />
            <Tile label="Đúng ngay lần đầu" value={totals.first ? `${pct(totals.safe, totals.first)}%` : "—"} sub={`${formatNumber(totals.safe)} lượt`} />
            <Tile label="Tổng số lần chọn" value={formatNumber(totals.picks)} sub="kể cả chọn lại cách khác" />
          </section>
          {totals.hardest.length > 0 && (
            <section className="card grid gap-2 p-4" aria-labelledby="sit-hard">
              <h2 id="sit-hard" className="text-lg">
                Tình huống học sinh hay chọn sai nhất
              </h2>
              <ol className="grid gap-1">
                {totals.hardest.map((r) => (
                  <li key={r.id} className="flex justify-between gap-3 rounded-lg bg-cream px-3 py-1.5">
                    <span>
                      {r.stage} · {r.title}
                    </span>
                    <strong className="tabular-nums">{pct(r.firstSafe, r.first)}% đúng</strong>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className="card p-4" aria-labelledby="sit-all">
            <h2 id="sit-all" className="mb-3 text-lg">
              Từng tình huống (lựa chọn ngay lần đầu)
            </h2>
            <div className="overflow-auto">
              <table className="w-full min-w-[760px] text-left">
                <thead className="text-sm text-muted">
                  <tr>
                    <th className="py-2 pr-3">Tình huống</th>
                    <th className="py-2 pr-3 text-right">Lượt</th>
                    <th className="py-2 pr-3 text-right">Đúng lần đầu</th>
                    <th className="py-2">Học sinh chọn (xanh: an toàn · cam: suýt · đỏ: va chạm)</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-t border-line align-top">
                      <td className="py-2 pr-3">
                        <strong className="block">{r.title}</strong>
                        <span className="text-xs text-muted">
                          {r.stage} · {r.no}
                        </span>
                      </td>
                      <td className="py-2 pr-3 text-right tabular-nums">{formatNumber(r.first)}</td>
                      <td className="py-2 pr-3 text-right font-bold tabular-nums">{r.first ? `${pct(r.firstSafe, r.first)}%` : "—"}</td>
                      <td className="py-2">
                        {r.first === 0 ? (
                          <span className="text-sm text-muted">Chưa có lượt nào</span>
                        ) : (
                          <ul className="grid gap-1">
                            {r.choices.map((c) => (
                              <li key={c.id} className="grid grid-cols-[1fr_auto] items-center gap-2 text-sm">
                                <span className="relative overflow-hidden rounded-md bg-cream px-2 py-0.5">
                                  <span className={`absolute inset-y-0 left-0 opacity-25 ${OUTCOME_BAR[c.outcome]}`} style={{ width: `${pct(c.first, r.first) ?? 0}%` }} aria-hidden />
                                  <span className="relative">{choiceText(r.id, c.id)}</span>
                                </span>
                                <strong className="tabular-nums">{pct(c.first, r.first)}%</strong>
                              </li>
                            ))}
                          </ul>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
          <section className="card p-4" aria-labelledby="sit-recent">
            <h2 id="sit-recent" className="mb-3 text-lg">
              Các lần chọn gần đây
            </h2>
            {recent.length === 0 ? (
              <p className="text-muted">Chưa có lần chọn nào.</p>
            ) : (
              <div className="max-h-[60vh] overflow-auto">
                <table className="w-full min-w-[760px] text-left">
                  <thead className="sticky top-0 bg-white text-sm text-muted">
                    <tr>
                      <th className="py-2 pr-3">Lúc</th>
                      <th className="py-2 pr-3">Học sinh</th>
                      <th className="py-2 pr-3">Tình huống</th>
                      <th className="py-2 pr-3">Kết quả</th>
                      <th className="py-2 text-right">Lần chọn</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recent.slice(0, 300).map((r, i) => (
                      <tr key={`${r.created_at}:${i}`} className="border-t border-line align-top">
                        <td className="py-2 pr-3 text-sm whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                        <td className="py-2 pr-3">
                          <strong className="block">{r.display_name}</strong>
                          <span className="text-xs text-muted">{[r.school_name, r.class_name].filter(Boolean).join(" · ")}</span>
                        </td>
                        <td className="py-2 pr-3 text-sm">{situationById(r.situation_id)?.title ?? r.situation_id}</td>
                        <td className="py-2 pr-3">
                          <span className={`rounded-lg px-2 py-0.5 text-sm font-bold ${r.outcome === "safe" ? "bg-safe-soft text-safe-ink" : "bg-danger-soft text-danger-ink"}`}>
                            {OUTCOME_TEXT[r.outcome]}
                          </span>
                        </td>
                        <td className="py-2 text-right tabular-nums">{r.attempt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}

function Tile({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="card p-4">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-3xl font-extrabold tabular-nums">{value}</p>
      {sub && <p className="text-xs text-muted">{sub}</p>}
    </div>
  );
}
