// Màn chơi "My journey to school – Hành trình đến trường" (GĐ1 – bản thử quanh Trường Trần Đại Nghĩa).
// Chọn cách đi → đi từ nhà (ngẫu nhiên theo hạt giống) tới cổng trường → tổng kết; sổ lỗi chỉ mở khi học sinh muốn xem.
// GĐ1 chưa lưu điểm lên máy chủ.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import { Bike, BookOpen, Camera, FastForward, Footprints, Map as MapIcon, RotateCcw, School, X } from "lucide-react";
import { Button } from "@/components/ui";
import { LawQuote } from "@/components/LawQuote";
import type { LawKey } from "@/content/law36";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { hasWebGL } from "@/lib/webgl";
import { MISTAKES, type MistakeEvent } from "../mistakes";
import { OSM_ATTRIBUTION } from "../osm";
import type { PlayerInput, TravelMode } from "../player";
import { BELL_MIN, JourneyWorld, type MapWindow } from "../session";
import { JourneyRun } from "../world";
import { dist } from "../geom";
import { JourneyScene, type CameraView } from "./JourneyScene";
import { Joystick } from "./Joystick";
import { MiniMap } from "./MiniMap";

type Phase = "loading" | "choose" | "play" | "done" | "error";

/** Giờ vào lớp trong game và giờ xuất phát (phút tính từ 0 giờ). */
const START_MIN = 6 * 60 + 52;

function newSeed(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] || 1;
}

/** Giờ xuất phát của lượt (tính theo độ dài đường đi). */
const startOf = (run: JourneyRun) => run.trip?.startMin ?? START_MIN;

const km = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace(".", ",")} km` : `${Math.round(m)} m`);

function clock(t: number, startMin = START_MIN): string {
  const m = startMin + t / 60;
  const h = Math.floor(m / 60);
  const mm = Math.floor(m % 60);
  const ss = Math.floor((t % 60) as number);
  return `${h}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

