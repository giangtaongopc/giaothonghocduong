// Chế độ lái – VAI NGƯỜI ĐI XE HAI BÁNH (GĐ3 + GĐ5; 18/11/2026 thêm chọn xe): xe đạp, xe đạp điện, xe máy điện,
// xe gắn máy (game/drive/riders.ts) – góc nhìn thứ nhất, gương chiếu hậu thời gian thực (xe đạp: không có gương,
// giữ R / nút "Nhìn sau" để ngoái lại), chuyển làn từng bước. Loại xe nằm trên đường dẫn ?xe=… để chơi lại giữ nguyên xe.
// Một lượt = 3 chặng qua ngã tư có đèn, mỗi chặng một tình huống điểm mù với xe tải (scenario/missions.ts);
// chấm điểm, màn kết quả có phát lại khoảnh khắc nguy hiểm nhất. Bản thử nghiệm: chưa gọi API lưu điểm.

import { memo, useMemo, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Canvas } from "@react-three/fiber";
import { ArrowLeft, Play } from "lucide-react";
import { CanvasBoundary } from "@/game/components/SafeCanvas";
import { RoadView, useRoadLayout } from "@/game/drive/RoadView";
import { TrafficView } from "@/game/drive/TrafficView";
import { SignalsView } from "@/game/drive/SignalsView";
import { MirrorVisible } from "@/game/drive/layers";
import { MotorbikeRig, type CockpitLook } from "@/game/drive/MotorbikeRig";
import type { HudState } from "@/game/drive/rigShared";
import { BICYCLE_COCKPIT, MOTORBIKE_COCKPIT } from "@/game/drive/cockpit";
import { applyRider, DEFAULT_RIDER, riderById, RIDERS, type RiderSpec } from "@/game/drive/riders";
import { LawQuote } from "@/components/LawQuote";
import type { DriveInput } from "@/game/drive/input";
import { QUALITY, type QualityTier } from "@/game/drive/quality";
import { createMotorbikeWorld } from "@/game/scenario/worlds";
import type { LaneBlockReason } from "@/game/traffic/player";
import { hasWebGL } from "@/lib/webgl";
import { Button } from "@/components/ui";
import {
  BlindWarning,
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
  readFlag,
  Toggle,
  TouchControls,
  useDriveSession,
  writeFlag,
  type DriveWorld,
  type SessionOptions,
} from "./driveShared";
import { DriveResult } from "./DriveResult";
import { DriveFallback } from "./DriveFallback";
import { DEFAULT_HEAVY, useHeavy } from "@/game/logic/heavy";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { isQuay } from "@/lib/quay";

const BLOCK_TEXT: Record<LaneBlockReason, string | null> = {
  maneuvering: null,
  no_lane: "Bạn đã ở làn ngoài cùng của 2 làn xe máy.",
  junction: "Không chuyển làn khi đang qua ngã tư.",
  too_close: "Sắp tới vạch dừng – không kịp chuyển làn an toàn.",
  solid_line: "Đoạn kẻ vạch liền gần ngã tư – xe không chuyển làn ở đây.",
};
const blockText = (r: LaneBlockReason) => BLOCK_TEXT[r];

const RIDER_KEY = "tdm-drive-rider";

function savedRider(): RiderSpec | null {
  try {
    return riderById(localStorage.getItem(RIDER_KEY));
  } catch {
    return null;
  }
}

function lookOf(r: RiderSpec): CockpitLook {
  return { style: r.style, dash: r.dash, paint: r.paint };
}

export default function DriveMotorbike() {
  // Xe lớn trong mô phỏng: xe tải (mặc định) – cabin, gương, thân xe khớp mô phỏng
  useHeavy(DEFAULT_HEAVY);
  const [params, setParams] = useSearchParams();
  const rider = riderById(params.get("xe")) ?? savedRider() ?? (riderById(DEFAULT_RIDER) as RiderSpec);
  const choose = (r: RiderSpec) => {
    try {
      localStorage.setItem(RIDER_KEY, r.id);
    } catch {
      // trình duyệt chặn lưu – vẫn chơi được, chỉ không nhớ lựa chọn
    }
    setParams(
      (p) => {
        const n = new URLSearchParams(p);
        n.set("xe", r.id);
        return n;
      },
      { replace: true },
    );
  };
  // Đổi key = chơi lại từ đầu (dựng lại mô phỏng và lượt chơi mới, không cần tải lại trang)
  const [attempt, setAttempt] = useState(0);
  return <MotorbikeGame key={attempt} rider={rider} onRider={choose} onRestart={() => setAttempt((a) => a + 1)} />;
}

