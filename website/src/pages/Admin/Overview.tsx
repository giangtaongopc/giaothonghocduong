// Tổng quan: số liệu 7 ngày (so với 7 ngày trước), quy mô, biểu đồ lượt chơi 14 ngày, trường hoạt động nhiều nhất.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Notice, Spinner } from "@/components/ui";
import { ApiError, adminDailyAttempts, adminOverview, adminSchoolScores, type AdminOverview, type DailyAttempts, type SchoolScore } from "@/lib/api";
import { formatNumber } from "@/lib/chart";
import { AdminHeader } from "./AdminLayout";
import { useAdminAccess } from "./adminAccess";
import { DailyAttemptsChart, StatTile } from "./charts";

interface Data {
  overview: AdminOverview;
  daily: DailyAttempts[];
  top: SchoolScore[];
}

export default function Overview() {
  const [data, setData] = useState<Data | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([adminOverview(), adminDailyAttempts(14), adminSchoolScores(7, null)])
      .then(([overview, daily, scores]) => alive && setData({ overview, daily, top: scores.filter((s) => s.attempts > 0).slice(0, 5) }))
      .catch((e) => alive && setError(e instanceof ApiError ? e.message : "Không tải được số liệu."));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <>
      <AdminHeader title="Tổng quan" intro="Hoạt động 7 ngày gần nhất so với 7 ngày trước đó." />
      {error ? (
        <Notice tone="warn">{error}</Notice>
      ) : !data ? (
        <Spinner />
      ) : (
        <Body data={data} />
      )}
    </>
  );
}

function Body({ data: { overview: o, daily, top } }: { data: Data }) {
  const canScores = useAdminAccess().has("scores");
  const period = "7 ngày trước";
  const noPlays = daily.every((d) => d.attempts === 0);
  return (
    <div className="grid gap-6">
      {noPlays && (
        <Notice tone="info" title="Chưa có lượt chơi nào được lưu trong 14 ngày qua">
          Điểm chỉ được lưu khi hàm <strong>submit-score</strong> đã được đưa lên Supabase và học sinh đăng nhập khi chơi.
        </Notice>
      )}

      <section aria-label="Hoạt động 7 ngày" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatTile label="Lượt chơi" value={formatNumber(o.attempts_7d)} delta={{ diff: o.attempts_7d - o.attempts_prev_7d, period }} />
        <StatTile label="Học sinh đã chơi" value={formatNumber(o.players_7d)} delta={{ diff: o.players_7d - o.players_prev_7d, period }} />
        <StatTile
          label="Điểm trung bình"
          value={o.attempts_7d ? formatNumber(o.avg_score_7d) : "—"}
          note={o.attempts_7d ? `${formatNumber(o.pass_rate_7d)}% lượt chơi đạt từ 80% điểm` : "Chưa có lượt chơi"}
        />
        <StatTile label="Chứng nhận tuần trước" value={formatNumber(o.certificates_last_week)} note={`Tổng đã cấp: ${formatNumber(o.certificates_total)}`} />
      </section>

      <section aria-label="Quy mô" className="grid gap-3 sm:grid-cols-3">
        <StatTile label="Trường" value={formatNumber(o.schools)} />
        <StatTile
          label="Học sinh"
          value={formatNumber(o.students)}
          note={o.students_no_school ? `${formatNumber(o.students_no_school)} em chưa tham gia trường` : undefined}
        />
        <StatTile label="Giáo viên" value={formatNumber(o.teachers)} />
      </section>

      <DailyAttemptsChart data={daily} />

      <section className="card p-4 md:p-5" aria-labelledby="top-schools">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <h2 id="top-schools" className="text-lg">
            Trường hoạt động nhiều nhất (7 ngày)
          </h2>
          {canScores && (
            <Link to="/admin/diem-so" className="inline-flex min-h-11 items-center gap-1 font-bold underline-offset-4 hover:underline">
              Xem điểm số <ArrowRight className="size-4" aria-hidden />
            </Link>
          )}
        </div>
        {top.length === 0 ? (
          <p className="py-4 text-muted">Chưa có trường nào có lượt chơi trong 7 ngày qua.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="text-sm text-muted">
                <tr>
                  <th className="py-2 pr-3">Trường</th>
                  <th className="py-2 pr-3 text-right">Lượt chơi</th>
                  <th className="py-2 pr-3 text-right">Học sinh đã chơi</th>
                  <th className="py-2 pr-3 text-right">Điểm TB</th>
                  <th className="py-2 text-right">Đạt ≥ 80%</th>
                </tr>
              </thead>
              <tbody className="tabular-nums">
                {top.map((s) => (
                  <tr key={s.school_id} className="border-t border-line">
                    <td className="py-2 pr-3">
                      <span className="font-bold">{s.name}</span>
                      {s.province && <span className="block text-sm text-muted">{s.province}</span>}
                    </td>
                    <td className="py-2 pr-3 text-right">{formatNumber(s.attempts)}</td>
                    <td className="py-2 pr-3 text-right">
                      {formatNumber(s.players)}/{formatNumber(s.students)}
                    </td>
                    <td className="py-2 pr-3 text-right">{formatNumber(s.avg_score)}</td>
                    <td className="py-2 text-right">{formatNumber(s.pass_rate)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
