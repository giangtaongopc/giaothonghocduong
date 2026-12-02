// Màn chơi "My journey to school – Hành trình đến trường" (bản thử, bản đồ 10 km quanh Trường Trần Đại Nghĩa).
// Chọn cách đi (đi bộ, xe đạp, xe đạp điện, người thân đưa, xe buýt, xe công nghệ) → chuẩn bị → đi từ nhà (ngẫu nhiên theo
// hạt giống) tới cổng trường → tổng kết; sổ lỗi chỉ mở khi học sinh muốn xem. Đã đăng nhập (được lưu điểm) → lượt về tới
// trường lưu vào sổ lỗi của tài khoản (migration 070, src/lib/journeyApi.ts); khách chỉ xem trên máy.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router";
import {
  Motorbike,
  Bike,
  BookOpen,
  Bus,
  Camera,
  CarFront,
  FastForward,
  Footprints,
  Gauge,
  ArrowUp,
  CornerUpLeft,
  CornerUpRight,
  Flag,
  MoveUpLeft,
  MoveUpRight,
  Undo2,
  Map as MapIcon,
  RotateCcw,
  School,
  Smartphone,
  Truck,
  Users,
  X,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui";
import { LawQuote } from "@/components/LawQuote";
import type { LawKey } from "@/content/law36";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { hasWebGL } from "@/lib/webgl";
import { useAuth } from "@/lib/auth";
import { myJourneyRuns, saveJourneyRun, type JourneyMyRuns, type JourneySaveState } from "@/lib/journeyApi";
import { MISTAKES, type MistakeEvent } from "../mistakes";
import { MAP_ATTRIBUTION, OSM_ATTRIBUTION } from "../osm";
import type { PlayerInput } from "../player";
import { BELL_MIN, JourneyWorld, type HomeSpot, type MapWindow, type TripChoice, type TripOptions } from "../session";
import { BLIND_FAIL_S, JourneyRun, type TripKind } from "../world";
import { heavyOf } from "../mistakes";
import { dist } from "../geom";
import { JourneyScene, type CameraView } from "./JourneyScene";
import { Joystick } from "./Joystick";
import { MiniMap } from "./MiniMap";
import { IntroSatellite } from "./IntroSatellite";
import { LoadingScreen } from "./LoadingScreen";
import { JourneyCredits } from "./JourneyCredits";
import { VehicleSpecs } from "./VehicleSpecs";
import { loadVisionTable } from "@/game/vision/visionData";
import { preloadToyTraffic } from "../chars/toyLibrary";
import { prebakeLooks } from "../chars/bake";
import { PED_LOOKS } from "../chars/looks";
import { loadShells, type ShellEntry, type ShellMode } from "../shells";
import { specLine, type SelfMode } from "../vehicles";
import { maneuverText, nextManeuver, type Turn } from "../nav";
import { fxActivityStart } from "@/fx/store";
import { fxVibrate, playSound } from "@/fx/sound";

type Phase = "boot" | "loading" | "intro" | "choose" | "prepare" | "play" | "done" | "error";

/** Tên cách đi (tổng kết, thanh trên). */
const KIND_LABEL: Record<TripKind, string> = {
  walk: "Đi bộ",
  bike: "Xe đạp",
  ebike: "Xe đạp điện",
  moto: "Xe máy 50cc",
  parent: "Người thân đưa",
  bus: "Xe buýt",
  ride: "Xe công nghệ",
};

/** Giờ vào lớp trong game và giờ xuất phát (phút tính từ 0 giờ). */
const START_MIN = 6 * 60 + 52;

function newSeed(): number {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] || 1;
}

/** Giờ xuất phát của lượt (tính theo độ dài đường đi). */
const startOf = (run: JourneyRun) => run.trip?.startMin ?? START_MIN;

/** Tên xe lớn hiện trong cảnh báo vùng mù. */
const HEAVY_NAME: Record<string, string> = { truck: "xe tải", bus: "xe buýt", container: "xe container" };
/** Ngồi được vào cabin xe lớn trong bán kính này (m). */
const CAB_NEAR = 30;

/** Xe lớn gần học sinh nhất trong CAB_NEAR (để ngồi vào cabin xem tài xế thấy gì). */
function nearHeavy(run: JourneyRun): number | null {
  if (run.player.mode === "ride") return null;
  let best: number | null = null;
  let bd = CAB_NEAR;
  for (const v of run.sim.vehicles) {
    if (!heavyOf(v.type)) continue;
    const d = Math.hypot(v.pose.x - run.player.x, v.pose.y - run.player.y);
    if (d < bd) {
      bd = d;
      best = v.id;
    }
  }
  return best;
}

/**
 * Điểm kỹ năng (chỉ hiện ở màn tổng kết, không lưu – máy chủ chỉ lưu điểm an toàn tự tính lại): an toàn 60 + đúng giờ 20
 * (muộn mỗi phút trừ 2) + tránh vùng mù xe lớn 20 (mỗi giây ở trong vùng mù trừ 2).
 */
function skillScore(run: JourneyRun): number {
  const lateMin = Math.max(0, startOf(run) + run.time / 60 - BELL_MIN);
  const onTime = Math.max(0, 20 - 2 * lateMin);
  const blind = Math.max(0, 20 - 2 * run.blindTotal);
  return Math.round(run.safetyScore * 0.6 + onTime + blind);
}

const km = (m: number) => (m >= 1000 ? `${(m / 1000).toFixed(1).replace(".", ",")} km` : `${Math.round(m)} m`);

