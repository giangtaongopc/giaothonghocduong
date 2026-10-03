// Phần dùng chung của các trang lái góc nhìn thứ nhất (xe máy, container): phiên chơi (dựng mô phỏng, tạm
// dừng, va chạm, hết đường, bậc chất lượng tự hạ khi máy chậm, khoá khung hình ở bậc thấp) và giao diện
// (HUD, nút cảm ứng, menu tạm dừng, hiệu ứng va chạm, màn chờ, chế độ dự phòng khi không có WebGL).

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router";
import { useThree } from "@react-three/fiber";
import { ArrowBigLeft, ArrowBigRight, ArrowLeft, ChevronsLeft, ChevronsRight, Gauge, Pause, Play, RotateCcw, TriangleAlert } from "lucide-react";
import { DriveInput, useKeyboardDrive } from "@/game/drive/input";
import type { HudState } from "@/game/drive/rigShared";
import { AUTO_MIN_FPS, AUTO_WINDOW, loadQuality, lowerTier, QUALITY, QUALITY_TIERS, saveQuality, type QualityTier } from "@/game/drive/quality";
import type { Network } from "@/game/traffic/network";
import type { LaneBlockReason, PlayerState } from "@/game/traffic/player";
import type { SimEvent, TrafficSim } from "@/game/traffic/sim";
import { hasWebGL, prefersReducedMotion } from "@/lib/webgl";
import { Button, Spinner } from "@/components/ui";

export interface DriveWorld {
  net: Network;
  sim: TrafficSim;
  player: PlayerState;
}

/** Thứ tự các nhánh khi hết đường: đi tiếp từ đầu nhánh kế tiếp (B = lên Bắc, D = sang Đông…). */
export const WRAP = ["B", "D", "N", "T"] as const;
/** Bản đồ chế độ lái: ngã tư GĐ2 với nhánh dài hơn để có thời gian chạy trong dòng xe trước khi tới ngã tư. */
export const DRIVE_ARM = 220;
const CRASH_MS = 1600;

export const LIGHT_TEXT = { red: "Đèn đỏ", yellow: "Đèn vàng", green: "Đèn xanh" } as const;
export const LIGHT_BG = { red: "bg-[#E5383B]", yellow: "bg-[#FFC20E]", green: "bg-[#2BA84A]" } as const;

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
  /** Dựng mô phỏng + đặt xe người chơi (chạy một lần sau khi màn chờ đã hiện). */
  create: (vehicles: number) => DriveWorld;
  /** Làn để đặt lại xe khi hết đường, theo chữ cái nhánh đường (vd. xe máy `${d}v3`, container `${d}v2`). */
  wrapLane: (dir: string) => string;
  /** Sau khi đặt lại xe ở nhánh mới (vd. tăng mật độ sinh xe ở nhánh đó). */
  onWrap?: (world: DriveWorld, dir: string) => void;
  /** Lời nhắc lần đầu tới gần ngã tư. */
  junctionHint: (touch: boolean) => string;
  /** Lời giải thích khi lệnh chuyển làn bị bỏ qua (null: không nói gì). */
  blockText: (reason: LaneBlockReason, dir: "left" | "right") => string | null;
  /** Bật / tắt phím lái (chế độ tự lái: tắt). */
  keyboard: boolean;
}

