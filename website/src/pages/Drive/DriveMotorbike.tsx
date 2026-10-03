// Chế độ lái – VAI XE MÁY (GĐ3): góc nhìn thứ nhất, 2 gương chiếu hậu thời gian thực, chuyển làn từng bước.
// Bản thử nghiệm: đi tự do trong giao thông ở ngã tư có đèn, chưa chấm điểm (chấm điểm, căn cứ pháp lý,
// phát lại làm ở GĐ5). Không gọi API.

import { memo, useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Canvas } from "@react-three/fiber";
import {
  ArrowBigLeft,
  ArrowBigRight,
  ArrowLeft,
  ChevronsLeft,
  ChevronsRight,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  TriangleAlert,
} from "lucide-react";
import { CanvasBoundary } from "@/game/components/SafeCanvas";
import { RoadView, useRoadLayout } from "@/game/drive/RoadView";
import { TrafficView } from "@/game/drive/TrafficView";
import { SignalsView } from "@/game/drive/SignalsView";
import { MirrorVisible } from "@/game/drive/layers";
import { MotorbikeRig, type HudState } from "@/game/drive/MotorbikeRig";
import { MOTORBIKE_COCKPIT } from "@/game/drive/cockpit";
import { DriveInput, useKeyboardDrive } from "@/game/drive/input";
import { loadQuality, QUALITY, QUALITY_TIERS, saveQuality, type QualityTier } from "@/game/drive/quality";
import { buildNetwork, type Network } from "@/game/traffic/network";
import { makeIntersection } from "@/game/traffic/maps/intersection";
import { TrafficSim, type SimEvent } from "@/game/traffic/sim";
import type { PlayerState } from "@/game/traffic/player";
import type { LaneBlockReason } from "@/game/traffic/player";
import { hasWebGL, prefersReducedMotion } from "@/lib/webgl";
import { Button, Spinner } from "@/components/ui";

/** Bản đồ chế độ lái: ngã tư GĐ2 với nhánh dài hơn để có thời gian chạy trong dòng xe trước khi tới ngã tư. */
const DRIVE_ARM = 220;
/** Thứ tự các nhánh khi hết đường: đi tiếp từ đầu nhánh kế tiếp (B = lên Bắc, D = sang Đông…). */
const WRAP = ["B", "D", "N", "T"] as const;
/** Nhánh người chơi đang đi được sinh xe dày gấp chừng này lần – luôn có xe phía sau hiện trong gương. */
const SPAWN_BOOST = 3;

function boostArm(sim: TrafficSim, dir: string): void {
  sim.setSpawnBoost([1, 2, 3].map((i) => `${dir}v${i}`), SPAWN_BOOST);
}
const SEED = 2026;
const CRASH_MS = 1600;

const LIGHT_TEXT = { red: "Đèn đỏ", yellow: "Đèn vàng", green: "Đèn xanh" } as const;
const LIGHT_BG = { red: "bg-[#E5383B]", yellow: "bg-[#FFC20E]", green: "bg-[#2BA84A]" } as const;
const BLOCK_TEXT: Record<LaneBlockReason, string | null> = {
  maneuvering: null,
  no_lane: "Bạn đã ở làn con ngoài cùng của làn xe máy.",
  junction: "Không chuyển làn khi đang qua ngã tư.",
  too_close: "Sắp tới vạch dừng – không kịp chuyển làn an toàn.",
};

interface World {
  net: Network;
  sim: TrafficSim;
  player: PlayerState;
}

function createWorld(vehicles: number): World {
  const net = buildNetwork(makeIntersection({ armLength: DRIVE_ARM }));
  const sim = new TrafficSim(net, { seed: SEED, targetCount: vehicles });
  boostArm(sim, "B");
  sim.warmup(60);
  for (const s of [60, 75, 90, 45, 105]) {
    for (const u of [0.85, -0.85]) {
      const player = sim.addPlayer({ laneId: "Bv3", s, u, v: 0 });
      if (player) return { net, sim, player };
    }
  }
  throw new Error("Không đặt được xe người chơi");
}

