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
import { useTx, type Tx } from "@/i18n/tx";

function phaseOf(r: NonNullable<RoomPlay["round"]>, nowMs: number, tx: Tx): string {
  if (r.closed) return tx("Đã đóng");
  if (nowMs < Date.parse(r.read_at)) return tx("Chờ bắt đầu");
  if (nowMs < Date.parse(r.revealed_at)) return tx("Đọc đề – còn {n} giây", { n: Math.ceil((Date.parse(r.revealed_at) - nowMs) / 1000) });
  const left = Date.parse(r.deadline_at) - nowMs;
  return left > 0 ? tx("Trả lời – còn {n} giây", { n: Math.ceil(left / 1000) }) : left > -GRACE_MS ? tx("Ân hạn…") : tx("Hết giờ");
}

export function PlayPanel({ id, detail, onChanged }: { id: string; detail: RoomDetail; onChanged: () => Promise<void> }) {
  const tx = useTx("thiDauGv");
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
    const v = window.prompt(tx(q))?.trim();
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
          {tx("Điều hành trận")} {tiebreak ? tx("– Câu hỏi phụ") : perTeam && p.current_part ? `– ${tx(PART_LABELS[p.current_part as ContestPart])}` : ""}
        </h2>
        {running && !tiebreak && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() =>
              window.confirm(tx("Kết thúc trận? Mọi câu đang mở sẽ đóng, không ai trả lời thêm được.")) &&
              void act(() => finishRoom(id), tx("Đã kết thúc trận."))
            }
          >
            <Flag className="size-5" aria-hidden /> {tx("Kết thúc trận")}
          </Button>
        )}
      </div>
      {p.paused && <Notice tone="warn">{tx("Phòng đang TẠM DỪNG – đồng hồ mọi máy đứng yên, không nhận câu trả lời.")}</Notice>}
      {msg && <Notice tone="info">{tx(msg)}</Notice>}

      {(perTeam || tiebreak) && running && p.part_state === "play" && (
        <div className="grid gap-3 rounded-2xl bg-cream/60 p-4">
          {p.round ? (
            <>
              <p className="font-bold">
                {tx("Câu {n}/{total}", { n: p.round.position, total: p.round.total })}
                {p.round.attempt > 1 ? tx(" (làm lại lần {n})", { n: p.round.attempt }) : ""}: {p.round.prompt}
              </p>
              <p className="tabular-nums">
                {phaseOf(p.round, roomNow, tx)} ·{" "}
                {perTeam
                  ? tx("Đã trả lời {n}/{total} đội", { n: p.round.answered, total: p.round.active })
                  : tx("Đã trả lời {n}/{total} bạn", { n: p.round.answered, total: p.round.active })}
              </p>
              {tiebreak && (
                <p className="text-sm text-muted">{tx("Chỉ các đội đang bằng hạng trả lời · không cộng điểm · đội trả lời đúng nhanh nhất xếp trên.")}</p>
              )}
            </>
          ) : (
            <p className="font-bold">{tx("Chưa giao câu nào ở phần này.")}</p>
          )}
          <div className="flex flex-wrap gap-2">
            {tiebreak ? (
              <Button
                disabled={busy || p.paused || (p.round !== null && !p.round.closed)}
                onClick={() => void act(() => finishRoom(id), tx("Đã tính lại xếp hạng sau câu hỏi phụ."))}
              >
                <Flag className="size-5" aria-hidden /> {tx("Xong câu hỏi phụ – tính lại xếp hạng")}
              </Button>
            ) : (
              <Button
                disabled={busy || p.paused || (p.round !== null && !p.round.closed)}
                onClick={() =>
                  void act(async () => {
                    const r = await teamNext(id);
                    if (r.gate)
                      setMsg(
                        tx("Hết câu – chuyển sang cổng sẵn sàng {part}: các đội chọn người thi + Sẵn sàng.", { part: tx(PART_LABELS[r.gate as ContestPart]) }),
                      );
                    if (r.done) setMsg(tx("Đã hết câu của cả 4 phần – bấm “Kết thúc trận”."));
                  })
                }
              >
                <FastForward className="size-5" aria-hidden /> {p.round ? tx("Câu tiếp") : tx("Giao câu đầu")}
              </Button>
            )}
            {p.round && !p.round.closed && (
              <>
                <button type="button" className={smallBtn} disabled={busy} onClick={() => void act(() => closeRound(id, p.round!.round_id))}>
                  <Square className="size-4" aria-hidden /> {tx("Đóng câu")}
                </button>
                <button
                  type="button"
                  className={smallBtn}
                  disabled={busy}
                  onClick={() => {
                    const reason = ask("Lý do cộng thêm 15 giây (bắt buộc):");
                    if (reason) void act(() => extendRound(id, p.round!.round_id, 15, reason), tx("Đã cộng 15 giây."));
                  }}
                >
                  <TimerReset className="size-4" aria-hidden /> {tx("+15 giây")}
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
                  if (reason) void act(() => retryRound(id, p.round!.round_id, reason), tx("Đã cho làm lại câu."));
                }}
              >
                <RotateCcw className="size-4" aria-hidden /> {tx("Cho làm lại câu")}
              </button>
            )}
            {p.paused ? (
              <button
                type="button"
                className={smallBtn}
                disabled={busy}
                onClick={() => void act(() => resumeRoom(id), tx("Đã tiếp tục – thời gian các câu lùi đúng bằng lúc dừng."))}
              >
                <Play className="size-4" aria-hidden /> {tx("Tiếp tục")}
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
                <Pause className="size-4" aria-hidden /> {tx("Tạm dừng cả phòng")}
              </button>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="text-muted">
            <tr>
              <th className="py-1 pr-3">{tx("Đội")}</th>
              <th className="py-1 pr-3">{tx("Biệt danh")}</th>
              {!perTeam && <th className="py-1 pr-3">{tx("Phần")}</th>}
              <th className="py-1 pr-3">{tx("Tiến độ")}</th>
              <th className="py-1 pr-3">{tx("Điểm")}</th>
              {!perTeam && <th className="py-1">{tx("Thao tác")}</th>}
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
                    {s.nickname} {offline && <span className="text-danger-ink">{tx("· mất kết nối")}</span>}
                  </td>
                  {!perTeam && <td className="py-2 pr-3">{s.part ? `P${s.part}` : "—"}</td>}
                  <td className="py-2 pr-3 tabular-nums">
                    {s.finished
                      ? tx("Đã xong ✓")
                      : `${s.answered}/${s.total}${s.current && !s.current.closed ? tx(" · đang câu {n}", { n: s.current.position }) : ""}`}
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
                              {tx("+15 giây")}
                            </button>
                          )}
                          <button
                            type="button"
                            className={smallBtn}
                            disabled={busy}
                            onClick={() => {
                              const reason = ask(tx("Lý do cho {name} làm lại câu {n} (bắt buộc):", { name: s.nickname ?? "", n: s.current!.position }));
                              if (reason) void act(() => retryRound(id, s.current!.round_id, reason));
                            }}
                          >
                            {tx("Làm lại câu")}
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