function clock(t: number, startMin = START_MIN): string {
  const m = startMin + t / 60;
  const h = Math.floor(m / 60);
  const mm = Math.floor(m % 60);
  const ss = Math.floor((t % 60) as number);
  return `${h}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
}

export default function JourneyGame() {
  const [phase, setPhase] = useState<Phase>("boot");
  // màn tải: tiến trình thật (0…1), đã sẵn sàng (nút Bắt đầu hành trình), hộp bản quyền & nguồn
  const [bootProgress, setBootProgress] = useState(0);
  const [bootReady, setBootReady] = useState(false);
  const [showCredits, setShowCredits] = useState(false);
  // bảng thông số phương tiện; vỏ .glb của xe học sinh (public/journey/models/models.json – không có thì xe đồ chơi)
  const [showSpecs, setShowSpecs] = useState(false);
  const [shells, setShells] = useState<Partial<Record<ShellMode, ShellEntry>>>({});
  // màn mở đầu "vệ tinh": hạt giống chọn nhà, bản ngắn (chơi lại), nhà đã chọn, cách đi hợp với nhà đó
  const [introRun, setIntroRun] = useState<{ seed: number; short: boolean }>(() => ({ seed: newSeed(), short: false }));
  const [startHome, setStartHome] = useState<HomeSpot | null>(null);
  const [options, setOptions] = useState<TripOptions | null>(null);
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
  // đang ngồi ở ghế lái xe lớn (id xe) – xem tài xế thấy gì qua kính và gương
  const [cab, setCab] = useState<number | null>(null);
  // cảnh 3D của cửa sổ bản đồ hiện tại đã biên dịch shader xong (trước đó hiện màn chờ)
  const [readyKey, setReadyKey] = useState("");
  const leaveCab = useCallback(() => setCab(null), []);
  const blindWas = useRef<{ vid: number; danger: boolean } | null>(null);
  const [toast, setToast] = useState<MistakeEvent | null>(null);
  const [showLog, setShowLog] = useState(false);
  // cách đi đang chuẩn bị (màn câu hỏi trước khi đi) và hộp chọn cách xuống xe
  const [prep, setPrep] = useState<TripKind | null>(null);
  const [alighting, setAlighting] = useState(false);
  // Đồ họa nhẹ: tự bật khi FPS thấp kéo dài (bóng đổ tắt, tầm vẽ ngắn)
  // điện thoại / máy bảng: bật sẵn đồ họa nhẹ (tầm vẽ ngắn, sương gần) – đỡ giật ngay từ đầu, không đợi FPS tụt mới hạ
  const [low, setLow] = useState(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches);
  const goLow = useCallback(() => setLow(true), []);
  const [, setTick] = useState(0);
  const input = useRef<PlayerInput>({ fwd: 0, turn: 0 });
  const highlight = useRef<{ vehicle: number; until: number } | null>(null);
  const touch = useMemo(() => typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches, []);

  // Tải chỉ mục bản đồ chia ô + dựng cửa sổ quanh trường (tệp tĩnh – © OpenStreetMap contributors)
  useEffect(() => {
    let alive = true;
    setBootProgress(0.05);
    // bộ mô hình xe đồ chơi dựng trong Web Worker song song với tải bản đồ (luồng chính không đứng hình)
    void preloadToyTraffic().catch(() => undefined);
    JourneyWorld.open("/journey/tdn")
      .then(async ({ world, first }) => {
        if (!alive) return;
        setBootProgress(0.3);
        // mạng đường cả vùng (tìm đường nhà → trường) – tiến trình theo byte; rồi bản đồ toàn cảnh cho màn vệ tinh
        await world.loadGraph((p) => alive && setBootProgress(0.3 + 0.55 * p));
        // bản đồ toàn cảnh + bảng vùng mù tính sẵn của xe tải / xe buýt (tra đúng loại người: đi bộ / xe đạp / xe máy –
        // lỗi tải thì dùng đa giác vùng mù chung) + danh sách vỏ .glb
        await Promise.all([
          fetch("/journey/tdn/overview.json").then((r) => r.arrayBuffer()),
          loadVisionTable("xe-tai").catch(() => null),
          loadVisionTable("xe-buyt").catch(() => null),
          loadShells().then((sh) => alive && setShells(sh)),
        ]);
        if (!alive) return;
        setWorld(world);
        home.current = first;
        setWin(first);
        setBootProgress(1);
        // người đi bộ kiểu đồ chơi: nướng trước từng vai lúc rảnh (trong màn vệ tinh / chọn cách đi)
        void prebakeLooks(PED_LOOKS, "low");
        // chờ thêm 300 ms rồi mới hiện nút (trình duyệt kịp xử lý xong dữ liệu)
        setTimeout(() => alive && setBootReady(true), 300);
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
    if (import.meta.env.DEV || import.meta.env.VITE_JOURNEY_DEBUG === "1") (window as unknown as { __journeyRun?: JourneyRun }).__journeyRun = r;
  }, []);

  const start = useCallback(
    (choice: TripChoice) => {
      if (!world) return;
      setPhase("loading");
      // nhường một khung hình để màn "Đang chuẩn bị" kịp hiện (dựng xe chạy sẵn mất ~1 s)
      setTimeout(() => {
        // chờ bộ mô hình xe (Worker) xong – thường đã xong từ lúc xem màn vệ tinh
        Promise.all([world.startRun({ ...choice, home: choice.home ?? startHome?.node }, newSeed()), preloadToyTraffic()])
          .then(([{ run: r, win: w }]) => {
            attach(r);
            setIntro(introText(r, choice));
            input.current = { fwd: 0, turn: 0 };
            setWin(w);
            setRun(r);
            setShowLog(false);
            setAlighting(false);
            // lỗi lúc chuẩn bị (mũ, dây đai…) báo ngay khi xuất phát
            setToast(r.mistakes[r.mistakes.length - 1] ?? null);
            setPhase("play");
          })
          .catch(() => setPhase("error"));
      }, 30);
    },
    [world, attach, startHome],
  );

  /** Chọn nhà khác / đi lại: chạy lại màn vệ tinh bản ngắn với hạt giống mới. */
  const newHome = useCallback(() => {
    setStartHome(null);
    setOptions(null);
    setIntroRun({ seed: newSeed(), short: true });
    setPhase("intro");
  }, []);

  // Chọn cách đi: đi bộ / xe đạp đi luôn; cách khác qua màn chuẩn bị
  const choose = useCallback(
    (kind: TripKind) => {
      if (kind === "walk" || kind === "bike" || kind === "bus") start({ kind });
      // xe máy 50cc, xe đạp điện, người thân, xe công nghệ: qua màn chuẩn bị (tuổi, mũ, dây đai…)
      else {
        setPrep(kind);
        setPhase("prepare");
      }
    },
    [start],
  );

  // Lên / xuống xe (nút trên màn hình hoặc phím E)
  const act = useCallback(() => {
    if (!run || busyRef.current) return;
    const a = run.carrierAction;
    if (a === "board") run.board();
    else if (a === "alight") {
      if (run.carrier?.type === "bus") run.alight();
      else setAlighting(true);
    }
    setTick((x) => x + 1);
  }, [run]);
  const actRef = useRef(act);
  actRef.current = act;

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
      // âm thanh + rung theo vùng mù: vào vùng mù một tiếng; xe đang rẽ thì kêu dồn dập
      const bl = run.blind;
      const was = blindWas.current;
      if (bl && (!was || was.vid !== bl.vid || (bl.danger && !was.danger))) {
        playSound(bl.danger ? "alert.near" : "ui.tick");
        fxVibrate(bl.danger ? [120, 60, 120] : 80);
      } else if (bl?.danger) playSound("ui.tick");
      blindWas.current = bl ? { vid: bl.vid, danger: bl.danger } : null;
      if (run.failed) {
        playSound("alert.crash");
        fxVibrate(400);
        setCab(null);
        setPhase("done");
        return;
      }
      if (run.arrived) {
        playSound("ui.complete");
        setCab(null);
        setPhase("done");
        return;
      }
      if (n++ % 4 === 0) void world.updateProgress(run);
      // xe chở lệch xa tuyến (mạng làn thiếu chỗ rẽ): coi như đi đường vòng, tua về lại tuyến
      if (world.shouldRecover(run)) {
        busyRef.current = true;
        setShifting("Xe đi đường vòng – đang về lại đường tới trường…");
        world
          .recover(run)
          .then((res) => {
            if (!alive || !res) return;
            attach(res.run);
            setWin(res.win);
            setRun(res.run);
          })
          .catch(() => mounted.current && setPhase("error"))
          .finally(() => {
            busyRef.current = false;
            if (mounted.current) setShifting(false);
          });
        return;
      }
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

  useEffect(() => setCab(null), [run]);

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
      if (e.code === "KeyE") {
        actRef.current();
        return;
      }
      if (e.code === "KeyV") {
        setCab((c) => (c !== null ? null : nearCabRef.current));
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

  const nearCab = phase === "play" && run && !shifting ? nearHeavy(run) : null;
  const nearCabRef = useRef(nearCab);
  nearCabRef.current = nearCab;
  const webgl = useMemo(() => hasWebGL(), []);
  const distLeft =
    run && world && run.trip ? Math.max(world.remaining(run), run.gate ? dist(run.player, run.gate) : 0) : run && run.gate ? dist(run.player, run.gate) : 0;
  const late = run ? startOf(run) + run.time / 60 > BELL_MIN : false;
  const riding = run?.player.mode === "ride";
  const action = phase === "play" && run && !shifting && !alighting ? run.carrierAction : null;
  const waiting = phase === "play" && run && !action && run.carrier?.waitStop !== undefined && !run.carrier.aboard;
  const leg = run?.trip?.legs[run.trip.leg];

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
            paused={phase !== "play" || showLog || !!shifting || alighting}
            mode={run.player.mode}
            shells={shells}
            cab={phase === "play" ? cab : null}
            onCabGone={leaveCab}
            onReady={() => setReadyKey(`${win.origin.x},${win.origin.y}`)}
          />
        </SafeCanvas>
      )}

      {/* màn chờ: cảnh đang biên dịch shader (lần đầu vào / sau khi dựng đoạn bản đồ mới) */}
      {run && win && phase === "play" && readyKey !== `${win.origin.x},${win.origin.y}` && !shifting && (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-[#BFD7EA]">
          <p className="rounded-2xl bg-white/90 px-4 py-3 font-bold shadow-md">Đang dựng đường phố quanh em…</p>
        </div>
      )}

      {/* chỉ đường: hướng rẽ kế tiếp dọc tuyến (học sinh tự đi) */}
      {phase === "play" && run?.trip && run.player.mode !== "ride" && !run.failed && <NavCard run={run} />}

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
            {riding && run.carrier && (
              <span className="hidden rounded-full bg-white/90 px-3 py-1.5 text-sm font-bold shadow-md sm:inline">
                {run.carrier.type === "bus" ? `Trên xe buýt${leg?.stopName ? ` · xuống ở ${leg.stopName}` : ""}` : `${run.carrier.driver} chở em`}
              </span>
            )}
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
            {(cab !== null || nearCab !== null) && (
              <button
                type="button"
                onClick={() => setCab((c) => (c !== null ? null : nearCab))}
                aria-pressed={cab !== null}
                className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm font-bold shadow-md ${cab !== null ? "bg-ink text-white" : "bg-primary text-ink hover:opacity-90"}`}
                title="Ngồi vào ghế lái xe lớn gần em – xem tài xế thấy gì qua kính và gương (phím V)"
              >
                <Truck className="size-4" aria-hidden /> {cab !== null ? "Rời cabin" : "Ngồi vào cabin tài xế"}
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
      <div className="pointer-events-none absolute inset-x-3 top-28 mx-auto flex max-w-md flex-col gap-2 md:top-20">
        {phase === "play" && toast && (
          <div role="status" className="rounded-2xl bg-danger/95 px-4 py-3 text-white shadow-xl">
            <p className="text-base font-extrabold">{MISTAKES[toast.code].title}</p>
            <p className="text-sm font-semibold">{MISTAKES[toast.code].short}</p>
          </div>
        )}

        {/* vùng mù xe lớn: cảnh báo thường trực khi em đang ở trong (đỏ + đếm ngược khi xe đang rẽ) */}
        {phase === "play" && run?.blind && (
          <div role="alert" className={`rounded-2xl px-4 py-3 shadow-xl ${run.blind.danger ? "bg-danger/95 text-white" : "bg-primary/95 text-ink"}`}>
            <p className="text-base font-extrabold">
              {run.blind.danger
                ? `${HEAVY_NAME[run.blind.type] ?? "Xe lớn"} đang rẽ – ra khỏi vùng mù ngay!`
                : `Em đang ở trong vùng mù của ${HEAVY_NAME[run.blind.type] ?? "xe lớn"}`}
            </p>
            <p className="text-sm font-semibold">
              {run.blind.danger
                ? "Tài xế không nhìn thấy em. Dừng lại, lùi ra phía sau xe, chờ xe rẽ xong."
                : "Tài xế không nhìn thấy em – đừng đi sát, đừng dừng cạnh đầu xe. Tránh xa vùng tô vàng."}
            </p>
            {run.blind.danger && (
              <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/30" aria-hidden>
                <div className="h-full bg-white" style={{ width: `${Math.max(0, 100 - (run.blind.t / BLIND_FAIL_S) * 100)}%` }} />
              </div>
            )}
          </div>
        )}
      </div>
      {phase === "play" && cab !== null && (
        <p className="pointer-events-none absolute inset-x-0 bottom-24 mx-auto max-w-[44%] rounded-2xl bg-ink/85 px-3 py-2 text-center text-xs font-semibold text-white md:max-w-sm md:text-sm">
          Em đang ngồi ở ghế lái xe lớn: nhìn qua kính và 3 khung gương – em có thấy chính mình không? Vùng tô vàng trên đường là chỗ tài xế không thấy.
        </p>
      )}

      {phase === "play" && run && (
        <>
          <div className="pointer-events-none absolute bottom-4 right-4 flex flex-col items-end gap-2">
            <MiniMap run={run} />
            <p className="rounded bg-white/70 px-1.5 text-[10px] font-medium">{MAP_ATTRIBUTION}</p>
          </div>
          {riding ? (
            <p className="pointer-events-none absolute bottom-4 left-4 max-w-[55%] rounded-2xl bg-ink/80 px-3 py-2 text-xs font-medium text-white">
              Em đang ngồi trên xe – ngồi yên, bám chắc.{touch ? "" : " C đổi góc nhìn · F tua nhanh"}
            </p>
          ) : touch ? (
            <div className="absolute bottom-6 left-6">
              <Joystick input={input} />
            </div>
          ) : (
            <p className="pointer-events-none absolute bottom-4 left-4 max-w-sm rounded-2xl bg-ink/80 px-3 py-2 text-xs font-medium text-white">
              Mũi tên hoặc W A S D để {run.player.mode === "walk" ? "đi" : "đi xe"} ·{" "}
              {/* Codex — bắt đầu: hướng dẫn đủ thao tác phanh rồi dắt lùi xe hai bánh. */}
              {run.player.mode === "walk" ? "Shift đi nhanh · " : "giữ mũi tên xuống/S để phanh rồi dắt lùi · "}C đổi góc nhìn · F tua nhanh · V cabin xe lớn
              {/* Codex — kết thúc. */}
              {run.carrier && !run.carrier.released ? " · E lên xe" : ""}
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
      {action && (
        <div className="absolute inset-x-0 bottom-36 flex justify-center md:bottom-24">
          <button
            type="button"
            onClick={act}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-6 text-base font-extrabold text-ink shadow-xl ring-2 ring-white hover:opacity-90"
          >
            {action === "board" ? <Bus className="size-5" aria-hidden /> : <Footprints className="size-5" aria-hidden />}
            {action === "board" ? "Lên xe buýt" : "Xuống xe"}
            {!touch && <span className="rounded bg-ink/10 px-1.5 text-xs">E</span>}
          </button>
        </div>
      )}
      {waiting && (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-0 bottom-36 mx-auto w-fit max-w-[90%] rounded-full bg-white/95 px-4 py-2 text-center text-sm font-bold shadow-lg md:bottom-24"
        >
          Đứng chờ trên vỉa hè ở trạm – xe buýt sắp tới. Chờ xe dừng hẳn rồi đến cửa xe để lên.
        </div>
      )}
      {alighting && run && run.carrier && (
        <AlightChoice
          type={run.carrier.type}
          onPick={(good) => {
            const t = run.carrier!.type;
            if (run.alight() && !good) run.flag(t === "car" ? "mo-cua-phia-duong" : "xuong-xe-phia-duong");
            setAlighting(false);
          }}
        />
      )}
      {phase === "play" && intro && !shifting && (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-3 bottom-28 mx-auto max-w-md rounded-2xl bg-white/95 px-4 py-3 text-center text-sm font-bold shadow-xl"
        >
          {intro}
        </div>
      )}

      {phase === "boot" && (
        <LoadingScreen
          progress={bootProgress}
          ready={bootReady}
          onCredits={() => setShowCredits(true)}
          onStart={() => {
            // bấm nút → mở khoá âm thanh ngay trong thao tác bấm (trình duyệt chặn tự phát tiếng)
            fxActivityStart();
            setPhase("intro");
          }}
        />
      )}
      {showCredits && <JourneyCredits shells={shells} onClose={() => setShowCredits(false)} />}
      {showSpecs && <VehicleSpecs shells={shells} onClose={() => setShowSpecs(false)} />}
      {phase === "loading" && (
        <Center>
          <p className="text-lg font-extrabold">Đang chuẩn bị đường phố…</p>
          <p className="text-sm text-muted">Dữ liệu bản đồ {MAP_ATTRIBUTION}</p>
        </Center>
      )}
      {phase === "error" && (
        <Center>
          <p className="text-lg font-extrabold">Chưa tải được bản đồ</p>
          <Button onClick={() => window.location.reload()}>Tải lại</Button>
        </Center>
      )}
      {!webgl && phase !== "loading" && phase !== "boot" && <NoWebGL />}

      {world && (phase === "intro" || phase === "choose" || phase === "prepare") && (
        <IntroSatellite
          key={introRun.seed}
          world={world}
          seed={introRun.seed}
          short={introRun.short}
          onDone={(h) => {
            setStartHome(h);
            setPhase((p) => (p === "intro" ? "choose" : p));
            void world.tripOptions(h).then(setOptions);
          }}
          onError={() => setPhase("error")}
        />
      )}
      {phase === "choose" && world && (
        <Center wide>
          <p className="text-sm font-bold uppercase tracking-wide text-muted">Điểm xuất phát</p>
          <h1 className="text-2xl font-extrabold md:text-3xl">{startHome ? `Nhà em cách trường ${km(startHome.walkM)}` : "Hành trình đến trường"}</h1>
          <p className="mt-2 text-[15px]">
            Sáng nay em tự đến <b>{world.schoolName}</b> trên đường phố thật của Thành phố Hồ Chí Minh. Đến cổng trường <b>an toàn</b> và <b>trước 7:00</b>.
            Đoạn đường dài có thể tua nhanh, nhưng các ngã tư có đèn và đoạn gần cổng trường em phải tự đi.
          </p>
          <p className="mt-1 text-sm text-muted">
            Đi sai sẽ có cảnh báo ngay; các lỗi được ghi vào <b>Sổ lỗi</b> để em xem lại.
          </p>
          <h2 className="mt-4 text-lg font-extrabold">Hôm nay em đi học bằng gì?</h2>
          {!options && <p className="mt-2 text-sm text-muted">Đang xem quanh nhà em có những cách đi nào…</p>}
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3">
            <ModeCard
              icon={<Footprints className="size-6" aria-hidden />}
              title="Đi bộ"
              text="Đi trên vỉa hè, qua đường ở vạch kẻ hoặc chỗ có đèn."
              opt={options?.walk}
              spec="walk"
              onClick={() => choose("walk")}
            />
            <ModeCard
              icon={<Bike className="size-6" aria-hidden />}
              title="Xe đạp"
              text="Đạp sát mép đường bên phải, cẩn thận xe lớn khi rẽ."
              opt={options?.bike}
              spec="bike"
              onClick={() => choose("bike")}
            />
            <ModeCard
              icon={<Zap className="size-6" aria-hidden />}
              title="Xe đạp điện"
              text="Đội mũ bảo hiểm, cài quai; xe chạy tối đa 25 km/h."
              opt={options?.ebike}
              spec="ebike"
              onClick={() => choose("ebike")}
            />
            <ModeCard
              icon={<Motorbike className="size-6" aria-hidden />}
              title="Xe máy 50cc"
              text="Chỉ dành cho học sinh đủ 16 tuổi. Đội mũ bảo hiểm, cài quai; đi đúng làn, không lên vỉa hè."
              opt={options?.moto}
              spec="moto"
              onClick={() => choose("moto")}
            />
            <ModeCard
              icon={<Users className="size-6" aria-hidden />}
              title="Người thân đưa"
              text="Bố mẹ, ông bà chở bằng xe máy hoặc ô tô. Ngồi đúng cách, xuống xe an toàn."
              opt={options?.parent}
              onClick={() => choose("parent")}
            />
            <ModeCard
              icon={<Bus className="size-6" aria-hidden />}
              title="Xe buýt"
              text="Đi bộ ra trạm gần nhà, chờ xe, lên xe và xuống ở trạm gần trường."
              opt={options?.bus}
              onClick={() => choose("bus")}
            />
            <ModeCard
              icon={<Smartphone className="size-6" aria-hidden />}
              title="Xe công nghệ"
              text="Dành cho học sinh lớn: phụ huynh đặt xe ôm hoặc taxi công nghệ đưa em đi."
              opt={options?.ride}
              onClick={() => choose("ride")}
            />
          </div>
          <button
            type="button"
            onClick={() => setShowSpecs(true)}
            className="mr-2 mt-3 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-bold"
          >
            <Gauge className="size-4" aria-hidden /> Bảng thông số phương tiện
          </button>
          <button type="button" onClick={newHome} className="mt-3 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-bold">
            <RotateCcw className="size-4" aria-hidden /> Chọn nhà khác
          </button>{" "}
          <button
            type="button"
            onClick={() => setShowCredits(true)}
            className="mt-3 inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 text-sm font-bold"
          >
            Bản quyền & Nguồn tài nguyên
          </button>
          <MyHistory />
          <p className="mt-4 text-xs text-muted">
            Bản thử: bản đồ thật bán kính 10 km quanh trường, đường phía trước được tải dần khi em đi. Đường, ngã tư, đèn tín hiệu, vạch qua đường, vị trí các
            tòa nhà và trạm xe buýt (tên, mái che) lấy từ dữ liệu {OSM_ATTRIBUTION}; chỗ OSM chưa vẽ nhà thì lấy đường viền nhà từ Overture Maps (dò từ ảnh vệ
            tinh: Google Open Buildings, Microsoft ML Buildings). Chiều cao (phần lớn ước theo diện tích nền), mặt tiền, cửa hàng, tum cầu thang và bồn nước
            trên sân thượng, cây, cột đèn chiếu sáng, số làn đường và biển trạm xe buýt (chưa theo mẫu QCVN 41:2024) là cảnh minh họa. Xe buýt chạy theo đường
            ngắn nhất giữa hai trạm thật, không theo lộ trình của tuyến xe buýt thật. Mái dốc chỉ vẽ ở nhà có ghi kiểu mái trong dữ liệu.
          </p>
        </Center>
      )}
      {phase === "prepare" && prep && (
        <Prepare
          kind={prep}
          onBack={() => setPhase("choose")}
          onDone={(c) => {
            setPrep(null);
            start(c);
          }}
        />
      )}

      {phase === "done" && run && <Summary run={run} onAgain={newHome} />}
      {showLog && run && phase === "play" && <MistakeLog run={run} onClose={() => setShowLog(false)} />}
    </div>
  );
}

/** Lời mở đầu lượt theo cách đi. */
function introText(r: JourneyRun, c: TripChoice): string | null {
  const t = r.trip;
  if (!t) return null;
  const go = `Xuất phát lúc ${clock(0, t.startMin).slice(0, -3)}, vào lớp lúc 7:00.`;
  if (c.kind === "bus") {
    const [a, b, w] = t.legs;
    return `Đi bộ ${km(a.route.length)} ra trạm ${a.stopName ?? "xe buýt"}, chờ xe buýt, xuống ở trạm ${b.stopName ?? "gần trường"} rồi đi bộ ${km(w.route.length)} vào trường. ${go}`;
  }
  if (c.kind === "parent" || c.kind === "ride") {
    const who = c.kind === "parent" ? `${c.driver ?? "Bố"} chở em` : "Xe công nghệ đưa em";
    return `${who} bằng ${c.vehicle === "car" ? "ô tô" : "xe máy"}, nhà cách trường ${km(t.total)}. ${go} Gần trường, xe dừng sát lề phải để em xuống.`;
  }
  return `Nhà em cách trường ${km(t.total)} theo đường đi. ${go}`;
}

interface Question {
  id: "driver" | "vehicle" | "helmet" | "belt" | "checked" | "age";
  title: string;
  options: { value: string; label: string }[];
}

const HELMET_Q: Question = {
  id: "helmet",
  title: "Em đội mũ thế nào?",
  options: [
    { value: "ok", label: "Mũ bảo hiểm có dấu hợp quy CR, vừa đầu, cài quai vừa khít" },
    { value: "loose", label: "Mũ bảo hiểm nhưng không cài quai cho thoải mái" },
    { value: "none", label: "Đội mũ lưỡi trai cho mát, đường gần mà" },
  ],
};
const BELT_Q: Question = {
  id: "belt",
  title: "Lên xe rồi, em làm gì?",
  options: [
    { value: "yes", label: "Ngồi ghế sau, thắt dây đai an toàn ngay" },
    { value: "no", label: "Ngồi ghế sau, không cần thắt dây vì đi gần" },
  ],
};

/** Xe gắn máy: hỏi tuổi trước (Luật 36, Điều 59 khoản 1 điểm a: đủ 16 tuổi mới được điều khiển xe gắn máy). */
const AGE_Q: Question = {
  id: "age",
  title: "Em đã đủ 16 tuổi chưa?",
  options: [
    { value: "16", label: "Em đã đủ 16 tuổi (học sinh THPT)" },
    { value: "under", label: "Em chưa đủ 16 tuổi" },
  ],
};

/** Câu hỏi chuẩn bị theo cách đi (và câu trả lời đã có – ví dụ chọn ô tô thì hỏi dây đai thay vì mũ). */
function questions(kind: TripKind, a: Record<string, string>): Question[] {
  if (kind === "ebike") return [HELMET_Q];
  if (kind === "moto") return [AGE_Q, ...(a.age === "16" ? [HELMET_Q] : [])];
  const vehicle: Question =
    kind === "parent"
      ? {
          id: "vehicle",
          title: "Đi bằng xe gì?",
          options: [
            { value: "motorbike", label: "Xe máy" },
            { value: "car", label: "Ô tô" },
          ],
        }
      : {
          id: "vehicle",
          title: "Phụ huynh đặt loại xe nào cho em?",
          options: [
            { value: "motorbike", label: "Xe ôm công nghệ (xe máy)" },
            { value: "car", label: "Taxi công nghệ (ô tô)" },
          ],
        };
  const safety = a.vehicle === "car" ? BELT_Q : HELMET_Q;
  if (kind === "parent")
    return [
      {
        id: "driver",
        title: "Hôm nay ai đưa em đi học?",
        options: ["Bố", "Mẹ", "Ông", "Bà", "Anh / chị"].map((x) => ({ value: x, label: x })),
      },
      vehicle,
      ...(a.vehicle ? [safety] : []),
    ];
  return [
    vehicle,
    {
      id: "checked",
      title: "Xe tới đón trước cửa nhà. Em làm gì trước khi lên xe?",
      options: [
        { value: "yes", label: "Đối chiếu biển số, loại xe, tên và ảnh tài xế với ứng dụng rồi mới lên" },
        { value: "no", label: "Thấy xe dừng trước nhà là lên ngay cho kịp giờ" },
      ],
    },
    ...(a.vehicle ? [safety] : []),
  ];
}

/** Màn chuẩn bị trước khi đi: chọn người đưa, loại xe, mũ / dây đai… – lựa chọn sai được ghi vào sổ lỗi khi xuất phát. */
function Prepare({ kind, onBack, onDone }: { kind: TripKind; onBack: () => void; onDone: (c: TripChoice) => void }) {
  const [a, setA] = useState<Record<string, string>>({});
  const qs = questions(kind, a);
  const underAge = kind === "moto" && a.age === "under";
  const ready = !underAge && qs.every((q) => a[q.id]) && (kind === "ebike" || kind === "moto" || !!a.vehicle);
  const submit = () => {
    const c: TripChoice = { kind };
    if (a.vehicle) c.vehicle = a.vehicle as "motorbike" | "car";
    c.driver = kind === "parent" ? a.driver : "Tài xế";
    if (a.helmet) c.helmet = a.helmet as "ok" | "loose" | "none";
    if (a.belt) c.belt = a.belt === "yes";
    if (a.checked) c.checked = a.checked === "yes";
    onDone(c);
  };
  return (
    <Center wide>
      <p className="text-sm font-bold uppercase tracking-wide text-muted">Chuẩn bị · {KIND_LABEL[kind]}</p>
      <h2 className="text-2xl font-extrabold">Trước khi lên đường</h2>
      <div className="mt-3 space-y-4 text-left">
        {qs.map((q) => (
          <fieldset key={q.id}>
            <legend className="mb-2 font-extrabold">{q.title}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {q.options.map((o) => {
                const on = a[q.id] === o.value;
                return (
                  <button
                    key={o.value}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setA((x) => ({ ...x, [q.id]: o.value }))}
                    className={`rounded-2xl px-3 py-2.5 text-left text-sm font-semibold ring-1 ${on ? "bg-primary-soft ring-2 ring-primary" : "bg-cream ring-ink/10 hover:bg-primary-soft"}`}
                  >
                    {o.label}
                  </button>
                );
              })}
            </div>
          </fieldset>
        ))}
      </div>
      {underAge && (
        <div className="mt-4 rounded-2xl bg-danger-soft p-3 text-left text-sm">
          <p className="font-extrabold">Chưa đủ 16 tuổi thì chưa được lái xe gắn máy.</p>
          <LawQuote k={"D59_K1_A" as LawKey} />
          <p className="mt-1">Em quay lại chọn đi bộ, xe đạp, xe đạp điện hoặc nhờ người thân đưa nhé.</p>
        </div>
      )}
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" onClick={onBack} className="rounded-full bg-cream px-4 py-2 font-bold">
          {underAge ? "Chọn cách đi khác" : "Quay lại"}
        </button>
        <Button onClick={submit} disabled={!ready}>
          {kind === "ebike" ? (
            <Zap className="size-5" aria-hidden />
          ) : kind === "moto" ? (
            <Motorbike className="size-5" aria-hidden />
          ) : (
            <CarFront className="size-5" aria-hidden />
          )}{" "}
          Xác nhận – lên đường
        </Button>
      </div>
    </Center>
  );
}

/** Xe đã dừng sát lề phải: chọn cách xuống xe (sai thì ghi lỗi). */
function AlightChoice({ type, onPick }: { type: "motorbike" | "car" | "bus"; onPick: (good: boolean) => void }) {
  const opts =
    type === "car"
      ? [
          { good: true, label: "Nhìn ra phía sau và hai bên, mở cửa bên phải (phía vỉa hè) rồi xuống" },
          { good: false, label: "Mở luôn cửa bên trái (phía lòng đường) cho nhanh" },
        ]
      : [
          { good: true, label: "Chờ xe dừng hẳn, xuống phía vỉa hè, lên hẳn vỉa hè rồi mới tháo mũ" },
          { good: false, label: "Bước xuống phía lòng đường rồi vòng qua đầu xe" },
        ];
  return (
    <div className="absolute inset-0 z-10 flex items-end justify-center bg-ink/40 p-3 md:items-center">
      <div className="w-full max-w-md rounded-[28px] bg-white p-5 text-center shadow-xl">
        <p className="text-sm font-bold uppercase text-muted">Đã tới gần trường</p>
        <h2 className="text-xl font-extrabold">Xe đã dừng sát lề phải. Em xuống xe thế nào?</h2>
        <div className="mt-3 grid gap-2 text-left">
          {opts.map((o) => (
            <button
              key={o.label}
              type="button"
              onClick={() => onPick(o.good)}
              className="rounded-2xl bg-cream px-3 py-2.5 text-sm font-semibold ring-1 ring-ink/10 hover:bg-primary-soft"
            >
              {o.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function Center({ children, wide = false }: { children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="absolute inset-0 flex justify-center overflow-y-auto bg-ink/30 p-4">
      <div className={`my-auto w-full ${wide ? "max-w-2xl" : "max-w-sm"} rounded-[28px] bg-white p-6 text-center shadow-xl`}>{children}</div>
    </div>
  );
}

const TURN_ICON: Record<Turn, typeof ArrowUp> = {
  left: CornerUpLeft,
  right: CornerUpRight,
  "slight-left": MoveUpLeft,
  "slight-right": MoveUpRight,
  straight: ArrowUp,
  uturn: Undo2,
  arrive: Flag,
};

/** Khung chỉ đường góc trái: mũi tên + "Rẽ phải sau 80 m"; theo vạch xanh trên đường. */
function NavCard({ run }: { run: JourneyRun }) {
  const t = run.trip!;
  const m = nextManeuver(t.route, t.progress);
  const Icon = TURN_ICON[m.turn];
  const leg = t.legs[t.leg];
  return (
    <div className="pointer-events-none absolute left-3 top-[4.5rem] flex max-w-[60%] items-center gap-3 rounded-2xl bg-info px-3 py-2 text-white shadow-lg md:top-16">
      <Icon className="size-9 shrink-0" aria-hidden strokeWidth={2.6} />
      <div className="leading-tight">
        <p className="text-base font-extrabold md:text-lg">{maneuverText(m)}</p>
        <p className="text-xs font-semibold opacity-90">
          {t.kind === "bus" && leg?.stopName && t.leg === 0 ? `Ra trạm ${leg.stopName} · ` : ""}Theo vạch xanh trên đường
        </p>
      </div>
    </div>
  );
}

function ModeCard({
  icon,
  title,
  text,
  opt,
  onClick,
  spec,
}: {
  icon: React.ReactNode;
  title: string;
  text: string;
  /** Cách đi tự điều khiển: dòng thông số ngắn (vehicles.ts). */
  spec?: SelfMode;
  /** Cách đi có hợp với nhà em không (chưa tính xong → tạm khoá). */
  opt?: { ok: boolean; reason?: string };
  onClick: () => void;
}) {
  const ok = opt?.ok === true;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!ok}
      className="flex flex-col items-center gap-1.5 rounded-2xl bg-cream p-3 text-center ring-1 ring-ink/10 enabled:hover:bg-primary-soft focus-visible:outline-info disabled:opacity-55 sm:gap-2 sm:p-4"
    >
      <span className={`inline-flex size-10 items-center justify-center rounded-full sm:size-12 ${ok ? "bg-primary" : "bg-ink/10"} text-ink`}>{icon}</span>
      <span className="text-base font-extrabold sm:text-lg">{title}</span>
      <span className="text-xs sm:text-sm">{ok || !opt ? text : opt.reason}</span>
      {spec && <span className="text-[11px] font-bold text-muted sm:text-xs">{specLine(spec)}</span>}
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
            {(m.law ?? d.law).map((k) => (
              <LawQuote key={k} k={k as LawKey} />
            ))}
            {(m.law ?? d.law).length === 0 && m.code !== "va-cham" && (
              <p className="mt-1 text-xs text-muted">Đây là kỹ năng an toàn (lời khuyên), không phải câu chữ của luật.</p>
            )}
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
  const fail = run.failed;
  const who = fail?.vehicleType ? (HEAVY_NAME[fail.vehicleType] ?? "xe") : "xe";
  const { user, loading } = useAuth();
  const [saveId] = useState(() => crypto.randomUUID());
  const [account, setAccount] = useState<JourneySaveState | null>(null);
  useEffect(() => {
    if (loading) return;
    if (!user) {
      setAccount("guest");
      return;
    }
    let alive = true;
    const t = run.trip;
    void saveJourneyRun(saveId, {
      map: "tdn",
      kind: t?.kind ?? "walk",
      vehicle: run.carrier?.type ?? null,
      arrived: run.arrived,
      startMin: startOf(run),
      arriveMin: startOf(run) + run.time / 60,
      playSec: run.time,
      routeM: t ? t.total : null,
      selfM: t ? Math.max(0, t.total - t.skipped) : null,
      ffM: t ? t.skipped : null,
      detours: t?.detours ?? 0,
      mistakes: run.mistakes.map((m) => ({ code: m.code, t: m.t, x: m.x, y: m.y, vehicleType: m.vehicleType })),
    }).then((r) => alive && setAccount(r));
    return () => {
      alive = false;
    };
  }, [loading, user, run, saveId]);
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/40 p-4">
      <div className="max-h-[92%] w-full max-w-xl overflow-y-auto rounded-[28px] bg-white p-6 shadow-xl">
        <p className="text-sm font-bold uppercase text-muted">
          {fail ? "Chưa tới trường" : "Đã đến cổng trường"}
          {run.trip ? ` · ${KIND_LABEL[run.trip.kind]}` : ""}
        </p>
        <h2 className="text-2xl font-extrabold">
          {fail
            ? fail.reason === "vung-mu"
              ? `Em đứng quá lâu trong vùng mù khi ${who} đang rẽ`
              : `Em đã va chạm với ${who}`
            : late
              ? "Đến nơi nhưng hơi muộn"
              : "Đến trường đúng giờ!"}
        </h2>
        {fail && (
          <p className="mt-2 rounded-2xl bg-danger-soft p-3 text-sm font-semibold text-danger-ink">
            {fail.reason === "vung-mu"
              ? "Ngoài đời, xe lớn rẽ có thể cuốn người đứng sát thân xe vào gầm – tài xế không thấy em trong gương. Thấy xe lớn bật xi nhan hoặc bắt đầu rẽ: dừng lại, lùi ra xa, chờ xe rẽ xong rồi mới đi."
              : "Hãy giữ khoảng cách, quan sát kỹ trước khi sang đường hoặc chuyển hướng. Lượt này dừng lại – thử lại để đến trường an toàn nhé."}
          </p>
        )}
        <div className={`mt-3 grid gap-2 text-center ${fail ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}>
          {!fail && <Stat label="Điểm kỹ năng" value={`${skillScore(run)}/100`} />}
          <Stat label="Điểm an toàn" value={`${run.safetyScore}/100`} />
          <Stat label={fail ? "Dừng lúc" : "Giờ đến"} value={clock(run.time, startOf(run))} />
          <Stat label="Số lỗi" value={String(run.mistakes.length)} />
        </div>
        {!fail && (
          <p className="mt-2 text-xs text-muted">
            Điểm kỹ năng = an toàn × 0,6 + đúng giờ (20, muộn mỗi phút trừ 2) + tránh vùng mù xe lớn (20, mỗi giây ở trong vùng mù trừ 2; lượt này:{" "}
            {run.blindTotal.toFixed(1).replace(".", ",")} giây).
          </p>
        )}
        {run.trip && (
          <p className="mt-3 text-sm">
            Quãng đường từ nhà: <b>{km(run.trip.total)}</b>
            {run.trip.skipped > 0 && (
              <>
                {" "}
                · em trải nghiệm <b>{km(Math.max(0, run.trip.total - run.trip.skipped))}</b>, tua nhanh {km(run.trip.skipped)}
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
            <RotateCcw className="size-5" aria-hidden /> {fail ? "Thử lại – nhà mới" : "Đi lại – nhà mới"}
          </Button>
          <Link to="/" className="inline-flex items-center gap-2 rounded-full bg-cream px-4 py-2 font-bold">
            <MapIcon className="size-5" aria-hidden /> Về trang chủ
          </Link>
        </div>
        <p className="mt-3 text-sm font-bold">
          {account === null ? (
            "Đang lưu vào sổ lỗi của em…"
          ) : account === "saved" ? (
            "Đã lưu vào sổ lỗi của em – xem lại ở màn chọn cách đi."
          ) : account === "guest" ? (
            <>
              <Link to="/dang-nhap?from=/hanh-trinh-den-truong" className="underline underline-offset-4">
                Đăng nhập
              </Link>{" "}
              để lưu sổ lỗi vào tài khoản.
            </>
          ) : account === "not_allowed" ? (
            <>
              Tài khoản chưa được lưu điểm –{" "}
              <Link to="/ho-so" className="underline underline-offset-4">
                hoàn tất hồ sơ
              </Link>{" "}
              để lưu.
            </>
          ) : (
            "Chưa lưu được vào tài khoản (mất mạng hoặc máy chủ chưa cập nhật)."
          )}
        </p>
        <p className="mt-1 text-xs text-muted">Dữ liệu bản đồ {MAP_ATTRIBUTION}.</p>
      </div>
    </div>
  );
}

/** Sổ lỗi của em (đã đăng nhập): số lượt, đúng giờ, điểm an toàn cao nhất, lỗi hay mắc, vài lượt gần nhất. */
function MyHistory() {
  const { user } = useAuth();
  const [data, setData] = useState<JourneyMyRuns | null>(null);
  useEffect(() => {
    if (!user) return;
    let alive = true;
    void myJourneyRuns(5).then((d) => alive && setData(d));
    return () => {
      alive = false;
    };
  }, [user]);
  if (!user || !data || data.total === 0) return null;
  return (
    <section className="mt-4 rounded-2xl bg-cream p-4" aria-labelledby="journey-history">
      <h2 id="journey-history" className="flex items-center gap-2 text-lg font-extrabold">
        <BookOpen className="size-5" aria-hidden /> Sổ lỗi của em
      </h2>
      <div className="mt-2 grid grid-cols-3 gap-2 text-center">
        <Stat label="Số lượt" value={data.failed ? `${data.total} (${data.failed} chưa tới)` : String(data.total)} />
        <Stat label="Đúng giờ" value={String(data.on_time)} />
        <Stat label="An toàn cao nhất" value={data.best === null ? "—" : `${data.best}/100`} />
      </div>
      {data.top_mistakes.length > 0 && (
        <p className="mt-3 text-sm">
          <b>Em hay mắc:</b> {data.top_mistakes.map((m) => `${MISTAKES[m.code]?.title ?? m.code} (${m.times})`).join(" · ")}
        </p>
      )}
      <ul className="mt-2 grid gap-1 text-sm">
        {data.runs.map((r) => (
          <li key={r.id} className="flex flex-wrap justify-between gap-2 rounded-xl bg-white px-3 py-1.5">
            <span>
              {new Date(r.created_at).toLocaleDateString("vi-VN")} · {KIND_LABEL[r.kind] ?? r.kind}
            </span>
            <span className="font-bold">
              {r.safety_score}/100 · {r.mistakes.length} lỗi · {!r.arrived ? "chưa tới trường" : r.late ? "muộn" : "đúng giờ"}
            </span>
          </li>
        ))}
      </ul>
    </section>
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
