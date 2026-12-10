// /choi-nhanh/phong/:id – MÀN HÌNH CHÍNH của chủ phòng (nên mở trên máy chiếu): mã 6 số + QR + link mời ngắn (Sao chép /
// Ẩn mã – như quiz.com), người vào theo thời gian thực (bấm tên để mời ra), khoá phòng, "Tham gia trên máy này" (chủ phòng
// cũng là người chơi: tự đặt biệt danh hoặc dùng tên trong hồ sơ), Bắt đầu (tự khoá) → câu chung lớn + đồng hồ + số người
// đã trả lời (chủ phòng đã tham gia thì bấm trả lời ngay trên màn hình này) → đáp án + số người chọn từng phương án + top 5
// → Câu tiếp → bục 1–2–3. Chủ phòng không cần đăng nhập ("vé chủ phòng" trên máy này).
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Check, Copy, Expand, Eye, EyeOff, FastForward, Flag, Lock, LockOpen, Minimize, Play, Square, UserPlus, Users, X } from "lucide-react";
import QRCode from "qrcode";
import { Button, Container, Notice, Spinner } from "@/components/ui";
import { ApiError } from "@/lib/api";
import {
  ANSWER_ERRORS,
  hostState,
  loadTicket,
  playerState,
  roomAnswer,
  roomClose,
  roomKick,
  roomLock,
  roomNext,
  roomStart,
  type HostState,
  type PlayerState,
} from "@/lib/quickApi";
import { QuestionView, BlockShape, OptionPicture, type SendState } from "@/contest/ui/QuestionView";
import { useServerClock } from "@/contest/clock";
import type { ContestResponse, OptionItem } from "@/contest/types";
import { idemFor, useNow, useQuickLive, useQuickMediaUrl, useRoundTimers } from "@/quick/hooks";
import { modeTitle } from "@/quick/modes";
import { Podium } from "@/quick/Podium";
import { JoinForm } from "@/quick/JoinForm";
import { ServerCountdown } from "@/components/fx/ServerCountdown";
import { Music } from "@/components/fx/Music";
import { useTx } from "@/i18n/tx";
import { useQuickText } from "@/contest/ui/quickText";

const BAR = ["bg-[#c62828]", "bg-[#1565c0]", "bg-primary", "bg-[#2e7d32]"];
const MEDAL = ["🥇", "🥈", "🥉"];

