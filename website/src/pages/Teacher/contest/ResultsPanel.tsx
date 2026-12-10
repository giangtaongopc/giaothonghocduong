// Kết quả trận của giáo viên (giai đoạn 7): bảng xếp hạng (điểm từng phần, tổng thời gian câu đúng, đồng hạng), câu hỏi phụ
// cho các đội bằng hạng, CHỐT KẾT QUẢ (bản không sửa được + mã băm SHA-256), tải Excel (tổng hợp đội, từng người kèm mã HS
// + họ tên, từng câu, câu sai nhiều nhất).
// SECURITY: giao diện chỉ ẩn/hiện – contest_room_standings / contest_room_report / contest_results_finalize /
// contest_tiebreak_start đều kiểm tra chủ phòng ở máy chủ; file Excel có thông tin cá nhân → chỉ tải về máy giáo viên.

import { useCallback, useEffect, useState } from "react";
import { Download, Lock, Swords, Trophy } from "lucide-react";
import { Badge, Button, Notice } from "@/components/ui";
import { finalizeResults, roomReport, roomStandings, tiebreakStart, type RoomStandings, type RoomStatus } from "@/lib/contestRoomsApi";
import { formatSeconds, reportFilename, reportSheets } from "@/contest/standings";
import { TEAM_STYLES } from "@/contest/teamStyles";
import { downloadXlsxBook } from "@/lib/xlsx";
import { errText } from "@/pages/Admin/contest/shared";
import { useTx } from "@/i18n/tx";
import { DATE_LOCALE, useLang } from "@/i18n";
import { Rich } from "@/i18n/Rich";

