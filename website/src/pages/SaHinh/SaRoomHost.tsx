// /sa-hinh-a1/phong/:id/giam-khao – MÀN HÌNH GIÁM KHẢO của phòng thi thử (mở trên máy nối máy chiếu, trình duyệt đã tạo
// phòng): mã 6 số + QR + link mời; phòng chờ (mời ra, khoá); Bắt đầu → bảng thí sinh theo số báo danh: giờ xuất phát,
// đang thi, điểm, ĐẠT / KHÔNG ĐẠT, lỗi. Loa đọc: mời thí sinh vào vị trí xuất phát, kết quả từng người.
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router";
import { Check, Copy, Lock, LockOpen, Maximize, Play, Square, X } from "lucide-react";
import QRCode from "qrcode";
import { ApiError } from "@/lib/api";
import { type SaRoomHostState, loadRoomTicket, saRoomFinish, saRoomHostState, saRoomKick, saRoomLock, saRoomStart } from "@/lib/saRoomApi";
import { useServerClock } from "@/contest/clock";
import { useNow, useQuickLive } from "@/quick/hooks";
import { ASSIST } from "@/game/sahinh/config";
import { DRILLS } from "@/game/sahinh/course";
import { FAULTS } from "@/game/sahinh/faults";
import { speak } from "@/game/sahinh/voice";
import { failTitle, mmss, phaseLabel, playerPhase } from "./saRoomShared";
import { Music } from "@/components/fx/Music";
import { useTx } from "@/i18n/tx";

const CENTER = "TRUNG TÂM SÁT HẠCH MÔ PHỎNG – GIAO THÔNG HỌC ĐƯỜNG";
/** Mời thí sinh vào vị trí xuất phát trước giờ của mình (giây) */
const CALL_BEFORE_SEC = 20;

