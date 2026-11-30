// Sổ lỗi "Hành trình đến trường" theo tài khoản (migration 070; quyền "scores" + 2 lớp): lượt về tới cổng trường của người
// chơi đã đăng nhập – biệt danh, trường, lớp, cách đi, giờ xuất phát / tới nơi, đúng giờ, điểm an toàn, các lỗi; lỗi hay
// gặp theo cách đi; tải Excel (quyền "export").
import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { type JourneyAdminRow, adminJourneyRuns } from "@/lib/journeyApi";
import { formatDateTime, formatNumber } from "@/lib/chart";
import { downloadXlsxBook } from "@/lib/xlsx";
import { MISTAKES } from "@/journey/mistakes";
import { AdminHeader } from "./AdminLayout";
import { useAdminAccess } from "./adminAccess";

const PERIODS = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: 365, label: "1 năm" },
];
const KIND: Record<string, string> = {
  walk: "Đi bộ",
  bike: "Xe đạp",
  ebike: "Xe đạp điện",
  moto: "Xe máy 50cc",
  parent: "Người thân đưa",
  bus: "Xe buýt",
  ride: "Xe công nghệ",
};
const VEHICLE: Record<string, string> = { motorbike: "xe máy", car: "ô tô", bus: "xe buýt" };
const hhmm = (min: number) => `${Math.floor(min / 60)}:${String(Math.floor(min % 60)).padStart(2, "0")}`;
const km = (m: number | null) => (m === null ? "" : (m / 1000).toFixed(1).replace(".", ","));
const title = (code: string) => MISTAKES[code as keyof typeof MISTAKES]?.title ?? code;
const kindText = (r: JourneyAdminRow) => `${KIND[r.kind] ?? r.kind}${r.vehicle && r.kind !== "bus" ? ` (${VEHICLE[r.vehicle] ?? r.vehicle})` : ""}`;