function readFlag(key: string, fallback: boolean): boolean {
  try {
    const v = window.localStorage.getItem(key);
    return v === null ? fallback : v === "1";
  } catch {
    return fallback;
  }
}
function writeFlag(key: string, v: boolean): void {
  try {
    window.localStorage.setItem(key, v ? "1" : "0");
  } catch {
    /* bỏ qua */
  }
}

export default function DriveMotorbike() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [tier, setTier] = useState<QualityTier>(loadQuality);
  const q = QUALITY[tier];
  const [world, setWorld] = useState<World | null>(null);
  const [failed, setFailed] = useState(false);
  const [phase, setPhase] = useState<"intro" | "play">("intro");
  const [paused, setPaused] = useState(false);
  const [crashAt, setCrashAt] = useState(0);
  const [fade, setFade] = useState(false);
  const [hud, setHud] = useState<HudState>({ kmh: 0, signal: "none", light: null, intent: "straight" });
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [helmet, setHelmet] = useState(() => readFlag("tdm-drive-helmet", true));
  const [showFps, setShowFps] = useState(() => params.get("fps") === "1");
  const [perf, setPerf] = useState<{ fps: number; calls: number } | null>(null);
  const [reduced] = useState(prefersReducedMotion);
  const [touch] = useState(() => params.get("touch") === "1" || (typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches));
  const input = useMemo(() => new DriveInput(), []);
  const toastId = useRef(0);
  const hintShown = useRef(0);
  const lastApproach = useRef<string | null>(null);

  const showToast = useCallback((text: string) => {
    const id = ++toastId.current;
    setToast({ id, text });
    window.setTimeout(() => setToast((t) => (t && t.id === id ? null : t)), 2600);
  }, []);

  // Dựng mô phỏng sau khi trang đã hiện vòng chờ (chạy trước 45 s giao thông mất một chút thời gian)
  useEffect(() => {
    if (!hasWebGL()) return;
    const id = window.setTimeout(() => {
      try {
        setWorld(createWorld(QUALITY[loadQuality()].vehicles));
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

  // Gỡ lỗi / chạy thử tự động: ?debug=1 cho phép đọc trạng thái mô phỏng từ console
  useEffect(() => {
    if (!world || params.get("debug") !== "1") return;
    (window as unknown as { __drive?: World }).__drive = world;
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
        const t = BLOCK_TEXT[e.reason];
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
  useKeyboardDrive(input, phase === "play", togglePause);

  // Gợi ý rẽ ở ngã tư (hai lần đầu tới gần vạch dừng)
  const onHud = useCallback(
    (h: HudState) => {
      setHud(h);
      const lane = world?.player.vehicle.lane.id ?? null;
      if (h.light && lane !== lastApproach.current) {
        lastApproach.current = lane;
        if (hintShown.current < 2 && h.signal === "none") {
          hintShown.current++;
          showToast(touch ? "Sắp tới ngã tư: muốn rẽ phải thì bật xi nhan phải trước vạch dừng." : "Sắp tới ngã tư: muốn rẽ phải thì bấm E (xi nhan phải) trước vạch dừng.");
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
        if (world.sim.movePlayer(`${dir}v3`, [40, 55, 70, 85, 100, 25], v.v)) {
          boostArm(world.sim, dir);
          break;
        }
      }
      window.setTimeout(() => setFade(false), 120);
    }, 320);
  }, [world]);

  const onPerf = useCallback((fps: number, calls: number) => setPerf({ fps, calls }), []);

  function changeTier(t: QualityTier) {
    setTier(t);
    saveQuality(t);
  }

  if (!hasWebGL() || failed) return <NoWebGL />;
  if (!world) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center gap-4 bg-cream p-6 text-center">
        <Spinner label="Đang dựng đường phố và dòng xe…" />
        <p className="max-w-sm text-muted">Mẹo: Trước khi chuyển làn, nhìn gương và bật xi nhan.</p>
      </div>
    );
  }

  const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, q.dpr);

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#E3F0F8]" style={{ touchAction: "none", WebkitTouchCallout: "none" }}>
      <CanvasBoundary fallback={<NoWebGL />}>
        <div className="absolute inset-0" role="img" aria-label="Góc nhìn người lái xe máy: tay lái, đồng hồ tốc độ, hai gương chiếu hậu và dòng xe phía trước">
          <Canvas
            key={tier}
            dpr={dpr}
            shadows={q.shadows}
            camera={{ fov: MOTORBIKE_COCKPIT.fov, near: 0.05, far: 320, position: [0, 1.5, 0] }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            <DriveScene
              world={world}
              input={input}
              quality={tier}
              paused={!running}
              reduced={reduced}
              shakeFrom={crashAt}
              onHud={onHud}
              onRouteEnd={onRouteEnd}
              onPerf={showFps ? onPerf : undefined}
            />
          </Canvas>
        </div>
      </CanvasBoundary>

      {/* Viền tối nhẹ như nhìn qua kính mũ bảo hiểm */}
      {helmet && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 62%, rgb(12 16 28 / 0.5) 100%)" }}
        />
      )}

      <Hud hud={hud} reduced={reduced} toast={toast?.text ?? null} perf={showFps ? perf : null} />

      {phase === "play" && (
        <button
          type="button"
          onClick={togglePause}
          className="absolute left-[max(12px,env(safe-area-inset-left))] top-[max(12px,env(safe-area-inset-top))] inline-flex size-14 items-center justify-center rounded-full bg-white/90 text-ink shadow-lg hover:bg-white"
          aria-label="Tạm dừng"
        >
          <Pause className="size-6" aria-hidden />
        </button>
      )}

      {phase === "play" && touch && <TouchControls input={input} signal={hud.signal} />}
      {phase === "play" && !touch && (
        <p className="pointer-events-none absolute inset-x-0 bottom-3 text-center text-sm font-bold text-white [text-shadow:0_1px_3px_rgb(0_0_0/0.7)]">
          W/↑ ga · S/↓ phanh · A/← D/→ chuyển làn · Q/E xi nhan · Esc tạm dừng
        </p>
      )}

      {crashed && <CrashOverlay reduced={reduced} />}
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-ink transition-opacity duration-300 ${fade ? "opacity-90" : "opacity-0"}`} />

      {phase === "intro" && <Intro touch={touch} onStart={() => setPhase("play")} onBack={() => navigate("/choi/lai-xe")} />}

      {paused && phase === "play" && (
        <Overlay>
          <h2 className="text-2xl">Tạm dừng</h2>
          <div className="mt-5 grid gap-3">
            <Button size="lg" onClick={() => setPaused(false)}>
              <Play className="size-5" aria-hidden /> Chơi tiếp
            </Button>
            <Button variant="secondary" onClick={() => window.location.reload()}>
              <RotateCcw className="size-5" aria-hidden /> Chơi lại từ đầu
            </Button>
            <Button variant="secondary" onClick={() => navigate("/choi/lai-xe")}>
              <ArrowLeft className="size-5" aria-hidden /> Thoát về trang chọn vai
            </Button>
          </div>
          <fieldset className="mt-6">
            <legend className="text-sm font-bold text-muted">Chất lượng đồ hoạ</legend>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {QUALITY_TIERS.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => changeTier(t)}
                  aria-pressed={tier === t}
                  className={`min-h-11 rounded-full border-2 font-bold ${tier === t ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
                >
                  {QUALITY[t].label}
                </button>
              ))}
            </div>
          </fieldset>
          <div className="mt-4 grid gap-2 text-left">
            <Toggle
              checked={helmet}
              onChange={(v) => {
                setHelmet(v);
                writeFlag("tdm-drive-helmet", v);
              }}
              label="Viền kính mũ bảo hiểm"
            />
            <Toggle checked={showFps} onChange={setShowFps} label="Hiện số khung hình/giây (FPS)" />
          </div>
        </Overlay>
      )}
    </div>
  );
}

