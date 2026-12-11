// Màn 3 – "Đến trường an toàn": lái xe đạp điện qua 3 chặng phố tới cổng trường. Nhìn từ phía sau xe (bản 3D) hoặc từ
// trên cao (bản 2D cho máy yếu). Vùng đỏ quanh xe tải = chỗ tài xế không thể thấy bạn.
// Phiên chơi (dựng mô phỏng, chặng, va chạm, bậc đồ hoạ…) dùng chung với chế độ lái xe (pages/Drive/driveShared.tsx);
// chấm điểm riêng của màn ở logic.ts.

import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { ArrowLeft, ArrowRight, Box, EyeOff, Flag, Monitor, Play, RotateCcw, School, Timer, Truck } from "lucide-react";
import type { GameProps } from "../../LevelShell";
import { CanvasBoundary } from "../../components/SafeCanvas";
import { QUALITY, QUALITY_TIERS } from "../../drive/quality";
import type { HudState } from "../../drive/rigShared";
import type { DangerReason } from "../../scenario/run";
import type { LaneBlockReason } from "../../traffic/player";
import { hasWebGL } from "@/lib/webgl";
import { Button, Spinner } from "@/components/ui";
import {
  ContextLossWatch,
  CrashOverlay,
  FrameLimiter,
  Hud,
  Key,
  KeyLegend,
  LoadingScreen,
  Overlay,
  PauseButton,
  SoundRow,
  TouchControls,
  useDriveSession,
  type SessionOptions,
} from "@/pages/Drive/driveShared";
import { RIDE_MISSION, RIDE_PACE } from "./config";
import { createRideWorld, RideTracker, rideScore, rideVehicles } from "./logic";
import { RideScene } from "./Scene";
import { Ride2D } from "./Ride2D";
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";
import { isQuay } from "@/lib/quay";

const ReplayCanvas = lazy(() => import("../../replay/ReplayCanvas").then((m) => ({ default: m.ReplayCanvas })));

const BLOCK_TEXT: Record<LaneBlockReason, string | null> = {
  maneuvering: null,
  no_lane: "Bạn đã ở làn con ngoài cùng của làn xe máy.",
  junction: "Không lượn làn khi đang qua ngã tư.",
  too_close: "Sắp tới vạch dừng – không kịp lượn làn an toàn.",
  solid_line: "Đoạn kẻ vạch liền gần ngã tư – không lượn làn ở đây.",
};

const fmtTime = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

function caption(reason: DangerReason): string {
  switch (reason) {
    case "collision":
      return "Va chạm.";
    case "unsafe_lane":
      return "Lượn làn khi làn bên cạnh không đủ khoảng trống.";
    case "red_light":
      return "Đi qua vạch dừng khi đèn đỏ.";
    case "yellow_light":
      return "Đèn vàng mà vẫn đi qua vạch dừng dù còn kịp dừng.";
    case "hidden":
      return "Bạn ở chỗ tài xế xe tải KHÔNG nhìn thấy.";
    case "convex":
      return "Bạn chạy sát hông xe tải – tài xế chỉ thấy bạn rất nhỏ trong gương cầu lồi.";
    case "near":
      return "Bạn chạy sát xe tải.";
    default:
      return "Lúc xe tải ở gần bạn nhất.";
  }
}

export default function DenTruongGame(props: GameProps) {
  // Đổi key = chơi lại từ đầu (dựng lại phố và lượt chơi mới)
  const [attempt, setAttempt] = useState(0);
  return <Ride key={attempt} {...props} onRestart={() => setAttempt((a) => a + 1)} />;
}

