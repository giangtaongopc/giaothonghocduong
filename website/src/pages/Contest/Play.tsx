// Màn hình THI của học sinh (giai đoạn 5): câu hỏi theo pha đọc đề → trả lời → đóng (đáp án + điểm), đồng hồ theo giờ
// server (đứng yên khi phòng tạm dừng), gửi câu trả lời có khoá idempotency (mất mạng → gửi lại đúng khoá cũ, máy chủ chỉ
// ghi một dòng), tự hỏi lại trạng thái đúng lúc hiện đáp án / hết giờ. Đủ thiết bị: tự bấm "Câu tiếp".
// Giai đoạn 7: câu hỏi phụ (phần 0 – lượt chung cho các đội bằng hạng, không cộng điểm); kết thúc trận → bảng xếp hạng.

import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowRight, CircleCheck, Pause, Trophy } from "lucide-react";
import { Button, Notice } from "@/components/ui";
import { ANSWER_ERRORS, myStandings, nextQuestion, roundMediaUrls, sendAnswer, type MyState, type Standing } from "@/lib/contestRoomsApi";
import { ApiError } from "@/lib/api";
import { PART_LABELS, type ContestPart, type ContestResponse, type MediaRef } from "@/contest/types";
import { QuestionView, type SendState } from "@/contest/ui/QuestionView";
import { secondsUntil, serverNow } from "@/contest/clock";
import { GRACE_MS } from "@/contest/roundView";
import { errText } from "@/pages/Admin/contest/shared";
import { TEAM_STYLES } from "@/contest/teamStyles";
import { formatSeconds } from "@/contest/standings";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

const IDEM_PREFIX = "tdm.contest.idem.";
const URLS_KEY = "tdm.contest.media";