/** Nút toàn màn hình cho máy chiếu (trình duyệt không hỗ trợ thì ẩn). */
function FullscreenButton() {
  const [on, setOn] = useState(() => typeof document !== "undefined" && !!document.fullscreenElement);
  const tx = useTx("choiNhanh");
  useEffect(() => {
    const f = () => setOn(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", f);
    return () => document.removeEventListener("fullscreenchange", f);
  }, []);
  if (typeof document === "undefined" || !document.fullscreenEnabled) return null;
  return (
    <button
      type="button"
      onClick={() => void (on ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => undefined)}
      className="inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 border-line bg-white px-3 text-sm font-bold hover:bg-cream"
    >
      {on ? <Minimize className="size-4" aria-hidden /> : <Expand className="size-4" aria-hidden />} {on ? tx("Thoát toàn màn hình") : tx("Toàn màn hình")}
    </button>
  );
}

export default function QuickHost() {
  const { id = "" } = useParams();
  const [ticket] = useState(() => loadTicket("host", id));
  const tx = useTx("choiNhanh");
  const qt = useQuickText();
  // Chủ phòng tham gia chơi trên chính máy này (vé người chơi riêng)
  const [pTicket, setPTicket] = useState(() => loadTicket("player", id));
  const [st, setSt] = useState<HostState | null>(null);
  const [me, setMe] = useState<PlayerState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [hideCode, setHideCode] = useState(false);
  const [copied, setCopied] = useState(false);
  const [joining, setJoining] = useState(false);
  const [send, setSend] = useState<SendState>("idle");
  const now = useNow();
  useServerClock();

  const reload = useCallback(async () => {
    if (!ticket) return;
    try {
      const [h, p] = await Promise.all([hostState(id, ticket), pTicket ? playerState(id, pTicket).catch(() => null) : Promise.resolve(null)]);
      setSt(h);
      setMe(p);
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Chưa tải được phòng.");
    }
  }, [id, ticket, pTicket]);
  useEffect(() => {
    void reload();
  }, [reload]);
  const answering = st?.room.status === "running" && st.round?.phase !== "closed";
  // Đang trả lời: hỏi lại thường hơn để thấy số người đã trả lời (máy chủ không phát tin cho từng câu trả lời)
  useQuickLive(st?.room.channel ?? null, () => void reload(), answering ? 1500 : 4000);
  useRoundTimers(st?.round, () => void reload());
  useEffect(() => setSend("idle"), [st?.round?.round_id]);
  const mediaUrl = useQuickMediaUrl("host", id, ticket, st?.round);

  const joinUrl = st ? `${window.location.origin}/vao/${st.room.code}` : "";
  useEffect(() => {
    if (!joinUrl) return;
    void QRCode.toDataURL(joinUrl, { margin: 1, width: 360, color: { dark: "#1F2A44", light: "#FFFFFF" } }).then(setQr);
  }, [joinUrl]);

  async function act(fn: () => Promise<unknown>) {
    if (!ticket) return;
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      await reload();
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : "Chưa thực hiện được.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt(tx("Chép link mời này:"), joinUrl);
    }
  }

  async function answer(r: ContestResponse) {
    const round = me?.round;
    if (!round || !pTicket || send !== "idle") return;
    setSend("sending");
    const idem = idemFor(round.round_id);
    for (let k = 0; k < 4; k++) {
      try {
        const res = await roomAnswer(id, pTicket, round.round_id, idem, r);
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

  if (!ticket) {
    return (
      <Container className="max-w-xl py-10">
        <Notice tone="warn" title={tx("Máy này không phải máy tạo phòng")}>
          {tx("Màn hình chính chỉ mở được trên trình duyệt đã tạo phòng. Muốn chơi thì vào bằng mã phòng.")}{" "}
          <Link to="/choi-nhanh" className="font-bold underline underline-offset-4">
            {tx("Về Chơi nhanh")}
          </Link>
        </Notice>
      </Container>
    );
  }
  if (error)
    return (
      <Container className="max-w-xl py-10">
        <Notice tone="warn">{tx(error)}</Notice>
      </Container>
    );
  if (!st) return <Spinner />;

  const room = st.room;
  const r = st.round;

  // ---------------- Phòng chờ ----------------
  if (room.status === "lobby") {
    return (
      <Container className="grid gap-6 py-6 lg:grid-cols-[1fr_1fr]">
        <Music slot="quick.lobby" />
        <section className="card grid place-items-center gap-3 p-6 text-center">
          <p className="font-bold text-muted">{tx("Vào giaothonghocduong.com → Chơi nhanh → nhập mã")}</p>
          <p
            className="font-mono text-6xl font-black tracking-[0.2em] sm:text-7xl"
            aria-label={hideCode ? tx("Mã phòng đang ẩn") : tx("Mã phòng {ma}", { ma: room.code.split("").join(" ") })}
          >
            {hideCode ? "••••••" : room.code}
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            <button
              type="button"
              onClick={() => void copyLink()}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-4 font-bold hover:bg-primary-soft"
            >
              {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}{" "}
              {copied ? tx("Đã chép link") : tx("Sao chép link mời")}
            </button>
            <button
              type="button"
              onClick={() => setHideCode((h) => !h)}
              className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cream px-4 font-bold hover:bg-primary-soft"
            >
              {hideCode ? <Eye className="size-4" aria-hidden /> : <EyeOff className="size-4" aria-hidden />} {hideCode ? tx("Hiện mã") : tx("Ẩn mã")}
            </button>
          </div>
          {qr && !hideCode && <img src={qr} alt={tx("Mã QR vào phòng")} className="size-56 rounded-2xl" />}
          {!hideCode && <p className="break-all text-sm font-bold">{joinUrl.replace(/^https?:\/\//, "")}</p>}
          <p className="text-sm text-muted">
            {tx(modeTitle(room.mode))} · {tx("{n} câu", { n: room.total })}
          </p>
        </section>
        <section className="card grid content-start gap-4 p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="flex items-center gap-2 text-2xl">
              <Users className="size-6" aria-hidden /> {tx("{n} người", { n: st.players.length })}
            </h1>
            <Button variant="secondary" disabled={busy} onClick={() => void act(() => roomLock(id, ticket, !room.locked))}>
              {room.locked ? <LockOpen className="size-5" aria-hidden /> : <Lock className="size-5" aria-hidden />}
              {room.locked ? tx("Mở khoá phòng") : tx("Khoá phòng")}
            </Button>
          </div>
          {room.locked && <Notice tone="info">{tx("Phòng đang khoá – người mới không vào được (người đã vào vẫn vào lại được).")}</Notice>}
          <ul className="flex flex-wrap gap-2" aria-label={tx("Người trong phòng – bấm để mời ra")}>
            {st.players.length === 0 && <li className="text-muted">{tx("Chưa có ai vào…")}</li>}
            {st.players.map((p) => {
              const mine = p.id === me?.me.id;
              return (
                <li key={p.id}>
                  {mine ? (
                    <span className="inline-flex min-h-11 items-center rounded-full bg-primary px-4 font-bold">
                      {p.nickname} ({tx("bạn")})
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        window.confirm(tx("Mời “{ten}” ra khỏi phòng? Máy đó sẽ không vào lại được phòng này.", { ten: p.nickname })) &&
                        void act(() => roomKick(id, ticket, p.id))
                      }
                      className="inline-flex min-h-11 items-center gap-1 rounded-full bg-cream px-4 font-bold hover:bg-danger-soft"
                      aria-label={tx("Mời {ten} ra", { ten: p.nickname })}
                    >
                      {p.nickname} <X className="size-4" aria-hidden />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>

          {/* Chủ phòng cũng chơi (như "Join on this device" của quiz.com) */}
          {!me ? (
            joining ? (
              <div className="rounded-2xl border-2 border-line p-4">
                <p className="mb-3 font-bold">{tx("Tham gia chơi trên máy này")}</p>
                <JoinForm
                  fixedCode={room.code}
                  submitLabel={tx("Tham gia")}
                  onJoined={() => {
                    setPTicket(loadTicket("player", id));
                    setJoining(false);
                  }}
                />
              </div>
            ) : (
              <Button variant="secondary" disabled={busy || room.locked} onClick={() => setJoining(true)}>
                <UserPlus className="size-5" aria-hidden /> {tx("Tham gia chơi trên máy này")}
              </Button>
            )
          ) : (
            <p className="text-sm font-bold text-safe-ink">{tx("Bạn tham gia với tên “{ten}” – trả lời ngay trên màn hình này.", { ten: me.me.nickname })}</p>
          )}

          {msg && <Notice tone="warn">{tx(msg)}</Notice>}
          <Button size="lg" disabled={busy || st.players.length === 0} onClick={() => void act(() => roomStart(id, ticket))}>
            <Play className="size-5" aria-hidden /> {tx("Bắt đầu")}
          </Button>
          <p className="text-sm text-muted">
            {tx("Bắt đầu thì phòng tự khoá. Muốn chơi cùng, bấm “Tham gia chơi trên máy này” TRƯỚC khi bắt đầu. Phòng không ai vào trong 30 phút sẽ tự xoá.")}
          </p>
        </section>
      </Container>
    );
  }

  // ---------------- Kết thúc ----------------
  if (room.status === "finished") {
    return (
      <Container className="grid max-w-3xl gap-6 py-8">
        <h1 className="text-center text-4xl">{tx("Kết quả")}</h1>
        <Podium rows={st.ranking} me={me?.me.nickname} />
        {me?.saved?.logged_in && me.saved.can_save && (
          <Notice tone="safe">
            {tx("Đã lưu {p} điểm xếp hạng.", { p: me.saved.points ?? 0 })}
            {me.saved.cap_reached ? ` ${tx("Hôm nay bạn đã chạm trần điểm xếp hạng của ngày.")}` : ""}
          </Notice>
        )}
        <Link to="/choi-nhanh" className="text-center font-bold underline underline-offset-4">
          {tx("Tạo phòng mới")}
        </Link>
      </Container>
    );
  }

  // ---------------- Đang chơi ----------------
  const counting = r && now < Date.parse(r.read_at);
  const closed = r?.phase === "closed";
  const opts = ((r ? qt.view(r).options : null) ?? []) as OptionItem[];
  const totalChoices = st.stats ? Object.values(st.stats.choices).reduce((a, b) => a + b, 0) : 0;
  // Chủ phòng đã tham gia: dùng màn hình câu của NGƯỜI CHƠI (có câu trả lời / kết quả của mình) để bấm trả lời
  const myView = me?.round && r && me.round.round_id === r.round_id ? me.round : null;
  return (
    <Container className="grid gap-4 py-4">
      <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
        <span>
          {tx("Mã {ma}", { ma: room.code })} · {tx(modeTitle(room.mode))} · {tx("Câu {n}/{t}", { n: room.current_idx, t: room.total })}
        </span>
        <span className="flex flex-wrap items-center gap-3 tabular-nums">
          {me && `${me.me.nickname}: ${tx("{p} điểm", { p: me.me.score })}${me.me.rank ? ` · ${tx("hạng {n}", { n: me.me.rank })}` : ""} · `}
          {tx("Đã trả lời {d}/{n}", { d: st.answered, n: st.players.length })}
          <FullscreenButton />
        </span>
      </div>
      {!r || counting ? (
        r ? (
          <ServerCountdown untilMs={Date.parse(r.read_at)} nowMs={now} caption={tx("Câu {n}", { n: room.current_idx })} />
        ) : (
          <section className="card grid place-items-center gap-2 p-10 text-center">
            <p className="text-2xl font-bold">{tx("Câu {n}", { n: room.current_idx })}</p>
          </section>
        )
      ) : myView ? (
        <QuestionView
          key={r.round_id}
          view={myView}
          nowMs={now}
          mediaUrl={mediaUrl}
          watermark={me?.me.nickname}
          sendState={send}
          onAnswer={(x) => void answer(x)}
        />
      ) : (
        <>
          {/* Chủ phòng KHÔNG tham gia chơi: nói rõ để khỏi tưởng mình đang trả lời (bấm ô đáp án không có tác dụng) */}
          {!closed && (
            <Notice tone="info">
              {tx("Bạn đang điều khiển phòng, không trả lời trên màn hình này. Câu tự đóng khi cả {n} người chơi đã trả lời hoặc hết giờ.", {
                n: st.players.length,
              })}
            </Notice>
          )}
          <QuestionView key={r.round_id} view={r} nowMs={now} mediaUrl={mediaUrl} spectator />
        </>
      )}
      {closed && st.stats && (
        <section className="card grid gap-3 p-5" aria-label={tx("Kết quả câu này")}>
          <p className="flex flex-wrap items-baseline gap-2 text-lg font-bold">
            <span className="text-4xl font-black tabular-nums text-safe-ink">
              {st.stats.correct}/{st.stats.answered}
            </span>
            {tx("bạn trả lời đúng")}
            {st.stats.answered > 0 && <span className="text-muted">({Math.round((st.stats.correct / st.stats.answered) * 100)}%)</span>}
          </p>
          {/* câu chọn một: số người chọn từng phương án (câu xếp thứ tự / ghép cặp chỉ có tỉ lệ đúng) */}
          {totalChoices > 0 &&
            opts
              .filter((o) => !o.side)
              .map((o, i) => {
                const n = st.stats!.choices[o.id] ?? 0;
                const right = (r?.answer as { choice?: string } | undefined)?.choice === o.id;
                return (
                  <div
                    key={o.id}
                    className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1 sm:grid-cols-[auto_minmax(0,16rem)_1fr_auto] sm:gap-3"
                  >
                    <BlockShape index={i} className="size-6" />
                    <span className={`flex min-w-0 items-center gap-2 text-sm font-bold ${right ? "" : "text-muted"}`}>
                      <OptionPicture o={o} />
                      <span className="truncate">{o.text}</span>
                    </span>
                    {/* điện thoại: thanh xuống hàng riêng, đủ bề ngang */}
                    <div className="order-last col-span-3 h-8 overflow-hidden rounded-full bg-cream sm:order-none sm:col-span-1">
                      <div
                        className={`h-full ${BAR[i % 4]} ${right ? "" : "opacity-50"} transition-[width] duration-700 motion-reduce:transition-none`}
                        style={{ width: `${(n / totalChoices) * 100}%` }}
                      />
                    </div>
                    <span className="w-16 text-right font-black tabular-nums">
                      {n} {right && "✓"}
                    </span>
                  </div>
                );
              })}
        </section>
      )}
      {closed && (
        <ol className="card grid gap-2 p-5" aria-label="Top 5">
          {st.ranking.slice(0, 5).map((x, i, top) => (
            <li
              key={`${x.rank}-${x.nickname}`}
              className={`grid grid-cols-[2.5rem_minmax(0,12rem)_1fr_auto] items-center gap-3 text-lg ${x.nickname === me?.me.nickname ? "font-black" : ""}`}
            >
              <b className="text-center tabular-nums">{MEDAL[x.rank - 1] ?? `${x.rank}.`}</b>
              <span className="truncate">{x.nickname}</span>
              <div className="h-4 overflow-hidden rounded-full bg-cream">
                <div
                  className={`h-full rounded-full ${i === 0 ? "bg-primary" : "bg-ink/30"} transition-[width] duration-700 motion-reduce:transition-none`}
                  style={{ width: `${top[0].score ? (x.score / top[0].score) * 100 : 0}%` }}
                />
              </div>
              <b className="tabular-nums">{x.score}</b>
            </li>
          ))}
        </ol>
      )}
      {msg && <Notice tone="warn">{tx(msg)}</Notice>}
      <div className="flex flex-wrap gap-2">
        {!closed ? (
          <Button
            variant="secondary"
            disabled={busy || !r || !!counting}
            onClick={() => {
              // Đóng câu khi còn người chưa trả lời → hỏi lại (tránh bấm nhầm làm mất lượt của người chơi)
              const left = st.players.length - st.answered;
              if (left > 0 && !window.confirm(tx("Còn {n} người chưa trả lời. Đóng câu ngay? Những người này sẽ không được điểm câu này.", { n: left })))
                return;
              void act(() => roomClose(id, ticket));
            }}
          >
            <Square className="size-5" aria-hidden /> {tx("Đóng câu")}
          </Button>
        ) : (
          <Button size="lg" disabled={busy} onClick={() => void act(() => roomNext(id, ticket))}>
            {room.current_idx >= room.total ? <Flag className="size-5" aria-hidden /> : <FastForward className="size-5" aria-hidden />}
            {room.current_idx >= room.total ? tx("Xem kết quả") : tx("Câu tiếp")}
          </Button>
        )}
      </div>
    </Container>
  );
}
