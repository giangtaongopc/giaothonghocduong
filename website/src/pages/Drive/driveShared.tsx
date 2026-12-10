// Phần dùng chung của các trang lái góc nhìn thứ nhất (xe máy, container): phiên chơi (dựng mô phỏng, lượt chơi
// có chặng + tình huống điểm mù + chấm điểm (GĐ5), tạm dừng, va chạm, bậc chất lượng tự hạ khi máy chậm, khoá
// khung hình ở bậc thấp, nhật ký hiệu năng + phát hiện máy quá yếu / mất đồ hoạ 3D (GĐ6)) và giao diện (HUD, nút
// cảm ứng, menu tạm dừng, hiệu ứng va chạm, màn chờ, bảng hiệu năng cho thầy cô).

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { useSearchParams } from "react-router";
import { useThree, type RootState } from "@react-three/fiber";
import { ArrowBigLeft, ArrowBigRight, ArrowLeft, ChevronsLeft, ChevronsRight, EyeOff, Flag, Gauge, Pause, Play, RotateCcw, Undo2 } from "lucide-react";
import { DriveInput, useKeyboardDrive, type Hold } from "@/game/drive/input";
import type { HudState } from "@/game/drive/rigShared";
import { AUTO_MIN_FPS, AUTO_WINDOW, loadQuality, lowerTier, QUALITY, QUALITY_TIERS, saveQuality, type QualityTier } from "@/game/drive/quality";
import { deviceInfo, newPerfLog, perfReport, WEAK_FPS, WEAK_WINDOW, type PerfLog } from "@/game/drive/perfLog";
import type { DriveRole } from "@/game/logic/scoring";
import type { BikeVisibility } from "@/game/drive/driverView";
import { DriveRun, type DriveRunOptions, type DriveRunResult } from "@/game/scenario/run";
import type { MissionDef } from "@/game/scenario/missions";
import type { DriveWorld } from "@/game/scenario/worlds";
import type { LaneBlockReason } from "@/game/traffic/player";
import type { SimEvent } from "@/game/traffic/sim";
import { hasWebGL, prefersReducedMotion } from "@/lib/webgl";
import { Button, Spinner } from "@/components/ui";
import { DangerAlert } from "@/components/fx/DangerAlert";
import { fxVibrate, playSound } from "@/fx/sound";
import { fxActivityStart, useSoundOn } from "@/fx/store";
import { useStreetAudio, type EngineKind, type SourceKind } from "@/fx/street";
import type { VehicleType } from "@/game/traffic/types";
import { SoundToggle } from "@/components/fx/SoundToggle";
import type { FallbackReason } from "./DriveFallback";
import { lawRef, useTx, type Tx } from "@/i18n/tx";
import { basisLine, type Basis } from "@/content/feedback";

export type { DriveWorld } from "@/game/scenario/worlds";

const CRASH_MS = 1600;
/** Đổi chặng: mờ màn hình, đặt xe sang nhánh mới khi đã tối, rồi sáng lại. */
const FADE_IN_MS = 320;
const FADE_OUT_MS = 120;

/** Trạng thái lượt chơi hiện trên HUD. */
export interface RunHud {
  leg: number;
  legs: number;
  turn: "straight" | "right";
  /** Vai xe máy: tài xế xe container gần nhất thấy bạn tới mức nào (null: không ở sát xe container nào). */
  blind: BikeVisibility | null;
  /** Vai container tự lái: số xe máy đã phát hiện. */
  spotted: number;
}

export const LIGHT_TEXT = { red: "Đèn đỏ", yellow: "Đèn vàng", green: "Đèn xanh" } as const;
export const LIGHT_BG = { red: "bg-[#E5383B]", yellow: "bg-[#FFC20E]", green: "bg-[#2BA84A]" } as const;

/** Dòng "Căn cứ: …" dịch theo ngôn ngữ đang chọn (tên văn bản, điều, khoản); nguyên văn luật giữ tiếng Việt. */
export function basisTx(b: Basis | null, tx: Tx): string | null {
  if (!b || !basisLine(b)) return null;
  if (b.type === "law") {
    const parts = [b.document ? tx(b.document) : null, b.article, b.clause].filter((x): x is string => !!x).map((x) => lawRef(x, tx));
    return tx("Căn cứ: {x}", { x: parts.join(", ") });
  }
  return tx("Căn cứ: {x}", {
    x: [b.document, b.issuer]
      .filter((x): x is string => !!x)
      .map((x) => tx(x))
      .join(" – "),
  });
}

export function readFlag(key: string, fallback: boolean): boolean {
  try {
    const v = window.localStorage.getItem(key);
    return v === null ? fallback : v === "1";
  } catch {
    return fallback;
  }
}

