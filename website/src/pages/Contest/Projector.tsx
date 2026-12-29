// /may-chieu#t=<mã xem> – màn hình máy chiếu (chỉ xem, không cần đăng nhập), khung 16:9 co giãn theo màn hình:
// bảng điểm có hiệu ứng nhảy điểm + đổi hạng, câu chung đang chạy (đề → lựa chọn → đáp án đúng khi đóng câu), tiến độ từng
// bạn ở phòng đủ thiết bị, bục 1–2–3–4 khi kết thúc. Tôn trọng prefers-reduced-motion (đổi số / đổi chỗ tức thì).
// SECURITY: mã xem nằm sau dấu # (không gửi lên máy chủ web, không vào nhật ký truy cập); không thông tin cá nhân; máy chủ
// chỉ gửi lựa chọn sau khi hiện đáp án và chỉ gửi đáp án đúng khi câu đã đóng (contest_viewer_state).

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { CircleCheck, Pause } from "lucide-react";
import { viewerState, type Standing, type ViewerRound, type ViewerState } from "@/lib/contestRoomsApi";
import { PART_LABELS, type ContestPart } from "@/contest/types";
import { secondsUntil, serverNow, useServerClock } from "@/contest/clock";
import { TEAM_STYLES } from "@/contest/teamStyles";
import { formatSeconds } from "@/contest/standings";
import { prefersReducedMotion } from "@/lib/webgl";
import { Music } from "@/components/fx/Music";
import type { Tx } from "@/i18n/tx";
import { useTx } from "@/i18n/tx";

function tokenFromHash(): string {
  return new URLSearchParams(window.location.hash.replace(/^#/, "")).get("t") ?? "";
}

const STATUS_TEXT: Record<string, string> = {
  setup: "Đang chuẩn bị",
  lobby: "Phòng chờ – các đội đang vào",
  running: "Đang thi",
  paused: "Tạm dừng",
  finished: "Đã kết thúc",
  cancelled: "Đã huỷ",
};
const partLabel = (p: number | null | undefined, tx: Tx) => (p === 0 ? tx("Câu hỏi phụ") : p ? tx(PART_LABELS[p as ContestPart]) : "");

/** Số nhảy dần từ giá trị cũ tới giá trị mới (~0,8 giây); giảm chuyển động → đổi ngay. */
function RollingNumber({ value }: { value: number }) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);
  useEffect(() => {
    if (prefersReducedMotion() || from.current === value) {
      from.current = value;
      setShown(value);
      return;
    }
    const start = performance.now();
    const a = from.current;
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - start) / 800);
      setShown(Math.round(a + (value - a) * (1 - (1 - k) ** 3)));
      if (k < 1) raf = requestAnimationFrame(step);
      else from.current = value;
    };
    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      from.current = value;
    };
  }, [value]);
  return <>{shown}</>;
}