/** Khoá idempotency của một lượt: tạo một lần, giữ trong phiên (tải lại trang vẫn dùng đúng khoá). */
function idemFor(round: string): string {
  try {
    const k = IDEM_PREFIX + round;
    const v = sessionStorage.getItem(k);
    if (v) return v;
    const id = crypto.randomUUID();
    sessionStorage.setItem(k, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

/** Đường dẫn hình của lượt: dùng lại đường dẫn đã tải trước lúc "Sẵn sàng" (trúng cache), thiếu thì xin thêm. */
function useRoundMedia(st: MyState, device: string): (m: MediaRef) => string | undefined {
  const [urls, setUrls] = useState<Record<string, string>>(() => {
    try {
      const saved = JSON.parse(sessionStorage.getItem(URLS_KEY) ?? "{}") as Record<string, { url: string; at: number }>;
      // Đường dẫn ký có hạn 15 phút – dùng lại trong 13 phút
      return Object.fromEntries(
        Object.entries(saved)
          .filter(([, v]) => Date.now() - v.at < 13 * 60 * 1000)
          .map(([k, v]) => [k, v.url]),
      );
    } catch {
      return {};
    }
  });
  const round = st.round;
  const need = [round?.media, ...(round?.tiles ?? []).map((t) => t.media), round?.full_image]
    .filter((m): m is MediaRef => !!m && m.storage === "r2" && !!m.id && !urls[m.id!])
    .map((m) => m.id!)
    .join(",");
  useEffect(() => {
    if (!need || !round) return;
    let alive = true;
    roundMediaUrls(round.round_id, device)
      .then((u) => {
        if (!alive) return;
        setUrls((x) => ({ ...x, ...u }));
        try {
          const saved = JSON.parse(sessionStorage.getItem(URLS_KEY) ?? "{}") as Record<string, { url: string; at: number }>;
          for (const [k, v] of Object.entries(u)) saved[k] = { url: v, at: Date.now() };
          sessionStorage.setItem(URLS_KEY, JSON.stringify(saved));
        } catch {
          /* bỏ qua */
        }
      })
      .catch(() => undefined);
    return () => {
      alive = false;
    };
  }, [need, round, device]);
  return useCallback((m: MediaRef) => (m.storage === "bundle" ? `/${m.path}` : m.id ? urls[m.id] : undefined), [urls]);
}

export function Play({ st, reload, device }: { st: MyState; reload: () => Promise<void>; device: string }) {
  const tx = useTx("thiDau");
  const room = st.room!;
  const round = st.round ?? null;
  const perTeam = room.mode === "per_team";
  const tiebreak = room.current_part === 0;
  // Lượt chung do thầy cô giao: phòng ít thiết bị, hoặc câu hỏi phụ ở mọi loại phòng
  const shared = perTeam || tiebreak;
  const [now, setNow] = useState(serverNow);
  const [sendState, setSendState] = useState<SendState>("idle");
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const mediaUrl = useRoundMedia(st, device);
  const autoNext = useRef<string | null>(null);

  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 200);
    return () => window.clearInterval(t);
  }, []);
  // Đổi lượt → bỏ trạng thái gửi cũ
  useEffect(() => {
    setSendState("idle");
    setMsg(null);
  }, [round?.round_id]);

  // Hỏi lại trạng thái đúng lúc hiện 4 khối đáp án và lúc hết giờ (+ ân hạn) – theo giờ server
  useEffect(() => {
    if (!round || room.paused || round.phase === "closed" || round.phase === "voided") return;
    const target = round.phase === "reading" ? Date.parse(round.revealed_at) + 150 : Date.parse(round.deadline_at) + GRACE_MS + 300;
    const t = window.setTimeout(() => void reload(), Math.max(200, target - serverNow()));
    return () => window.clearTimeout(t);
  }, [round, room.paused, reload]);

  // Đủ thiết bị: tới giờ bắt đầu mà chưa có câu → tự lấy câu 1
  const startLeft = secondsUntil(room.start_at, now);
  useEffect(() => {
    if (shared || round || st.me?.finished || st.me?.skipped || startLeft > 0 || room.status !== "running") return;
    if (autoNext.current === room.id) return;
    autoNext.current = room.id;
    void nextQuestion(room.id, device)
      .then(() => reload())
      .catch((e) => setMsg(errText(e)));
  }, [shared, round, st.me?.finished, st.me?.skipped, startLeft, room.status, room.id, device, reload]);

  async function onAnswer(response: ContestResponse) {
    if (!round || sendState !== "idle") return;
    setSendState("sending");
    setMsg(null);
    const idem = idemFor(round.round_id);
    // Mất mạng: gửi lại tối đa 4 lần với ĐÚNG khoá cũ (máy chủ chỉ ghi một dòng)
    for (let attempt = 0; attempt < 4; attempt++) {
      try {
        const r = await sendAnswer(round.round_id, device, idem, response);
        if (r.ok) {
          setSendState("sent");
          await reload();
          return;
        }
        setSendState("idle");
        setMsg(r.error ? ANSWER_ERRORS[r.error] : "Chưa gửi được.");
        await reload();
        return;
      } catch (e) {
        if (e instanceof ApiError && e.code !== "contest_failed") {
          setSendState("idle");
          setMsg(e.message);
          return;
        }
        await new Promise((ok) => setTimeout(ok, 600 * (attempt + 1)));
      }
    }
    setSendState("idle");
    setMsg("Mất kết nối – kiểm tra mạng rồi bấm lại (câu trả lời không bị ghi trùng).");
  }

  async function next() {
    setBusy(true);
    setMsg(null);
    try {
      await nextQuestion(room.id, device);
      await reload();
    } catch (e) {
      setMsg(errText(e));
    } finally {
      setBusy(false);
    }
  }

  const part = (perTeam ? room.current_part : st.me?.part) as ContestPart | null | undefined;
  const header = (
    <div className="flex flex-wrap items-center justify-between gap-2 text-sm font-bold">
      <span>
        {st.team?.name} · {st.me?.nickname}
        {tiebreak ? " · " + tx("Câu hỏi phụ") : part ? ` · ${tx(PART_LABELS[part])}` : ""}
      </span>
      <span className="tabular-nums">
        {tiebreak
          ? tx("Không cộng điểm – đội đúng nhanh nhất xếp trên")
          : tx("Câu {a}/{b} · Điểm {d}", {
              a: Math.min((st.progress?.done ?? 0) + (round && round.phase !== "closed" ? 1 : 0), st.progress?.total ?? 0),
              b: st.progress?.total ?? 0,
              d: st.score?.me ?? 0,
            })}
      </span>
    </div>
  );

  if (room.status === "finished") return <Finished st={st} device={device} />;
  if (st.me?.skipped) {
    return (
      <Notice tone="info">
        {tiebreak
          ? tx("Đang có câu hỏi phụ cho các đội bằng hạng – đội bạn không cần trả lời.")
          : perTeam
            ? tx("Thầy cô đã bỏ qua đội bạn ở phần này.")
            : tx("Thầy cô đã bỏ qua bạn ở phần này.")}
      </Notice>
    );
  }
  if (startLeft > 0 && !round) {
    return (
      <section className="card grid place-items-center gap-3 p-8 text-center">
        {header}
        <p className="text-lg font-bold">{perTeam && part ? tx("{phan} bắt đầu sau", { phan: tx(PART_LABELS[part]) }) : tx("Trận đấu bắt đầu sau")}</p>
        <p className="text-8xl font-black tabular-nums motion-safe:animate-pulse" aria-live="assertive">
          {startLeft}
        </p>
      </section>
    );
  }
  if (!shared && st.me?.finished) {
    return (
      <section className="card grid place-items-center gap-3 p-8 text-center">
        <CircleCheck className="size-12 text-safe-ink" aria-hidden />
        <p className="text-2xl font-black">{tx("Bạn đã hoàn thành phần thi – chờ kết quả")}</p>
        <p>
          <Rich text={tx("Điểm phần của bạn: <b>{n}</b>. Giờ bạn có thể sang cổ vũ, hỗ trợ đồng đội.", { n: st.score?.me ?? 0 })} />
        </p>
      </section>
    );
  }

  return (
    <div className="grid gap-3">
      {header}
      {room.paused && (
        <p className="flex items-center justify-center gap-2 rounded-2xl bg-primary p-3 font-black" role="status">
          <Pause className="size-5" aria-hidden /> {tx("Thầy cô đã TẠM DỪNG – đồng hồ đứng yên")}
        </p>
      )}
      {round ? (
        <QuestionView
          key={`${round.round_id}-${round.attempt}`}
          view={round}
          nowMs={room.paused && st.room_now ? Date.parse(st.room_now) : now}
          mediaUrl={mediaUrl}
          watermark={st.me?.nickname}
          sendState={sendState}
          onAnswer={room.paused ? undefined : (r) => void onAnswer(r)}
        />
      ) : (
        <p className="card p-6 text-center text-lg font-bold">{shared ? tx("Chờ thầy cô giao câu hỏi…") : tx("Đang lấy câu hỏi…")}</p>
      )}
      {msg && <Notice tone="warn">{tx(msg)}</Notice>}
      {!shared && round?.phase === "closed" && (
        <Button size="lg" onClick={() => void next()} loading={busy}>
          {tx("Câu tiếp")} <ArrowRight className="size-5" aria-hidden />
        </Button>
      )}
      {shared && round?.phase === "closed" && <p className="text-center font-bold text-muted">{tx("Chờ thầy cô sang câu tiếp…")}</p>}
    </div>
  );
}

