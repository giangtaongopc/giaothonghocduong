// Điểm số: lọc theo thời gian / tỉnh / trường / màn chơi; bảng theo trường, lỗi hay gặp, lượt chơi gần đây; xuất Excel.
import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { Combobox } from "@/components/Combobox";
import { ProvincePicker } from "@/components/UnitPickers";
import {
  ApiError,
  adminAttempts,
  adminCommonMistakes,
  adminListSchools,
  adminSchoolScores,
  type AdminSchool,
  type AttemptLog,
  type MistakeStat,
  type SchoolScore,
  type StatsFilter,
} from "@/lib/api";
import { groupSchoolsByProvince } from "@/lib/adminUnits";
import { formatDateTime, formatNumber } from "@/lib/chart";
import { downloadXlsx } from "@/lib/xlsx";
import { LEVELS, MISTAKE_TITLES } from "@/game/levels";
import { AdminHeader } from "./AdminLayout";
import { useAdminAccess } from "./adminAccess";

const PERIODS = [
  { days: 7, label: "7 ngày" },
  { days: 30, label: "30 ngày" },
  { days: 90, label: "90 ngày" },
  { days: 365, label: "1 năm" },
];
const PAGE = 100;

interface Data {
  schools: SchoolScore[];
  attempts: AttemptLog[];
  mistakes: MistakeStat[];
}

const duration = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
const today = () => new Date().toISOString().slice(0, 10);