export function ResultsPanel({
  id,
  status,
  currentPart,
  onChanged,
}: {
  id: string;
  status: RoomStatus;
  currentPart: number | null;
  onChanged: () => Promise<void>;
}) {
  const tx = useTx("thiDauGv");
  const loc = DATE_LOCALE[useLang()];
  const [s, setS] = useState<RoomStandings | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setS(await roomStandings(id));
    } catch (e) {
      setMsg(errText(e));
    }
  }, [id]);
  // Tải lại khi phòng đổi trạng thái / phần; đang thi thì hỏi lại mỗi 5 giây
  useEffect(() => {
    void load();
  }, [load, status, currentPart]);
  useEffect(() => {
    if (status !== "running" && status !== "paused") return;
    const t = window.setInterval(() => void load(), 5000);
    return () => window.clearInterval(t);
  }, [load, status]);

  async function act(fn: () => Promise<unknown>, ok?: string) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      if (ok) setMsg(ok);
      await Promise.all([load(), onChanged()]);
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  }

  async function excel() {
    setBusy(true);
    setMsg(null);
    try {
      const rep = await roomReport(id);
      downloadXlsxBook(reportFilename(rep.room.title), reportSheets(rep));
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  }

  if (!s) return null;
  const finished = status === "finished";
  const tied = s.standings.filter((x) => x.tied);
  const canTiebreak = finished && !s.finalized && tied.length >= 2 && s.tiebreak_left > 0;

  return (
    <section className="card grid gap-4 p-5" aria-labelledby="results-head">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="results-head" className="flex items-center gap-2 text-xl">
          <Trophy className="size-6" aria-hidden /> {finished ? tx("Kết quả trận") : tx("Bảng xếp hạng tạm")}
        </h2>
        {s.finalized ? (
          <Badge tone="safe">
            <Lock className="size-4" aria-hidden /> {tx("Đã xác nhận")}
          </Badge>
        ) : finished ? (
          <Badge tone="warn">{tx("Chưa xác nhận")}</Badge>
        ) : null}
      </div>
      {msg && <Notice tone="info">{tx(msg)}</Notice>}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-1 pr-3">{tx("Hạng")}</th>
              <th className="py-1 pr-3">{tx("Đội")}</th>
              <th className="py-1 pr-3 text-right">P1</th>
              <th className="py-1 pr-3 text-right">P2</th>
              <th className="py-1 pr-3 text-right">P3</th>
              <th className="py-1 pr-3 text-right">P4</th>
              <th className="py-1 pr-3 text-right">{tx("Tổng")}</th>
              <th className="py-1 pr-3 text-right">{tx("Câu đúng")}</th>
              <th className="py-1 pr-3 text-right">{tx("Thời gian câu đúng")}</th>
              <th className="py-1 text-right">{tx("Câu phụ")}</th>
            </tr>
          </thead>
          <tbody>
            {s.standings.map((x) => {
              const c = TEAM_STYLES[x.color];
              return (
                <tr key={x.team_id} className="border-t border-line">
                  <td className="py-2 pr-3 text-lg font-black tabular-nums">
                    {x.rank}
                    {x.tied && <span className="ml-1 rounded-full bg-primary-soft px-1.5 text-xs font-bold">{tx("đồng hạng")}</span>}
                  </td>
                  <td className="py-2 pr-3 font-bold">
                    <span aria-hidden>{c.shape} </span>
                    {x.name}
                  </td>
                  {(["1", "2", "3", "4"] as const).map((p) => (
                    <td key={p} className="py-2 pr-3 text-right tabular-nums">
                      {x.by_part[p]}
                    </td>
                  ))}
                  <td className="py-2 pr-3 text-right text-lg font-black tabular-nums">{x.points}</td>
                  <td className="py-2 pr-3 text-right tabular-nums">
                    {x.correct}/{x.answered}
                  </td>
                  <td className="py-2 pr-3 text-right tabular-nums">{formatSeconds(x.time_ms)}</td>
                  <td className="py-2 text-right tabular-nums">
                    {x.tb_best_ms !== null ? tx("{n} thắng · {time}", { n: x.tb_wins, time: formatSeconds(x.tb_best_ms) }) : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="text-sm text-muted">
        {tx(
          "Xếp hạng: tổng điểm cao hơn → bằng điểm thì tổng thời gian các câu trả lời đúng ít hơn → vẫn bằng thì câu hỏi phụ (đội trả lời đúng nhanh nhất; câu phụ không cộng điểm).",
        )}
      </p>

      {finished && !s.finalized && tied.length >= 2 && (
        <Notice tone="warn">
          {tx("{teams} đang bằng cả điểm lẫn thời gian.", { teams: tied.map((x) => x.name).join(", ") })}{" "}
          {s.tiebreak_left > 0
            ? tx("Còn {n} câu hỏi phụ trong bộ đề.", { n: s.tiebreak_left })
            : tx("Bộ đề hết câu hỏi phụ – có thể xác nhận kết quả đồng hạng.")}
        </Notice>
      )}

      <div className="flex flex-wrap gap-2">
        {canTiebreak && (
          <Button
            disabled={busy}
            onClick={() =>
              window.confirm(tx("Mở câu hỏi phụ cho {teams}? Câu hiện cho các đội này sau 3 giây.", { teams: tied.map((x) => x.name).join(", ") })) &&
              void act(() => tiebreakStart(id), tx("Đã mở câu hỏi phụ – theo dõi ở khung điều hành trận."))
            }
          >
            <Swords className="size-5" aria-hidden /> {tx("Câu hỏi phụ")}
          </Button>
        )}
        {finished && !s.finalized && (
          <Button
            variant={canTiebreak ? "secondary" : "primary"}
            disabled={busy}
            onClick={() =>
              window.confirm(
                tx("XÁC NHẬN KẾT QUẢ? Sau khi xác nhận KHÔNG sửa được nữa (không cho làm lại câu, không câu hỏi phụ).") +
                  (tied.length >= 2 ? tx(" Lưu ý: vẫn còn đội đồng hạng.") : ""),
              ) && void act(() => finalizeResults(id), tx("Đã xác nhận kết quả."))
            }
          >
            <Lock className="size-5" aria-hidden /> {tx("Xác nhận kết quả")}
          </Button>
        )}
        <Button variant="secondary" disabled={busy} onClick={() => void excel()}>
          <Download className="size-5" aria-hidden /> {tx("Tải Excel")}
          {s.finalized ? "" : tx(" (số liệu tạm)")}
        </Button>
      </div>

      {s.finalized && (
        <div className="grid gap-1 rounded-2xl bg-cream/60 p-4 text-sm">
          <p>
            <Rich
              text={tx("Xác nhận lúc <b>{at}</b>. Mã băm SHA-256 của bản đã xác nhận (ghi vào biên bản để đối chiếu sau này):", {
                at: new Date(s.finalized.at).toLocaleString(loc),
              })}
            />
          </p>
          <p className="font-mono text-xs break-all">{s.finalized.sha256}</p>
        </div>
      )}
    </section>
  );
}
