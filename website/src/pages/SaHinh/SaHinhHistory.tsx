// Lịch sử Sa hình A1 của chính người chơi (migration 029) – trên trang /sa-hinh-a1, mục #lich-su.
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Spinner } from "@/components/ui";
import { useAuth } from "@/lib/auth";
import { type SaMyResults, mySaResults } from "@/lib/saHinhApi";
import { ASSIST } from "@/game/sahinh/config";
import { DRILLS } from "@/game/sahinh/course";
import { FAULTS } from "@/game/sahinh/faults";
import { formatDateTime } from "@/lib/chart";
import { useTx } from "@/i18n/tx";

const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export function SaHinhHistory() {
  const { user, account } = useAuth();
  const tx = useTx("saHinh");
  const [data, setData] = useState<SaMyResults | null | undefined>(undefined);

  useEffect(() => {
    if (!user) return;
    let live = true;
    void mySaResults(30).then((d) => live && setData(d));
    return () => {
      live = false;
    };
  }, [user]);

  return (
    <section id="lich-su" className="card grid scroll-mt-24 gap-3 p-6" aria-labelledby="lich-su-h">
      <h2 id="lich-su-h" className="text-xl">
        {tx("Kết quả của bạn")}
      </h2>
      {!user ? (
        <p>
          <Link to="/dang-nhap" className="font-bold underline underline-offset-4">
            {tx("Đăng nhập")}
          </Link>{" "}
          {tx("để lưu và xem lại điểm các lượt thi mô phỏng.")}
        </p>
      ) : data === undefined ? (
        <Spinner label={tx("Đang tải…")} />
      ) : data === null ? (
        <p className="text-muted">{tx("Chưa tải được lịch sử (máy chủ chưa cập nhật hoặc mất mạng).")}</p>
      ) : (
        <>
          {account && !account.can_save && (
            <p className="rounded-xl bg-cream p-3 text-sm">
              {tx("Tài khoản chưa được lưu điểm –")}{" "}
              <Link to="/ho-so" className="font-bold underline underline-offset-4">
                {tx("hoàn tất hồ sơ")}
              </Link>{" "}
              {tx("để các lượt sau được lưu.")}
            </p>
          )}
          <div className="grid gap-3 sm:grid-cols-3">
            <Stat label={tx("Số lượt đã chạy")} value={String(data.total)} />
            <Stat label={tx("Cả bài đạt")} value={String(data.passed)} />
            <Stat label={tx("Điểm cao nhất (Cả bài · Thi thật)")} value={data.best_exam === null ? "—" : String(data.best_exam)} />
          </div>
          {data.runs.length === 0 ? (
            <p className="text-muted">{tx("Chưa có lượt nào – chọn thiết bị ở trên để bắt đầu.")}</p>
          ) : (
            <ol className="grid gap-2">
              {data.runs.map((r) => (
                <li key={r.id} className="rounded-xl border border-line p-3">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <strong>{tx(DRILLS.find((d) => d.id === r.drill)?.name ?? r.drill)}</strong>
                    <span className="text-sm text-muted">{tx(ASSIST[r.assist_level]?.label ?? "")}</span>
                    <span className="text-sm text-muted">{formatDateTime(r.created_at)}</span>
                    <span className="ml-auto font-extrabold tabular-nums">{r.score}/100</span>
                    <span
                      className={`rounded-lg px-2 py-0.5 text-sm font-bold ${r.passed ? "bg-safe-soft text-safe-ink" : r.completed || r.fail_reason ? "bg-danger-soft text-danger-ink" : "bg-cream"}`}
                    >
                      {r.passed ? tx("Đạt") : r.completed || r.fail_reason ? tx("Không đạt") : tx("Chưa xong")}
                    </span>
                  </div>
                  {r.faults.length > 0 && (
                    <p className="mt-1 text-sm text-muted">
                      {r.faults
                        .map((f) => `${mmss(f.t)} ${tx(FAULTS[f.code]?.title ?? f.code)} (${f.points === null ? tx("đình chỉ") : `−${f.points}`})`)
                        .join(" · ")}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-cream p-3">
      <p className="text-sm text-muted">{label}</p>
      <p className="text-2xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}