export function writeFlag(key: string, v: boolean): void {
  try {
    window.localStorage.setItem(key, v ? "1" : "0");
  } catch {
    /* bỏ qua */
  }
}

export interface SessionOptions {
  role: DriveRole;
  /** Dựng mô phỏng + đặt xe người chơi (chạy một lần sau khi màn chờ đã hiện). */
  create: (vehicles: number) => DriveWorld;
  /** Lời nhắc khi tới gần ngã tư (turn: hướng được giao ở chặng này). */
  junctionHint: (touch: boolean, turn: "straight" | "right") => string;
  /** Lời giải thích khi lệnh chuyển làn bị bỏ qua (null: không nói gì). */
  blockText: (reason: LaneBlockReason, dir: "left" | "right") => string | null;
  /** Bật / tắt phím lái (chế độ tự lái: tắt). */
  keyboard: boolean;
  /** Nhiệm vụ riêng (mặc định: nhiệm vụ của vai trong chế độ lái). */
  mission?: MissionDef;
  /** Tuỳ chọn thêm cho lượt chơi (vd. xe tình huống không chờ người chơi – màn "Đến trường an toàn"). */
  run?: Omit<DriveRunOptions, "role" | "mission">;
  /** Số xe trên phố theo bậc chất lượng (mặc định: đúng số của bậc). */
  vehicles?: (tierVehicles: number) => number;
  /** Gọi ngay sau khi lượt chơi đã gắn vào mô phỏng (vd. gắn thêm bộ theo dõi riêng của một màn). */
  afterInstall?: (run: DriveRun, world: DriveWorld) => void;
  /** Tên hiện trong bảng hiệu năng cho thầy cô. */
  label?: string;
  /** Có bản 2D chơi được (không cần WebGL): vẫn dựng mô phỏng khi máy không có WebGL. */
  playable2D?: boolean;
  /** Loại máy xe của người chơi cho tiếng đường phố (mặc định: xe máy điện; vai xe tải: máy xe tải; xe đạp: "none"). */
  engine?: () => EngineKind;
}

const STREET_KIND: Record<VehicleType, SourceKind> = { motorbike: "moto", car: "car", bus: "truck", truck: "truck", container: "truck" };

