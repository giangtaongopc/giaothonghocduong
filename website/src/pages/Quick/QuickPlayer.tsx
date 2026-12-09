// /choi-nhanh/p/:id – màn hình ĐIỆN THOẠI người chơi: phòng chờ (tên mọi người theo thời gian thực) → đếm ngược → 4 khối
// màu (kèm hình cho bạn mù màu) → kết quả câu + hạng → bục cuối trận. Rớt mạng / tải lại: vé trên máy → vào lại ngay.
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { CircleCheck, Hourglass, Users } from "lucide-react";
import { Container, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { ANSWER_ERRORS, loadTicket, playerState, roomAnswer, roomPing, type PlayerState } from "@/lib/quickApi";
import { QuestionView, type SendState } from "@/contest/ui/QuestionView";
import { useServerClock } from "@/contest/clock";
import type { ContestResponse } from "@/contest/types";
import { idemFor, useNow, useQuickLive, useQuickMediaUrl, useRoundTimers } from "@/quick/hooks";
import { modeTitle } from "@/quick/modes";
import { Podium } from "@/quick/Podium";
import { SaveNotice } from "@/quick/SaveNotice";
import { RoadProgress } from "@/components/fx/RoadProgress";
import { ServerCountdown } from "@/components/fx/ServerCountdown";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

export default function QuickPlayer() {
  const { id = "" } = useParams();
  const [ticket] = useState(() => loadTicket("player", id));
  const [st, setSt] = useState<PlayerState | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const [send, setSend] = useState<SendState>("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const now = useNow();
  const tx = useTx("choiNhanh");
  useServerClock();

  const reload = useCallback(async () => {
    if (!ticket) return;
    try {
      setSt(await playerState(id, ticket));
    } catch (e) {
      if (e instanceof ApiError && (e.code === "quick_kicked" || e.code === "not allowed")) setGone(e.message);
    }
  }, [id, ticket]);
  useEffect(() => {
    void reload();
  }, [reload]);
  useQuickLive(st?.room.channel ?? null, () => void reload(), st?.room.status === "lobby" ? 4000 : 6000);
  useRoundTimers(st?.round, () => void reload());
  useEffect(() => {
    if (!ticket) return;
    const t = window.setInterval(() => void roomPing(id, ticket).catch(() => undefined), 15000);
    return () => window.clearInterval(t);
  }, [id, ticket]);
  useEffect(() => {
    setSend("idle");
    setMsg(null);
  }, [st?.round?.round_id]);
  const mediaUrl = useQuickMediaUrl("player", id, ticket, st?.round);

  async function answer(r: ContestResponse) {
    if (!st?.round || !ticket || send !== "idle") return;
    setSend("sending");
    const idem = idemFor(st.round.round_id);
    for (let k = 0; k < 4; k++) {
      try {
        const res = await roomAnswer(id, ticket, st.round.round_id, idem, r);
        if (!res.ok) {
          setSend("idle");
          setMsg(res.error ? ANSWER_ERRORS[res.error] : "Chưa gửi được.");
        } else setSend("sent");
        void reload();
        return;
      } catch {
        await new Promise((ok) => setTimeout(ok, 600 * (k + 1)));
      }
    }
    setSend("idle");
    setMsg("Mất kết nối – kiểm tra mạng rồi bấm lại (không bị ghi trùng).");
  }

  if (!ticket || gone) {
    return (
      <Container className="max-w-md py-10">
        <Notice tone="warn" title={gone ? tx(gone) : tx("Bạn chưa vào phòng này trên máy này")}>
          <Rich
            text={tx("<l>Về Chơi nhanh</l> để nhập mã phòng.")}
            tags={{
              l: (c) => (
                <Link to="/choi-nhanh" className="font-bold underline underline-offset-4">
                  {c}
                </Link>
              ),
            }}
          />
        </Notice>
      </Container>
    );
  }
  if (!st) return <Spinner />;

  const r = st.round;
  const head = (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
      <span>
        {st.me.nickname} · {tx(modeTitle(st.room.mode))}
      </span>
      <span className="tabular-nums">
        {tx("{p} điểm", { p: st.me.score })}
        {st.me.rank ? ` · ${tx("hạng {n}", { n: st.me.rank })}` : ""}
      </span>
    </div>
  );
  const road = st.room.status !== "lobby" && (
    <RoadProgress current={Math.max(1, st.room.current_idx)} total={st.room.total} done={st.room.status === "finished"} />
  );

  if (st.room.status === "lobby") {
    return (
      <Container className="grid max-w-md gap-4 py-6">
        {head}
        <SaveNotice compact />
        <section className="card grid gap-3 p-6 text-center">
          <CircleCheck className="mx-auto size-10 text-safe-ink" aria-hidden />
          <p className="text-xl font-black">{tx("Đã vào phòng!")}</p>
          <p className="text-muted">{tx("Chờ chủ phòng bắt đầu…")}</p>
        </section>
        <section className="card p-4" aria-label={tx("Người trong phòng")}>
          <p className="mb-2 flex items-center gap-2 font-bold">
            <Users className="size-5" aria-hidden /> {tx("{n} người trong phòng", { n: st.lobby.length })}
          </p>
          <ul className="flex flex-wrap gap-2">
            {st.lobby.map((n) => (
              <li key={n} className={`rounded-full px-3 py-1 text-sm font-bold ${n === st.me.nickname ? "bg-primary" : "bg-cream"}`}>
                {n}
              </li>
            ))}
          </ul>
        </section>
      </Container>
    );
  }

  if (st.room.status === "finished") {
    return (
      <Container className="grid max-w-xl gap-4 py-6">
        {head}
        <h1 className="text-center text-3xl">{tx("Kết thúc!")}</h1>
        {st.ranking && <Podium rows={st.ranking} me={st.me.nickname} />}
        <p className="text-center text-lg">
          <Rich text={tx("Bạn đứng hạng <b>{n}</b> với <b>{p}</b> điểm.", { n: st.me.rank ?? "–", p: st.me.score })} />
        </p>
        {st.saved?.logged_in && st.saved.can_save && (
          <Notice tone="safe">
            {tx("Đã lưu {p} điểm xếp hạng.", { p: st.saved.points ?? 0 })}
            {st.saved.cap_reached ? ` ${tx("Hôm nay bạn đã chạm trần điểm xếp hạng của ngày.")}` : ""}
          </Notice>
        )}
        <SaveNotice />
        <Link to="/choi-nhanh" className="text-center font-bold underline underline-offset-4">
          {tx("Chơi tiếp")}
        </Link>
      </Container>
    );
  }

  const counting = r && now < Date.parse(r.read_at);
  return (
    <Container className="grid max-w-3xl gap-3 py-4">
      {head}
      {road}
      {r && counting ? (
        <ServerCountdown untilMs={Date.parse(r.read_at)} nowMs={now} caption={tx("Câu hỏi sắp hiện…")} />
      ) : !r ? (
        <section className="card grid place-items-center gap-2 p-8 text-center">
          <Hourglass className="size-10" aria-hidden />
          <p className="text-lg font-bold">{tx("Chờ chủ phòng…")}</p>
        </section>
      ) : (
        <QuestionView key={r.round_id} view={r} nowMs={now} mediaUrl={mediaUrl} watermark={st.me.nickname} sendState={send} onAnswer={(x) => void answer(x)} />
      )}
      {msg && <Notice tone="warn">{tx(msg)}</Notice>}
      {r?.phase === "closed" && (
        <div className="grid gap-2">
          {st.ranking && (
            <ol className="card grid gap-1 p-4" aria-label={tx("Bảng xếp hạng tạm")}>
              {st.ranking.slice(0, 5).map((x) => (
                <li key={`${x.rank}-${x.nickname}`} className={`flex justify-between ${x.nickname === st.me.nickname ? "font-black" : ""}`}>
                  <span>
                    {x.rank}. {x.nickname}
                  </span>
                  <span className="tabular-nums">{x.score}</span>
                </li>
              ))}
            </ol>
          )}
          <p className="text-center font-bold text-muted">{tx("Chờ chủ phòng sang câu tiếp…")}</p>
        </div>
      )}
    </Container>
  );
}