/** Kết thúc trận: điểm của mình + bảng xếp hạng đội (không thông tin cá nhân). */
function Finished({ st, device }: { st: MyState; device: string }) {
  const tx = useTx("thiDau");
  const [rows, setRows] = useState<Standing[] | null>(null);
  const [finalized, setFinalized] = useState(false);
  const roomId = st.room!.id;
  useEffect(() => {
    let alive = true;
    const load = () =>
      myStandings(roomId, device)
        .then((x) => {
          if (!alive) return;
          setRows(x.standings);
          setFinalized(x.finalized);
        })
        .catch(() => undefined);
    void load();
    // Thầy cô còn có thể mở câu hỏi phụ / chốt kết quả – hỏi lại thưa
    const t = window.setInterval(() => void load(), 10_000);
    return () => {
      alive = false;
      window.clearInterval(t);
    };
  }, [roomId, device]);
  return (
    <section className="card grid gap-4 p-6 text-center">
      <div className="grid place-items-center gap-2">
        <Trophy className="size-12" aria-hidden />
        <p className="text-2xl font-black">{tx("Trận đấu đã kết thúc")}</p>
        <p>
          <Rich text={tx("Điểm của bạn: <b>{a}</b> · Điểm đội: <b>{b}</b>", { a: st.score?.me ?? 0, b: st.score?.team ?? 0 })} />
        </p>
        <p className="text-sm font-bold text-muted">{finalized ? tx("Kết quả đã xác nhận.") : tx("Kết quả tạm – chờ thầy cô xác nhận.")}</p>
      </div>
      {rows && rows.length > 0 && (
        <ol className="grid gap-2 text-left">
          {rows.map((r) => {
            const c = TEAM_STYLES[r.color];
            const mine = r.team_id === st.team?.id;
            return (
              <li key={r.team_id} className={`flex items-center gap-3 rounded-2xl px-4 py-3 ${c.chip} ${mine ? "ring-4 ring-ink ring-offset-2" : ""}`}>
                <span className="w-10 text-2xl font-black tabular-nums">{r.rank}</span>
                <span className="min-w-0 flex-1 truncate text-lg font-black">
                  <span aria-hidden>{c.shape}</span> {r.name}
                  {mine && <span className="sr-only"> {tx("(đội bạn)")}</span>}
                </span>
                <span className="text-right">
                  <b className="block text-2xl tabular-nums">{r.points}</b>
                  <span className="text-xs font-bold tabular-nums">{formatSeconds(r.time_ms)}</span>
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
