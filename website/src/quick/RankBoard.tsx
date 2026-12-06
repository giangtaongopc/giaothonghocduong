// Bảng xếp hạng chính (GĐ-D): Hôm nay / Tuần này / Tháng này × Toàn quốc / theo tỉnh. Mỗi dòng: hạng, ảnh có sẵn, biệt
// danh, tỉnh, điểm + nút "Báo cáo" (biệt danh không phù hợp / nghi gian lận). Máy chủ làm mới 5 phút / lần.
import { useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router";
import { Flag, Trophy } from "lucide-react";
import { Button, Notice, Spinner } from "@/components/ui";
import { ProvincePicker } from "@/components/UnitPickers";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { isDemoMode } from "@/lib/supabase";
import { Avatar } from "@/lib/avatars";
import { PROVINCE_SOURCE, rankBoard, rankReport, type RankBoard as Board, type RankPeriod, type RankRow, type ReportReason } from "@/lib/rankApi";

const PERIODS: { value: RankPeriod; label: string }[] = [
  { value: "day", label: "Hôm nay" },
  { value: "week", label: "Tuần này" },
  { value: "month", label: "Tháng này" },
];
const MEDAL = ["bg-primary", "bg-[#D9DEE7]", "bg-[#F1C9A5]"];

export function RankBoard() {
  const { user, account } = useAuth();
  const [period, setPeriod] = useState<RankPeriod>("week");
  const [scope, setScope] = useState<"all" | "province">("all");
  const [province, setProvince] = useState<number | null>(null);
  const [board, setBoard] = useState<Board | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reporting, setReporting] = useState<RankRow | null>(null);

  // Mặc định bảng tỉnh = khu vực của mình
  useEffect(() => {
    if (account?.province_id && province === null) setProvince(account.province_id);
  }, [account?.province_id, province]);

  const pv = scope === "province" ? province : null;
  useEffect(() => {
    if (isDemoMode || (scope === "province" && !province)) return;
    let alive = true;
    setBoard(null);
    setError(null);
    rankBoard(period, pv)
      .then((b) => alive && setBoard(b))
      .catch((e) => alive && setError(e instanceof ApiError ? e.message : "Chưa tải được bảng xếp hạng."));
    return () => {
      alive = false;
    };
  }, [period, scope, province, pv]);

  return (
    <section className="grid min-w-0 grid-cols-1 gap-4" aria-labelledby="rank-head">
      <h2 id="rank-head" className="flex items-center gap-2 text-2xl">
        <Trophy className="size-7" aria-hidden /> Bảng xếp hạng
      </h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div role="tablist" aria-label="Khoảng thời gian" className="grid grid-cols-3 gap-1 rounded-full bg-cream p-1">
          {PERIODS.map((p) => (
            <button key={p.value} role="tab" type="button" aria-selected={period === p.value} onClick={() => setPeriod(p.value)}
              className={`min-h-11 rounded-full text-sm font-bold ${period === p.value ? "bg-white shadow" : "text-muted"}`}>
              {p.label}
            </button>
          ))}
        </div>
        <div role="tablist" aria-label="Phạm vi" className="grid grid-cols-2 gap-1 rounded-full bg-cream p-1">
          {(["all", "province"] as const).map((s) => (
            <button key={s} role="tab" type="button" aria-selected={scope === s} onClick={() => setScope(s)}
              className={`min-h-11 rounded-full text-sm font-bold ${scope === s ? "bg-white shadow" : "text-muted"}`}>
              {s === "all" ? "Toàn quốc" : "Theo tỉnh"}
            </button>
          ))}
        </div>
      </div>
      {scope === "province" && (
        <div>
          <ProvincePicker value={province} onChange={setProvince} label="Tỉnh / thành phố" />
          <p className="mt-1 text-xs text-muted">Chỉ người đã chọn khu vực mới có ở bảng tỉnh. Danh mục 34 tỉnh, thành: {PROVINCE_SOURCE}.</p>
        </div>
      )}

      {isDemoMode && <Notice tone="info">Website chưa kết nối máy chủ (chế độ demo).</Notice>}
      {error && <Notice tone="warn">{error}</Notice>}
      {scope === "province" && !province && <p className="text-muted">Chọn một tỉnh để xem.</p>}
      {!board && !error && !isDemoMode && (scope === "all" || province) && <Spinner />}

      {board && board.rows.length === 0 && (
        <div className="card p-8 text-center">
          <p className="font-bold">Chưa có ai trên bảng này.</p>
          <Link to="/choi-nhanh" className="mt-2 inline-block font-bold underline underline-offset-4">Chơi nhanh để ghi điểm</Link>
        </div>
      )}
      {board && board.rows.length > 0 && (
        <ol className="grid grid-cols-1 gap-2">
          {board.rows.map((r) => (
            <li key={r.report_key} className={`flex items-center gap-3 rounded-2xl bg-white p-3 shadow-[var(--shadow-card)] ${r.me ? "ring-3 ring-primary" : ""}`}>
              <span className={`inline-flex size-10 shrink-0 items-center justify-center rounded-full font-extrabold ${MEDAL[r.rank - 1] ?? "bg-cream"}`}>{r.rank}</span>
              <Avatar id={r.avatar_id} path={r.avatar_path} size={40} />
              <div className="min-w-0 flex-1">
                <p className="truncate font-bold">{r.nickname}{r.me && <span className="ml-1 text-sm text-muted">(bạn)</span>}</p>
                {r.province && <p className="truncate text-sm text-muted">{r.province}</p>}
              </div>
              <span className="shrink-0 text-xl font-extrabold tabular-nums">{r.points}</span>
              {user && !r.me && (
                <button type="button" onClick={() => setReporting(r)} aria-label={`Báo cáo ${r.nickname}`}
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-cream hover:text-ink">
                  <Flag className="size-4" aria-hidden />
                </button>
              )}
            </li>
          ))}
        </ol>
      )}
      {board?.me && !board.rows.some((r) => r.me) && (
        <p className="rounded-2xl bg-primary-soft p-3 font-bold">Bạn đang hạng {board.me.rank} với {board.me.points} điểm.</p>
      )}
      {board && (
        <p className="text-xs text-muted">
          Điểm = cộng dồn từ {board.from.split("-").reverse().join("/")} (giờ Việt Nam): Chơi nhanh cộng điểm mọi câu trả lời đúng (chơi lại vẫn được điểm), màn 3D tính
          điểm cao nhất mỗi màn trong ngày, tối đa 3.000 điểm / ngày. Cập nhật mỗi 5 phút.
        </p>
      )}
      {reporting && <ReportDialog row={reporting} onClose={() => setReporting(null)} />}
    </section>
  );
}

