// /sa-hinh-a1/p/:id – MÁY THÍ SINH trong phòng thi thử: phòng chờ → nhận số báo danh, xe, giờ xuất phát → "Vào sân" (màn
// chơi Sa hình ở chế độ phòng: bước chuẩn bị, hiệu lệnh đúng giờ của mình) → nộp kết quả → bảng kết quả cả phòng.
// Rớt mạng / tải lại trang: vé trên máy → vào lại ngay, giữ số báo danh.
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { Bike, Hourglass } from "lucide-react";
import { Button } from "@/components/ui";
import { ApiError } from "@/lib/api";
import { type SaRoomPlayerState, loadRoomTicket, saRoomPing, saRoomPlayerState, saRoomSubmit } from "@/lib/saRoomApi";
import type { SaSaveState } from "@/lib/saHinhApi";
import { useServerClock } from "@/contest/clock";
import { useNow, useQuickLive } from "@/quick/hooks";
import { ASSIST } from "@/game/sahinh/config";
import { DRILLS } from "@/game/sahinh/course";
import { FAULTS } from "@/game/sahinh/faults";
import SaHinhLab from "./SaHinhLab";
import { failTitle, mmss, phaseLabel } from "./saRoomShared";
import { useTx } from "@/i18n/tx";

export default function SaRoomPlayer() {
  const { id = "" } = useParams();
  const [ticket] = useState(() => loadRoomTicket("player", id));
  const [st, setSt] = useState<SaRoomPlayerState | null>(null);
  const [gone, setGone] = useState<string | null>(null);
  const [inField, setInField] = useState(false);
  const now = useNow(500);
  const tx = useTx("saHinh");
  useServerClock();

  const reload = useCallback(async () => {
    if (!ticket) return;
    try {
      setSt(await saRoomPlayerState(id, ticket));
    } catch (e) {
      if (e instanceof ApiError && (e.code === "sa_room_kicked" || e.code === "not allowed")) setGone(e.message);
    }
  }, [id, ticket]);
  useEffect(() => {
    void reload();
  }, [reload]);
  // đang ở trong sân: hỏi ít hơn (đỡ nặng máy); kênh realtime vẫn báo khi có đổi
  useQuickLive(inField ? null : (st?.room.channel ?? null), () => void reload(), inField ? 20000 : 5000);
  useEffect(() => {
    if (!ticket) return;
    const t = window.setInterval(() => void saRoomPing(id, ticket).catch(() => undefined), 15000);
    return () => window.clearInterval(t);
  }, [id, ticket]);

  const wrap = "min-h-dvh bg-[#0B1220] p-4 text-white";
  if (!ticket || gone)
    return (
      <div className={wrap}>
        <p className="mx-auto mt-16 max-w-md text-center text-lg">
          {tx(gone ?? "Bạn chưa vào phòng này trên máy này.")}{" "}
          <Link to="/sa-hinh-a1/phong" className="font-bold underline underline-offset-4">
            {tx("Nhập mã phòng")}
          </Link>
        </p>
      </div>
    );
  if (!st)
    return (
      <div className={wrap}>
        <p className="mt-16 text-center text-lg">{tx("Đang vào phòng…")}</p>
      </div>
    );

  const me = st.me;
  const r = st.room;
  const startMs = me.start_at ? Date.parse(me.start_at) : null;

  // giữ màn chơi tới khi bấm "Xem kết quả cả phòng" (phiếu kết quả của lượt hiện trong màn chơi)
  if (inField && startMs !== null) {
    return (
      <SaHinhLab
        room={{
          drill: r.drill,
          assist: r.assist,
          sbd: me.sbd ?? 1,
          xe: me.xe ?? 1,
          startAtMs: startMs,
          onFinish: async (stats, faults): Promise<SaSaveState> => {
            for (let k = 0; k < 4; k++) {
              try {
                const res = await saRoomSubmit(id, ticket, stats, faults);
                void reload();
                return res.saved ? "saved" : "guest";
              } catch (e) {
                if (e instanceof ApiError && e.code !== "sa_room_failed") return "error";
                await new Promise((ok) => setTimeout(ok, 800 * (k + 1)));
              }
            }
            return "error";
          },
          onExit: () => {
            setInField(false);
            void reload();
          },
        }}
      />
    );
  }

  const left = startMs === null ? null : (startMs - now) / 1000;
  return (
    <div className={`${wrap} flex flex-col items-center gap-4`}>
      <header className="text-center">
        <p className="text-sm font-bold tracking-wide text-[#5EEAD4]">{tx("PHÒNG THI THỬ SA HÌNH A1")}</p>
        <h1 className="text-2xl font-extrabold">
          {tx(DRILLS.find((d) => d.id === r.drill)?.name ?? "")} · {tx(ASSIST[r.assist].label)}
        </h1>
      </header>

      <section className="w-full max-w-md rounded-2xl bg-white/5 p-5 text-center" aria-live="polite">
        <p className="text-white/60">{tx("Thí sinh")}</p>
        <p className="text-2xl font-extrabold">{me.nickname}</p>
        {r.status === "lobby" ? (
          <p className="mt-4 flex items-center justify-center gap-2 text-lg">
            <Hourglass className="size-5" aria-hidden /> {tx("Đã vào phòng – chờ giám khảo bắt đầu")}
          </p>
        ) : (
          <>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs font-bold uppercase text-white/60">{tx("Số báo danh")}</p>
                <p className="font-mono text-4xl font-black">{String(me.sbd ?? "").padStart(2, "0")}</p>
              </div>
              <div className="rounded-xl bg-white/5 p-3">
                <p className="text-xs font-bold uppercase text-white/60">{tx("Xe thi")}</p>
                <p className="text-4xl font-black">{tx("Số {n}", { n: me.xe ?? "" })}</p>
              </div>
            </div>
            {me.submitted ? (
              <div className="mt-4 grid gap-2">
                <p className={`rounded-xl p-3 text-3xl font-black ${me.passed ? "bg-[#15803D]" : "bg-[#B91C1C]"}`}>
                  {tx("{n} điểm", { n: me.score ?? 0 })} · {me.passed ? tx("ĐẠT") : tx("KHÔNG ĐẠT")}
                </p>
                {me.fail_reason && <p className="text-white/70">{tx("Lý do: {x}", { x: failTitle(me.fail_reason, tx) })}</p>}
                {(me.faults ?? []).length > 0 && (
                  <ul className="text-left text-sm text-white/80">
                    {(me.faults ?? []).map((f, i) => (
                      <li key={i}>
                        {mmss(f.t)} · {tx(FAULTS[f.code]?.title ?? f.code)} ({f.points === null ? tx("đình chỉ") : `−${f.points}`})
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ) : r.status === "finished" ? (
              <p className="mt-4 text-lg">{tx("Phòng đã kết thúc – bạn chưa nộp bài.")}</p>
            ) : (
              <div className="mt-4 grid gap-3">
                <p className="text-lg">{left !== null && left > 0 ? tx("Xuất phát sau {t}", { t: mmss(left) }) : tx("Đã tới lượt bạn!")}</p>
                <Button size="lg" onClick={() => setInField(true)}>
                  <Bike className="size-5" aria-hidden /> {tx("Vào sân chuẩn bị")}
                </Button>
                <p className="text-sm text-white/60">{tx("Vào sân trước để đội mũ, chỉnh gương, nổ máy – loa báo “Bắt đầu” đúng giờ của bạn.")}</p>
              </div>
            )}
          </>
        )}
      </section>

      <section aria-label={tx("Thí sinh trong phòng")} className="w-full max-w-md rounded-2xl bg-white/5 p-4">
        <h2 className="mb-2 font-bold">{tx("Cả phòng ({n})", { n: st.players.length })}</h2>
        <ol className="grid gap-1.5">
          {st.players.map((p, i) => {
            const ph = phaseLabel(p, now, tx);
            return (
              <li key={i} className={`flex items-center gap-3 rounded-lg px-2 py-1.5 ${p.nickname === me.nickname ? "bg-white/15" : ""}`}>
                <span className="w-7 font-mono text-white/60">{p.sbd ? String(p.sbd).padStart(2, "0") : "·"}</span>
                <span className="min-w-0 flex-1 truncate">{p.nickname}</span>
                <span className={`rounded-md px-2 py-0.5 text-sm font-bold ${ph.cls}`}>{ph.text}</span>
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
