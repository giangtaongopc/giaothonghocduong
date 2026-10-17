// Bảng điều hành TRẬN của giáo viên (giai đoạn 5): tiến độ từng chỗ; phòng ít thiết bị: câu chung đang chạy + Câu tiếp /
// Đóng câu / Cộng giờ / Cho làm lại / Tạm dừng – Tiếp tục; Kết thúc trận. Mọi thao tác ghi nhật ký điều hành.
// Giai đoạn 7: câu hỏi phụ (phần 0) dùng cùng khung câu chung ở cả hai loại phòng; xong câu → "Tính lại xếp hạng".

import { useCallback, useEffect, useState } from "react";
import { FastForward, Flag, Pause, Play, RotateCcw, Square, TimerReset } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import {
  closeRound,
  extendRound,
  finishRoom,
  pauseRoom,
  resumeRoom,
  retryRound,
  roomPlay,
  teamNext,
  type RoomDetail,
  type RoomPlay,
} from "@/lib/contestRoomsApi";
import { PART_LABELS, type ContestPart } from "@/contest/types";
import { useRoomLive } from "@/contest/roomLive";
import { serverNow } from "@/contest/clock";
import { GRACE_MS } from "@/contest/roundView";
import { TEAM_STYLES } from "@/contest/teamStyles";
import { errText, smallBtn } from "@/pages/Admin/contest/shared";

function phaseOf(r: NonNullable<RoomPlay["round"]>, nowMs: number): string {
  if (r.closed) return "Đã đóng";
  if (nowMs < Date.parse(r.read_at)) return "Chờ bắt đầu";
  if (nowMs < Date.parse(r.revealed_at)) return `Đọc đề – còn ${Math.ceil((Date.parse(r.revealed_at) - nowMs) / 1000)} giây`;
  const left = Date.parse(r.deadline_at) - nowMs;
  return left > 0 ? `Trả lời – còn ${Math.ceil(left / 1000)} giây` : left > -GRACE_MS ? "Ân hạn…" : "Hết giờ";
}