function ReportDialog({ row, onClose }: { row: RankRow; onClose: () => void }) {
  const [reason, setReason] = useState<ReportReason>("name");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "safe" | "warn"; text: string } | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await rankReport(row.report_key, reason, note.trim() || null);
      setMsg({ tone: "safe", text: "Đã gửi báo cáo – quản trị viên sẽ xem xét. Cảm ơn bạn!" });
    } catch (err) {
      setMsg({ tone: "warn", text: err instanceof ApiError ? err.message : "Chưa gửi được." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div role="dialog" aria-modal="true" aria-labelledby="report-head" className="fixed inset-0 z-50 grid place-items-center bg-ink/50 p-4" onClick={onClose}>
      <form onSubmit={submit} onClick={(e) => e.stopPropagation()} className="card grid w-full max-w-md gap-3 p-6">
        <h3 id="report-head" className="text-xl">Báo cáo “{row.nickname}”</h3>
        <fieldset className="grid gap-2">
          <legend className="mb-1 font-bold">Lý do</legend>
          {([["name", "Biệt danh không phù hợp"], ["cheat", "Nghi gian lận điểm"], ["other", "Lý do khác"]] as const).map(([v, l]) => (
            <label key={v} className="flex min-h-11 items-center gap-2">
              <input type="radio" name="reason" checked={reason === v} onChange={() => setReason(v)} className="size-5" /> {l}
            </label>
          ))}
        </fieldset>
        <label>
          <span className="mb-1 block text-sm font-bold">Ghi chú (không bắt buộc)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} className="min-h-11 w-full rounded-2xl border-2 border-line px-3" />
        </label>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        <div className="flex flex-wrap gap-2">
          {!msg || msg.tone === "warn" ? <Button type="submit" loading={busy}>Gửi báo cáo</Button> : null}
          <Button type="button" variant="secondary" onClick={onClose}>Đóng</Button>
        </div>
      </form>
    </div>
  );
}