/** Cảnh 3D – memo để HUD cập nhật (~8 lần/giây) không làm cả cây cảnh render lại. */
const DriveScene = memo(function DriveScene({
  world,
  input,
  quality,
  paused,
  reduced,
  shakeFrom,
  onHud,
  onRouteEnd,
  onPerf,
}: {
  world: World;
  input: DriveInput;
  quality: QualityTier;
  paused: boolean;
  reduced: boolean;
  shakeFrom: number;
  onHud: (h: HudState) => void;
  onRouteEnd: () => void;
  onPerf?: (fps: number, calls: number) => void;
}) {
  const layout = useRoadLayout(world.net);
  const q = QUALITY[quality];
  return (
    <>
      <color attach="background" args={["#E3F0F8"]} />
      <fog attach="fog" args={["#E3F0F8", 70, 230]} />
      <RoadView net={world.net} layout={layout} mirror />
      <MirrorVisible>
        <SignalsView sim={world.sim} spots={layout.signals} />
        <TrafficView sim={world.sim} capacity={48} hide={world.player.vehicle} shadows={q.shadows} />
      </MirrorVisible>
      <MotorbikeRig
        sim={world.sim}
        player={world.player}
        input={input}
        cockpit={MOTORBIKE_COCKPIT}
        quality={q}
        paused={paused}
        reducedMotion={reduced}
        shakeFrom={shakeFrom}
        onHud={onHud}
        onRouteEnd={onRouteEnd}
        onPerf={onPerf}
      />
    </>
  );
});