function Ride({ onFinish, onExit, onRestart }: GameProps & { onRestart: () => void }) {
  const tx = useTx("choi");
  const tracker = useMemo(() => new RideTracker(), []);
  const options: SessionOptions = {
    role: "motorbike",
    create: (n) => createRideWorld(n),
    mission: RIDE_MISSION,
    run: RIDE_PACE,
    vehicles: rideVehicles,
    afterInstall: (run) => tracker.install(run),
    junctionHint: (touch, turn) =>
      turn === "right"
        ? touch
          ? tx("Chặng cuối: rẽ phải là tới cổng trường – chạm Xi nhan phải trước vạch dừng.")
          : tx("Chặng cuối: rẽ phải là tới cổng trường – bấm E (xi nhan phải) trước vạch dừng.")
        : tx("Đi thẳng qua ngã tư – xe tải bật xi nhan phải thì chờ xe rẽ xong rồi hãy đi."),
    blockText: (r) => {
      const t = BLOCK_TEXT[r];
      return t ? tx(t) : null;
    },
    keyboard: true,
    label: tx("Trạm 3 – Đến trường an toàn"),
    playable2D: true,
  };
  const s = useDriveSession(options);
  const [mode, setMode] = useState<"3d" | "2d">(() => (hasWebGL() ? "3d" : "2d"));
  const [extra, setExtra] = useState({ hidden: false, along: false, counting: false, t: 0 });
  const [legend, setLegend] = useState(true);

  // Máy quá chậm / mất đồ hoạ 3D: chuyển sang bản 2D (cùng lượt chơi), dừng chờ người chơi bấm chơi tiếp
  const { fallback, back3D, showToast } = s;
  useEffect(() => {
    if (!fallback) return;
    setMode("2d");
    back3D();
    showToast(tx("Máy chạy chậm – đã chuyển sang bản 2D nhẹ hơn (nhìn từ trên cao)."), 4000);
  }, [fallback, back3D, showToast, tx]);

  // Chú thích màu vùng đỏ / cam: hiện 25 giây đầu
  useEffect(() => {
    if (s.phase !== "play") return;
    const id = window.setTimeout(() => setLegend(false), 25000);
    return () => window.clearTimeout(id);
  }, [s.phase]);

  const sessionHud = s.onHud;
  const run = s.run;
  const onHud = useCallback(
    (h: HudState) => {
      sessionHud(h);
      const next = { hidden: tracker.hidden, along: tracker.alongside, counting: tracker.counting, t: Math.floor(run?.t ?? 0) };
      setExtra((p) => (p.hidden === next.hidden && p.along === next.along && p.counting === next.counting && p.t === next.t ? p : next));
    },
    [sessionHud, run, tracker],
  );

  function exit() {
    if (window.confirm(tx("Thoát màn chơi? Lượt này sẽ không được tính điểm."))) onExit();
  }

  const result = s.phase === "result" ? s.result : null;
  const score = useMemo(() => {
    if (!result) return null;
    tracker.close();
    return rideScore(result, tracker.events, tracker.arrived);
  }, [result, tracker]);

  if (s.failed) {
    return (
      <Overlay>
        <h2 className="text-2xl">{tx("Chưa dựng được đường phố")}</h2>
        <p className="mt-2 text-muted">{tx("Bạn thử tải lại trang nhé.")}</p>
        <Button className="mt-5 w-full" variant="secondary" onClick={onExit}>
          <ArrowLeft className="size-5" aria-hidden /> {tx("Về bản đồ")}
        </Button>
      </Overlay>
    );
  }
  if (!s.world || !s.run) return <LoadingScreen tip={tx("Mẹo: Nếu bạn không nhìn thấy tài xế qua gương, tài xế cũng không nhìn thấy bạn.")} />;

  const q = s.q;
  // ?quay=1: vẽ dpr 2 trong khung quay 540×960 → video 1080×1920; đo cỡ theo offset (khung bị thu nhỏ bằng transform)
  const quay = isQuay();
  const dpr = quay ? 2 : Math.min(typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1, q.dpr);
  const limited = q.maxFps < 60;
  const world = s.world;
  const legs = RIDE_MISSION.legs.length;
  const lastLeg = s.runHud.leg >= legs - 1;
  const board2d = <Ride2D world={world} run={s.run} input={s.input} running={s.running} onHud={onHud} onRouteEnd={s.onRouteEnd} />;

  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#E3F0F8] text-ink" style={{ touchAction: "none", WebkitTouchCallout: "none" }}>
      {mode === "3d" ? (
        <CanvasBoundary fallback={board2d} onError={() => setMode("2d")}>
          <div className="absolute inset-0" role="img" aria-label={tx("Nhìn từ phía sau xe đạp điện của bạn: đường phố, dòng xe, vùng đỏ quanh xe tải")}>
            <Canvas
              key={s.tier}
              dpr={dpr}
              resize={quay ? { offsetSize: true } : undefined}
              shadows={q.shadows}
              frameloop={limited ? "demand" : "always"}
              camera={{ fov: 52, near: 0.1, far: 320, position: [0, 5, 10] }}
              gl={{ antialias: true, powerPreference: "high-performance" }}
              onCreated={s.onCanvasCreated}
            >
              <ContextLossWatch onLost={s.onContextLost} />
              {limited && <FrameLimiter fps={q.maxFps} />}
              <RideScene
                world={world}
                run={s.run}
                input={s.input}
                quality={s.tier}
                paused={!s.running}
                reduced={s.reduced}
                shakeFrom={s.crashAt}
                onHud={onHud}
                onRouteEnd={s.onRouteEnd}
                onPerf={s.onPerf}
                countCalls={s.showFps}
              />
            </Canvas>
          </div>
        </CanvasBoundary>
      ) : (
        <div className="absolute inset-0">{board2d}</div>
      )}

      <Hud
        hud={s.hud}
        reduced={s.reduced}
        toast={s.toast?.text ?? null}
        perf={s.showFps ? s.perf : null}
        extra={
          s.phase === "play" ? (
            <>
              <p className="flex items-center gap-2 whitespace-nowrap rounded-full bg-white/90 px-3 py-1 text-sm font-bold text-ink shadow">
                <Flag className="size-4" aria-hidden /> {tx("Chặng {n}/{tong}", { n: s.runHud.leg + 1, tong: legs })} ·{" "}
                <span className="md:hidden">{lastLeg ? tx("Rẽ phải tới trường") : tx("Đi thẳng")}</span>
                <span className="hidden md:inline">{lastLeg ? tx("Rẽ phải tới cổng trường") : tx("Đi thẳng qua ngã tư")}</span>
                <span className="inline-flex items-center gap-1 font-normal text-muted">
                  <Timer className="size-4" aria-hidden /> {fmtTime(extra.t)}
                </span>
              </p>
              <RideWarning hidden={extra.hidden} along={extra.along} counting={extra.counting} reduced={s.reduced} />
              {legend && (
                <p className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 whitespace-nowrap rounded-2xl bg-white/90 px-3 py-1 text-xs font-bold text-ink shadow">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-3 rounded-sm bg-[#E5383B]/80" aria-hidden /> <span className="md:hidden">{tx("Đỏ: tài xế không thấy")}</span>
                    <span className="hidden md:inline">{tx("Đỏ: tài xế không thấy bạn")}</span>
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="size-3 rounded-sm bg-[#F28C28]/80" aria-hidden /> <span className="md:hidden">{tx("Cam: gương cầu lồi")}</span>
                    <span className="hidden md:inline">{tx("Cam: chỉ thấy rất nhỏ trong gương cầu lồi")}</span>
                  </span>
                </p>
              )}
            </>
          ) : null
        }
      />

      {s.phase === "play" && <PauseButton onClick={s.togglePause} />}
      {s.phase === "play" && s.touch && <TouchControls input={s.input} signal={s.hud.signal} laneLabel={tx("làn con")} />}
      {s.phase === "play" && !s.touch && <KeyLegend>{tx("W/↑ ga · S/↓ phanh · A/← D/→ lượn làn con · Q/E xi nhan · Esc tạm dừng")}</KeyLegend>}

      {s.crashed && <CrashOverlay reduced={s.reduced} text={tx("Giữ khoảng cách với xe phía trước và các xe lớn xung quanh.")} />}
      <div aria-hidden className={`pointer-events-none absolute inset-0 bg-ink transition-opacity duration-300 ${s.fade ? "opacity-90" : "opacity-0"}`} />

      {s.phase === "intro" && <Ready touch={s.touch} onStart={() => s.start()} onExit={exit} />}

      {s.paused && s.phase === "play" && (
        <Overlay>
          <h2 className="text-2xl">{tx("Tạm dừng")}</h2>
          <div className="mt-5 grid gap-3">
            <Button size="lg" onClick={() => s.setPaused(false)}>
              <Play className="size-5" aria-hidden /> {tx("Chơi tiếp")}
            </Button>
            <Button variant="secondary" onClick={onRestart}>
              <RotateCcw className="size-5" aria-hidden /> {tx("Chơi lại từ đầu")}
            </Button>
            <Button variant="secondary" onClick={exit}>
              <ArrowLeft className="size-5" aria-hidden /> {tx("Thoát màn chơi")}
            </Button>
            <SoundRow />
          </div>
          <div className="mt-6 grid gap-2 text-left">
            <p className="text-sm font-bold text-muted">{tx("Cách xem")}</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                aria-pressed={mode === "3d"}
                disabled={!hasWebGL()}
                onClick={() => setMode("3d")}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-2 font-bold disabled:opacity-40 ${mode === "3d" ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
              >
                <Box className="size-4" aria-hidden /> 3D
              </button>
              <button
                type="button"
                aria-pressed={mode === "2d"}
                onClick={() => setMode("2d")}
                className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border-2 font-bold ${mode === "2d" ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
              >
                <Monitor className="size-4" aria-hidden /> {tx("2D nhẹ")}
              </button>
            </div>
            {mode === "3d" && (
              <>
                <p className="mt-2 text-sm font-bold text-muted">{tx("Chất lượng đồ hoạ (máy yếu nên chọn Thấp)")}</p>
                <div className="grid grid-cols-3 gap-2">
                  {QUALITY_TIERS.map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => s.changeTier(t)}
                      aria-pressed={s.tier === t}
                      className={`min-h-11 rounded-full border-2 font-bold ${s.tier === t ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
                    >
                      {tx(QUALITY[t].label)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        </Overlay>
      )}

      {result && score && (
        <div className="absolute inset-0 overflow-y-auto bg-ink/45 p-4">
          <div className="card mx-auto my-4 w-full max-w-xl p-5 md:p-7">
            <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Trạm 3 · Đến trường an toàn")}</p>
            <h2 className="mt-1 flex items-center gap-2 text-2xl md:text-3xl">
              <School className="size-7 shrink-0" aria-hidden />
              {score.arrived ? tx("Bạn đã tới cổng trường!") : tx("Hết giờ – bạn chưa tới được cổng trường")}
            </h2>
            <p className="mt-3 text-5xl font-extrabold">
              {score.score}
              <span className="text-xl text-muted">/100</span>
            </p>
            <ul className="mt-4 grid gap-1.5 text-[15px]">
              <li className="flex items-start gap-2">
                <Timer className="mt-0.5 size-5 shrink-0" aria-hidden />
                <span>
                  {tx("Thời gian:")} <b>{fmtTime(result.duration)}</b>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <EyeOff className="mt-0.5 size-5 shrink-0 text-danger-ink" aria-hidden />
                <span>
                  {tx("Ở chỗ tài xế xe tải không thấy:")} <b>{tx("{n} giây", { n: Math.round(tracker.hiddenTime) })}</b>
                </span>
              </li>
              <li className="flex items-start gap-2">
                <Truck className="mt-0.5 size-5 shrink-0 text-[#B86A00]" aria-hidden />
                <span>
                  {tx("Chạy song song sát hông xe tải:")} <b>{tx("{n} giây", { n: Math.round(tracker.alongTime) })}</b>
                </span>
              </li>
            </ul>
            <section className="mt-5" aria-labelledby="phat-lai">
              <h3 id="phat-lai" className="text-lg">
                {tx("Khoảnh khắc nguy hiểm nhất")}
              </h3>
              {result.clip ? (
                <>
                  <p className="mt-1 text-muted">{tx(caption(result.clip.reason as DangerReason))}</p>
                  <div className="mt-3">
                    <Suspense fallback={<Spinner label={tx("Đang chuẩn bị đoạn phát lại…")} />}>
                      <ReplayCanvas
                        clip={result.clip}
                        net={world.net}
                        sim={world.sim}
                        focus="near-containers"
                        reduced={s.reduced}
                        caption={tx(caption(result.clip.reason as DangerReason))}
                      />
                    </Suspense>
                  </div>
                </>
              ) : (
                <p className="mt-1">{tx("Lượt này không có lúc nào nguy hiểm – tuyệt vời!")}</p>
              )}
            </section>
            <Button size="lg" className="mt-6 w-full" onClick={() => onFinish({ score: score.score, mistakes: score.mistakes })}>
              {tx("Xem kết quả")} <ArrowRight className="size-5" aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

/** Cảnh báo khi ở chỗ tài xế không thấy / chạy song song xe tải. */
function RideWarning({ hidden, along, counting, reduced }: { hidden: boolean; along: boolean; counting: boolean; reduced: boolean }) {
  const tx = useTx("choi");
  if (hidden && counting) {
    return (
      <p
        role="status"
        className={`flex max-w-md items-center gap-2 rounded-2xl bg-[#E5383B] px-4 py-1.5 font-extrabold text-white shadow-lg ${reduced ? "" : "animate-pulse"}`}
      >
        <EyeOff className="size-5 shrink-0" aria-hidden /> {tx("Tài xế xe tải KHÔNG thấy bạn! Lùi lại sau đuôi xe")}
      </p>
    );
  }
  if (hidden) {
    return (
      <p role="status" className="max-w-md rounded-2xl bg-[#FFC20E] px-4 py-1.5 text-center text-sm font-extrabold text-ink shadow-lg">
        {tx("Xe tải dừng ngay cạnh bạn – tài xế không thấy bạn. Đèn xanh hãy để xe lớn đi trước.")}
      </p>
    );
  }
  if (along) {
    return (
      <p role="status" className="flex max-w-md items-center gap-2 rounded-2xl bg-[#FFC20E] px-4 py-1.5 text-sm font-extrabold text-ink shadow-lg">
        <Truck className="size-4 shrink-0" aria-hidden /> {tx("Đang chạy song song xe tải – giảm tốc cho xe đi trước")}
      </p>
    );
  }
  return null;
}

function Ready({ touch, onStart, onExit }: { touch: boolean; onStart: () => void; onExit: () => void }) {
  const tx = useTx("choi");
  const k = { k: (c: string) => <Key>{c}</Key> };
  return (
    <div className="absolute inset-0 flex items-center justify-center overflow-y-auto bg-ink/45 p-4">
      <div className="card my-auto w-full max-w-lg p-5 md:p-7">
        <p className="text-sm font-bold uppercase tracking-wide text-muted">{tx("Trạm 3 · Đến trường an toàn")}</p>
        <h2 className="mt-1 text-2xl md:text-3xl">{tx("Sẵn sàng lên đường?")}</h2>
        <p className="mt-2 text-[15px]">
          <Rich text={tx("Đi xe đạp điện qua <b>3 ngã tư</b> tới cổng trường. Ở mỗi chặng bạn sẽ gặp một xe tải.")} />
        </p>
        <ul className="mt-4 grid gap-2 rounded-2xl bg-primary-soft p-4 text-[15px] font-bold">
          <li className="flex items-start gap-2">
            <span className="mt-1 size-3.5 shrink-0 rounded-sm bg-[#E5383B]/80" aria-hidden />{" "}
            {tx("Vùng đỏ quanh xe tải là chỗ tài xế không thấy bạn – đừng vào.")}
          </li>
          <li>🚛 {tx("Đừng chạy song song sát hông xe tải: giảm tốc cho xe đi trước.")}</li>
          <li>↪️ {tx("Xe lớn bật xi nhan phải: chờ xe rẽ xong rồi hãy đi.")}</li>
          <li>🏫 {tx("Chặng cuối rẽ phải là tới cổng trường. Đi chậm mà chắc – không bị trừ điểm vì chậm.")}</li>
        </ul>
        <h3 className="mt-5 text-lg">{tx("Điều khiển")}</h3>
        {touch ? (
          <ul className="mt-2 grid gap-1.5 text-[15px]">
            <li>
              <Rich
                text={tx("Giữ <g>GA</g> (phải) để chạy, giữ <p>PHANH</p> (trái) để chậm lại / dừng.")}
                tags={{ g: (c) => <b className="text-safe-ink">{c}</b>, p: (c) => <b className="text-danger-ink">{c}</b> }}
              />
            </li>
            <li>
              <Rich text={tx("Chạm <b>Sang trái / Sang phải</b>: lượn sang làn con bên cạnh trong làn xe máy. Bật xi nhan trước khoảng 1 giây.")} />
            </li>
            <li>
              <Rich text={tx("Chạm <b>Xi nhan</b> để bật / tắt. Qua vạch dừng lúc đang bật xi nhan phải thì xe rẽ phải.")} />
            </li>
          </ul>
        ) : (
          <ul className="mt-2 grid gap-2 text-[15px]">
            <li className="flex flex-wrap items-center gap-1.5">
              <Rich text={tx("<k>W</k>/<k>↑</k> ga · <k>S</k>/<k>↓</k> phanh")} tags={k} />
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Rich text={tx("<k>A</k>/<k>←</k> <k>D</k>/<k>→</k> lượn sang làn con bên cạnh – bật xi nhan trước khoảng 1 giây")} tags={k} />
            </li>
            <li className="flex flex-wrap items-center gap-1.5">
              <Rich text={tx("<k>Q</k>/<k>E</k> xi nhan trái / phải · <k>Esc</k> tạm dừng")} tags={k} />
            </li>
          </ul>
        )}
        <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_auto]">
          <Button size="lg" onClick={onStart}>
            <Play className="size-5" aria-hidden /> {tx("Xuất phát")}
          </Button>
          <Button variant="secondary" onClick={onExit}>
            <ArrowLeft className="size-5" aria-hidden /> {tx("Thoát")}
          </Button>
        </div>
      </div>
    </div>
  );
}