/** Phiên chơi của một trang lái: trạng thái, xử lý sự kiện mô phỏng và các hàm cho giao diện. */
export function useDriveSession(o: SessionOptions) {
  const [params] = useSearchParams();
  const [tier, setTier] = useState<QualityTier>(loadQuality);
  const q = QUALITY[tier];
  const [world, setWorld] = useState<DriveWorld | null>(null);
  const [failed, setFailed] = useState(false);
  const [phase, setPhase] = useState<"intro" | "play">("intro");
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
  const opts = useRef(o);
  opts.current = o;

  const showToast = useCallback((text: string, ms = 2600) => {
    const id = ++toastId.current;
    setToast({ id, text });
    window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), ms);
  }, []);

  // Dựng mô phỏng sau khi trang đã hiện vòng chờ (chạy trước một phút giao thông mất một chút thời gian)
  useEffect(() => {
    if (!hasWebGL()) return;
    const id = window.setTimeout(() => {
      try {
        setWorld(opts.current.create(QUALITY[loadQuality()].vehicles));
      } catch (e) {
        console.warn(e);
        setFailed(true);
      }
    }, 30);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    world?.sim.setTargetCount(q.vehicles);
  }, [world, q.vehicles]);

  // ?debug=1: đọc trạng thái mô phỏng từ console (chạy thử tự động)
  useEffect(() => {
    if (!world || params.get("debug") !== "1") return;
    (window as unknown as { __drive?: DriveWorld }).__drive = world;
  }, [world, params]);

  const crashed = crashAt > 0;
  const running = phase === "play" && !paused && !crashed && !fade;

  // Sự kiện mô phỏng → phản hồi trên màn hình
  useEffect(() => {
    if (!world) return;
    const pid = world.player.vehicle.id;
    world.sim.onEvent = (e: SimEvent) => {
      if (e.id !== pid) return;
      if (e.kind === "collision") {
        setCrashAt(performance.now());
        input.releaseAll();
        if (!reduced) {
          try {
            navigator.vibrate?.(200);
          } catch {
            /* không hỗ trợ rung */
          }
        }
      } else if (e.kind === "laneChangeBlocked" && e.reason) {
        const t = opts.current.blockText(e.reason, e.dir ?? "left");
        if (t) showToast(t);
      }
    };
    return () => {
      world.sim.onEvent = null;
    };
  }, [world, input, reduced, showToast]);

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
      const lane = world?.player.vehicle.lane.id ?? null;
      if (h.light && lane !== lastApproach.current) {
        lastApproach.current = lane;
        if (hintShown.current < 2 && h.signal === "none") {
          hintShown.current++;
          showToast(opts.current.junctionHint(touch));
        }
      }
      if (!h.light) lastApproach.current = null;
    },
    [world, showToast, touch],
  );

  // Hết đường: mờ màn hình, đi tiếp từ đầu nhánh kế tiếp
  const onRouteEnd = useCallback(() => {
    if (!world) return;
    setFade(true);
    window.setTimeout(() => {
      const v = world.player.vehicle;
      const k = WRAP.indexOf(v.lane.id[0] as (typeof WRAP)[number]);
      for (let i = 1; i <= WRAP.length; i++) {
        const dir = WRAP[(k + i) % WRAP.length];
        if (world.sim.movePlayer(opts.current.wrapLane(dir), [40, 55, 70, 85, 100, 25], v.v)) {
          opts.current.onWrap?.(world, dir);
          break;
        }
      }
      window.setTimeout(() => setFade(false), 120);
    }, 320);
  }, [world]);

  const changeTier = useCallback((t: QualityTier) => {
    setTier(t);
    saveQuality(t);
    slowSeconds.current = 0;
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
        return;
      }
      slowSeconds.current = fps < AUTO_MIN_FPS ? slowSeconds.current + 1 : 0;
      if (slowSeconds.current >= AUTO_WINDOW) {
        slowSeconds.current = 0;
        const lower = lowerTier(tierRef.current);
        if (lower) {
          changeTier(lower);
          showToast(`Máy đang chạy chậm – đã giảm chất lượng đồ hoạ xuống "${QUALITY[lower].label}" cho mượt hơn.`, 4000);
        }
      }
    },
    [changeTier, showToast],
  );

  return {
    world,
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

/** Khoá số khung hình/giây (bậc thấp: 30) – Canvas dùng frameloop="demand", thành phần này gọi vẽ đều đặn. */
export function FrameLimiter({ fps }: { fps: number }) {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let raf = 0;
    let last = 0;
    const interval = 1000 / fps;
    // Dung sai ~nửa nhịp màn hình 60 Hz: nhịp requestAnimationFrame lệch vài ms vẫn giữ đúng 30 khung/giây
    // (không thì lỡ một nhịp, tụt xuống ~20–25)
    const tolerance = 6;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      if (t - last >= interval - tolerance) {
        last = t;
        invalidate();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [fps, invalidate]);
  return null;
}

// ---- Giao diện ------------------------------------------------------------------------------------------

export function Hud({
  hud,
  reduced,
  toast,
  perf,
  extra,
}: {
  hud: HudState;
  reduced: boolean;
  toast: string | null;
  perf: { fps: number; calls: number } | null;
  extra?: ReactNode;
}) {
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
        <span className="sr-only">{hud.signal === "none" ? "Xi nhan tắt" : hud.signal === "left" ? "Đang bật xi nhan trái" : "Đang bật xi nhan phải"}</span>
      </div>
      {hud.light && (
        <div className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink shadow">
          <span className={`inline-block size-4 rounded-full ring-2 ring-ink/30 ${LIGHT_BG[hud.light.color]}`} aria-hidden />
          {LIGHT_TEXT[hud.light.color]} · {Math.ceil(hud.light.remaining)} s
          <span className="font-normal text-muted">· vạch dừng {Math.max(0, Math.round(hud.light.dist))} m</span>
          {hud.intent === "right" && <span className="rounded-full bg-primary px-2">Sẽ rẽ phải</span>}
          {hud.intent === "left" && <span className="rounded-full bg-primary px-2">Sẽ rẽ trái</span>}
        </div>
      )}
      {extra}
      {toast && (
        <p role="status" className="max-w-md rounded-2xl bg-ink/85 px-4 py-2 text-center text-sm font-bold text-white shadow-lg">
          {toast}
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

/** Nút giữ (ga / phanh): giữ ngón tay là giữ lệnh; nhiều ngón cùng lúc vẫn đúng. */
export function HoldButton({ input, what, label, children, className }: { input: DriveInput; what: "throttle" | "brake"; label: string; children: ReactNode; className: string }) {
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
export function TouchControls({ input, signal, laneLabel = "làn con" }: { input: DriveInput; signal: HudState["signal"]; laneLabel?: string }) {
  const side = "pointer-events-none absolute bottom-[max(14px,env(safe-area-inset-bottom))] flex flex-col-reverse items-center gap-2.5";
  const blinkCls = (on: boolean) => (on ? "bg-[#FFC20E] text-ink" : "bg-white/85 text-ink");
  return (
    <>
      <div className={`${side} left-[max(14px,env(safe-area-inset-left))]`}>
        <HoldButton input={input} what="brake" label="Phanh" className="size-[88px] bg-danger-ink text-white">
          <span className="text-base">PHANH</span>
        </HoldButton>
        <TapButton onTap={() => input.toggleBlinker("left")} label="Xi nhan trái" className={`size-14 ${blinkCls(signal === "left")}`}>
          <ArrowBigLeft className="size-6" aria-hidden />
          <span className="text-[10px] leading-none">Xi nhan</span>
        </TapButton>
        <TapButton onTap={() => input.changeLane("left")} label={`Chuyển sang ${laneLabel} bên trái`} className="size-16 bg-ink/85 text-white">
          <ChevronsLeft className="size-7" aria-hidden />
          <span className="text-[10px] leading-none">Sang trái</span>
        </TapButton>
      </div>
      <div className={`${side} right-[max(14px,env(safe-area-inset-right))]`}>
        <HoldButton input={input} what="throttle" label="Ga" className="size-[88px] bg-safe-ink text-white">
          <Gauge className="size-6" aria-hidden />
          <span className="text-base">GA</span>
        </HoldButton>
        <TapButton onTap={() => input.toggleBlinker("right")} label="Xi nhan phải" className={`size-14 ${blinkCls(signal === "right")}`}>
          <ArrowBigRight className="size-6" aria-hidden />
          <span className="text-[10px] leading-none">Xi nhan</span>
        </TapButton>
        <TapButton onTap={() => input.changeLane("right")} label={`Chuyển sang ${laneLabel} bên phải`} className="size-16 bg-ink/85 text-white">
          <ChevronsRight className="size-7" aria-hidden />
          <span className="text-[10px] leading-none">Sang phải</span>
        </TapButton>
      </div>
    </>
  );
}

export function PauseButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="absolute left-[max(12px,env(safe-area-inset-left))] top-[max(12px,env(safe-area-inset-top))] inline-flex size-14 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg hover:bg-white"
      aria-label="Tạm dừng"
    >
      <Pause className="size-6" aria-hidden />
    </button>
  );
}

/** Dòng nhắc phím (máy tính). */
export function KeyLegend({ children }: { children: ReactNode }) {
  return (
    <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-sm font-bold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">{children}</p>
  );
}

export function CrashOverlay({ reduced, text }: { reduced: boolean; text: string }) {
  return (
    <div
      role="alert"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center ${reduced ? "" : "animate-pulse"}`}
      style={{ background: "radial-gradient(ellipse at center, rgb(229 56 59 / 0.15) 35%, rgb(229 56 59 / 0.55) 100%)" }}
    >
      <div className="flex max-w-sm flex-col items-center gap-2 rounded-3xl bg-white/95 px-6 py-4 text-center shadow-xl">
        <TriangleAlert className="size-10 text-[#E5383B]" aria-hidden />
        <p className="text-xl font-extrabold">Va chạm!</p>
        <p className="text-sm text-muted">{text}</p>
      </div>
    </div>
  );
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
  return <kbd className="inline-flex min-w-8 items-center justify-center rounded-lg border-2 border-ink/20 border-b-4 bg-white px-1.5 py-0.5 font-mono text-sm font-bold">{children}</kbd>;
}

/** Menu tạm dừng: chơi tiếp, chơi lại, thoát, chất lượng đồ hoạ, các tuỳ chọn riêng của từng vai. */
export function PauseMenu({
  tier,
  onTier,
  onResume,
  onExit,
  showFps,
  onShowFps,
  children,
}: {
  tier: QualityTier;
  onTier: (t: QualityTier) => void;
  onResume: () => void;
  onExit: () => void;
  showFps: boolean;
  onShowFps: (v: boolean) => void;
  children?: ReactNode;
}) {
  return (
    <Overlay>
      <h2 className="text-2xl">Tạm dừng</h2>
      <div className="mt-5 grid gap-3">
        <Button size="lg" onClick={onResume}>
          <Play className="size-5" aria-hidden /> Chơi tiếp
        </Button>
        <Button variant="secondary" onClick={() => window.location.reload()}>
          <RotateCcw className="size-5" aria-hidden /> Chơi lại từ đầu
        </Button>
        <Button variant="secondary" onClick={onExit}>
          <ArrowLeft className="size-5" aria-hidden /> Thoát về trang chọn vai
        </Button>
      </div>
      <fieldset className="mt-6">
        <legend className="text-sm font-bold text-muted">Chất lượng đồ hoạ (máy yếu nên chọn Thấp)</legend>
        <div className="mt-2 grid grid-cols-3 gap-2">
          {QUALITY_TIERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => onTier(t)}
              aria-pressed={tier === t}
              className={`min-h-11 rounded-full border-2 font-bold ${tier === t ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
            >
              {QUALITY[t].label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-4 grid gap-2 text-left">
        {children}
        <Toggle checked={showFps} onChange={onShowFps} label="Hiện số khung hình/giây (FPS)" />
      </div>
    </Overlay>
  );
}

export function LoadingScreen({ tip }: { tip: string }) {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
      <Spinner label="Đang dựng đường phố và dòng xe…" />
      <p className="max-w-sm text-muted">{tip}</p>
    </div>
  );
}

export function NoWebGL() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-cream p-6">
      <div className="card max-w-md p-6 text-center">
        <h1 className="text-2xl">Máy chưa chạy được chế độ lái 3D</h1>
        <p className="mt-3 text-muted">
          Trình duyệt này không hỗ trợ WebGL nên không vẽ được góc nhìn người lái. Bạn vẫn có thể tìm hiểu vùng điểm mù của xe lớn qua trang chuyên đề.
        </p>
        <div className="mt-5 grid gap-3">
          <Link to="/chuyen-de/diem-mu" className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-5 font-bold text-ink">
            Xem chuyên đề Điểm mù
          </Link>
          <Link to="/choi/lai-xe" className="font-bold text-muted underline underline-offset-4">
            Quay lại
          </Link>
        </div>
      </div>
    </div>
  );
}