/** Phiên chơi của một trang lái: trạng thái, xử lý sự kiện mô phỏng và các hàm cho giao diện. */
export function useDriveSession(o: SessionOptions) {
  const tx = useTx("laiXe");
  const txRef = useRef(tx);
  txRef.current = tx;
  const [params] = useSearchParams();
  const [tier, setTier] = useState<QualityTier>(loadQuality);
  const q = QUALITY[tier];
  const [world, setWorld] = useState<DriveWorld | null>(null);
  const [run, setRun] = useState<DriveRun | null>(null);
  const [result, setResult] = useState<DriveRunResult | null>(null);
  const [runHud, setRunHud] = useState<RunHud>({ leg: 0, legs: 1, turn: "straight", blind: null, spotted: 0 });
  const [failed, setFailed] = useState(false);
  /** Máy quá chậm / trình duyệt tắt đồ hoạ 3D giữa chừng → hiện chế độ dự phòng. */
  const [fallback, setFallback] = useState<FallbackReason | null>(null);
  const [phase, setPhase] = useState<"intro" | "play" | "result">("intro");
  const [paused, setPaused] = useState(false);
  const [crashAt, setCrashAt] = useState(0);
  const [fade, setFade] = useState(false);
  const [hud, setHud] = useState<HudState>({ kmh: 0, signal: "none", light: null, intent: "straight" });
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [showFps, setShowFps] = useState(() => params.get("fps") === "1");
  const [perf, setPerf] = useState<{ fps: number; calls: number } | null>(null);
  const [reduced] = useState(prefersReducedMotion);
  const [touch] = useState(() => params.get("touch") === "1" || (typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches ?? false)));
  const input = useMemo(() => new DriveInput(), []);
  const toastId = useRef(0);
  const hintShown = useRef(0);
  const lastApproach = useRef<string | null>(null);
  const slowSeconds = useRef(0);
  const weakSeconds = useRef(0);
  const weakDismissed = useRef(false);
  const perfLog = useRef<PerfLog>(newPerfLog(tier));
  const opts = useRef(o);
  opts.current = o;

  const showToast = useCallback((text: string, ms = 2600) => {
    const id = ++toastId.current;
    setToast({ id, text });
    window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), ms);
  }, []);

  // Dựng mô phỏng + lượt chơi sau khi trang đã hiện vòng chờ (chạy trước một phút giao thông mất một chút thời gian)
  useEffect(() => {
    if (!hasWebGL() && !opts.current.playable2D) return;
    let made: DriveRun | null = null;
    const id = window.setTimeout(() => {
      try {
        const n = QUALITY[loadQuality()].vehicles;
        const w = opts.current.create(opts.current.vehicles ? opts.current.vehicles(n) : n);
        made = new DriveRun(w, { ...opts.current.run, role: opts.current.role, mission: opts.current.mission });
        made.install();
        opts.current.afterInstall?.(made, w);
        setWorld(w);
        setRun(made);
      } catch (e) {
        console.warn(e);
        setFailed(true);
      }
    }, 30);
    return () => {
      window.clearTimeout(id);
      made?.dispose();
    };
  }, []);

  useEffect(() => {
    world?.sim.setTargetCount(opts.current.vehicles ? opts.current.vehicles(q.vehicles) : q.vehicles);
  }, [world, q.vehicles]);

  // ?debug=1: đọc trạng thái mô phỏng từ console (chạy thử tự động)
  useEffect(() => {
    if (!world || !run || params.get("debug") !== "1") return;
    (window as unknown as { __drive?: DriveWorld & { run: DriveRun } }).__drive = { ...world, run };
  }, [world, run, params]);

  const crashed = crashAt > 0;
  const running = phase === "play" && !paused && !crashed && !fade && !fallback;

  // Tiếng đường phố (GĐ4): máy xe em + 4 xe gần nhất (có hướng trái / phải) + phố nền; phanh gấp kêu rít
  const brakeAt = useRef(0);
  useStreetAudio(() => {
    if (!world) return null;
    const me = world.player.vehicle;
    const now = performance.now();
    if (me.a < -4.5 && me.v > 3 && now - brakeAt.current > 2000) {
      brakeAt.current = now;
      playSound("alert.brake");
    }
    const engine = opts.current.engine?.() ?? (opts.current.role === "container" ? "truck" : "electric");
    return {
      ear: { x: me.pose.x, y: me.pose.y, h: me.pose.h, v: me.v, engine },
      sources: world.sim.vehicles.filter((v) => v !== me).map((v) => ({ id: v.id, kind: STREET_KIND[v.type], x: v.pose.x, y: v.pose.y, v: v.v })),
    };
  }, running);

  // Lượt chơi: hết chặng → mờ màn hình rồi sang nhánh mới; hết lượt → màn kết quả
  useEffect(() => {
    if (!run) return;
    const timers: number[] = [];
    run.onLegDone = () => {
      setFade(true);
      timers.push(
        window.setTimeout(() => {
          run.nextLeg();
          lastApproach.current = null;
          timers.push(window.setTimeout(() => setFade(false), FADE_OUT_MS));
        }, FADE_IN_MS),
      );
    };
    run.onFinish = () => {
      input.releaseAll();
      setResult(run.result());
      setPhase("result");
      setFade(false);
    };
    return () => {
      for (const t of timers) window.clearTimeout(t);
      run.onLegDone = null;
      run.onFinish = null;
    };
  }, [run, input]);

  // Sự kiện mô phỏng → phản hồi trên màn hình
  useEffect(() => {
    if (!world || !run) return;
    const pid = world.player.vehicle.id;
    run.listener = (e: SimEvent) => {
      if (e.id !== pid) return;
      if (e.kind === "collision") {
        setCrashAt(performance.now());
        input.releaseAll();
        // tiếng phanh rít + rầm, rung điện thoại (theo cài đặt quản trị – migration 066)
        playSound("alert.crash");
        if (!reduced) fxVibrate(200);
      } else if (e.kind === "laneChangeBlocked" && e.reason) {
        const t = opts.current.blockText(e.reason, e.dir ?? "left");
        if (t) showToast(t);
      }
    };
    return () => {
      run.listener = null;
    };
  }, [world, run, input, reduced, showToast]);

  // Va chạm: dừng ngắn, hiện hiệu ứng trừu tượng, rồi gỡ xe va chạm và chạy tiếp
  useEffect(() => {
    if (!crashed || !world) return;
    const id = window.setTimeout(() => {
      world.sim.clearPlayerContacts();
      setCrashAt(0);
    }, CRASH_MS);
    return () => window.clearTimeout(id);
  }, [crashed, world]);

  // Rời tab → tạm dừng
  useEffect(() => {
    const onVis = () => {
      if (document.hidden && phase === "play") setPaused(true);
    };
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, [phase]);

  useEffect(() => {
    if (!running) input.releaseAll();
  }, [running, input]);

  const togglePause = useCallback(() => {
    if (phase !== "play") return;
    setPaused((p) => !p);
  }, [phase]);
  useKeyboardDrive(input, phase === "play" && o.keyboard, togglePause);

  // Esc vẫn tạm dừng được khi tắt phím lái (chế độ tự lái)
  useEffect(() => {
    if (o.keyboard || phase !== "play") return;
    const down = (e: KeyboardEvent) => {
      if ((e.code === "Escape" || e.code === "KeyP") && !e.repeat) togglePause();
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [o.keyboard, phase, togglePause]);

  const onHud = useCallback(
    (h: HudState) => {
      setHud(h);
      if (run) {
        let spotted = 0;
        for (const e of run.events) if (e.code === "MOTORBIKE_SPOTTED") spotted++;
        const next: RunHud = { leg: run.leg, legs: run.mission.legs.length, turn: run.legDef.turn, blind: run.blindNow, spotted };
        setRunHud((p) =>
          p.leg === next.leg && p.legs === next.legs && p.turn === next.turn && p.blind === next.blind && p.spotted === next.spotted ? p : next,
        );
      }
      const lane = world?.player.vehicle.lane.id ?? null;
      if (h.light && lane !== lastApproach.current) {
        lastApproach.current = lane;
        const turn = run?.legDef.turn ?? "straight";
        if (hintShown.current < 3 && !(turn === "right" && h.signal === "right")) {
          hintShown.current++;
          showToast(opts.current.junctionHint(touch, turn));
        }
      }
      if (!h.light) lastApproach.current = null;
    },
    [world, run, showToast, touch],
  );

  // Hết đường (không xảy ra khi chặng kết thúc đúng lúc – phòng hờ): kết thúc lượt
  const onRouteEnd = useCallback(() => {
    run?.finish();
  }, [run]);

  /** Bắt đầu lượt (autopilot: cách chơi của vai container chọn ở màn giới thiệu). */
  const start = useCallback(
    (autopilot?: boolean) => {
      if (!run) return;
      if (autopilot !== undefined) run.setAutopilot(autopilot);
      fxActivityStart();
      run.begin();
      setPhase("play");
    },
    [run],
  );

  const changeTier = useCallback((t: QualityTier) => {
    setTier(t);
    saveQuality(t);
    slowSeconds.current = 0;
    weakSeconds.current = 0;
    const tiers = perfLog.current.tiers;
    if (tiers[tiers.length - 1] !== t) tiers.push(t);
  }, []);

  // Hiệu năng mỗi giây: hiện số liệu (nếu bật) + tự hạ một bậc khi FPS thấp kéo dài lúc đang chơi
  const runningRef = useRef(running);
  runningRef.current = running;
  const tierRef = useRef(tier);
  tierRef.current = tier;
  const onPerf = useCallback(
    (fps: number, calls: number) => {
      setPerf((p) => (p && Math.round(p.fps) === Math.round(fps) && p.calls === calls ? p : { fps, calls }));
      if (!runningRef.current) {
        slowSeconds.current = 0;
        weakSeconds.current = 0;
        return;
      }
      perfLog.current.fps.push(fps);
      if (calls > 0) perfLog.current.calls.push(calls);
      // Đã ở bậc thấp nhất mà vẫn rất chậm → mời xem chế độ dự phòng (hỏi một lần)
      weakSeconds.current = tierRef.current === "low" && fps < WEAK_FPS ? weakSeconds.current + 1 : 0;
      if (weakSeconds.current >= WEAK_WINDOW && !weakDismissed.current) {
        weakSeconds.current = 0;
        input.releaseAll();
        setFallback("slow");
        return;
      }
      slowSeconds.current = fps < AUTO_MIN_FPS ? slowSeconds.current + 1 : 0;
      if (slowSeconds.current >= AUTO_WINDOW) {
        slowSeconds.current = 0;
        const lower = lowerTier(tierRef.current);
        if (lower) {
          changeTier(lower);
          showToast(
            txRef.current("Máy đang chạy chậm – đã giảm chất lượng đồ hoạ xuống “{q}” cho mượt hơn.", { q: txRef.current(QUALITY[lower].label) }),
            4000,
          );
        }
      }
    },
    [changeTier, showToast, input],
  );

  /** Khi Canvas sẵn sàng: đọc tên GPU (ghi vào nhật ký hiệu năng). */
  const onCanvasCreated = useCallback((state: RootState) => {
    try {
      const gl = state.gl.getContext();
      const ext = gl.getExtension("WEBGL_debug_renderer_info");
      perfLog.current.gpu = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
    } catch {
      /* trình duyệt không cho đọc */
    }
  }, []);

  /** Trình duyệt tắt đồ hoạ 3D giữa chừng (thiếu bộ nhớ…) → chế độ dự phòng, có nút thử lại. */
  const onContextLost = useCallback(() => {
    input.releaseAll();
    setFallback("lost");
  }, [input]);

  /** Từ chế độ dự phòng quay lại bản 3D (máy chậm: không hỏi lại; mất đồ hoạ: dựng lại Canvas) – dừng chờ người chơi. */
  const back3D = useCallback(() => {
    weakDismissed.current = true;
    setFallback(null);
    setPaused(true);
  }, []);

  /** Bản tóm tắt hiệu năng để thầy cô sao chép. */
  const perfText = useCallback(
    () =>
      perfReport(perfLog.current, {
        role: opts.current.label ?? (opts.current.role === "motorbike" ? "Vai xe máy" : "Vai tài xế xe tải"),
        date: new Date(),
        device: deviceInfo(),
      }),
    [],
  );

  return {
    fallback,
    back3D,
    onCanvasCreated,
    onContextLost,
    perfText,
    world,
    run,
    result,
    runHud,
    start,
    failed,
    tier,
    q,
    changeTier,
    phase,
    setPhase,
    paused,
    setPaused,
    crashAt,
    crashed,
    fade,
    running,
    hud,
    onHud,
    toast,
    showToast,
    showFps,
    setShowFps,
    perf,
    onPerf,
    reduced,
    touch,
    input,
    togglePause,
    onRouteEnd,
  };
}

/**
 * Theo dõi trình duyệt tắt đồ hoạ 3D (webglcontextlost) của Canvas đang dùng. Gỡ theo dõi NGAY khi Canvas bị tháo
 * (useLayoutEffect) – lúc đổi bậc chất lượng, Canvas cũ chủ động huỷ ngữ cảnh WebGL, không phải lỗi.
 */
export function ContextLossWatch({ onLost }: { onLost: () => void }) {
  const gl = useThree((st) => st.gl);
  useLayoutEffect(() => {
    const el = gl.domElement;
    const lost = (e: Event) => {
      e.preventDefault();
      onLost();
    };
    el.addEventListener("webglcontextlost", lost);
    return () => el.removeEventListener("webglcontextlost", lost);
  }, [gl, onLost]);
  return null;
}

export { FrameLimiter } from "@/game/components/FrameLimiter";

// ---- Giao diện ------------------------------------------------------------------------------------------

export function Hud({
  hud,
  reduced,
  toast,
  perf,
  extra,
  hand = false,
}: {
  hud: HudState;
  reduced: boolean;
  toast: string | null;
  perf: { fps: number; calls: number } | null;
  extra?: ReactNode;
  /** Xe đạp: báo rẽ bằng tay (không có xi nhan). */
  hand?: boolean;
}) {
  const tx = useTx("laiXe");
  const blink = !reduced;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[max(12px,env(safe-area-inset-top))] flex flex-col items-center gap-2 px-20">
      <div className="flex items-center gap-3 rounded-full bg-ink/80 px-4 py-1.5 text-white shadow-lg">
        <ArrowBigLeft
          className={`size-6 ${hud.signal === "left" ? `fill-[#3DFF6E] text-[#3DFF6E] ${blink ? "animate-pulse" : ""}` : "text-white/30"}`}
          aria-hidden
        />
        <p className="min-w-24 text-center tabular-nums" aria-live="off">
          <span className="text-3xl font-extrabold">{Math.round(hud.kmh)}</span> <span className="text-sm font-bold">km/h</span>
        </p>
        <ArrowBigRight
          className={`size-6 ${hud.signal === "right" ? `fill-[#3DFF6E] text-[#3DFF6E] ${blink ? "animate-pulse" : ""}` : "text-white/30"}`}
          aria-hidden
        />
        <span className="sr-only">
          {hud.signal === "none"
            ? hand
              ? tx("Không giơ tay báo rẽ")
              : tx("Xi nhan tắt")
            : hand
              ? hud.signal === "left"
                ? tx("Đang giơ tay trái")
                : tx("Đang giơ tay phải")
              : hud.signal === "left"
                ? tx("Đang bật xi nhan trái")
                : tx("Đang bật xi nhan phải")}
        </span>
      </div>
      {hand && hud.signal !== "none" && (
        <p className="rounded-full bg-[#FFC20E] px-3 py-0.5 text-sm font-extrabold text-ink shadow">
          ✋ {hud.signal === "left" ? tx("Đang giơ tay trái báo rẽ") : tx("Đang giơ tay phải báo rẽ")}
        </p>
      )}
      {hud.light && (
        <div className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink shadow">
          <span className={`inline-block size-4 rounded-full ring-2 ring-ink/30 ${LIGHT_BG[hud.light.color]}`} aria-hidden />
          {tx(LIGHT_TEXT[hud.light.color])} · {Math.ceil(hud.light.remaining)} s
          <span className="font-normal text-muted">· {tx("vạch dừng {n} m", { n: Math.max(0, Math.round(hud.light.dist)) })}</span>
          {hud.intent === "right" && <span className="rounded-full bg-primary px-2">{tx("Sẽ rẽ phải")}</span>}
          {hud.intent === "left" && <span className="rounded-full bg-primary px-2">{tx("Sẽ rẽ trái")}</span>}
        </div>
      )}
      {extra}
      {toast && (
        <p role="status" className="max-w-md rounded-2xl bg-ink/85 px-4 py-2 text-center text-sm font-bold text-white shadow-lg">
          {tx(toast)}
        </p>
      )}
      {perf && (
        <p className="rounded bg-black/60 px-2 py-0.5 font-mono text-xs text-white">
          {perf.fps.toFixed(0)} FPS{perf.calls > 0 ? ` · ${perf.calls} draw call` : ""}
        </p>
      )}
    </div>
  );
}

/** Chặng hiện tại và hướng được giao ở ngã tư. */
export function MissionPill({ run }: { run: RunHud }) {
  const tx = useTx("laiXe");
  return (
    <p className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink shadow">
      <Flag className="size-4" aria-hidden /> {tx("Chặng {a}/{b}", { a: run.leg + 1, b: run.legs })} ·{" "}
      {run.turn === "right" ? tx("Rẽ phải ở ngã tư") : tx("Đi thẳng qua ngã tư")}
    </p>
  );
}

/** Vai xe máy: cảnh báo khi đang ở chỗ tài xế xe container không thấy / chỉ thấy qua gương cầu lồi. */
export function BlindWarning({ blind, reduced }: { blind: BikeVisibility | null; reduced: boolean }) {
  const tx = useTx("laiXe");
  if (blind === "hidden") {
    return (
      <p
        role="status"
        className={`flex items-center gap-2 rounded-full bg-[#E5383B] px-4 py-1.5 font-extrabold text-white shadow-lg ${reduced ? "" : "animate-pulse"}`}
      >
        <EyeOff className="size-5" aria-hidden /> {tx("Tài xế container KHÔNG thấy bạn!")}
      </p>
    );
  }
  if (blind === "convex") {
    return (
      <p role="status" className="flex items-center gap-2 rounded-full bg-[#FFC20E] px-4 py-1.5 text-sm font-extrabold text-ink shadow-lg">
        <EyeOff className="size-4" aria-hidden /> {tx("Sát hông xe container – tài xế rất khó thấy bạn")}
      </p>
    );
  }
  return null;
}

/** Nút giữ (ga / phanh): giữ ngón tay là giữ lệnh; nhiều ngón cùng lúc vẫn đúng. */
export function HoldButton({
  input,
  what,
  label,
  children,
  className,
}: {
  input: DriveInput;
  what: Hold;
  label: string;
  children: ReactNode;
  className: string;
}) {
  const [active, setActive] = useState(false);
  const end = (e: ReactPointerEvent) => {
    input.release(what, `p${e.pointerId}`);
    setActive(false);
  };
  return (
    <button
      type="button"
      aria-label={label}
      className={`pointer-events-auto flex flex-col items-center justify-center rounded-full font-extrabold shadow-lg ring-4 ring-white/70 transition-transform ${active ? "scale-95" : ""} ${className}`}
      onPointerDown={(e) => {
        e.preventDefault();
        e.currentTarget.setPointerCapture(e.pointerId);
        input.press(what, `p${e.pointerId}`);
        setActive(true);
      }}
      onPointerUp={end}
      onPointerCancel={end}
      onLostPointerCapture={end}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** Nút bấm một lần: phản hồi ngay khi chạm, không đợi nhả tay. */
export function TapButton({ onTap, label, children, className }: { onTap: () => void; label: string; children: ReactNode; className: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      className={`pointer-events-auto flex flex-col items-center justify-center rounded-full font-bold shadow-lg ring-2 ring-white/70 active:scale-95 ${className}`}
      onPointerDown={(e) => {
        e.preventDefault();
        onTap();
      }}
      onClick={(e) => {
        // Bấm bằng bàn phím (Enter / Space) – chạm tay đã xử lý ở onPointerDown
        if (e.detail === 0) onTap();
      }}
      onContextMenu={(e) => e.preventDefault()}
    >
      {children}
    </button>
  );
}

/** Bộ nút cảm ứng: PHANH bên trái, GA bên phải, xi nhan + chuyển làn phía trên. */
export function TouchControls({
  input,
  signal,
  laneLabel = "làn",
  hand = false,
  lookBack = false,
}: {
  input: DriveInput;
  signal: HudState["signal"];
  laneLabel?: string;
  /** Xe đạp: nút báo rẽ là "Giơ tay" thay cho "Xi nhan". */
  hand?: boolean;
  /** Có nút giữ để ngoái lại nhìn phía sau. */
  lookBack?: boolean;
}) {
  const tx = useTx("laiXe");
  const sig = hand ? tx("Giơ tay") : tx("Xi nhan");
  const side = "pointer-events-none absolute bottom-[max(14px,env(safe-area-inset-bottom))] flex flex-col-reverse items-center gap-2.5";
  const blinkCls = (on: boolean) => (on ? "bg-[#FFC20E] text-ink" : "bg-white/85 text-ink");
  return (
    <>
      <div className={`${side} left-[max(14px,env(safe-area-inset-left))]`}>
        <HoldButton input={input} what="brake" label={tx("Phanh")} className="size-[88px] bg-danger-ink text-white">
          <span className="text-base">{tx("PHANH")}</span>
        </HoldButton>
        <TapButton
          onTap={() => input.toggleBlinker("left")}
          label={hand ? tx("Giơ tay trái") : tx("Xi nhan trái")}
          className={`size-14 ${blinkCls(signal === "left")}`}
        >
          <ArrowBigLeft className="size-6" aria-hidden />
          <span className="text-[10px] leading-none">{sig}</span>
        </TapButton>
        <TapButton
          onTap={() => input.changeLane("left")}
          label={tx("Chuyển sang {lane} bên trái", { lane: tx(laneLabel) })}
          className="size-16 bg-ink/85 text-white"
        >
          <ChevronsLeft className="size-7" aria-hidden />
          <span className="text-[10px] leading-none">{tx("Sang trái")}</span>
        </TapButton>
      </div>
      {/* Ngoái lại: cạnh nút PHANH (không xếp chồng lên cột trái – màn ngang thấp sẽ đè nút tạm dừng) */}
      {lookBack && (
        <div className="pointer-events-none absolute bottom-[max(30px,calc(env(safe-area-inset-bottom)+16px))] left-[calc(max(14px,env(safe-area-inset-left))+100px)]">
          <HoldButton input={input} what="look" label={tx("Giữ để ngoái lại nhìn phía sau")} className="size-14 bg-white/85 text-ink">
            <Undo2 className="size-6" aria-hidden />
            <span className="text-[10px] leading-none">{tx("Nhìn sau")}</span>
          </HoldButton>
        </div>
      )}
      <div className={`${side} right-[max(14px,env(safe-area-inset-right))]`}>
        <HoldButton input={input} what="throttle" label={tx("Ga")} className="size-[88px] bg-safe-ink text-white">
          <Gauge className="size-6" aria-hidden />
          <span className="text-base">{tx("GA")}</span>
        </HoldButton>
        <TapButton
          onTap={() => input.toggleBlinker("right")}
          label={hand ? tx("Giơ tay phải") : tx("Xi nhan phải")}
          className={`size-14 ${blinkCls(signal === "right")}`}
        >
          <ArrowBigRight className="size-6" aria-hidden />
          <span className="text-[10px] leading-none">{sig}</span>
        </TapButton>
        <TapButton
          onTap={() => input.changeLane("right")}
          label={tx("Chuyển sang {lane} bên phải", { lane: tx(laneLabel) })}
          className="size-16 bg-ink/85 text-white"
        >
          <ChevronsRight className="size-7" aria-hidden />
          <span className="text-[10px] leading-none">{tx("Sang phải")}</span>
        </TapButton>
      </div>
    </>
  );
}

/** Dòng bật / tắt tiếng trong menu tạm dừng (màn chơi toàn màn hình không có thanh menu của web). */
export function SoundRow() {
  const on = useSoundOn();
  const tx = useTx("laiXe");
  return (
    <div className="flex items-center justify-center gap-3 rounded-2xl bg-cream p-2">
      <SoundToggle className="border-2 border-line" />
      <span className="font-bold">{on ? tx("Đang bật tiếng") : tx("Đang tắt tiếng")}</span>
    </div>
  );
}

export function PauseButton({ onClick }: { onClick: () => void }) {
  const tx = useTx("laiXe");
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute left-[max(12px,env(safe-area-inset-left))] top-[max(12px,env(safe-area-inset-top))] inline-flex size-14 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg hover:bg-white"
      aria-label={tx("Tạm dừng")}
    >
      <Pause className="size-6" aria-hidden />
    </button>
  );
}

/** Dòng nhắc phím (máy tính). */
export function KeyLegend({ children }: { children: ReactNode }) {
  return (
    <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-sm font-bold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
      {children}
    </p>
  );
}

/** Cảnh báo va chạm của chế độ lái – dùng chung bộ cảnh báo toàn web (viền đỏ, chữ do quản trị đặt). Tiếng + rung đã phát
 *  lúc va chạm (listener ở trên) nên ở đây không phát lại. */
export function CrashOverlay({ text }: { reduced?: boolean; text: string }) {
  return <DangerAlert level="crash" detail={text} sound={false} />;
}

export function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/40 p-4">
      <div className="card w-full max-w-sm p-6 text-center">{children}</div>
    </div>
  );
}

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
      <input type="checkbox" className="size-5 accent-[#1F2A44]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

export function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="inline-flex min-w-8 items-center justify-center rounded-lg border-2 border-ink/20 border-b-4 bg-white px-1.5 py-0.5 font-mono text-sm font-bold">
      {children}
    </kbd>
  );
}

/** Kết quả đo hiệu năng để thầy cô ghi lại / gửi đi (nghiệm thu GĐ6: đo FPS trên điện thoại thật). */
export function PerfReport({ text }: { text: string }) {
  const [copied, setCopied] = useState<"" | "ok" | "manual">("");
  const tx = useTx("laiXe");
  return (
    <details className="rounded-2xl border border-line bg-white px-3 py-1 text-left">
      <summary className="flex min-h-11 cursor-pointer items-center font-bold">{tx("Hiệu năng (cho thầy cô ghi lại)")}</summary>
      <textarea
        readOnly
        value={text}
        rows={8}
        onFocus={(e) => e.currentTarget.select()}
        aria-label={tx("Kết quả đo hiệu năng")}
        className="mt-1 w-full rounded-xl border border-line bg-cream p-2 font-mono text-xs leading-relaxed"
      />
      <div className="mb-2 mt-2 flex flex-wrap items-center gap-3">
        <Button
          variant="secondary"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(text);
              setCopied("ok");
            } catch {
              setCopied("manual");
            }
          }}
        >
          {copied === "ok" ? tx("Đã sao chép") : tx("Sao chép kết quả")}
        </Button>
        {copied === "manual" && <span className="text-sm text-muted">{tx("Máy không cho tự sao chép – chạm vào ô chữ, chọn hết rồi sao chép.")}</span>}
      </div>
    </details>
  );
}