export default function JourneyGame() {
  const [phase, setPhase] = useState<Phase>("loading");
  const [world, setWorld] = useState<JourneyWorld | null>(null);
  // cửa sổ bản đồ đang chơi (bản đồ 10 km chỉ dựng quanh học sinh) và cửa sổ quanh trường (để bắt đầu lượt mới)
  const [win, setWin] = useState<MapWindow | null>(null);
  const home = useRef<MapWindow | null>(null);
  // đang tải đoạn đường mới: false hoặc dòng chữ hiện cho học sinh
  const [shifting, setShifting] = useState<string | false>(false);
  const busyRef = useRef(false);
  const [intro, setIntro] = useState<string | null>(null);
  const [run, setRun] = useState<JourneyRun | null>(null);
  const [view, setView] = useState<CameraView>("third");
  const [toast, setToast] = useState<MistakeEvent | null>(null);
  const [showLog, setShowLog] = useState(false);
  // Đồ họa nhẹ: tự bật khi FPS thấp kéo dài (bóng đổ tắt, tầm vẽ ngắn)
  const [low, setLow] = useState(false);
  const goLow = useCallback(() => setLow(true), []);
  const [, setTick] = useState(0);
  const input = useRef<PlayerInput>({ fwd: 0, turn: 0 });
  const highlight = useRef<{ vehicle: number; until: number } | null>(null);
  const touch = useMemo(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches, []);

  // Tải chỉ mục bản đồ chia ô + dựng cửa sổ quanh trường (tệp tĩnh – © OpenStreetMap contributors)
  useEffect(() => {
    let alive = true;
    JourneyWorld.open("/journey/tdn")
      .then(({ world, first }) => {
        if (!alive) return;
        setWorld(world);
        home.current = first;
        setWin(first);
        // tải sẵn mạng đường cả vùng (tìm đường nhà → trường)
        void world.loadGraph().catch(() => undefined);
        setPhase("choose");
      })
      .catch(() => alive && setPhase("error"));
    return () => {
      alive = false;
    };
  }, []);

  const attach = useCallback((r: JourneyRun) => {
    r.onMistake = (m) => {
      setToast(m);
      if (m.code === "vung-mu-xe-lon" && m.vehicle !== undefined) highlight.current = { vehicle: m.vehicle, until: performance.now() / 1000 + 4 };
    };
    // Bản dev: cho script chụp ảnh đặt nhân vật vào chỗ cần xem
    if (import.meta.env.DEV) (window as unknown as { __journeyRun?: JourneyRun }).__journeyRun = r;
  }, []);

  const start = useCallback(
    (mode: TravelMode) => {
      if (!world) return;
      setPhase("loading");
      // nhường một khung hình để màn "Đang chuẩn bị" kịp hiện (dựng xe chạy sẵn mất ~1 s)
      setTimeout(() => {
        world
          .startRun(mode, newSeed())
          .then(({ run: r, win: w }) => {
            attach(r);
            const t = r.trip;
            setIntro(t ? `Nhà em cách trường ${km(t.total)} theo đường đi. Xuất phát lúc ${clock(0, t.startMin).slice(0, -3)}, vào lớp lúc 7:00.` : null);
            input.current = { fwd: 0, turn: 0 };
            setWin(w);
            setRun(r);
            setShowLog(false);
            setToast(null);
            setPhase("play");
          })
          .catch(() => setPhase("error"));
      }, 30);
    },
    [world, attach],
  );

  // Giao diện cập nhật 4 lần / giây (cảnh 3D tự đọc mô phỏng mỗi khung hình); đi xa tâm cửa sổ → dựng cửa sổ mới phía trước
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  useEffect(() => {
    if (phase !== "play" || !run || !world) return;
    let alive = true;
    busyRef.current = false;
    let n = 0;
    const id = setInterval(() => {
      setTick((x) => x + 1);
      if (busyRef.current) return;
      if (run.arrived) {
        setPhase("done");
        return;
      }
      if (n++ % 4 === 0) void world.updateProgress(run);
      world.prefetch(run);
      const o = world.nextOrigin(run);
      if (!o) return;
      busyRef.current = true;
      setShifting("Đang tải đoạn đường phía trước…");
      world
        .buildWindow(o)
        .then((w) => {
          if (!alive) return;
          const r = world.continueRun(run, w);
          attach(r);
          setWin(w);
          setRun(r);
        })
        .catch(() => mounted.current && setPhase("error"))
        .finally(() => {
          busyRef.current = false;
          if (mounted.current) setShifting(false);
        });
    }, 250);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [phase, run, world, attach]);

  // Tua nhanh qua đoạn đường dài tới chỗ dừng kế tiếp (trước ngã tư có đèn, tối đa 1,5 km; 350 m cuối phải tự đi)
  const ffTarget = run && world ? world.fastForwardTarget(run) : null;
  const fastForward = useCallback(() => {
    if (!run || !world || busyRef.current || world.fastForwardTarget(run) === null) return;
    const jump = (world.fastForwardTarget(run) ?? 0) - (run.trip?.progress ?? 0);
    busyRef.current = true;
    setShifting(`Đang tua nhanh qua ${km(jump)} đường…`);
    world
      .fastForward(run)
      .then((res) => {
        if (!res || !mounted.current) return;
        attach(res.run);
        setWin(res.win);
        setRun(res.run);
      })
      .catch(() => mounted.current && setPhase("error"))
      .finally(() => {
        busyRef.current = false;
        if (mounted.current) setShifting(false);
      });
  }, [run, world, attach]);

  useEffect(() => {
    if (!intro) return;
    const id = setTimeout(() => setIntro(null), 7000);
    return () => clearTimeout(id);
  }, [intro]);

  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), 3800);
    return () => clearTimeout(id);
  }, [toast]);

  const ffRef = useRef(fastForward);
  ffRef.current = fastForward;
  // Bàn phím: mũi tên / WASD, Shift đi nhanh, C đổi góc nhìn, F tua nhanh
  useEffect(() => {
    if (phase !== "play") return;
    const keys = new Set<string>();
    const sync = () => {
      const up = keys.has("ArrowUp") || keys.has("KeyW");
      const down = keys.has("ArrowDown") || keys.has("KeyS");
      const left = keys.has("ArrowLeft") || keys.has("KeyA");
      const right = keys.has("ArrowRight") || keys.has("KeyD");
      input.current = { fwd: (up ? 1 : 0) - (down ? 1 : 0), turn: (right ? 1 : 0) - (left ? 1 : 0), run: keys.has("ShiftLeft") || keys.has("ShiftRight") };
    };
    const down = (e: KeyboardEvent) => {
      if (e.code === "KeyC") {
        setView((v) => (v === "third" ? "first" : "third"));
        return;
      }
      if (e.code === "KeyF") {
        ffRef.current();
        return;
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
      keys.add(e.code);
      sync();
    };
    const up = (e: KeyboardEvent) => {
      keys.delete(e.code);
      sync();
    };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, [phase]);

  const webgl = useMemo(() => hasWebGL(), []);
  const distLeft =
    run && world && run.trip ? Math.max(world.remaining(run), run.gate ? dist(run.player, run.gate) : 0) : run && run.gate ? dist(run.player, run.gate) : 0;
  const late = run ? startOf(run) + run.time / 60 > BELL_MIN : false;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-[#BFD7EA] text-ink">
      {run && win && webgl && (phase === "play" || phase === "done") && (
        <SafeCanvas
          label="Đường phố quanh trường – học sinh đang đi học"
          fallback={<NoWebGL />}
          className="absolute inset-0"
          fov={60}
          allowShadows={!touch}
          maxDpr={1.5}
        >
          <JourneyScene
            key={`${win.origin.x},${win.origin.y}`}
            run={run}
            layout={win.layout}
            kit={win.kit}
            shadows={!touch && !low}
            low={low}
            onSlow={goLow}
            view={view}
            input={input}
            highlight={highlight}
            paused={phase !== "play" || showLog || !!shifting}
          />
        </SafeCanvas>
      )}

      {/* thanh trên */}
      <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
        <div className="pointer-events-auto flex items-center gap-2 rounded-2xl bg-white/90 py-1.5 pl-1.5 pr-3 shadow-md md:rounded-full md:pr-4">
          <Link to="/" aria-label="Thoát trò chơi" className="inline-flex size-9 items-center justify-center rounded-full hover:bg-cream">
            <X className="size-5" aria-hidden />
          </Link>
          <div className="leading-tight">
            <p className="hidden text-xs font-bold text-muted md:block">My journey to school · bản thử</p>
            <p className="whitespace-nowrap text-sm font-extrabold">Hành trình đến trường</p>
          </div>
        </div>
        {phase === "play" && run && (
          <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
            <span
              className={`rounded-full px-3 py-1.5 text-sm font-extrabold shadow-md ${late ? "bg-danger text-white" : "bg-white/90"}`}
              title="Giờ trong trò chơi – vào lớp lúc 7:00"
            >
              {clock(run.time, startOf(run))}
            </span>
            <span className="rounded-full bg-white/90 px-3 py-1.5 text-sm font-bold shadow-md">
              <School className="mr-1 inline size-4" aria-hidden />
              {km(distLeft)}
            </span>
            {ffTarget !== null && (
              <button
                type="button"
                onClick={fastForward}
                disabled={!!shifting}
                className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-3 text-sm font-bold text-ink shadow-md hover:opacity-90 disabled:opacity-60"
                title="Tua nhanh tới ngã tư có đèn kế tiếp (phím F)"
              >
                <FastForward className="size-4" aria-hidden /> Tua nhanh {km(ffTarget - (run.trip?.progress ?? 0))}
              </button>
            )}
            <button
              type="button"
              onClick={() => setView((v) => (v === "third" ? "first" : "third"))}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/90 px-3 text-sm font-bold shadow-md hover:bg-cream"
              aria-label={view === "third" ? "Chuyển sang góc nhìn thứ nhất" : "Chuyển sang góc nhìn thứ ba"}
            >
              <Camera className="size-4" aria-hidden /> {view === "third" ? "Góc nhìn 3" : "Góc nhìn 1"}
            </button>
            <button
              type="button"
              onClick={() => setShowLog(true)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/90 px-3 text-sm font-bold shadow-md hover:bg-cream"
            >
              <BookOpen className="size-4" aria-hidden /> Sổ lỗi
            </button>
          </div>
        )}
      </div>

      {/* thông báo lỗi tức thì */}
      {phase === "play" && toast && (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-3 top-28 mx-auto max-w-md md:top-20 rounded-2xl bg-danger/95 px-4 py-3 text-white shadow-xl"
        >
          <p className="text-base font-extrabold">{MISTAKES[toast.code].title}</p>
          <p className="text-sm font-semibold">{MISTAKES[toast.code].short}</p>
        </div>
      )}

      {phase === "play" && run && (
        <>
          <div className="pointer-events-none absolute bottom-4 right-4 flex flex-col items-end gap-2">
            <MiniMap run={run} />
            <p className="rounded bg-white/70 px-1.5 text-[10px] font-medium">{OSM_ATTRIBUTION}</p>
          </div>
          {touch ? (
            <div className="absolute bottom-6 left-6">
              <Joystick input={input} />
            </div>
          ) : (
            <p className="pointer-events-none absolute bottom-4 left-4 max-w-sm rounded-2xl bg-ink/80 px-3 py-2 text-xs font-medium text-white">
              Mũi tên hoặc W A S D để {run.player.mode === "walk" ? "đi" : "đạp xe"} ·{" "}
              {run.player.mode === "walk" ? "Shift đi nhanh · " : "mũi tên xuống để phanh · "}C đổi góc nhìn · F tua nhanh
            </p>
          )}
        </>
      )}

      {phase === "play" && shifting && (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-0 top-1/3 mx-auto w-fit rounded-full bg-ink/85 px-4 py-2 text-sm font-bold text-white shadow-lg"
        >
          {shifting}
        </div>
      )}
      {phase === "play" && intro && !shifting && (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-3 bottom-28 mx-auto max-w-md rounded-2xl bg-white/95 px-4 py-3 text-center text-sm font-bold shadow-xl"
        >
          {intro}
        </div>
      )}

      {phase === "loading" && (
        <Center>
          <p className="text-lg font-extrabold">Đang chuẩn bị đường phố…</p>
          <p className="text-sm text-muted">Dữ liệu bản đồ {OSM_ATTRIBUTION}</p>
        </Center>
      )}
      {phase === "error" && (
        <Center>
          <p className="text-lg font-extrabold">Chưa tải được bản đồ</p>
          <Button onClick={() => window.location.reload()}>Tải lại</Button>
        </Center>
      )}
      {!webgl && phase !== "loading" && <NoWebGL />}

      {phase === "choose" && world && (
        <Center wide>
          <p className="text-sm font-bold uppercase tracking-wide text-muted">My journey to school</p>
          <h1 className="text-2xl font-extrabold md:text-3xl">Hành trình đến trường</h1>
          <p className="mt-2 text-[15px]">
            Sáng nay em tự đến <b>{world.schoolName}</b> trên đường phố thật của Thành phố Hồ Chí Minh. Mỗi lần chơi, nhà em ở một chỗ khác (trong vòng 10 km)
            và xe cộ cũng khác. Đoạn đường dài có thể tua nhanh, nhưng các ngã tư có đèn và đoạn gần cổng trường em phải tự đi. Đến cổng trường <b>an toàn</b>{" "}
            và <b>trước 7:00</b>.
          </p>
          <p className="mt-2 text-sm text-muted">
            Đi sai (vào vùng mù xe lớn, qua đường sai chỗ…) sẽ có cảnh báo ngay; các lỗi được ghi vào <b>Sổ lỗi</b> để em xem lại khi muốn.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <ModeCard
              icon={<Footprints className="size-6" aria-hidden />}
              title="Đi bộ"
              text="Nhà cách trường 0,4–2 km. Đi trên vỉa hè, qua đường ở vạch kẻ hoặc chỗ có đèn."
              onClick={() => start("walk")}
            />
            <ModeCard
              icon={<Bike className="size-6" aria-hidden />}
              title="Xe đạp"
              text="Nhà cách trường 1–10 km. Đạp sát mép đường bên phải, cẩn thận xe lớn khi rẽ."
              onClick={() => start("bike")}
            />
          </div>
          <p className="mt-4 text-xs text-muted">
            Bản thử: bản đồ thật bán kính 10 km quanh trường, đường phía trước được tải dần khi em đi. Đường, ngã tư, đèn tín hiệu, vạch qua đường, vị trí các
            tòa nhà và trạm xe buýt (tên, mái che) lấy từ dữ liệu {OSM_ATTRIBUTION}. Chiều cao, mặt tiền, cửa hàng, cây, cột đèn chiếu sáng, số làn đường và
            biển trạm xe buýt (chưa theo mẫu QCVN 41:2024) là cảnh minh họa.
          </p>
        </Center>
      )}

      {phase === "done" && run && <Summary run={run} onAgain={() => setPhase("choose")} />}
      {showLog && run && phase === "play" && <MistakeLog run={run} onClose={() => setShowLog(false)} />}
    </div>
  );
}

function Center({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/30 p-4">
      <div className={`w-full ${wide ? "max-w-2xl" : "max-w-sm"} rounded-[28px] bg-white p-6 text-center shadow-xl`}>{children}</div>
    </div>
  );
}

function ModeCard({ icon, title, text, onClick }: { icon: React.ReactNode; title: string; text: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-2 rounded-2xl bg-cream p-4 text-center ring-1 ring-ink/10 hover:bg-primary-soft focus-visible:outline-info"
    >
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-primary text-ink">{icon}</span>
      <span className="text-lg font-extrabold">{title}</span>
      <span className="text-sm">{text}</span>
    </button>
  );
}

function NoWebGL() {
  return (
    <Center>
      <p className="font-extrabold">Máy chưa chạy được cảnh 3D</p>
      <p className="text-sm text-muted">Trò chơi này cần trình duyệt có WebGL.</p>
    </Center>
  );
}

function MistakeList({ run }: { run: JourneyRun }) {
  if (run.mistakes.length === 0) return <p className="rounded-2xl bg-safe-soft p-3 font-bold text-safe-ink">Chưa có lỗi nào. Giỏi lắm!</p>;
  return (
    <ol className="space-y-3 text-left">
      {run.mistakes.map((m, i) => {
        const d = MISTAKES[m.code];
        return (
          <li key={i} className="rounded-2xl bg-cream p-3">
            <p className="font-extrabold">
              {i + 1}. {d.title} <span className="text-sm font-semibold text-muted">· {clock(m.t, startOf(run))}</span>
            </p>
            <p className="mt-1 text-sm">{d.explain}</p>
            <p className="mt-1 text-sm">
              <b>Cách làm đúng:</b> {d.fix}
            </p>
            {d.law.map((k) => (
              <LawQuote key={k} k={k as LawKey} />
            ))}
          </li>
        );
      })}
    </ol>
  );
}

function MistakeLog({ run, onClose }: { run: JourneyRun; onClose: () => void }) {
  return (
    <div className="absolute inset-0 z-10 flex items-end justify-center bg-ink/40 p-3 md:items-center">
      <div className="max-h-[85%] w-full max-w-xl overflow-y-auto rounded-[28px] bg-white p-5 shadow-xl">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xl font-extrabold">Sổ lỗi của em</h2>
          <button type="button" onClick={onClose} aria-label="Đóng sổ lỗi" className="inline-flex size-9 items-center justify-center rounded-full bg-cream">
            <X className="size-5" aria-hidden />
          </button>
        </div>
        <MistakeList run={run} />
        <p className="mt-3 text-xs text-muted">Trò chơi tạm dừng khi mở sổ lỗi. Bản thử chưa lưu sổ lỗi lên tài khoản.</p>
      </div>
    </div>
  );
}

function Summary({ run, onAgain }: { run: JourneyRun; onAgain: () => void }) {
  const late = startOf(run) + run.time / 60 > BELL_MIN;
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/40 p-4">
      <div className="max-h-[92%] w-full max-w-xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-xl">
        <p className="text-sm font-bold uppercase text-muted">Đã đến cổng trường</p>
        <h2 className="text-2xl font-extrabold">{late ? "Đến nơi nhưng hơi muộn" : "Đến trường đúng giờ!"}</h2>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <Stat label="Điểm an toàn" value={`${run.safetyScore}/100`} />
          <Stat label="Giờ đến" value={clock(run.time, startOf(run))} />
          <Stat label="Số lỗi" value={String(run.mistakes.length)} />
        </div>
        {run.trip && (
          <p className="mt-3 text-sm">
            Quãng đường từ nhà: <b>{km(run.trip.total)}</b>
            {run.trip.skipped > 0 && (
              <>
                {" "}
                · em tự đi <b>{km(Math.max(0, run.trip.total - run.trip.skipped))}</b>, tua nhanh {km(run.trip.skipped)}
              </>
            )}
          </p>
        )}
        <h3 className="mt-4 text-lg font-extrabold">Những gì em gặp trên đường</h3>
        <div className="mt-2">
          <MistakeList run={run} />
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={onAgain}>
            <RotateCcw className="size-5" aria-hidden /> Đi lại – nhà mới
          </Button>
          <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 font-bold">
            <MapIcon className="size-5" aria-hidden /> Về trang chủ
          </Link>
        </div>
        <p className="mt-3 text-xs text-muted">Bản thử chưa lưu điểm. Dữ liệu đường {OSM_ATTRIBUTION}.</p>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-cream p-2">
      <p className="text-xs font-bold text-muted">{label}</p>
      <p className="text-lg font-extrabold">{value}</p>
    </div>
  );
}