// ---- Giao diện trên màn hình -------------------------------------------------------------------------

function Hud({ hud, reduced, toast, perf }: { hud: HudState; reduced: boolean; toast: string | null; perf: { fps: number; calls: number } | null }) {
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
        </div>
      )}
      {toast && (
        <p role="status" className="max-w-md rounded-2xl bg-ink/85 px-4 py-2 text-center text-sm font-bold text-white shadow-lg">
          {toast}
        </p>
      )}
      {perf && (
        <p className="rounded bg-black/60 px-2 py-0.5 font-mono text-xs text-white">
          {perf.fps.toFixed(0)} FPS · {perf.calls} draw call
        </p>
      )}
    </div>
  );
}

/** Nút giữ (ga / phanh): giữ ngón tay là giữ lệnh; nhiều ngón cùng lúc vẫn đúng. */
function HoldButton({ input, what, label, children, className }: { input: DriveInput; what: "throttle" | "brake"; label: string; children: ReactNode; className: string }) {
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

/** Nút bấm một lần (chuyển làn, xi nhan): phản hồi ngay khi chạm, không đợi nhả tay. */
function TapButton({ onTap, label, children, className }: { onTap: () => void; label: string; children: ReactNode; className: string }) {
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

function TouchControls({ input, signal }: { input: DriveInput; signal: HudState["signal"] }) {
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
        <TapButton onTap={() => input.changeLane("left")} label="Chuyển sang làn con bên trái" className="size-16 bg-ink/85 text-white">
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
        <TapButton onTap={() => input.changeLane("right")} label="Chuyển sang làn con bên phải" className="size-16 bg-ink/85 text-white">
          <ChevronsRight className="size-7" aria-hidden />
          <span className="text-[10px] leading-none">Sang phải</span>
        </TapButton>
      </div>
    </>
  );
}

function CrashOverlay({ reduced }: { reduced: boolean }) {
  return (
    <div
      role="alert"
      className={`pointer-events-none absolute inset-0 flex items-center justify-center ${reduced ? "" : "animate-pulse"}`}
      style={{ background: "radial-gradient(ellipse at center, rgb(229 56 59 / 0.15) 35%, rgb(229 56 59 / 0.55) 100%)" }}
    >
      <div className="flex max-w-sm flex-col items-center gap-2 rounded-3xl bg-white/95 px-6 py-4 text-center shadow-xl">
        <TriangleAlert className="size-10 text-[#E5383B]" aria-hidden />
        <p className="text-xl font-extrabold">Va chạm!</p>
        <p className="text-sm text-muted">Giữ khoảng cách với các xe xung quanh và nhìn gương trước khi chuyển làn.</p>
      </div>
    </div>
  );
}

function Overlay({ children }: { children: ReactNode }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/40 p-4">
      <div className="card w-full max-w-sm p-6 text-center">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold">
      <input type="checkbox" className="size-5 accent-[#1F2A44]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function Key({ children }: { children: ReactNode }) {
  return <kbd className="inline-flex min-w-8 items-center justify-center rounded-lg border-2 border-ink/20 border-b-4 bg-white px-1.5 py-0.5 font-mono text-sm font-bold">{children}</kbd>;
}

function Intro({ touch, onStart, onBack }: { touch: boolean; onStart: () => void; onBack: () => void }) {
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/45 p-4">
      <div className="card my-auto w-full max-w-lg p-5 md:p-7">
        <p className="text-sm font-bold uppercase tracking-wide text-muted">Lái xe góc nhìn thứ nhất · Bản thử nghiệm</p>
        <h1 className="mt-1 text-3xl">Vai xe máy</h1>
        <ul className="mt-4 grid gap-2 rounded-2xl bg-primary-soft p-4 text-[15px] font-bold">
          <li>🪞 Nhìn gương và bật xi nhan TRƯỚC khi chuyển làn.</li>
          <li>🚛 Đừng chạy song song sát bên hông xe container.</li>
          <li>↪️ Giữ khoảng cách khi xe lớn bật xi nhan rẽ.</li>
        </ul>
        <h2 className="mt-5 text-lg">Điều khiển</h2>
        {touch ? (
          <ul className="mt-2 grid gap-1.5 text-[15px]">
            <li>
              Giữ nút <b className="text-safe-ink">GA</b> (phải) để chạy, giữ <b className="text-danger-ink">PHANH</b> (trái) để dừng.
            </li>
            <li>
              Chạm <b>Sang trái / Sang phải</b>: xe tự lượn sang làn con bên cạnh trong khoảng 1 giây.
            </li>
            <li>
              Chạm <b>Xi nhan</b> để bật, chạm lần nữa để tắt. Qua vạch dừng lúc đang bật xi nhan phải thì xe rẽ phải.
            </li>
          </ul>
        ) : (
          <ul className="mt-2 grid gap-2 text-[15px]">
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>W</Key>/<Key>↑</Key> ga · <Key>S</Key>/<Key>↓</Key> phanh
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>A</Key>/<Key>←</Key> <Key>D</Key>/<Key>→</Key> lượn sang làn con bên cạnh (khoảng 1 giây)
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>Q</Key>/<Key>E</Key> bật / tắt xi nhan trái, phải · <Key>Esc</Key> tạm dừng
            </li>
            <li>Qua vạch dừng lúc đang bật xi nhan phải thì xe rẽ phải, không thì đi thẳng.</li>
          </ul>
        )}
        <p className="mt-4 text-sm text-muted">
          Đây là bản chạy thử: đi tự do trong dòng xe, chưa tính điểm. Xe máy chỉ đi trong làn sát lề (2 làn con).
          {touch && " Xoay ngang điện thoại để nhìn rộng hơn (không bắt buộc)."}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <Button size="lg" onClick={onStart}>
            <Play className="size-5" aria-hidden /> Bắt đầu
          </Button>
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-5" aria-hidden /> Chọn vai khác
          </Button>
        </div>
      </div>
    </div>
  );
}

function NoWebGL() {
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