function MotorbikeGame({ rider, onRider, onRestart }: { rider: RiderSpec; onRider: (r: RiderSpec) => void; onRestart: () => void }) {
  const tx = useTx("laiXe");
  const navigate = useNavigate();
  const riderRef = useRef(rider);
  riderRef.current = rider;
  const hand = rider.signal === "hand";
  const session = useMemo<SessionOptions>(
    () => ({
      role: "motorbike",
      // tiếng máy xe em theo loại xe: xe đạp không có máy, xe đạp điện / xe máy điện rì rì, xe gắn máy nổ máy
      engine: () => (riderRef.current.id === "xe-dap" ? "none" : riderRef.current.id === "xe-gan-may" ? "moto" : "electric"),
      create: (n) => {
        const w = createMotorbikeWorld(n);
        applyRider(w.player, riderRef.current);
        return w;
      },
      junctionHint: (touch, turn) =>
        turn === "right"
          ? touch || riderRef.current.signal === "hand"
            ? riderRef.current.signal === "hand"
              ? "Chặng này rẽ phải: giơ tay phải trước vạch dừng."
              : "Chặng này rẽ phải: bật xi nhan phải trước vạch dừng."
            : "Chặng này rẽ phải: bấm E (xi nhan phải) trước vạch dừng."
          : "Chặng này đi thẳng qua ngã tư – để ý xe lớn bật xi nhan rẽ phải.",
      blockText,
      keyboard: true,
      label: `Vai ${rider.name.toLowerCase()}`,
    }),
    [rider.name],
  );
  const s = useDriveSession(session);
  const [helmet, setHelmet] = useState(() => readFlag("tdm-drive-helmet", true));
  const cockpit = rider.mirrors ? MOTORBIKE_COCKPIT : BICYCLE_COCKPIT;

  if (!hasWebGL() || s.failed) return <DriveFallback reason="no-webgl" role="motorbike" />;
  if (!s.world) return <LoadingScreen tip={tx("Mẹo: Trước khi chuyển làn, nhìn gương và bật xi nhan.")} />;
  if (s.phase === "result" && s.result) {
    return (
      <DriveResult
        result={s.result}
        world={s.world}
        reduced={s.reduced}
        onRestart={onRestart}
        other={{ to: "/choi/lai-xe/container?tu-lai=1", label: tx("ghế tài xế xe tải") }}
        perfText={s.perfText()}
        roleLabel={tx("Vai {xe}", { xe: tx(rider.name).toLowerCase() })}
      />
    );
  }
  if (s.fallback)
    return (
      <DriveFallback
        reason={s.fallback}
        role="motorbike"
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
      <CanvasBoundary fallback={<DriveFallback reason="no-webgl" role="motorbike" />}>
        <div
          className="absolute inset-0"
          role="img"
          aria-label={tx(
            rider.dash === "none"
              ? rider.mirrors
                ? "Góc nhìn người đi {xe}: tay lái, hai gương chiếu hậu và dòng xe phía trước"
                : "Góc nhìn người đi {xe}: tay lái và dòng xe phía trước"
              : rider.mirrors
                ? "Góc nhìn người đi {xe}: tay lái, đồng hồ tốc độ, hai gương chiếu hậu và dòng xe phía trước"
                : "Góc nhìn người đi {xe}: tay lái, đồng hồ tốc độ và dòng xe phía trước",
            { xe: tx(rider.name).toLowerCase() },
          )}
        >
          <Canvas
            key={s.tier}
            dpr={dpr}
            resize={quay ? { offsetSize: true } : undefined}
            shadows={q.shadows}
            frameloop={limited ? "demand" : "always"}
            camera={{ fov: cockpit.fov, near: 0.05, far: 320, position: [0, 1.5, 0] }}
            gl={{ antialias: true, powerPreference: "high-performance" }}
            onCreated={s.onCanvasCreated}
          >
            <ContextLossWatch onLost={s.onContextLost} />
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
              rider={rider}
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

      <Hud
        hud={s.hud}
        reduced={s.reduced}
        toast={s.toast?.text ?? null}
        perf={s.showFps ? s.perf : null}
        hand={hand}
        extra={
          s.phase === "play" ? (
            <>
              <MissionPill run={s.runHud} />
              <BlindWarning blind={s.runHud.blind} reduced={s.reduced} />
            </>
          ) : null
        }
      />

      {s.phase === "play" && <PauseButton onClick={s.togglePause} />}
      {s.phase === "play" && s.touch && <TouchControls input={s.input} signal={s.hud.signal} hand={hand} lookBack />}
      {s.phase === "play" && !s.touch && (
        <KeyLegend>
          {hand
            ? tx("W/↑ ga · S/↓ phanh · A/← D/→ chuyển làn · Q/E giơ tay · giữ R ngoái lại · Esc tạm dừng")
            : tx("W/↑ ga · S/↓ phanh · A/← D/→ chuyển làn · Q/E xi nhan · giữ R ngoái lại · Esc tạm dừng")}
        </KeyLegend>
      )}

      {s.crashed && (
        <CrashOverlay
          reduced={s.reduced}
          text={
            rider.mirrors
              ? tx("Giữ khoảng cách với các xe xung quanh và nhìn gương trước khi chuyển làn.")
              : tx("Giữ khoảng cách với các xe xung quanh và ngoái lại nhìn trước khi chuyển làn.")
          }
        />
      )}
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-ink transition-opacity duration-300 ${s.fade ? "opacity-90" : "opacity-0"}`} />

      {s.phase === "intro" && (
        <Intro
          touch={s.touch}
          rider={rider}
          onRider={onRider}
          onStart={() => {
            if (s.world) applyRider(s.world.player, rider);
            s.start();
          }}
          onBack={() => navigate("/choi/lai-xe")}
        />
      )}

      {s.paused && s.phase === "play" && (
        <PauseMenu
          tier={s.tier}
          onTier={s.changeTier}
          onResume={() => s.setPaused(false)}
          onRestart={onRestart}
          onExit={() => navigate("/choi/lai-xe")}
          showFps={s.showFps}
          onShowFps={s.setShowFps}
          report={<PerfReport text={s.perfText()} />}
        >
          <Toggle
            checked={helmet}
            onChange={(v) => {
              setHelmet(v);
              writeFlag("tdm-drive-helmet", v);
            }}
            label={tx("Viền kính mũ bảo hiểm")}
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
  rider,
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
  rider: RiderSpec;
}) {
  const layout = useRoadLayout(world.net);
  const look = useMemo(() => lookOf(rider), [rider]);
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
        cockpit={rider.mirrors ? MOTORBIKE_COCKPIT : BICYCLE_COCKPIT}
        look={look}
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

/** Chọn một trong bốn loại xe hai bánh (radio – bàn phím: Tab tới nhóm, mũi tên… do trình duyệt lo qua input). */
function RiderPicker({ rider, onRider }: { rider: RiderSpec; onRider: (r: RiderSpec) => void }) {
  const tx = useTx("laiXe");
  return (
    <fieldset className="mt-4">
      <legend className="text-lg font-bold">{tx("Chọn xe của em")}</legend>
      <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {RIDERS.map((r) => {
          const on = r.id === rider.id;
          return (
            <label
              key={r.id}
              className={`flex min-h-16 cursor-pointer flex-col justify-center rounded-2xl border-2 px-3 py-2 ${on ? "border-ink bg-primary-soft" : "border-line bg-white hover:bg-cream"}`}
            >
              <input type="radio" name="rider" className="sr-only" checked={on} onChange={() => onRider(r)} />
              <span className="flex items-center gap-2 font-extrabold">
                <span className="inline-block size-3 shrink-0 rounded-full ring-2 ring-ink/20" style={{ background: r.paint }} aria-hidden />
                {tx(r.name)}
              </span>
              <span className="text-xs font-bold text-muted">
                {tx(r.group)} · {tx("tối đa {n} km/h", { n: Math.round(r.settings.maxSpeed * 3.6) })}
              </span>
            </label>
          );
        })}
      </div>
      <p className="mt-3 text-[15px]">{tx(rider.desc)}</p>
      <div className="mt-2 grid gap-1">
        {rider.law.map((k) => (
          <LawQuote key={k} k={k} />
        ))}
      </div>
    </fieldset>
  );
}

function Intro({
  touch,
  rider,
  onRider,
  onStart,
  onBack,
}: {
  touch: boolean;
  rider: RiderSpec;
  onRider: (r: RiderSpec) => void;
  onStart: () => void;
  onBack: () => void;
}) {
  const tx = useTx("laiXe");
  const hand = rider.signal === "hand";
  const xe = tx(rider.name).toLowerCase();
  const red = { r: (s: string) => <b className="text-danger-ink">{s}</b>, g: (s: string) => <b className="text-safe-ink">{s}</b> };
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/45 p-4">
      <div className="card my-auto w-full max-w-2xl p-5 md:p-7">
        <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Lái xe góc nhìn thứ nhất · Bản thử nghiệm")}</p>
        <h1 className="mt-1 text-3xl">{tx("Vai người đi xe hai bánh")}</h1>
        <p className="mt-2 text-[15px]">
          <Rich
            text={tx(
              "Lượt chơi gồm <b>3 chặng</b> qua ngã tư có đèn, mỗi chặng gặp một xe tải. Cuối lượt em được chấm điểm và xem lại khoảnh khắc nguy hiểm nhất.",
            )}
          />
        </p>
        <RiderPicker rider={rider} onRider={onRider} />
        <Link to="/chuyen-de/kiem-tra-xe" className="mt-1 inline-block py-2 text-sm font-bold text-info underline underline-offset-4">
          {tx("Trước khi đi: chơi “Kiểm tra xe trước khi đi” (phanh, còi, đèn, gương, lốp…)")}
        </Link>
        <ul className="mt-4 grid gap-2 rounded-2xl bg-primary-soft p-4 text-[15px] font-bold">
          {rider.tips.map((t) => (
            <li key={t}>• {tx(t)}</li>
          ))}
          <li>• {tx("Đừng chạy song song sát bên hông xe tải; giữ khoảng cách khi xe lớn bật xi nhan rẽ.")}</li>
        </ul>
        <h2 className="mt-5 text-lg">{tx("Điều khiển")}</h2>
        {touch ? (
          <ul className="mt-2 grid gap-1.5 text-[15px]">
            <li>
              <Rich text={tx("Giữ nút <g>GA</g> (phải) để chạy, giữ <r>PHANH</r> (trái) để dừng.")} tags={red} />
            </li>
            <li>
              <Rich
                text={
                  hand
                    ? tx("Chạm <b>Sang trái / Sang phải</b>: xe tự lượn sang làn con bên cạnh trong khoảng 1 giây. Nhớ giơ tay trước khoảng 1 giây.")
                    : tx("Chạm <b>Sang trái / Sang phải</b>: xe tự lượn sang làn con bên cạnh trong khoảng 1 giây. Nhớ xi nhan trước khoảng 1 giây.")
                }
              />
            </li>
            <li>
              <Rich
                text={
                  hand
                    ? tx("Chạm <b>Giơ tay</b> để báo rẽ, chạm lần nữa để thôi. Qua vạch dừng lúc đang báo rẽ phải thì xe rẽ phải.")
                    : tx("Chạm <b>Xi nhan</b> để báo rẽ, chạm lần nữa để thôi. Qua vạch dừng lúc đang báo rẽ phải thì xe rẽ phải.")
                }
              />
            </li>
            <li>
              <Rich
                text={
                  rider.mirrors
                    ? tx("Giữ nút <b>Nhìn sau</b> để ngoái lại nhìn phía sau.")
                    : tx("Giữ nút <b>Nhìn sau</b> để ngoái lại nhìn phía sau – xe đạp không có gương.")
                }
              />
            </li>
          </ul>
        ) : (
          <ul className="mt-2 grid gap-2 text-[15px]">
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>W</Key>/<Key>↑</Key> {tx("ga")} · <Key>S</Key>/<Key>↓</Key> {tx("phanh")}
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>A</Key>/<Key>←</Key> <Key>D</Key>/<Key>→</Key>{" "}
              {hand
                ? tx("lượn sang làn con bên cạnh (khoảng 1 giây) – giơ tay trước khoảng 1 giây")
                : tx("lượn sang làn con bên cạnh (khoảng 1 giây) – xi nhan trước khoảng 1 giây")}
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Key>Q</Key>/<Key>E</Key> {hand ? tx("giơ tay trái, phải / thôi giơ tay") : tx("bật / tắt xi nhan trái, phải")} · {tx("giữ")} <Key>R</Key>{" "}
              {tx("ngoái lại nhìn sau")} · <Key>Esc</Key> {tx("tạm dừng")}
            </li>
            <li>{tx("Qua vạch dừng lúc đang báo rẽ phải thì xe rẽ phải, không thì đi thẳng.")}</li>
          </ul>
        )}
        <p className="mt-4 text-sm text-muted">
          <Rich
            text={tx(
              "Khi trên màn hình hiện <r>“Tài xế xe tải KHÔNG thấy bạn!”</r> là em đang ở vùng mù – hãy lùi lại phía sau. Cả bốn loại xe đi trong làn sát lề bên phải (giữa có vạch đứt). Đèn vàng: dừng trước vạch nếu còn kịp. Tốc độ tối đa là thông số trò chơi. Bản thử nghiệm: điểm chưa lưu lên bảng xếp hạng.",
            )}
            tags={red}
          />
          {touch && " " + tx("Xoay ngang điện thoại để nhìn rộng hơn (không bắt buộc).")}
        </p>
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <Button size="lg" onClick={onStart}>
            <Play className="size-5" aria-hidden /> {tx("Bắt đầu với {xe}", { xe })}
          </Button>
          <Button variant="secondary" onClick={onBack}>
            <ArrowLeft className="size-5" aria-hidden /> {tx("Chọn vai khác")}
          </Button>
        </div>
      </div>
    </div>
  );
}
