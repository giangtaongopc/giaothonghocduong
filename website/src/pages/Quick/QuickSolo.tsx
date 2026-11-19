// /choi-nhanh/mot-minh/:id – chơi một mình: đọc đề → 4 khối đáp án → đáp án + giải thích + căn cứ → "Câu tiếp".
// Tải lại / rớt mạng: vé trên máy → về đúng câu, đúng thời gian còn lại (giờ máy chủ). Hết câu → tổng kết.
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowRight, CircleCheck, CircleX, RotateCcw, Trophy } from "lucide-react";
import { Button, Container, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { ANSWER_ERRORS, loadTicket, soloAnswer, soloNext, soloState, type SoloState } from "@/lib/quickApi";
import { QuestionView, type SendState } from "@/contest/ui/QuestionView";
import { useServerClock } from "@/contest/clock";
import type { ContestResponse } from "@/contest/types";
import { idemFor, useNow, useQuickMediaUrl, useRoundTimers } from "@/quick/hooks";
import { modeTitle } from "@/quick/modes";
import { SaveNotice } from "@/quick/SaveNotice";
import { RoadProgress } from "@/components/fx/RoadProgress";
import { ServerCountdown } from "@/components/fx/ServerCountdown";

export default function QuickSolo() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const [ticket] = useState(() => loadTicket("solo", id));
  const [st, setSt] = useState<SoloState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [send, setSend] = useState<SendState>("idle");
  const [busy, setBusy] = useState(false);
  const now = useNow();
  useServerClock();

  const reload = useCallback(async () => {
    if (!ticket) return;
    try {
      setSt(await soloState(id, ticket));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa tải được lượt chơi.");
    }
  }, [id, ticket]);

  // Vào trang: chưa có câu nào mở → lấy câu 1
  useEffect(() => {
    if (!ticket) return;
    soloState(id, ticket)
      .then((s) => (s.round || s.session.finished ? s : soloNext(id, ticket)))
      .then(setSt)
      .catch((e) => setError(e instanceof ApiError ? e.message : "Chưa tải được lượt chơi."));
  }, [id, ticket]);
  useRoundTimers(st?.round, () => void reload());
  useEffect(() => {
    setSend("idle");
    setMsg(null);
  }, [st?.round?.round_id]);
  const mediaUrl = useQuickMediaUrl("solo", id, ticket, st?.round);

  async function answer(r: ContestResponse) {
    if (!st?.round || !ticket || send !== "idle") return;
    setSend("sending");
    const idem = idemFor(st.round.round_id);
    for (let k = 0; k < 4; k++) {
      try {
        const res = await soloAnswer(id, ticket, st.round.item_id, idem, r);
        if (res.state) setSt(res.state);
        if (!res.ok) {
          setSend("idle");
          setMsg(res.error ? ANSWER_ERRORS[res.error] : "Chưa gửi được.");
          if (res.error === "too_late") void reload();
        } else setSend("sent");
        return;
      } catch {
        await new Promise((ok) => setTimeout(ok, 600 * (k + 1)));
      }
    }
    setSend("idle");
    setMsg("Mất kết nối – kiểm tra mạng rồi bấm lại (câu trả lời không bị ghi trùng).");
  }

  async function next() {
    if (!ticket) return;
    setBusy(true);
    try {
      setSt(await soloNext(id, ticket));
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : "Chưa sang câu tiếp được.");
    } finally {
      setBusy(false);
    }
  }

  if (!ticket) {
    return (
      <Container className="max-w-xl py-10">
        <Notice tone="warn" title="Không tìm thấy lượt chơi trên máy này">
          Lượt chơi gắn với trình duyệt đã bắt đầu nó.{" "}
          <Link to="/choi-nhanh" className="font-bold underline underline-offset-4">
            Chơi lượt mới
          </Link>
        </Notice>
      </Container>
    );
  }
  if (error) return <Container className="max-w-xl py-10"><Notice tone="warn">{error}</Notice></Container>;
  if (!st) return <Spinner />;

  const s = st.session;
  if (s.finished) {
    return (
      <Container className="grid max-w-2xl gap-5 py-8">
        <section className="card grid place-items-center gap-2 p-6 text-center">
          <Trophy className="size-12" aria-hidden />
          <h1 className="text-3xl">Hoàn thành!</h1>
          <p className="text-lg">
            {modeTitle(s.mode)} · đúng <b>{s.correct}/{s.total}</b> câu · <b>{s.score}</b> điểm
          </p>
          {st.saved.logged_in && st.saved.can_save && (
            <Notice tone="safe">
              Đã lưu {st.saved.points ?? 0} điểm xếp hạng.{st.saved.cap_reached ? " Hôm nay bạn đã chạm trần điểm xếp hạng của ngày – mai chơi tiếp nhé!" : ""}
            </Notice>
          )}
        </section>
        <SaveNotice />
        <ol className="card grid gap-2 p-5">
          {(st.summary ?? []).map((x) => (
            <li key={x.idx} className="flex items-start gap-3 border-b border-line pb-2 last:border-0">
              {x.is_correct ? <CircleCheck className="mt-0.5 size-5 shrink-0 text-safe-ink" aria-label="Đúng" /> : <CircleX className="mt-0.5 size-5 shrink-0 text-danger-ink" aria-label="Sai" />}
              <span className="flex-1">
                <span className="text-sm text-muted">Câu {x.idx}{x.answered ? "" : " · không kịp trả lời"}</span>
                <span className="block">{x.prompt}</span>
              </span>
              <b className="tabular-nums">{x.points}</b>
            </li>
          ))}
        </ol>
        <div className="grid gap-3 sm:grid-cols-2">
          <Button size="lg" onClick={() => navigate("/choi-nhanh")}>
            <RotateCcw className="size-5" aria-hidden /> Chơi lượt mới
          </Button>
          <Button size="lg" variant="secondary" onClick={() => navigate("/kien-thuc")}>
            Ôn kiến thức
          </Button>
        </div>
      </Container>
    );
  }

  const r = st.round;
  const counting = r && now < Date.parse(r.read_at);
  return (
    <Container className="grid max-w-3xl gap-3 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
        <span>{modeTitle(s.mode)} · một mình</span>
        <span className="tabular-nums">{s.score} điểm</span>
      </div>
      <RoadProgress current={r?.position ?? 1} total={s.total} />
      <SaveNotice compact />
      {!r || counting ? (
        r ? (
          <ServerCountdown untilMs={Date.parse(r.read_at)} nowMs={now} />
        ) : (
          <p className="card p-6 text-center text-lg font-bold">Chuẩn bị…</p>
        )
      ) : (
        <QuestionView key={r.round_id} view={r} nowMs={now} mediaUrl={mediaUrl} sendState={send} onAnswer={(x) => void answer(x)} readAloud />
      )}
      {msg && <Notice tone="warn">{msg}</Notice>}
      {r?.phase === "closed" && (
        <Button size="lg" onClick={() => void next()} loading={busy}>
          {r.position >= s.total ? "Xem kết quả" : "Câu tiếp"} <ArrowRight className="size-5" aria-hidden />
        </Button>
      )}
    </Container>
  );
}
