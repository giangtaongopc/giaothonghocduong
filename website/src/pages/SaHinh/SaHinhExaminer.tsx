// MÀN HÌNH GIÁM KHẢO (Trung tâm sát hạch Phần C): mở từ màn chọn bài ("Màn hình giám khảo") thành cửa sổ riêng, kéo sang
// máy chiếu / màn hình thứ hai. Nhận trạng thái lượt thi từ tab thi qua BroadcastChannel (examFeed.ts) – cùng máy,
// không qua mạng. Hiện: thí sinh + xe, điểm lớn, thời gian, bài đang chạy, bản đồ sân có vị trí xe + chỗ phạm lỗi,
// danh sách lỗi kèm mục Thông tư và điểm trừ.
import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize } from "lucide-react";
import { ASSIST, PENALTY } from "@/game/sahinh/config";
import { DRILLS, buildCourse } from "@/game/sahinh/course";
import { EXAM_STALE_MS, type ExamMessage, type ExamSnapshot, type ExamStatus, openExamChannel } from "@/game/sahinh/examFeed";
import { FAULTS } from "@/game/sahinh/faults";
import { drawTrackMap } from "@/game/sahinh/render2d";
import { useTx } from "@/i18n/tx";

const CENTER = "TRUNG TÂM SÁT HẠCH MÔ PHỎNG – GIAO THÔNG HỌC ĐƯỜNG";
const STATUS: Record<ExamStatus, { text: string; cls: string }> = {
  cho: { text: "CHỜ THÍ SINH", cls: "bg-white/10 text-white" },
  "chuan-bi": { text: "ĐANG CHUẨN BỊ", cls: "bg-[#B45309] text-white" },
  "dang-thi": { text: "ĐANG THI", cls: "bg-[#1D4ED8] text-white" },
  dat: { text: "ĐẠT", cls: "bg-[#15803D] text-white" },
  "khong-dat": { text: "KHÔNG ĐẠT", cls: "bg-[#B91C1C] text-white" },
};
const mmss = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export default function SaHinhExaminer() {
  const [snap, setSnap] = useState<ExamSnapshot | null>(null);
  const tx = useTx("saHinh");
  const [lastAt, setLastAt] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [noChannel, setNoChannel] = useState(false);
  const mapRef = useRef<HTMLCanvasElement>(null);
  const course = useMemo(() => buildCourse(snap?.drill ?? "ca-bai"), [snap?.drill]);

  useEffect(() => {
    const ch = openExamChannel();
    if (!ch) {
      setNoChannel(true);
      return;
    }
    ch.onmessage = (e: MessageEvent<ExamMessage>) => {
      if (e.data?.kind !== "snap") return;
      setSnap(e.data.snap);
      setLastAt(Date.now());
    };
    ch.postMessage({ kind: "hello" } satisfies ExamMessage);
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => {
      window.clearInterval(id);
      ch.close();
    };
  }, []);
  useEffect(() => {
    document.title = tx("Màn hình giám khảo – Sa hình A1");
  }, [tx]);

  // bản đồ sân: vẽ lại mỗi lần có trạng thái mới
  useEffect(() => {
    const cv = mapRef.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
    }
    const pose = snap ?? { x: course.start.x, y: course.start.y, heading: course.start.heading };
    drawTrackMap(ctx, w, h, dpr, course, pose, snap?.faults ?? []);
  }, [snap, course]);

  const online = snap !== null && now - lastAt < EXAM_STALE_MS;
  const status = online ? snap.status : "cho";
  const st = STATUS[status];
  const faults = snap?.faults ?? [];
  const score = snap?.score ?? PENALTY.startScore;
  const drillName = DRILLS.find((d) => d.id === (snap?.drill ?? "ca-bai"))?.name ?? "";

  return (
    <div className="flex min-h-dvh flex-col gap-3 bg-[#0B1220] p-4 text-white lg:h-dvh lg:overflow-hidden">
      <header className="flex items-center gap-3 border-b border-white/15 pb-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold tracking-wide text-[#5EEAD4]">{tx(CENTER)}</p>
          <h1 className="text-2xl font-extrabold">{tx("Màn hình giám khảo · Sa hình hạng A1")}</h1>
        </div>
        <span className={`rounded-xl px-4 py-2 text-2xl font-extrabold ${st.cls}`} aria-live="polite">
          {tx(st.text)}
        </span>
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

      {noChannel ? (
        <p className="m-auto max-w-lg text-center text-xl">
          {tx("Trình duyệt này không hỗ trợ màn hình giám khảo. Hãy dùng Chrome, Edge hoặc Firefox bản mới.")}
        </p>
      ) : (
        <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)_minmax(0,1.2fr)]">
          {/* thí sinh + điểm */}
          <section aria-label={tx("Thí sinh và điểm")} className="flex min-h-0 flex-col gap-3">
            <div className="grid grid-cols-2 gap-3">
              <Box label={tx("Số báo danh")} value={online ? snap.sbd : "--"} />
              <Box label={tx("Xe thi")} value={online ? tx("Số {n}", { n: snap.xe }) : "--"} />
            </div>
            <div className="rounded-2xl bg-white/5 p-4 text-center">
              <p className="text-sm font-bold uppercase tracking-wide text-white/60">{tx("Điểm")}</p>
              <p className={`text-8xl font-extrabold tabular-nums leading-none ${score >= PENALTY.passScore ? "text-[#4ADE80]" : "text-[#F87171]"}`}>{score}</p>
              <p className="mt-1 text-white/60">{tx("/ {a} · đạt từ {b}", { a: PENALTY.startScore, b: PENALTY.passScore })}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Box label={tx("Thời gian")} value={online ? mmss(snap.t) : "0:00"} />
              <Box label={tx("Tốc độ")} value={online ? `${snap.speedKmh} km/h` : "--"} />
              <Box label={tx("Số xe")} value={online && snap.gear ? snap.gear : "--"} />
              <Box label={tx("Máy")} value={online ? (snap.engineOn ? tx("Đang nổ") : tx("Tắt")) : "--"} />
            </div>
            {online && snap.failText && (
              <p className="rounded-2xl bg-[#B91C1C] p-3 text-center text-xl font-bold">{tx("Lý do: {x}", { x: tx(snap.failText) })}</p>
            )}
          </section>

          {/* bản đồ sân */}
          <section aria-label={tx("Sân thi")} className="flex min-h-0 flex-col gap-2 rounded-2xl bg-white/5 p-3">
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="text-lg font-bold">{tx(drillName)}</h2>
              <p className="text-sm text-white/60">{online ? tx(ASSIST[snap.assist].label) : ""}</p>
            </div>
            <p className="text-2xl font-extrabold text-[#FDE047]">
              {online && snap.section ? tx(snap.section) : online && status === "dang-thi" ? tx("Đang di chuyển") : " "}
            </p>
            <canvas ref={mapRef} className="min-h-48 w-full flex-1 rounded-xl" aria-label={tx("Bản đồ sân: tam giác đỏ là xe, chấm đỏ là chỗ phạm lỗi")} />
            <p className="text-sm text-white/60">{tx("Tam giác đỏ: xe thí sinh · Chấm đỏ: chỗ phạm lỗi")}</p>
          </section>

          {/* danh sách lỗi */}
          <section aria-label={tx("Lỗi")} className="flex min-h-0 flex-col gap-2 rounded-2xl bg-white/5 p-3">
            <h2 className="text-lg font-bold">{tx("Lỗi ({n})", { n: faults.length })}</h2>
            {faults.length === 0 ? (
              <p className="text-white/60">{online ? tx("Chưa có lỗi.") : tx("Mở trang thi trên máy này, bấm Bắt đầu.")}</p>
            ) : (
              <ol className="flex max-h-[60vh] min-h-0 flex-col-reverse gap-2 overflow-y-auto lg:max-h-none">
                {faults.map((f, i) => {
                  const d = FAULTS[f.code];
                  return (
                    <li key={i} className="flex items-start gap-3 rounded-xl bg-white/5 p-2.5">
                      <span className="w-12 shrink-0 text-sm tabular-nums text-white/60">{mmss(f.t)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block font-bold">{tx(d.title)}</span>
                        <span className="text-xs text-white/50">{d.clause === "Trò chơi" ? tx("Luật trò chơi") : tx("Mục {m}", { m: d.clause })}</span>
                      </span>
                      <span className={`shrink-0 rounded-lg px-2 py-0.5 font-extrabold ${f.points === null ? "bg-[#B91C1C]" : "bg-[#B45309]"}`}>
                        {f.points === null ? tx("Đình chỉ") : `−${f.points}`}
                      </span>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>
        </div>
      )}
      {!online && snap !== null && <p className="text-center text-sm text-white/60">{tx("Mất kết nối với tab thi (đã đóng?). Đang chờ…")}</p>}
    </div>
  );
}

function Box({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white/5 p-3 text-center">
      <p className="text-xs font-bold uppercase tracking-wide text-white/60">{label}</p>
      <p className="text-3xl font-extrabold tabular-nums">{value}</p>
    </div>
  );
}
