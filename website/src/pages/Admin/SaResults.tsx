// Kết quả Sa hình A1 theo tài khoản (migration 029; quyền "scores" + 2 lớp): lượt thi mô phỏng của người đã đăng nhập –
// biệt danh, trường, lớp, bài tập, điểm, đạt / không đạt, các lỗi; lỗi hay gặp; tải Excel (quyền "export").
import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { type SaAdminResultRow, adminSaResults } from "@/lib/saHinhApi";
import { ASSIST_LABEL, DEVICE_LABEL } from "@/lib/saHinhTrialStats";
import { formatDateTime, formatNumber } from "@/lib/chart";
import { downloadXlsxBook } from "@/lib/xlsx";
import { DRILLS } from "@/game/sahinh/course";
import { FAULTS } from "@/game/sahinh/faults";
import { AdminHeader } from "./AdminLayout";
import { useAdminAccess } from "./adminAccess";

const PERIODS = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: 365, label: "1 năm" },
];
const drillName = (id: string) => DRILLS.find((d) => d.id === id)?.name ?? id;
const reasonText = (r: string | null) => (r === null ? "" : r === "DUOI_80_DIEM" ? "Dưới 80 điểm" : (FAULTS[r as keyof typeof FAULTS]?.title ?? r));
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;
const resultText = (r: SaAdminResultRow) => (r.passed ? "Đạt" : r.completed || r.fail_reason ? "Không đạt" : "Chưa xong");