export default function Scores() {
  const canExport = useAdminAccess().has("export");
  const [filter, setFilter] = useState<StatsFilter>({ days: 7, provinceId: null, schoolId: null, levelId: null });
  const [allSchools, setAllSchools] = useState<AdminSchool[]>([]);
  const [data, setData] = useState<Data | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    adminListSchools()
      .then(setAllSchools)
      .catch(() => setAllSchools([]));
  }, []);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all([adminSchoolScores(filter.days, filter.provinceId, filter.levelId), adminAttempts(filter, 500), adminCommonMistakes(filter)])
      .then(([schools, attempts, mistakes]) => {
        if (!alive) return;
        setData({ schools, attempts, mistakes });
        setError(null);
        setShown(PAGE);
      })
      .catch((e) => alive && setError(e instanceof ApiError ? e.message : "Không tải được số liệu."))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
  }, [filter]);

  const schoolGroups = useMemo(
    () => groupSchoolsByProvince(allSchools.filter((s) => filter.provinceId === null || s.province_id === filter.provinceId)),
    [allSchools, filter.provinceId],
  );
  const schoolRows = useMemo(
    () => (data?.schools ?? []).filter((s) => filter.schoolId === null || s.school_id === filter.schoolId),
    [data, filter.schoolId],
  );

  function exportSchools() {
    downloadXlsx(
      `diem-theo-truong_${today()}.xlsx`,
      "Theo trường",
      ["Trường", "Xã/phường", "Tỉnh/thành", "Học sinh", "Học sinh đã chơi", "Lượt chơi", "Điểm TB", "Tỉ lệ đạt ≥80% (%)", "Lần chơi gần nhất"],
      schoolRows.map((s) => [s.name, s.ward, s.province, s.students, s.players, s.attempts, Number(s.avg_score), Number(s.pass_rate), s.last_played ? formatDateTime(s.last_played) : ""]),
      [34, 24, 18, 10, 16, 10, 9, 18, 18],
    );
  }

  async function exportAttempts() {
    setExporting(true);
    try {
      const rows = await adminAttempts(filter, 5000);
      downloadXlsx(
        `luot-choi_${today()}.xlsx`,
        "Lượt chơi",
        ["Thời gian", "Biệt danh", "Lớp", "Trường", "Tỉnh/thành", "Màn chơi", "Điểm", "Điểm tối đa", "Thời lượng (giây)", "Số lỗi"],
        rows.map((a) => [formatDateTime(a.created_at), a.display_name, a.class_name, a.school, a.province, a.level_title, a.score, a.max_score, a.duration_sec, a.mistakes]),
        [18, 18, 8, 30, 18, 22, 8, 11, 16, 8],
      );
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa xuất được file.");
    } finally {
      setExporting(false);
    }
  }

  return (
    <>
      <AdminHeader title="Điểm số" intro="Lọc theo thời gian, tỉnh/thành, trường và màn chơi. Học sinh chỉ hiện biệt danh và lớp." />

      {/* Bộ lọc – một hàng phía trên mọi bảng */}
      <section aria-label="Bộ lọc" className="card mb-6 grid gap-4 p-4 md:p-5 lg:grid-cols-[auto_1fr_1fr_220px] lg:items-end">
        <fieldset>
          <legend className="mb-1 font-bold">Thời gian</legend>
          <div className="flex flex-wrap gap-1 rounded-2xl bg-cream p-1">
            {PERIODS.map((p) => (
              <button
                key={p.days}
                type="button"
                aria-pressed={filter.days === p.days}
                onClick={() => setFilter((f) => ({ ...f, days: p.days }))}
                className={`min-h-10 rounded-xl px-3 text-sm font-bold ${filter.days === p.days ? "bg-white shadow-[var(--shadow-card)]" : "text-muted hover:text-ink"}`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </fieldset>
        <ProvincePicker
          label="Tỉnh/thành"
          placeholder="Tất cả tỉnh/thành"
          clearable
          value={filter.provinceId}
          onChange={(provinceId) =>
            setFilter((f) => {
              const keep = f.schoolId && allSchools.find((s) => s.id === f.schoolId)?.province_id === provinceId;
              return { ...f, provinceId, schoolId: provinceId === null || keep ? f.schoolId : null };
            })
          }
        />
        <Combobox
          label="Trường"
          groups={schoolGroups}
          value={filter.schoolId}
          onChange={(schoolId) => setFilter((f) => ({ ...f, schoolId }))}
          placeholder="Tất cả trường"
          clearable
          matchGroupTitle
          emptyText="Không có trường nào khớp."
        />
        <label>
          <span className="mb-1 block font-bold">Màn chơi</span>
          <select
            className="min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3"
            value={filter.levelId ?? ""}
            onChange={(e) => setFilter((f) => ({ ...f, levelId: e.target.value || null }))}
          >
            <option value="">Tất cả màn</option>
            {LEVELS.map((l) => (
              <option key={l.id} value={l.id}>
                {l.title}
              </option>
            ))}
          </select>
        </label>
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
          <section className="card p-4 md:p-5" aria-labelledby="by-school">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id="by-school" className="text-lg">
                Theo trường ({schoolRows.length})
              </h2>
              {canExport && (
                <Button variant="secondary" onClick={exportSchools} disabled={schoolRows.length === 0}>
                  <Download className="size-5" aria-hidden /> Tải Excel
                </Button>
              )}
            </div>
            {schoolRows.length === 0 ? (
              <p className="py-4 text-muted">Không có trường nào khớp bộ lọc.</p>
            ) : (
              <div className="max-h-[32rem] overflow-auto">
                <table className="w-full min-w-[640px] text-left">
                  <thead className="sticky top-0 bg-white text-sm text-muted">
                    <tr>
                      <th className="py-2 pr-3">Trường</th>
                      <th className="py-2 pr-3 text-right">Học sinh đã chơi</th>
                      <th className="py-2 pr-3 text-right">Lượt chơi</th>
                      <th className="py-2 pr-3 text-right">Điểm TB</th>
                      <th className="py-2 pr-3 text-right">Đạt ≥ 80%</th>
                      <th className="py-2 text-right">Gần nhất</th>
                    </tr>
                  </thead>
                  <tbody className="tabular-nums">
                    {schoolRows.map((s) => (
                      <tr key={s.school_id} className="border-t border-line">
                        <td className="py-2 pr-3">
                          <span className="font-bold">{s.name}</span>
                          <span className="block text-sm text-muted">{[s.ward, s.province].filter(Boolean).join(", ") || "Chưa có tỉnh/xã"}</span>
                        </td>
                        <td className="py-2 pr-3 text-right">
                          {formatNumber(s.players)}/{formatNumber(s.students)}
                        </td>
                        <td className="py-2 pr-3 text-right">{formatNumber(s.attempts)}</td>
                        <td className="py-2 pr-3 text-right">{s.attempts ? formatNumber(s.avg_score) : "—"}</td>
                        <td className="py-2 pr-3 text-right">{s.attempts ? `${formatNumber(s.pass_rate)}%` : "—"}</td>
                        <td className="py-2 text-right text-sm text-muted">{s.last_played ? formatDateTime(s.last_played) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card p-4 md:p-5" aria-labelledby="mistakes">
            <h2 id="mistakes" className="mb-3 text-lg">
              Lỗi hay gặp
            </h2>
            {data.mistakes.length === 0 ? (
              <p className="py-2 text-muted">Chưa có dữ liệu.</p>
            ) : (
              <ol className="grid gap-2">
                {data.mistakes.map((m, i) => (
                  <li key={m.code} className="flex items-center justify-between gap-3 rounded-2xl bg-cream px-4 py-3">
                    <span>
                      <span className="mr-2 text-muted tabular-nums">{i + 1}.</span>
                      {MISTAKE_TITLES[m.code] ?? m.code}
                    </span>
                    <strong className="tabular-nums">{formatNumber(m.times)} lần</strong>
                  </li>
                ))}
              </ol>
            )}
          </section>

          <section className="card p-4 md:p-5" aria-labelledby="attempts">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 id="attempts" className="text-lg">
                Lượt chơi gần đây {data.attempts.length >= 500 ? "(500 lượt mới nhất)" : `(${data.attempts.length})`}
              </h2>
              {canExport && (
                <Button variant="secondary" onClick={() => void exportAttempts()} loading={exporting} disabled={data.attempts.length === 0}>
                  <Download className="size-5" aria-hidden /> Tải Excel (tối đa 5.000 lượt)
                </Button>
              )}
            </div>
            {data.attempts.length === 0 ? (
              <p className="py-4 text-muted">Chưa có lượt chơi nào khớp bộ lọc.</p>
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[760px] text-left">
                    <thead className="text-sm text-muted">
                      <tr>
                        <th className="py-2 pr-3">Thời gian</th>
                        <th className="py-2 pr-3">Học sinh</th>
                        <th className="py-2 pr-3">Trường</th>
                        <th className="py-2 pr-3">Màn chơi</th>
                        <th className="py-2 pr-3 text-right">Điểm</th>
                        <th className="py-2 pr-3 text-right">Thời lượng</th>
                        <th className="py-2 text-right">Lỗi</th>
                      </tr>
                    </thead>
                    <tbody className="tabular-nums">
                      {data.attempts.slice(0, shown).map((a, i) => (
                        <tr key={`${a.created_at}-${i}`} className="border-t border-line">
                          <td className="py-2 pr-3 text-sm whitespace-nowrap">{formatDateTime(a.created_at)}</td>
                          <td className="py-2 pr-3">
                            <span className="font-bold">{a.display_name}</span>
                            {a.class_name && <span className="block text-sm text-muted">Lớp {a.class_name}</span>}
                          </td>
                          <td className="py-2 pr-3 text-sm">
                            {a.school ?? <span className="text-muted">Chưa tham gia trường</span>}
                            {a.province && <span className="block text-muted">{a.province}</span>}
                          </td>
                          <td className="py-2 pr-3 text-sm">{a.level_title}</td>
                          <td className="py-2 pr-3 text-right">
                            <strong>{a.score}</strong>/{a.max_score}
                          </td>
                          <td className="py-2 pr-3 text-right">{duration(a.duration_sec)}</td>
                          <td className="py-2 text-right">{a.mistakes}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {shown < data.attempts.length && (
                  <div className="mt-3">
                    <Button variant="ghost" onClick={() => setShown((n) => n + PAGE)}>
                      Hiện thêm {Math.min(PAGE, data.attempts.length - shown)} lượt
                    </Button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      )}
    </>
  );
}