/** Menu tạm dừng: chơi tiếp, chơi lại, thoát, chất lượng đồ hoạ, các tuỳ chọn riêng của từng vai, bảng hiệu năng. */
export function PauseMenu({
  tier,
  onTier,
  onResume,
  onRestart,
  onExit,
  showFps,
  onShowFps,
  report,
  children,
}: {
  tier: QualityTier;
  onTier: (t: QualityTier) => void;
  onResume: () => void;
  onRestart: () => void;
  onExit: () => void;
  showFps: boolean;
  onShowFps: (v: boolean) => void;
  report?: ReactNode;
  children?: ReactNode;
}) {
  const tx = useTx("laiXe");
  return (
    <Overlay>
      <h2 className="text-2xl">{tx("Tạm dừng")}</h2>
      <div className="mt-5 grid gap-3">
        <Button size="lg" onClick={onResume}>
          <Play className="size-5" aria-hidden /> {tx("Chơi tiếp")}
        </Button>
        <Button variant="secondary" onClick={onRestart}>
          <RotateCcw className="size-5" aria-hidden /> {tx("Chơi lại từ đầu")}
        </Button>
        <Button variant="secondary" onClick={onExit}>
          <ArrowLeft className="size-5" aria-hidden /> {tx("Thoát về trang chọn vai")}
        </Button>
        <SoundRow />
      </div>
      <fieldset className="mt-6">
        <legend className="text-sm font-bold text-muted">{tx("Chất lượng đồ hoạ (máy yếu nên chọn Thấp)")}</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {QUALITY_TIERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onTier(t)}
              aria-pressed={tier === t}
              className={`min-h-11 rounded-full border-2 font-bold ${tier === t ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
            >
              {tx(QUALITY[t].label)}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 grid gap-2 text-left">
        {children}
        <Toggle checked={showFps} onChange={onShowFps} label={tx("Hiện số khung hình/giây (FPS)")} />
      </div>
      {report && <div className="mt-4">{report}</div>}
    </Overlay>
  );
}

export function LoadingScreen({ tip }: { tip: string }) {
  const tx = useTx("laiXe");
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
      <Spinner label={tx("Đang dựng đường phố và dòng xe…")} />
      <p className="max-w-sm text-muted">{tip}</p>
    </div>
  );
}
