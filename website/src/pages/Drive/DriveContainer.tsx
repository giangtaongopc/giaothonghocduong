// Chế độ lái – VAI TÀI XẾ CONTAINER (GĐ4 + GĐ5): ngồi ghế lái xe đầu kéo, cabin có cột A, 3 gương, rơ-moóc cắt cua.
// Hai chế độ (chọn ở màn chọn vai hoặc màn giới thiệu):
//  - Tự điều khiển: ga / phanh, chuyển làn từng bước, xi nhan; xe tự giữ làn (vô lăng xoay theo góc lái thật).
//    Chấm: rẽ phải khi có xe máy sát bên phải, vào cua quá nhanh, vượt đèn đỏ, va chạm, chuyển làn.
//  - TỰ LÁI (cho bạn nhỏ): xe tự chạy đúng luật theo lộ trình của lượt chơi; người chơi chỉ quan sát và bấm
//    "CÓ XE!" mỗi khi thấy xe máy sát xe. Chấm: phát hiện / bỏ sót xe máy của các tình huống.
// Một lượt = 3 chặng, mỗi chặng một tình huống xe máy ở vùng mù (scenario/missions.ts). Chưa gọi API lưu điểm.

import { memo, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { Canvas } from "@react-three/fiber";
import { ArrowLeft, Bot, Eye, Hand, Play } from "lucide-react";
import { CanvasBoundary } from "@/game/components/SafeCanvas";
import { RoadView, useRoadLayout } from "@/game/drive/RoadView";
import { TrafficView } from "@/game/drive/TrafficView";
import { SignalsView } from "@/game/drive/SignalsView";
import { MirrorVisible } from "@/game/drive/layers";
import { TruckRig } from "@/game/drive/TruckRig";
import { inputDriver, type HudState } from "@/game/drive/rigShared";
import { TRUCK_CABIN } from "@/game/drive/truckCabin";
import { QUALITY, type QualityTier } from "@/game/drive/quality";
import { CONTAINER_SEED, createContainerWorld } from "@/game/scenario/worlds";
import { Autopilot } from "@/game/traffic/autopilot";
import type { LaneBlockReason } from "@/game/traffic/player";
import { Rng } from "@/game/logic/random";
import { hasWebGL } from "@/lib/webgl";
import { Button } from "@/components/ui";
import {
  ContextLossWatch,
  CrashOverlay,
  FrameLimiter,
  Hud,
  Key,
  KeyLegend,
  LoadingScreen,
  MissionPill,
  PauseButton,
  PauseMenu,
  PerfReport,
  TapButton,
  TouchControls,
  useDriveSession,
  type DriveWorld,
  type SessionOptions,
} from "./driveShared";
import { DriveResult } from "./DriveResult";
import { DriveFallback } from "./DriveFallback";
import { DEFAULT_HEAVY, useHeavy } from "@/game/logic/heavy";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { isQuay } from "@/lib/quay";

/** Tự lái: tỉ lệ rẽ phải ở ngã tư khi lượt chơi không giao hướng (dự phòng – lượt chơi luôn giao hướng). */
const AUTO_TURN_RIGHT = 0.6;

function blockText(r: LaneBlockReason, dir: "left" | "right"): string | null {
  switch (r) {
    case "no_lane":
      return dir === "right" ? "Làn sát lề dành cho xe máy – xe tải không vào làn này." : "Đã ở làn trong cùng, sát vạch giữa đường.";
    case "junction":
      return "Không chuyển làn khi đang qua ngã tư.";
    case "too_close":
      return "Sắp tới vạch dừng – xe dài không kịp chuyển làn an toàn.";
    case "solid_line":
      return "Đoạn kẻ vạch liền gần ngã tư – xe không chuyển làn ở đây.";
    default:
      return null;
  }
}

export default function DriveContainer() {
  // Xe lớn trong mô phỏng: xe tải (mặc định) – cabin, gương, thân xe khớp mô phỏng
  useHeavy(DEFAULT_HEAVY);
  const [params] = useSearchParams();
  // Đổi key = chơi lại từ đầu, giữ nguyên cách chơi đã chọn
  const [game, setGame] = useState(() => ({ attempt: 0, auto: params.get("tu-lai") === "1" }));
  return <ContainerGame key={game.attempt} initialAuto={game.auto} onRestart={(auto) => setGame((g) => ({ attempt: g.attempt + 1, auto }))} />;
}

function ContainerGame({ initialAuto, onRestart }: { initialAuto: boolean; onRestart: (auto: boolean) => void }) {
  const tx = useTx("laiXe");
  const navigate = useNavigate();
  const [auto, setAuto] = useState(initialAuto);
  const options = useMemo<SessionOptions>(
    () => ({
      role: "container",
      create: (n) => createContainerWorld(n),
      junctionHint: (touch, turn) =>
        auto
          ? turn === "right"
            ? "Sắp rẽ phải! Nhìn kỹ gương phải và gương cầu lồi xem có xe máy không!"
            : "Sắp qua ngã tư – để ý xe máy hai bên."
          : turn === "right"
            ? touch
              ? "Chặng này rẽ phải: bật xi nhan phải trước vạch dừng, nhìn gương phải trước khi rẽ."
              : "Chặng này rẽ phải: bấm E (xi nhan phải) trước vạch dừng, nhìn gương phải trước khi rẽ."
            : "Chặng này đi thẳng qua ngã tư.",
      blockText,
      keyboard: !auto,
    }),
    [auto],
  );
  const s = useDriveSession(options);
  const { world, run, showToast } = s;

  // Tự lái: lái hộ đúng luật theo lộ trình của lượt chơi, ghi lệnh ở đầu MỖI bước mô phỏng
  useEffect(() => {
    if (!world || !run) return;
    if (auto) {
      const pilot = new Autopilot(world.sim, new Rng(CONTAINER_SEED), { laneChanges: false, turnRight: AUTO_TURN_RIGHT, turnFor: run.plannedTurn });
      world.sim.onBeforeStep = () => pilot.update();
    } else world.sim.onBeforeStep = null;
    return () => {
      world.sim.onBeforeStep = null;
    };
  }, [world, run, auto]);

  const spot = useCallback(() => {
    if (!run) return;
    const r = run.spot();
    if (r.kind === "none") showToast("Chưa có xe máy nào sát xe. Tiếp tục quan sát gương và phía trước nhé!");
    else if (r.kind === "again") showToast("Xe máy này bạn đã phát hiện rồi – tiếp tục để ý nhé!");
    else
      showToast(
        r.hidden ? "Đúng rồi! Có xe máy sát xe – và nó đang ở chỗ tài xế KHÔNG nhìn thấy!" : "Đúng rồi! Có xe máy sát xe tải – tài xế phải để ý.",
        3200,
      );
  }, [run, showToast]);

  // Phím Space / Enter = "CÓ XE!" ở chế độ tự lái
  useEffect(() => {
    if (!auto || !s.running) return;
    const down = (e: KeyboardEvent) => {
      if ((e.code === "Space" || e.code === "Enter") && !e.repeat) {
        e.preventDefault();
        spot();
      }
    };
    window.addEventListener("keydown", down);
    return () => window.removeEventListener("keydown", down);
  }, [auto, s.running, spot]);

  const drive = useMemo(() => (world && !auto ? inputDriver(s.input, world.player) : () => {}), [world, auto, s.input]);

  if (!hasWebGL() || s.failed) return <DriveFallback reason="no-webgl" role="container" />;
  if (!world) return <LoadingScreen tip={tx("Mẹo: Xe tải càng dài, đuôi xe càng cắt sâu vào phía trong khi rẽ.")} />;
  if (s.phase === "result" && s.result) {
    return (
      <DriveResult
        result={s.result}
        world={world}
        reduced={s.reduced}
        onRestart={() => onRestart(auto)}
        other={{ to: "/choi/lai-xe/xe-may", label: tx("yên xe máy") }}
        perfText={s.perfText()}
      />
    );
  }
  if (s.fallback)
    return (
      <DriveFallback
        reason={s.fallback}
        role="container"
        onContinue={s.fallback === "slow" ? s.back3D : undefined}
        onRetry={s.fallback === "lost" ? s.back3D : undefined}
      />
    );

  const q = s.q;
  // ?quay=1: vẽ dpr 2 trong khung quay 540×960 → video 1080×1920; đo cỡ theo offset (khung bị thu nhỏ bằng transform)
  const quay = isQuay();
  const dpr = quay ? 2 : Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, q.dpr);
  const limited = q.maxFps < 60;

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#E3F0F8]" style={{ touchAction: "none", WebkitTouchCallout: "none" }}>
      <CanvasBoundary fallback={<DriveFallback reason="no-webgl" role="container" />}>
        <div
          className="absolute inset-0"
          role="img"
          aria-label={tx("Góc nhìn tài xế xe tải: kính chắn gió, hai cột A, vô lăng, táp-lô, hai gương lớn và một gương cầu lồi bên phải")}
        >
          <Canvas
            key={s.tier}
            dpr={dpr}
            resize={quay ? { offsetSize: true } : undefined}
            shadows={q.shadows}
            frameloop={limited ? "demand" : "always"}
            camera={{ fov: TRUCK_CABIN.fov, near: 0.05, far: 320, position: [0, 2.4, 0] }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            onCreated={s.onCanvasCreated}
          >
            <ContextLossWatch onLost={s.onContextLost} />
            {limited && <FrameLimiter fps={q.maxFps} />}
            <TruckScene
              world={world}
              drive={drive}
              quality={s.tier}
              paused={!s.running}
              reduced={s.reduced}
              shakeFrom={s.crashAt}
              onHud={s.onHud}
              onRouteEnd={s.onRouteEnd}
              onPerf={s.onPerf}
              countCalls={s.showFps}
            />
          </Canvas>
        </div>
      </CanvasBoundary>

      <Hud
        hud={s.hud}
        reduced={s.reduced}
        toast={s.toast?.text ?? null}
        perf={s.showFps ? s.perf : null}
        extra={
          s.phase === "play" ? (
            <>
              <MissionPill run={s.runHud} />
              {auto && (
                <p className="flex items-center gap-2 rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink shadow">
                  <Bot className="size-4" aria-hidden /> {tx("Tự lái · Đã phát hiện {n} xe máy", { n: s.runHud.spotted })}
                </p>
              )}
            </>
          ) : null
        }
      />

      {s.phase === "play" && <PauseButton onClick={s.togglePause} />}
      {s.phase === "play" && !auto && s.touch && <TouchControls input={s.input} signal={s.hud.signal} laneLabel="làn" />}
      {s.phase === "play" && auto && (
        <div className="pointer-events-none absolute bottom-[max(16px,env(safe-area-inset-bottom))] right-[max(16px,env(safe-area-inset-right))]">
          <TapButton onTap={spot} label={tx("Có xe máy nguy hiểm sát xe")} className="size-28 bg-danger-ink text-white ring-4">
            <Eye className="size-8" aria-hidden />
            <span className="text-lg font-extrabold leading-tight">{tx("CÓ XE!")}</span>
          </TapButton>
        </div>
      )}
      {s.phase === "play" && !s.touch && (
        <KeyLegend>{auto ? tx("Space / Enter: CÓ XE! · Esc tạm dừng") : tx("W/↑ ga · S/↓ phanh · A/← D/→ chuyển làn · Q/E xi nhan · Esc tạm dừng")}</KeyLegend>
      )}

      {s.crashed && <CrashOverlay reduced={s.reduced} text={tx("Xe lớn cần quãng rất dài để dừng – giảm tốc sớm, giữ khoảng cách và quan sát gương.")} />}
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-ink transition-opacity duration-300 ${s.fade ? "opacity-90" : "opacity-0"}`} />

      {s.phase === "intro" && <Intro touch={s.touch} auto={auto} onAuto={setAuto} onStart={() => s.start(auto)} onBack={() => navigate("/choi/lai-xe")} />}

      {s.paused && s.phase === "play" && (
        <PauseMenu
          tier={s.tier}
          onTier={s.changeTier}
          onResume={() => s.setPaused(false)}
          onRestart={() => onRestart(auto)}
          onExit={() => navigate("/choi/lai-xe")}
          showFps={s.showFps}
          onShowFps={s.setShowFps}
          report={<PerfReport text={s.perfText()} />}
        />
      )}
    </div>
  );
}

const TruckScene = memo(function TruckScene({
  world,
  drive,
  quality,
  paused,
  reduced,
  shakeFrom,
  onHud,
  onRouteEnd,
  onPerf,
  countCalls,
}: {
  world: DriveWorld;
  drive: () => void;
  quality: QualityTier;
  paused: boolean;
  reduced: boolean;
  shakeFrom: number;
  onHud: (h: HudState) => void;
  onRouteEnd: () => void;
  onPerf: (fps: number, calls: number) => void;
  countCalls: boolean;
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
      <TruckRig
        sim={world.sim}
        player={world.player}
        drive={drive}
        cabin={TRUCK_CABIN}
        quality={q}
        paused={paused}
        reducedMotion={reduced}
        shakeFrom={shakeFrom}
        onHud={onHud}
        onRouteEnd={onRouteEnd}
        onPerf={onPerf}
        countCalls={countCalls}
      />
    </>
  );
});

function Intro({
  touch,
  auto,
  onAuto,
  onStart,
  onBack,
}: {
  touch: boolean;
  auto: boolean;
  onAuto: (v: boolean) => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const tx = useTx("laiXe");
  const red = { r: (t: string) => <b className="text-danger-ink">{t}</b>, g: (t: string) => <b className="text-safe-ink">{t}</b> };
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/45 p-4">
      <div className="card my-auto w-full max-w-lg p-5 md:p-7">
        <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Lái xe góc nhìn thứ nhất · Bản thử nghiệm")}</p>
        <h1 className="mt-1 text-3xl">{tx("Vai tài xế xe tải")}</h1>
        <p className="mt-2 text-[15px]">
          <Rich
            text={tx(
              "Lượt chơi gồm <b>3 chặng</b> qua ngã tư (rẽ phải – đi thẳng – rẽ phải), mỗi chặng có xe máy đi vào chỗ khó thấy. Cuối lượt bạn được chấm điểm và xem lại khoảnh khắc nguy hiểm nhất.",
            )}
          />
        </p>
        <ul className="mt-4 grid gap-2 rounded-2xl bg-primary-soft p-4 text-[15px] font-bold">
          <li>{tx("🚛 Ngồi cao vẫn không thấy hết: xe máy sát đầu xe khuất dưới táp-lô.")}</li>
          <li>{tx("🪞 Bên phải xa tài xế – chủ yếu chỉ thấy qua gương, rất dễ sót xe máy.")}</li>
          <li>{tx("↪️ Khi rẽ, đuôi rơ-moóc cắt vào phía trong cua – xem trong gương phải.")}</li>
        </ul>
        <fieldset className="mt-5">
          <legend className="text-lg font-bold">{tx("Chọn cách chơi")}</legend>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <button
              type="button"
              aria-pressed={auto}
              onClick={() => onAuto(true)}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left font-bold ${auto ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
            >
              <Bot className="size-6 shrink-0" aria-hidden />
              <span>
                {tx("Tự lái")} <span className="block text-xs font-bold text-ink/70">{tx("Dành cho bạn nhỏ: chỉ quan sát và bấm “CÓ XE!”")}</span>
              </span>
            </button>
            <button
              type="button"
              aria-pressed={!auto}
              onClick={() => onAuto(false)}
              className={`flex min-h-14 items-center gap-3 rounded-2xl border-2 px-4 py-2 text-left font-bold ${!auto ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
            >
              <Hand className="size-6 shrink-0" aria-hidden />
              <span>
                {tx("Tự điều khiển")} <span className="block text-xs font-bold text-ink/70">{tx("Ga, phanh, chuyển làn, xi nhan")}</span>
              </span>
            </button>
          </div>
        </fieldset>
        <h2 className="mt-5 text-lg">{tx("Điều khiển")}</h2>
        {auto ? (
          <p className="mt-2 text-[15px]">
            <Rich text={tx("Xe tự chạy đúng lộ trình. Mỗi khi thấy <b>xe máy sát xe</b> (trong gương hay phía trước), bấm nút đỏ <b>CÓ XE!</b>")} />
            {!touch && (
              <>
                {" "}
                {tx("hoặc phím")} <Key>Space</Key>
              </>
            )}
            .
          </p>
        ) : touch ? (
          <ul className="mt-2 grid gap-1.5 text-[15px]">
            <li>
              <Rich text={tx("Giữ <g>GA</g> / <r>PHANH</r>. Xe nặng: tăng tốc chậm, phanh xa.")} tags={red} />
            </li>
            <li>
              <Rich text={tx("Chạm <b>Sang trái / Sang phải</b>: xe tự chuyển sang làn bên cạnh (mất khoảng 4–5 giây). Xe tải không vào làn xe máy.")} />
            </li>
            <li>
              <Rich text={tx("Bật <b>Xi nhan phải</b> trước vạch dừng thì xe rẽ phải. Xe tự giữ làn, vô lăng tự xoay.")} />
            </li>
          </ul>
        ) : (
          <ul className="mt-2 grid gap-2 text-[15px]">
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>W</Key>/<Key>↑</Key> {tx("ga")} · <Key>S</Key>/<Key>↓</Key> {tx("phanh (xe nặng: tăng tốc chậm, phanh xa)")}
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>A</Key>/<Key>←</Key> <Key>D</Key>/<Key>→</Key> {tx("chuyển sang làn bên cạnh (khoảng 4–5 giây)")}
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>Q</Key>/<Key>E</Key> {tx("xi nhan")} · <Key>Esc</Key> {tx("tạm dừng. Bật xi nhan phải trước vạch dừng thì xe rẽ phải.")}
            </li>
          </ul>
        )}
        <p className="mt-4 text-sm text-muted">
          {tx("Bản thử nghiệm: điểm chưa lưu lên bảng xếp hạng.")} {touch && tx("Nên xoay ngang điện thoại để thấy đủ 3 gương.")}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <Button size="lg" onClick={onStart}>
            <Play className="size-5" aria-hidden /> {tx("Bắt đầu")}
          </Button>
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-5" aria-hidden /> {tx("Chọn vai khác")}
          </Button>
        </div>
      </div>
    </div>
  );
}