/** Bảng điểm: dòng đổi chỗ trượt mượt theo hạng mới (FLIP), điểm cộng thêm hiện "+N". */
function Scoreboard({ rows, compact }: { rows: Standing[]; compact: boolean }) {
  const tx = useTx("thiDauGv");
  const refs = useRef(new Map<string, HTMLLIElement>());
  const tops = useRef(new Map<string, number>());
  const prevPts = useRef(new Map<string, number>());
  const [gain, setGain] = useState<Record<string, { n: number; key: number }>>({});

  useLayoutEffect(() => {
    const reduce = prefersReducedMotion();
    for (const [id, el] of refs.current) {
      const top = el.getBoundingClientRect().top;
      const old = tops.current.get(id);
      tops.current.set(id, top);
      if (reduce || old === undefined || old === top) continue;
      el.animate([{ transform: `translateY(${old - top}px)` }, { transform: "translateY(0)" }], { duration: 600, easing: "cubic-bezier(.2,.8,.2,1)" });
    }
  }, [rows]);
  useEffect(() => {
    const g: Record<string, { n: number; key: number }> = {};
    for (const r of rows) {
      const old = prevPts.current.get(r.team_id);
      if (old !== undefined && r.points > old) g[r.team_id] = { n: r.points - old, key: Date.now() };
      prevPts.current.set(r.team_id, r.points);
    }
    if (Object.keys(g).length) setGain((x) => ({ ...x, ...g }));
  }, [rows]);

  return (
    <ol className="grid content-start gap-[1cqw]" aria-label={tx("Bảng xếp hạng")}>
      {rows.map((r) => {
        const c = TEAM_STYLES[r.color];
        const g = gain[r.team_id];
        return (
          <li
            key={r.team_id}
            ref={(el) => {
              if (el) refs.current.set(r.team_id, el);
              else refs.current.delete(r.team_id);
            }}
            className={`relative flex items-center gap-[1.2cqw] rounded-[1.2cqw] px-[1.6cqw] ${compact ? "py-[0.8cqw]" : "py-[1.2cqw]"} ${c.chip}`}
          >
            <span className={`${compact ? "w-[3.5cqw] text-[2.6cqw]" : "w-[5cqw] text-[3.6cqw]"} font-black tabular-nums`}>{r.rank}</span>
            <span className={`min-w-0 flex-1 truncate font-black ${compact ? "text-[2.2cqw]" : "text-[3cqw]"}`}>
              <span aria-hidden>{c.shape}</span> {r.name}
            </span>
            {!compact && (
              <span className="hidden gap-[1cqw] text-[1.4cqw] font-bold tabular-nums opacity-90 @[40rem]:flex">
                {(["1", "2", "3", "4"] as const).map((p) => (
                  <span key={p}>
                    P{p}: {r.by_part[p]}
                  </span>
                ))}
              </span>
            )}
            <span className="text-right">
              <b className={`block font-black tabular-nums ${compact ? "text-[3cqw]" : "text-[4.2cqw]"}`} aria-live="polite">
                <RollingNumber value={r.points} />
              </b>
              {(r.tied || r.time_ms > 0) && (
                <span className="block text-[1.2cqw] font-bold tabular-nums">
                  {formatSeconds(r.time_ms)}
                  {r.tied ? tx(" · đồng hạng") : ""}
                </span>
              )}
            </span>
            {g && (
              <span
                key={g.key}
                className="score-gain pointer-events-none absolute -top-[1.2cqw] right-[2cqw] rounded-full bg-white px-[1cqw] text-[2cqw] font-black text-ink shadow"
                aria-hidden
                onAnimationEnd={() => setGain((x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== r.team_id)))}
              >
                +{g.n}
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Câu chung đang chạy (ít thiết bị / câu hỏi phụ). */
function RoundPanel({ round, nowMs }: { round: ViewerRound; nowMs: number }) {
  const tx = useTx("thiDauGv");
  const reading = nowMs < Date.parse(round.revealed_at);
  const left = round.closed ? 0 : Math.max(0, secondsUntil(reading ? round.revealed_at : round.deadline_at, nowMs));
  return (
    <section className="flex min-h-0 flex-col gap-[1.2cqw] rounded-[1.6cqw] bg-white p-[2cqw] shadow-lg">
      <div className="flex items-center justify-between gap-[1cqw] text-[1.8cqw] font-black">
        <span>
          {partLabel(round.part, tx)} · {tx("Câu {n}/{total}", { n: round.position, total: round.total })}
        </span>
        <span className="tabular-nums text-muted">{tx("Đã trả lời {n}/{total}", { n: round.answered, total: round.active })}</span>
      </div>
      <p className="text-[3cqw] leading-tight font-black">{round.prompt}</p>
      {round.options ? (
        <ol className="grid flex-1 grid-cols-2 gap-[1cqw]">
          {round.options.map((o, i) => {
            const right = round.correct === o.id;
            const dim = round.correct !== null && !right;
            return (
              <li
                key={o.id}
                className={`flex items-center gap-[1cqw] rounded-[1cqw] border-[0.3cqw] p-[1.2cqw] text-[2.2cqw] font-bold ${right ? "border-safe-ink bg-safe text-ink" : "border-line"} ${dim ? "opacity-40" : ""}`}
              >
                <span className="grid size-[3.6cqw] shrink-0 place-items-center rounded-full bg-ink text-[2cqw] text-white">{String.fromCharCode(65 + i)}</span>
                <span className="min-w-0 flex-1">{o.text}</span>
                {right && <CircleCheck className="size-[3cqw] shrink-0" aria-label={tx("Đáp án đúng")} />}
              </li>
            );
          })}
        </ol>
      ) : (
        <p className="grid flex-1 place-items-center text-[2.4cqw] font-bold text-muted">{tx("Đọc đề…")}</p>
      )}
      <p className={`text-center font-black tabular-nums ${round.closed ? "text-[2.4cqw]" : "text-[5cqw]"}`} aria-live="polite">
        {round.closed ? tx("Đã đóng câu") : reading ? tx("Hiện lựa chọn sau {n}", { n: left }) : left}
      </p>
    </section>
  );
}

/** Tiến độ từng bạn (phòng đủ thiết bị: mỗi bạn làm phần của mình). */
function Progress({ teams }: { teams: NonNullable<ViewerState["teams"]> }) {
  const tx = useTx("thiDauGv");
  return (
    <div className="grid min-h-0 grid-cols-2 gap-[1cqw]">
      {teams.map((t) => {
        const c = TEAM_STYLES[t.color];
        return (
          <section key={t.idx} className="min-h-0 overflow-hidden rounded-[1.2cqw] bg-white shadow">
            <h3 className={`truncate px-[1.2cqw] py-[0.6cqw] text-[1.8cqw] font-black ${c.chip}`}>
              <span aria-hidden>{c.shape}</span> {t.name}
            </h3>
            <ul className="grid gap-[0.5cqw] p-[1cqw] text-[1.4cqw]">
              {t.players.length === 0 && <li className="text-muted">{tx("Chưa có ai vào")}</li>}
              {t.players.map((p, i) => (
                <li key={i} className="grid grid-cols-[1fr_auto] items-center gap-x-[1cqw]">
                  <span className="truncate font-bold">
                    {p.part ? `P${p.part} · ` : ""}
                    {p.nickname}
                  </span>
                  <span className="flex items-center gap-[0.4cqw] font-bold tabular-nums">
                    {p.answered}/{p.total}
                    {p.finished && <CircleCheck className="size-[1.6cqw] text-safe-ink" aria-label={tx("Đã xong")} />}
                  </span>
                  <span className="col-span-2 h-[0.6cqw] overflow-hidden rounded-full bg-line">
                    <span
                      className={`block h-full ${c.bar} transition-[width] duration-500`}
                      style={{ width: `${p.total ? (p.answered / p.total) * 100 : 0}%` }}
                    />
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}

/** Bục trao giải: thứ tự trên màn hình 2 – 1 – 3 – 4, chiều cao theo hạng (đồng hạng → cùng chiều cao). */
function Podium({ rows }: { rows: Standing[] }) {
  const tx = useTx("thiDauGv");
  const order = [rows[1], rows[0], rows[2], rows[3]].filter((x): x is Standing => !!x);
  const height: Record<number, string> = { 1: "h-[24cqw]", 2: "h-[18cqw]", 3: "h-[13cqw]", 4: "h-[9cqw]" };
  return (
    <ol className="flex flex-1 items-end justify-center gap-[2cqw]" aria-label={tx("Bục trao giải")}>
      {order.map((r, i) => {
        const c = TEAM_STYLES[r.color];
        return (
          <li key={r.team_id} className="flex w-[18cqw] flex-col items-center gap-[0.8cqw]" style={{ order: i }}>
            <span className="truncate text-center text-[2.4cqw] font-black">
              <span aria-hidden>{c.shape}</span> {r.name}
            </span>
            <span className="text-[3cqw] font-black tabular-nums">
              <RollingNumber value={r.points} /> {tx("điểm")}
            </span>
            <span
              className={`podium-rise grid w-full place-items-start justify-center rounded-t-[1.2cqw] pt-[1cqw] ${c.chip} ${height[Math.min(4, r.rank)]}`}
              style={{ animationDelay: `${(4 - Math.min(4, r.rank)) * 250}ms` }}
            >
              <span className="text-[6cqw] leading-none font-black">{r.rank}</span>
            </span>
          </li>
        );
      })}
    </ol>
  );
}

import { useNoIndex } from "@/seo/useNoIndex";

export default function Projector() {
  useNoIndex();
  const tx = useTx("thiDauGv");
  const [token] = useState(tokenFromHash);
  const [v, setV] = useState<ViewerState | null>(null);
  const [now, setNow] = useState(serverNow);
  useServerClock();

  const load = useCallback(async () => {
    if (!token) return;
    try {
      setV(await viewerState(token));
    } catch {
      /* mất mạng: giữ màn hình cũ, lần sau hỏi lại */
    }
  }, [token]);

  const live = v?.room?.status === "running" || v?.room?.status === "paused";
  useEffect(() => {
    void load();
    const t = window.setInterval(() => void load(), live ? 2000 : 5000);
    return () => window.clearInterval(t);
  }, [load, live]);
  useEffect(() => {
    const t = window.setInterval(() => setNow(serverNow()), 250);
    return () => window.clearInterval(t);
  }, []);

  if (!token || (v && !v.ok)) {
    return (
      <main className="grid min-h-dvh place-items-center bg-ink p-8 text-center text-white">
        <div className="grid max-w-xl gap-3">
          <h1 className="text-3xl">{tx("Màn hình máy chiếu")}</h1>
          <p className="text-lg">
            {v?.error === "rate_limited"
              ? tx("Thử mã sai quá nhiều lần – chờ vài phút.")
              : tx("Đường dẫn máy chiếu không đúng, đã hết hạn hoặc đã bị huỷ. Thầy cô tạo đường dẫn mới ở trang điều hành phòng.")}
          </p>
        </div>
      </main>
    );
  }
  if (!v?.room) return <main className="grid min-h-dvh place-items-center bg-ink text-2xl text-white">{tx("Đang kết nối…")}</main>;

  const room = v.room;
  const rows = v.standings ?? [];
  // Đồng hồ phòng: đứng yên khi tạm dừng
  const roomNow = room.paused && v.room_now ? Date.parse(v.room_now) : now;
  const startLeft = room.status === "running" ? secondsUntil(room.start_at, now) : 0;
  const finished = room.status === "finished";
  const round = live && v.round ? v.round : null;
  const showProgress = live && !round && room.mode === "per_student";

  return (
    <main className="grid min-h-dvh place-items-center bg-ink">
      {/* nhạc nền máy chiếu: sảnh chờ / giữa các câu (bảng điểm) / công bố kết quả – không phát lúc đang hỏi */}
      <Music slot="contest.lobby" active={room.status === "lobby"} />
      <Music slot="projector" active={room.status === "running" && !round} />
      <Music slot="contest.result" active={finished} />
      <div className="@container flex aspect-video w-[min(100vw,177.78dvh)] flex-col gap-[1.4cqw] bg-cream p-[2.4cqw]">
        <header className="flex items-end justify-between gap-[2cqw]">
          <div className="min-w-0">
            <p className="text-[1.6cqw] font-bold text-muted">
              {STATUS_TEXT[room.status] ? tx(STATUS_TEXT[room.status]) : room.status}
              {finished ? (room.finalized ? tx(" · Kết quả đã xác nhận") : tx(" · Kết quả tạm")) : ""}
            </p>
            <h1 className="truncate text-[3.6cqw] leading-tight">{room.title}</h1>
          </div>
          {room.paused ? (
            <p className="flex items-center gap-[1cqw] rounded-[1cqw] bg-primary px-[1.6cqw] py-[0.8cqw] text-[2.4cqw] font-black" role="status">
              <Pause className="size-[2.6cqw]" aria-hidden /> {tx("TẠM DỪNG")}
            </p>
          ) : startLeft > 0 ? (
            <p className="text-[7cqw] leading-none font-black tabular-nums motion-safe:animate-pulse" aria-live="assertive">
              {startLeft}
            </p>
          ) : live && (room.mode === "per_team" || room.current_part === 0) && room.current_part !== null ? (
            <p className="text-[2.6cqw] font-extrabold">{partLabel(room.current_part, tx)}</p>
          ) : null}
        </header>

        {finished && rows.length > 0 ? (
          <div className="flex min-h-0 flex-1 gap-[2cqw]">
            <Podium rows={rows} />
            <div className="w-[34cqw] self-center">
              <Scoreboard rows={rows} compact />
            </div>
          </div>
        ) : round ? (
          <div className="grid min-h-0 flex-1 grid-cols-[3fr_2fr] gap-[2cqw]">
            <RoundPanel round={round} nowMs={roomNow} />
            <Scoreboard rows={rows} compact />
          </div>
        ) : showProgress ? (
          <div className="grid min-h-0 flex-1 grid-cols-[3fr_2fr] gap-[2cqw]">
            <Progress teams={v.teams ?? []} />
            <Scoreboard rows={rows} compact />
          </div>
        ) : (
          <div className="min-h-0 flex-1">
            <Scoreboard rows={rows} compact={false} />
            {room.status === "lobby" && (
              <p className="mt-[2cqw] text-center text-[2cqw] font-bold text-muted">
                {(v.teams ?? [])
                  .map((t) => tx("{team}: {n}/{total} sẵn sàng", { team: t.name, n: t.players.filter((p) => p.ready).length, total: t.players.length }))
                  .join(" · ")}
              </p>
            )}
          </div>
        )}
      </div>
    </main>
  );
}