export default function SaResults() {
  const canExport = useAdminAccess().has("export");
  const [days, setDays] = useState(30);
  const [examOnly, setExamOnly] = useState(false);
  const [rows, setRows] = useState<SaAdminResultRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRows(null);
    setError(null);
    adminSaResults(days)
      .then(setRows)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Không tải được."));
  }, [days]);

  const shown = useMemo(() => (rows ?? []).filter((r) => !examOnly || (r.drill === "ca-bai" && r.assist_level === "thi")), [rows, examOnly]);
  const stats = useMemo(() => {
    const full = shown.filter((r) => r.drill === "ca-bai" && (r.completed || r.fail_reason));
    const faults = new Map<string, number>();
    for (const r of shown) for (const f of r.faults) faults.set(f.code, (faults.get(f.code) ?? 0) + 1);
    return {
      runs: shown.length,
      people: new Set(shown.map((r) => r.user_id)).size,
      full: full.length,
      passRate: full.length ? Math.round((full.filter((r) => r.passed).length / full.length) * 100) : null,
      avgScore: full.length ? Math.round(full.reduce((a, r) => a + r.score, 0) / full.length) : null,
      topFaults: [...faults.entries()].sort((a, b) => b[1] - a[1]).slice(0, 6),
    };
  }, [shown]);

  function exportXlsx() {
    downloadXlsxBook(`ket-qua-sa-hinh-a1_${new Date().toISOString().slice(0, 10)}.xlsx`, [
      {
        name: "Từng lượt",
        header: ["Lúc", "Biệt danh", "Trường", "Lớp", "Bài tập", "Mức hỗ trợ", "Thiết bị", "Điểm", "Kết quả", "Lý do không đạt", "Thời gian (giây)", "Lệch đường lý tưởng (cm)", "Số lỗi", "Các lỗi"],
        rows: shown.map((r) => [
          r.created_at.slice(0, 16).replace("T", " "),
          r.display_name,
          r.school_name ?? "",
          r.class_name ?? "",
          drillName(r.drill),
          ASSIST_LABEL[r.assist_level] ?? r.assist_level,
          DEVICE_LABEL[r.device] ?? r.device,
          r.score,
          resultText(r),
          reasonText(r.fail_reason),
          r.duration_sec,
          r.route_dev_cm,
          r.faults.length,
          r.faults.map((f) => `${mmss(f.t)} ${FAULTS[f.code]?.title ?? f.code} (${f.points === null ? "đình chỉ" : `−${f.points}`})`).join("; "),
        ]),
        widths: [16, 18, 28, 8, 22, 12, 12, 7, 11, 24, 14, 22, 8, 80],
      },
    ]);
  }

  return (
    <>
      <AdminHeader
        title="Sa hình A1"
        intro="Kết quả thi mô phỏng của người chơi đã đăng nhập (khách không lưu). Điểm do trình duyệt chấm, máy chủ kiểm tra lại từ danh sách lỗi – dùng để học và theo dõi, không phải kết quả sát hạch thật."
        actions={
          canExport && (
            <Button variant="secondary" onClick={exportXlsx} disabled={shown.length === 0}>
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
          <input type="checkbox" checked={examOnly} onChange={(e) => setExamOnly(e.target.checked)} /> Chỉ Cả bài · Thi thật
        </label>
      </div>
      {error ? (
        <Notice tone="danger">{error}</Notice>
      ) : rows === null ? (
        <Spinner label="Đang tải…" />
      ) : (
        <div className="grid gap-5">
          <section aria-label="Tổng hợp" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Tile label="Lượt chạy" value={formatNumber(stats.runs)} />
            <Tile label="Người chơi" value={formatNumber(stats.people)} />
            <Tile label="Đạt (Cả bài đã xong)" value={stats.passRate === null ? "—" : `${stats.passRate}%`} sub={`${stats.full} lượt`} />
            <Tile label="Điểm TB (Cả bài)" value={stats.avgScore === null ? "—" : `${stats.avgScore}`} />
          </section>
          {stats.topFaults.length > 0 && (
            <section className="card grid gap-2 p-4" aria-labelledby="sa-top">
              <h2 id="sa-top" className="text-lg">
                Lỗi hay gặp
              </h2>
              <ol className="grid gap-1 sm:grid-cols-2">
                {stats.topFaults.map(([code, n]) => (
                  <li key={code} className="flex justify-between gap-3 rounded-lg bg-cream px-3 py-1.5">
                    <span>{FAULTS[code as keyof typeof FAULTS]?.title ?? code}</span>
                    <strong>{formatNumber(n)}</strong>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className="card p-4" aria-labelledby="sa-runs">
            <h2 id="sa-runs" className="mb-3 text-lg">
              Các lượt gần đây
            </h2>
            {shown.length === 0 ? (
              <p className="text-muted">Chưa có lượt nào.</p>
            ) : (
              <div className="max-h-[70vh] overflow-auto">
                <table className="w-full min-w-[860px] text-left">
                  <thead className="sticky top-0 bg-white text-sm text-muted">
                    <tr>
                      <th className="py-2 pr-3">Lúc</th>
                      <th className="py-2 pr-3">Người chơi</th>
                      <th className="py-2 pr-3">Bài · mức</th>
                      <th className="py-2 pr-3 text-right">Điểm</th>
                      <th className="py-2 pr-3">Kết quả</th>
                      <th className="py-2 pr-3 text-right">Thời gian</th>
                      <th className="py-2">Lỗi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {shown.slice(0, 500).map((r) => (
                      <tr key={r.id} className="border-t border-line align-top">
                        <td className="py-2 pr-3 text-sm whitespace-nowrap">{formatDateTime(r.created_at)}</td>
                        <td className="py-2 pr-3">
                          <strong className="block">{r.display_name}</strong>
                          <span className="text-xs text-muted">{[r.school_name, r.class_name].filter(Boolean).join(" · ")}</span>
                        </td>
                        <td className="py-2 pr-3 text-sm">
                          {drillName(r.drill)}
                          <span className="block text-xs text-muted">{ASSIST_LABEL[r.assist_level] ?? r.assist_level}</span>
                        </td>
                        <td className="py-2 pr-3 text-right font-bold tabular-nums">{r.score}</td>
                        <td className="py-2 pr-3">
                          <span className={`rounded-lg px-2 py-0.5 text-sm font-bold ${r.passed ? "bg-safe-soft text-safe-ink" : r.completed || r.fail_reason ? "bg-danger-soft text-danger-ink" : "bg-cream"}`}>{resultText(r)}</span>
                          {r.fail_reason && <span className="block text-xs text-muted">{reasonText(r.fail_reason)}</span>}
                        </td>
                        <td className="py-2 pr-3 text-right text-sm tabular-nums">{mmss(r.duration_sec)}</td>
                        <td className="py-2 text-sm">{r.faults.length === 0 ? "—" : r.faults.map((f) => FAULTS[f.code]?.title ?? f.code).join(", ")}</td>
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