export default function JourneyResults() {
  const canExport = useAdminAccess().has("export");
  const [days, setDays] = useState(30);
  const [kind, setKind] = useState<string>("");
  const [rows, setRows] = useState<JourneyAdminRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setRows(null);
    setError(null);
    adminJourneyRuns(days)
      .then(setRows)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Không tải được."));
  }, [days]);

  const shown = useMemo(() => (rows ?? []).filter((r) => !kind || r.kind === kind), [rows, kind]);
  const stats = useMemo(() => {
    const top = new Map<string, number>();
    const arrived = shown.filter((r) => r.arrived);
    for (const r of shown) for (const m of r.mistakes) top.set(m.code, (top.get(m.code) ?? 0) + 1);
    return {
      runs: shown.length,
      people: new Set(shown.map((r) => r.user_id)).size,
      onTime: arrived.length ? Math.round((arrived.filter((r) => !r.late).length / arrived.length) * 100) : null,
      failed: shown.length - arrived.length,
      avg: shown.length ? Math.round(shown.reduce((a, r) => a + r.safety_score, 0) / shown.length) : null,
      clean: shown.filter((r) => r.mistakes.length === 0).length,
      top: [...top.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8),
    };
  }, [shown]);

  function exportXlsx() {
    downloadXlsxBook(`so-loi-hanh-trinh-den-truong_${new Date().toISOString().slice(0, 10)}.xlsx`, [
      {
        name: "Từng lượt",
        header: [
          "Lúc",
          "Biệt danh",
          "Trường",
          "Lớp",
          "Cách đi",
          "Xuất phát",
          "Tới nơi",
          "Đúng giờ",
          "Quãng đường (km)",
          "Tự đi (km)",
          "Tua nhanh (km)",
          "Điểm an toàn",
          "Số lỗi",
          "Các lỗi",
        ],
        rows: shown.map((r) => [
          r.created_at.slice(0, 16).replace("T", " "),
          r.display_name,
          r.school_name ?? "",
          r.class_name ?? "",
          kindText(r),
          hhmm(r.start_min),
          hhmm(r.arrive_min),
          !r.arrived ? "Chưa tới trường" : r.late ? "Muộn" : "Đúng giờ",
          km(r.route_m),
          km(r.self_m),
          km(r.ff_m),
          r.safety_score,
          r.mistakes.length,
          r.mistakes.map((m) => title(m.code)).join("; "),
        ]),
        widths: [16, 18, 28, 8, 22, 9, 9, 10, 14, 10, 12, 11, 8, 80],
      },
      {
        name: "Lỗi hay gặp",
        header: ["Lỗi", "Số lần"],
        rows: stats.top.map(([code, n]) => [title(code), n]),
        widths: [40, 10],
      },
    ]);
  }

  return (
    <>
      <AdminHeader
        title="Hành trình đến trường"
        intro="Sổ lỗi các lượt chơi của người chơi đã đăng nhập (khách không lưu), gồm cả lượt chưa tới trường (va chạm, hoặc đứng quá lâu trong vùng mù xe lớn đang rẽ). Lỗi do trình duyệt phát hiện, máy chủ kiểm tra lại mã lỗi và tính lại điểm an toàn – dùng để học và theo dõi, không xếp hạng có thưởng. Điểm xuất phát do trò chơi chọn ngẫu nhiên, không phải nhà thật của học sinh."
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
          Cách đi
          <select className="rounded-lg border border-line bg-white px-2 py-1" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="">Tất cả</option>
            {Object.entries(KIND).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </label>
      </div>
      {error ? (
        <Notice tone="danger">{error}</Notice>
      ) : rows === null ? (
        <Spinner label="Đang tải…" />
      ) : (
        <div className="grid gap-5">
          <section aria-label="Tổng hợp" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Tile
              label="Lượt chơi"
              value={formatNumber(stats.runs)}
              sub={`${formatNumber(stats.people)} người chơi · ${formatNumber(stats.failed)} chưa tới trường`}
            />
            <Tile label="Đúng giờ" value={stats.onTime === null ? "—" : `${stats.onTime}%`} sub="trong các lượt tới trường" />
            <Tile label="Điểm an toàn TB" value={stats.avg === null ? "—" : `${stats.avg}`} />
            <Tile label="Lượt không lỗi" value={formatNumber(stats.clean)} />
          </section>
          {stats.top.length > 0 && (
            <section className="card grid gap-2 p-4" aria-labelledby="jr-top">
              <h2 id="jr-top" className="text-lg">
                Lỗi hay gặp
              </h2>
              <ol className="grid gap-1 sm:grid-cols-2">
                {stats.top.map(([code, n]) => (
                  <li key={code} className="flex justify-between gap-3 rounded-lg bg-cream px-3 py-1.5">
                    <span>{title(code)}</span>
                    <strong>{formatNumber(n)}</strong>
                  </li>
                ))}
              </ol>
            </section>
          )}
          <section className="card p-4" aria-labelledby="jr-runs">
            <h2 id="jr-runs" className="mb-3 text-lg">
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
                      <th className="py-2 pr-3">Cách đi</th>
                      <th className="py-2 pr-3">Giờ</th>
                      <th className="py-2 pr-3 text-right">An toàn</th>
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
                          {kindText(r)}
                          <span className="block text-xs text-muted">{km(r.route_m)} km</span>
                        </td>
                        <td className="py-2 pr-3 text-sm whitespace-nowrap">
                          {hhmm(r.start_min)} → {hhmm(r.arrive_min)}
                          <span
                            className={`ml-1 rounded-lg px-2 py-0.5 text-xs font-bold ${!r.arrived || r.late ? "bg-danger-soft text-danger-ink" : "bg-safe-soft text-safe-ink"}`}
                          >
                            {!r.arrived ? "Chưa tới trường" : r.late ? "Muộn" : "Đúng giờ"}
                          </span>
                        </td>
                        <td className="py-2 pr-3 text-right font-bold tabular-nums">{r.safety_score}</td>
                        <td className="py-2 text-sm">{r.mistakes.length === 0 ? "—" : r.mistakes.map((m) => title(m.code)).join(", ")}</td>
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