export function PlayPanel({ id, detail, onChanged }: { id: string; detail: RoomDetail; onChanged: () => Promise<void> }) {
  const [p, setP] = useState<RoomPlay | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(serverNow);

  const load = useCallback(async () => {
    try {
      setP(await roomPlay(id));
    } catch (e) {
      setMsg(errText(e));
    }
  }, [id]);
  useEffect(() => {
    void load();
  }, [load]);
  useRoomLive(id, () => void load(), { listen: true, pollMs: 3000 });
  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 500);
    return () => window.clearInterval(t);
  }, []);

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
  const ask = (q: string) => {
    const v = window.prompt(q)?.trim();
    return v && v.length >= 3 ? v : null;
  };

  if (!p) return null;
  const perTeam = detail.room.mode === "per_team";
  const tiebreak = p.current_part === 0;
  const roomNow = p.paused ? Date.parse(p.room_now) : now;
  const teamOf = (tid: string) => detail.teams.find((t) => t.id === tid);
  const running = p.status === "running" || p.status === "paused";

  return (
    <section className="card grid gap-4 p-5" aria-labelledby="play-head">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id="play-head" className="text-xl">
          Điều hành trận {tiebreak ? "– Câu hỏi phụ" : perTeam && p.current_part ? `– ${PART_LABELS[p.current_part as ContestPart]}` : ""}
        </h2>
        {running && !tiebreak && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => window.confirm("Kết thúc trận? Mọi câu đang mở sẽ đóng, không ai trả lời thêm được.") && void act(() => finishRoom(id), "Đã kết thúc trận.")}
          >
            <Flag className="size-5" aria-hidden /> Kết thúc trận
          </Button>
        )}
      </div>
      {p.paused && <Notice tone="warn">Phòng đang TẠM DỪNG – đồng hồ mọi máy đứng yên, không nhận câu trả lời.</Notice>}
      {msg && <Notice tone="info">{msg}</Notice>}

      {(perTeam || tiebreak) && running && p.part_state === "play" && (
        <div className="grid gap-3 rounded-2xl bg-cream/60 p-4">
          {p.round ? (
            <>
              <p className="font-bold">
                Câu {p.round.position}/{p.round.total}
                {p.round.attempt > 1 ? ` (làm lại lần ${p.round.attempt})` : ""}: {p.round.prompt}
              </p>
              <p className="tabular-nums">
                {phaseOf(p.round, roomNow)} · Đã trả lời {p.round.answered}/{p.round.active} {perTeam ? "đội" : "bạn"}
              </p>
              {tiebreak && <p className="text-sm text-muted">Chỉ các đội đang bằng hạng trả lời · không cộng điểm · đội trả lời đúng nhanh nhất xếp trên.</p>}
            </>
          ) : (
            <p className="font-bold">Chưa giao câu nào ở phần này.</p>
          )}
          <div className="flex flex-wrap gap-2">
            {tiebreak ? (
              <Button
                disabled={busy || p.paused || (p.round !== null && !p.round.closed)}
                onClick={() => void act(() => finishRoom(id), "Đã tính lại xếp hạng sau câu hỏi phụ.")}
              >
                <Flag className="size-5" aria-hidden /> Xong câu hỏi phụ – tính lại xếp hạng
              </Button>
            ) : (
            <Button disabled={busy || p.paused || (p.round !== null && !p.round.closed)} onClick={() => void act(async () => {
              const r = await teamNext(id);
              if (r.gate) setMsg(`Hết câu – chuyển sang cổng sẵn sàng ${PART_LABELS[r.gate as ContestPart]}: các đội chọn người thi + Sẵn sàng.`);
              if (r.done) setMsg("Đã hết câu của cả 4 phần – bấm “Kết thúc trận”.");
            })}>
              <FastForward className="size-5" aria-hidden /> {p.round ? "Câu tiếp" : "Giao câu đầu"}
            </Button>
            )}
            {p.round && !p.round.closed && (
              <>
                <button type="button" className={smallBtn} disabled={busy} onClick={() => void act(() => closeRound(id, p.round!.round_id))}>
                  <Square className="size-4" aria-hidden /> Đóng câu
                </button>
                <button
                  type="button"
                  className={smallBtn}
                  disabled={busy}
                  onClick={() => {
                    const reason = ask("Lý do cộng thêm 15 giây (bắt buộc):");
                    if (reason) void act(() => extendRound(id, p.round!.round_id, 15, reason), "Đã cộng 15 giây.");
                  }}
                >
                  <TimerReset className="size-4" aria-hidden /> +15 giây
                </button>
              </>
            )}
            {p.round && (
              <button
                type="button"
                className={smallBtn}
                disabled={busy}
                onClick={() => {
                  const reason = ask("Lý do cho làm lại câu này (bắt buộc – câu trả lời cũ bị huỷ):");
                  if (reason) void act(() => retryRound(id, p.round!.round_id, reason), "Đã cho làm lại câu.");
                }}
              >
                <RotateCcw className="size-4" aria-hidden /> Cho làm lại câu
              </button>
            )}
            {p.paused ? (
              <button type="button" className={smallBtn} disabled={busy} onClick={() => void act(() => resumeRoom(id), "Đã tiếp tục – thời gian các câu lùi đúng bằng lúc dừng.")}>
                <Play className="size-4" aria-hidden /> Tiếp tục
              </button>
            ) : (
              <button
                type="button"
                className={smallBtn}
                disabled={busy}
                onClick={() => {
                  const reason = ask("Lý do tạm dừng cả phòng (bắt buộc):");
                  if (reason) void act(() => pauseRoom(id, reason));
                }}
              >
                <Pause className="size-4" aria-hidden /> Tạm dừng cả phòng
              </button>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-1 pr-3">Đội</th>
              <th className="py-1 pr-3">Biệt danh</th>
              {!perTeam && <th className="py-1 pr-3">Phần</th>}
              <th className="py-1 pr-3">Tiến độ</th>
              <th className="py-1 pr-3">Điểm</th>
              {!perTeam && <th className="py-1">Thao tác</th>}
            </tr>
          </thead>
          <tbody>
            {p.seats.map((s) => {
              const t = teamOf(s.team_id);
              const st = t ? TEAM_STYLES[t.color] : null;
              const offline = !s.last_seen_at || now - Date.parse(s.last_seen_at) > 40000;
              return (
                <tr key={s.seat_id} className="border-t border-line">
                  <td className="py-2 pr-3">
                    {st && <span aria-hidden>{st.shape} </span>}
                    {t?.name}
                  </td>
                  <td className="py-2 pr-3">
                    {s.nickname} {offline && <span className="text-danger-ink">· mất kết nối</span>}
                  </td>
                  {!perTeam && <td className="py-2 pr-3">{s.part ? `P${s.part}` : "—"}</td>}
                  <td className="py-2 pr-3 tabular-nums">
                    {s.finished ? "Đã xong ✓" : `${s.answered}/${s.total}${s.current && !s.current.closed ? ` · đang câu ${s.current.position}` : ""}`}
                  </td>
                  <td className="py-2 pr-3 font-bold tabular-nums">{s.points}</td>
                  {!perTeam && (
                    <td className="py-2">
                      {s.current && running && (
                        <span className="flex flex-wrap gap-1">
                          {!s.current.closed && (
                            <button
                              type="button"
                              className={smallBtn}
                              disabled={busy}
                              onClick={() => {
                                const reason = ask("Lý do cộng thêm 15 giây (bắt buộc):");
                                if (reason) void act(() => extendRound(id, s.current!.round_id, 15, reason));
                              }}
                            >
                              +15 giây
                            </button>
                          )}
                          <button
                            type="button"
                            className={smallBtn}
                            disabled={busy}
                            onClick={() => {
                              const reason = ask(`Lý do cho ${s.nickname} làm lại câu ${s.current!.position} (bắt buộc):`);
                              if (reason) void act(() => retryRound(id, s.current!.round_id, reason));
                            }}
                          >
                            Làm lại câu
                          </button>
                        </span>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