export default function SaRoomHost() {
  const { id = "" } = useParams();
  const [ticket] = useState(() => loadRoomTicket("host", id));
  const [st, setSt] = useState<SaRoomHostState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [qr, setQr] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [voice, setVoice] = useState(true);
  const now = useNow(500);
  const tx = useTx("saHinh");
  useServerClock();

  const reload = useCallback(async () => {
    if (!ticket) return;
    try {
      setSt(await saRoomHostState(id, ticket));
    } catch (e) {
      setError(e instanceof ApiError ? e.message : tx("Chưa tải được phòng."));
    }
  }, [id, ticket]);
  useEffect(() => {
    void reload();
  }, [reload]);
  useQuickLive(st?.room.channel ?? null, () => void reload(), st?.room.status === "running" ? 3000 : 5000);

  const joinUrl = st?.room.code ? `${window.location.origin}/sa-hinh-a1/vao/${st.room.code}` : "";
  useEffect(() => {
    if (!joinUrl) return;
    void QRCode.toDataURL(joinUrl, { margin: 1, width: 360, color: { dark: "#0B1220", light: "#FFFFFF" } }).then(setQr);
  }, [joinUrl]);

  // LOA: mời thí sinh trước giờ xuất phát; đọc kết quả khi thí sinh nộp
  const called = useRef(new Set<string>());
  const announced = useRef<Set<string> | null>(null);
  useEffect(() => {
    if (!st || st.room.status !== "running") return;
    const players = st.players;
    if (announced.current === null) announced.current = new Set(players.filter((p) => p.submitted).map((p) => p.id!));
    for (const p of players) {
      if (!p.id || !p.start_at) continue;
      const left = (Date.parse(p.start_at) - now) / 1000;
      if (!p.submitted && left <= CALL_BEFORE_SEC && left > -5 && !called.current.has(p.id)) {
        called.current.add(p.id);
        if (voice) speak(`Mời thí sinh số báo danh ${p.sbd}, ${p.nickname}, xe số ${p.xe}, vào vị trí xuất phát`, false);
      }
      if (p.submitted && !announced.current.has(p.id)) {
        announced.current.add(p.id);
        if (voice) speak(`Số báo danh ${p.sbd}, xe số ${p.xe}: ${p.score} điểm, ${p.passed ? "đạt" : "không đạt"}`, false);
      }
    }
  }, [st, now, voice]);

  async function act(fn: () => Promise<unknown>) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
      await reload();
    } catch (e) {
      setMsg(e instanceof ApiError ? e.message : tx("Chưa thực hiện được."));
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

  const wrap = "min-h-dvh bg-[#0B1220] p-4 text-white";
  if (!ticket)
    return (
      <div className={wrap}>
        <p className="mx-auto mt-16 max-w-lg text-center text-xl">
          {tx("Màn hình giám khảo chỉ mở được trên trình duyệt đã tạo phòng.")}{" "}
          <Link to="/sa-hinh-a1/phong" className="font-bold underline underline-offset-4">
            {tx("Tạo phòng mới")}
          </Link>
        </p>
      </div>
    );
  if (error)
    return (
      <div className={wrap}>
        <p className="mx-auto mt-16 max-w-lg text-center text-xl">{tx(error)}</p>
      </div>
    );
  if (!st)
    return (
      <div className={wrap}>
        <p className="mt-16 text-center text-xl">{tx("Đang tải phòng…")}</p>
      </div>
    );

  const r = st.room;
  const players = st.players;
  const done = players.filter((p) => p.submitted);
  const passed = done.filter((p) => p.passed).length;
  const lobby = r.status === "lobby";

  return (
    <div className={`${wrap} flex flex-col gap-4`}>
      <Music slot="sahinh.lobby" active={lobby} />
      <header className="flex flex-wrap items-center gap-3 border-b border-white/15 pb-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold tracking-wide text-[#5EEAD4]">{tx(CENTER)}</p>
          <h1 className="text-2xl font-extrabold">
            {tx("Phòng thi thử")} · {tx(DRILLS.find((d) => d.id === r.drill)?.name ?? "")} · {tx(ASSIST[r.assist].label)}
          </h1>
          <p className="text-sm text-white/60">{tx("Xuất phát lần lượt, cách nhau {s} giây · {n} thí sinh", { s: r.gap_sec, n: players.length })}</p>
        </div>
        {!lobby && (
          <p className="rounded-xl bg-white/10 px-4 py-2 text-lg font-bold">
            {tx("Đã thi {a}/{b} · Đạt {c}", { a: done.length, b: players.length, c: passed })}
          </p>
        )}
        <label className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-sm font-bold">
          <input type="checkbox" checked={voice} onChange={(e) => setVoice(e.target.checked)} /> {tx("Loa đọc")}
        </label>
        <button
          type="button"
          onClick={() => void document.documentElement.requestFullscreen?.().catch(() => undefined)}
          className="rounded-xl bg-white/10 p-2.5 hover:bg-white/20"
          aria-label={tx("Toàn màn hình")}
          title={tx("Toàn màn hình")}
        >
          <Maximize className="size-5" />
        </button>
      </header>

      {msg && <p className="rounded-xl bg-[#B45309] p-3 font-bold">{tx(msg)}</p>}

      {lobby ? (
        <div className="grid flex-1 gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
          <section aria-label={tx("Mời vào phòng")} className="grid content-start justify-items-center gap-3 rounded-2xl bg-white/5 p-5 text-center">
            <p className="text-lg text-white/70">{tx("Quét QR hoặc vào {url}", { url: `${window.location.host}/sa-hinh-a1/phong` })}</p>
            {qr && <img src={qr} alt={tx("Mã QR vào phòng")} className="size-64 rounded-2xl" />}
            <p className="font-mono text-7xl font-black tracking-[0.15em]">{r.code}</p>
            <button
              type="button"
              onClick={() => void copyLink()}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2 font-bold hover:bg-white/20"
            >
              {copied ? <Check className="size-5" /> : <Copy className="size-5" />} {copied ? tx("Đã chép link") : tx("Sao chép link mời")}
            </button>
          </section>
          <section aria-label={tx("Thí sinh")} className="flex min-h-0 flex-col gap-3 rounded-2xl bg-white/5 p-5">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="flex-1 text-xl font-bold">{tx("Thí sinh đã vào ({n}/40)", { n: players.length })}</h2>
              <button
                type="button"
                disabled={busy}
                onClick={() => void act(() => saRoomLock(id, ticket, !r.locked))}
                className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 font-bold hover:bg-white/20"
              >
                {r.locked ? <LockOpen className="size-5" /> : <Lock className="size-5" />} {r.locked ? tx("Mở khoá") : tx("Khoá phòng")}
              </button>
              <button
                type="button"
                disabled={busy || players.length === 0}
                onClick={() => void act(() => saRoomStart(id, ticket))}
                className="flex items-center gap-2 rounded-xl bg-[#15803D] px-4 py-2 text-lg font-extrabold hover:brightness-110 disabled:opacity-50"
              >
                <Play className="size-5" /> {tx("Bắt đầu thi")}
              </button>
            </div>
            <p className="text-sm text-white/60">
              {tx("Số báo danh xếp theo thứ tự vào phòng. Bấm Bắt đầu: thí sinh số 1 xuất phát sau {a} giây chuẩn bị, mỗi người sau cách {b} giây.", {
                a: r.lead_sec,
                b: r.gap_sec,
              })}
            </p>
            {players.length === 0 ? (
              <p className="text-white/60">{tx("Chưa có ai vào.")}</p>
            ) : (
              <ol className="grid content-start gap-2 overflow-y-auto sm:grid-cols-2">
                {players.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3 rounded-xl bg-white/5 px-3 py-2">
                    <span className="w-8 text-right font-mono text-white/60">{i + 1}</span>
                    <span
                      className={`size-2.5 rounded-full ${p.online ? "bg-[#4ADE80]" : "bg-white/30"}`}
                      aria-label={p.online ? tx("đang kết nối") : tx("mất kết nối")}
                    />
                    <span className="min-w-0 flex-1 truncate font-bold">{p.nickname}</span>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => void act(() => saRoomKick(id, ticket, p.id!))}
                      className="rounded-lg p-1.5 hover:bg-white/15"
                      aria-label={tx("Mời {ten} ra khỏi phòng", { ten: p.nickname })}
                    >
                      <X className="size-4" />
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </section>
        </div>
      ) : (
        <section aria-label={tx("Bảng thí sinh")} className="flex min-h-0 flex-1 flex-col gap-3 rounded-2xl bg-white/5 p-4">
          <div className="min-h-0 flex-1 overflow-auto">
            <table className="w-full min-w-[760px] text-left">
              <thead className="sticky top-0 bg-[#111a2e] text-sm text-white/60">
                <tr>
                  <th className="py-2 pr-3">{tx("SBD")}</th>
                  <th className="py-2 pr-3">{tx("Thí sinh")}</th>
                  <th className="py-2 pr-3">{tx("Xe")}</th>
                  <th className="py-2 pr-3">{tx("Trạng thái")}</th>
                  <th className="py-2 pr-3 text-right">{tx("Thời gian")}</th>
                  <th className="py-2">{tx("Lỗi")}</th>
                </tr>
              </thead>
              <tbody>
                {players.map((p) => {
                  const ph = phaseLabel(p, now, tx);
                  const riding = playerPhase(p, now) === "riding";
                  return (
                    <tr key={p.id} className={`border-t border-white/10 align-top ${riding ? "bg-[#1D4ED8]/20" : ""}`}>
                      <td className="py-2 pr-3 font-mono text-2xl font-black">{String(p.sbd ?? "").padStart(2, "0")}</td>
                      <td className="py-2 pr-3 text-lg font-bold">
                        <span className={`mr-2 inline-block size-2.5 rounded-full ${p.online ? "bg-[#4ADE80]" : "bg-white/30"}`} />
                        {p.nickname}
                      </td>
                      <td className="py-2 pr-3 text-lg">{tx("Số {n}", { n: p.xe ?? "" })}</td>
                      <td className="py-2 pr-3">
                        <span className={`inline-block rounded-lg px-2.5 py-1 text-lg font-extrabold ${ph.cls}`}>{ph.text}</span>
                        {p.fail_reason && <span className="block text-sm text-white/60">{failTitle(p.fail_reason, tx)}</span>}
                      </td>
                      <td className="py-2 pr-3 text-right tabular-nums">{p.submitted ? mmss(p.duration_sec ?? 0) : ""}</td>
                      <td className="py-2 text-sm text-white/80">
                        {(p.faults ?? [])
                          .map((f) => `${tx(FAULTS[f.code]?.title ?? f.code)} (${f.points === null ? tx("đình chỉ") : `−${f.points}`})`)
                          .join(" · ")}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {r.status === "running" && (
            <div className="flex flex-wrap items-center gap-3">
              <p className="flex-1 text-sm text-white/60">
                {tx("Thí sinh không nộp kết quả (đóng máy, rớt mạng) vẫn hiện “Đang thi” – kết thúc phòng khi mọi người đã xong.")}
              </p>
              <button
                type="button"
                disabled={busy}
                onClick={() => window.confirm(tx("Kết thúc phòng? Thí sinh chưa nộp sẽ không được nộp nữa.")) && void act(() => saRoomFinish(id, ticket))}
                className="flex items-center gap-2 rounded-xl bg-[#B91C1C] px-4 py-2 font-bold hover:brightness-110"
              >
                <Square className="size-5" /> {tx("Kết thúc phòng")}
              </button>
            </div>
          )}
          {r.status === "finished" && (
            <p className="text-center text-xl font-bold">{tx("Phòng đã kết thúc · Đạt {a}/{b}", { a: passed, b: players.length })}</p>
          )}
        </section>
      )}
    </div>
  );
}
