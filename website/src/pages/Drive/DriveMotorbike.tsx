// Chế độ lái – VAI XE MÁY (GĐ3): góc nhìn thứ nhất, 2 gương chiếu hậu thời gian thực, chuyển làn từng bước.
// Bản thử nghiệm: đi tự do trong giao thông ở ngã tư có đèn, chưa chấm điểm (chấm điểm, căn cứ pháp lý,
// phát lại làm ở GĐ5). Không gọi API.

import { memo, useState } from "react";
import { useNavigate } from "react-router";
import { Canvas } from "@react-three/fiber";
import { ArrowLeft, Play } from "lucide-react";
import { CanvasBoundary } from "@/game/components/SafeCanvas";
import { RoadView, useRoadLayout } from "@/game/drive/RoadView";
import { TrafficView } from "@/game/drive/TrafficView";
import { SignalsView } from "@/game/drive/SignalsView";
import { MirrorVisible } from "@/game/drive/layers";
import { MotorbikeRig } from "@/game/drive/MotorbikeRig";
import type { HudState } from "@/game/drive/rigShared";
import { MOTORBIKE_COCKPIT } from "@/game/drive/cockpit";
import type { DriveInput } from "@/game/drive/input";
import { QUALITY, type QualityTier } from "@/game/drive/quality";
import { buildNetwork } from "@/game/traffic/network";
import { makeIntersection } from "@/game/traffic/maps/intersection";
import { TrafficSim } from "@/game/traffic/sim";
import type { LaneBlockReason } from "@/game/traffic/player";
import { hasWebGL } from "@/lib/webgl";
import { Button } from "@/components/ui";
import {
  CrashOverlay,
  DRIVE_ARM,
  FrameLimiter,
  Hud,
  Key,
  KeyLegend,
  LoadingScreen,
  NoWebGL,
  PauseButton,
  PauseMenu,
  readFlag,
  Toggle,
  TouchControls,
  useDriveSession,
  writeFlag,
  type DriveWorld,
} from "./driveShared";

/** Nhánh người chơi đang đi được sinh xe dày gấp chừng này lần – luôn có xe phía sau hiện trong gương. */
const SPAWN_BOOST = 3;
const SEED = 2026;

function boostArm(sim: TrafficSim, dir: string): void {
  sim.setSpawnBoost(Object.fromEntries([1, 2, 3].map((i) => [`${dir}v${i}`, SPAWN_BOOST])));
}

const BLOCK_TEXT: Record<LaneBlockReason, string | null> = {
  maneuvering: null,
  no_lane: "Bạn đã ở làn con ngoài cùng của làn xe máy.",
  junction: "Không chuyển làn khi đang qua ngã tư.",
  too_close: "Sắp tới vạch dừng – không kịp chuyển làn an toàn.",
  solid_line: "Đoạn kẻ vạch liền gần ngã tư – xe không chuyển làn ở đây.",
};
const blockText = (r: LaneBlockReason) => BLOCK_TEXT[r];

function createWorld(vehicles: number): DriveWorld {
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

const SESSION = {
  create: createWorld,
  wrapLane: (d: string) => `${d}v3`,
  onWrap: (w: DriveWorld, d: string) => boostArm(w.sim, d),
  junctionHint: (touch: boolean) =>
    touch ? "Sắp tới ngã tư: muốn rẽ phải thì bật xi nhan phải trước vạch dừng." : "Sắp tới ngã tư: muốn rẽ phải thì bấm E (xi nhan phải) trước vạch dừng.",
  blockText,
  keyboard: true,
};

export default function DriveMotorbike() {
  const navigate = useNavigate();
  const s = useDriveSession(SESSION);
  const [helmet, setHelmet] = useState(() => readFlag("tdm-drive-helmet", true));

  if (!hasWebGL() || s.failed) return <NoWebGL />;
  if (!s.world) return <LoadingScreen tip="Mẹo: Trước khi chuyển làn, nhìn gương và bật xi nhan." />;

  const q = s.q;
  const dpr = Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, q.dpr);
  const limited = q.maxFps < 60;

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#E3F0F8]" style={{ touchAction: "none", WebkitTouchCallout: "none" }}>
      <CanvasBoundary fallback={<NoWebGL />}>
        <div className="absolute inset-0" role="img" aria-label="Góc nhìn người lái xe máy: tay lái, đồng hồ tốc độ, hai gương chiếu hậu và dòng xe phía trước">
          <Canvas
            key={s.tier}
            dpr={dpr}
            shadows={q.shadows}
            frameloop={limited ? "demand" : "always"}
            camera={{ fov: MOTORBIKE_COCKPIT.fov, near: 0.05, far: 320, position: [0, 1.5, 0] }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
          >
            {limited && <FrameLimiter fps={q.maxFps} />}
            <DriveScene
              world={s.world}
              input={s.input}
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

      {/* Viền tối nhẹ như nhìn qua kính mũ bảo hiểm */}
      {helmet && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(ellipse 75% 70% at 50% 45%, transparent 62%, rgb(12 16 28 / 0.5) 100%)" }}
        />
      )}

      <Hud hud={s.hud} reduced={s.reduced} toast={s.toast?.text ?? null} perf={s.showFps ? s.perf : null} />

      {s.phase === "play" && <PauseButton onClick={s.togglePause} />}
      {s.phase === "play" && s.touch && <TouchControls input={s.input} signal={s.hud.signal} />}
      {s.phase === "play" && !s.touch && <KeyLegend>W/↑ ga · S/↓ phanh · A/← D/→ chuyển làn · Q/E xi nhan · Esc tạm dừng</KeyLegend>}

      {s.crashed && <CrashOverlay reduced={s.reduced} text="Giữ khoảng cách với các xe xung quanh và nhìn gương trước khi chuyển làn." />}
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-ink transition-opacity duration-300 ${s.fade ? "opacity-90" : "opacity-0"}`} />

      {s.phase === "intro" && <Intro touch={s.touch} onStart={() => s.setPhase("play")} onBack={() => navigate("/choi/lai-xe")} />}

      {s.paused && s.phase === "play" && (
        <PauseMenu
          tier={s.tier}
          onTier={s.changeTier}
          onResume={() => s.setPaused(false)}
          onExit={() => navigate("/choi/lai-xe")}
          showFps={s.showFps}
          onShowFps={s.setShowFps}
        >
          <Toggle
            checked={helmet}
            onChange={(v) => {
              setHelmet(v);
              writeFlag("tdm-drive-helmet", v);
            }}
            label="Viền kính mũ bảo hiểm"
          />
        </PauseMenu>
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
  countCalls,
}: {
  world: DriveWorld;
  input: DriveInput;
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
        countCalls={countCalls}
      />
    </>
  );
});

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
