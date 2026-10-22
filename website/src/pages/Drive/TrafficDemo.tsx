// Trang demo chế độ lái xe (bản thử nghiệm): giao thông tự chạy nhìn từ trên cao.
//  - GĐ1: đường thẳng 3 làn mỗi chiều – nền móng mô phỏng (bất biến 6.8).
//  - GĐ2: ngã tư có đèn tín hiệu + ô giữ chỗ – không chồng xe, không kẹt cứng.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import * as THREE from "three";
import { CircleCheck, CircleX, Grid3x3, Pause, Play, RotateCcw, Shuffle, Timer } from "lucide-react";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { RoadView, useRoadLayout } from "@/game/drive/RoadView";
import { TrafficView } from "@/game/drive/TrafficView";
import { TrafficCanvas2D } from "@/game/drive/TrafficCanvas2D";
import { SignalsView } from "@/game/drive/SignalsView";
import { ReservationView } from "@/game/drive/ReservationView";
import { buildNetwork, type Network, type NetworkConfig } from "@/game/traffic/network";
import { STRAIGHT_ROAD } from "@/game/traffic/maps/straightRoad";
import { INTERSECTION } from "@/game/traffic/maps/intersection";
import { TrafficSim } from "@/game/traffic/sim";
import { runInvariantCheck, type InvariantReport } from "@/game/traffic/invariants";
import type { LightColor } from "@/game/traffic/signals";
import { Button, Container, Notice, PageHeader } from "@/components/ui";
import { DriveModeTabs } from "./DriveModes";
import { DEFAULT_HEAVY, useHeavy } from "@/game/logic/heavy";

const SPEEDS = [1, 2, 4, 8] as const;
const DEFAULT_SEED = 2026;
const TYPE_LABEL = { motorbike: "xe máy", car: "ô tô", bus: "buýt", truck: "tải nhẹ", container: "xe tải lớn" } as const;

type MapId = "nga-tu" | "duong-thang";
const MAPS: Record<MapId, { label: string; config: NetworkConfig; describe: string }> = {
  "nga-tu": { label: "Ngã tư có đèn", config: INTERSECTION, describe: "ngã tư có đèn tín hiệu, mỗi chiều 3 làn" },
  "duong-thang": { label: "Đường thẳng", config: STRAIGHT_ROAD, describe: "đường thẳng 3 làn mỗi chiều" },
};
const GROUP_LABEL: Record<string, string> = { BN: "Bắc – Nam", DT: "Đông – Tây" };
const LIGHT_LABEL: Record<LightColor, string> = { green: "xanh", yellow: "vàng", red: "đỏ" };
const LIGHT_DOT: Record<LightColor, string> = { green: "bg-[#2BA84A]", yellow: "bg-[#FFC20E]", red: "bg-[#E5383B]" };

function SimDriver({ sim, speed, paused }: { sim: TrafficSim; speed: number; paused: boolean }) {
  useFrame((_, dt) => {
    if (!paused) sim.advance(Math.min(dt, 0.1) * speed, 8 * speed);
  });
  return null;
}

/** Camera nhìn chếch từ trên cao; đường thẳng trên màn hình ngang thì xoay cho đường nằm ngang. Chỉ đặt một lần. */
function CameraSetup({ mapId }: { mapId: MapId }) {
  const { camera, size } = useThree();
  const done = useRef(false);
  useLayoutEffect(() => {
    if (done.current) return;
    done.current = true;
    const cam = camera as THREE.PerspectiveCamera;
    const landscape = size.width >= size.height;
    const junction = mapId === "nga-tu";
    const dist = junction ? (landscape ? 95 : 135) : landscape ? 115 : 150;
    const polar = junction ? 0.42 : 0.32;
    const az = junction ? 0.35 : landscape ? Math.PI / 2 : 0;
    cam.near = 1;
    cam.far = 2500;
    cam.position.set(Math.sin(polar) * Math.sin(az) * dist, Math.cos(polar) * dist, Math.sin(polar) * Math.cos(az) * dist);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, mapId]);
  return null;
}

function DemoScene({ sim, net, mapId, speed, paused, showCells }: { sim: TrafficSim; net: Network; mapId: MapId; speed: number; paused: boolean; showCells: boolean }) {
  const layout = useRoadLayout(net);
  return (
    <>
      <color attach="background" args={["#E3F0F8"]} />
      <hemisphereLight args={["#FFF8E6", "#A9B79A", 1.25]} />
      <directionalLight position={[60, 140, 30]} intensity={1.7} />
      <CameraSetup mapId={mapId} />
      <MapControls makeDefault target={[0, 0, 0]} maxPolarAngle={1.25} minDistance={12} maxDistance={700} enableDamping />
      <SimDriver sim={sim} speed={speed} paused={paused} />
      <RoadView net={net} layout={layout} />
      {layout.signals.length > 0 && <SignalsView sim={sim} spots={layout.signals} markers />}
      {showCells && <ReservationView sim={sim} />}
      <TrafficView sim={sim} markers />
    </>
  );
}

function fmtTime(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function readStats(sim: TrafficSim) {
  const jn = sim.junctions[0];
  return {
    t: sim.time,
    n: sim.vehicles.length,
    by: sim.countByType(),
    ...sim.stats,
    lights: jn ? jn.g.plan.groups.map((g) => ({ g, ...jn.lightOfGroup(g) })) : [],
    grants: jn ? jn.stats.grants : 0,
    maxWait: jn ? jn.stats.maxWait : 0,
    held: jn ? jn.holders.reduce((a, x) => a + (x > 0 ? 1 : 0), 0) : 0,
  };
}

function LiveStats({ sim }: { sim: TrafficSim }) {
  const [st, setSt] = useState(() => readStats(sim));
  useEffect(() => {
    const id = window.setInterval(() => setSt(readStats(sim)), 250);
    return () => window.clearInterval(id);
  }, [sim]);
  const ok = st.overlaps === 0;
  const junction = sim.junctions.length > 0;
  return (
    <section className="card p-5" aria-label="Số liệu trực tiếp">
      <h2 className="text-lg">Số liệu trực tiếp</h2>
      {junction && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Đèn tín hiệu">
          {st.lights.map((l) => (
            <li key={l.g} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-sm font-bold tabular-nums">
              <span className={`inline-block size-3 rounded-full ring-2 ring-ink/20 ${LIGHT_DOT[l.color]}`} aria-hidden />
              {GROUP_LABEL[l.g] ?? l.g}: {LIGHT_LABEL[l.color]} · {Math.ceil(l.remaining)} s
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
        <dt className="text-muted">Thời gian</dt>
        <dd className="font-bold tabular-nums">{fmtTime(st.t)}</dd>
        <dt className="text-muted">Số xe</dt>
        <dd>
          <span className="font-bold tabular-nums">{st.n}</span>{" "}
          <span className="text-sm text-muted">
            ({(Object.keys(TYPE_LABEL) as (keyof typeof TYPE_LABEL)[]).map((k) => `${st.by[k]} ${TYPE_LABEL[k]}`).join(" · ")})
          </span>
        </dd>
        {junction && (
          <>
            <dt className="text-muted">Qua ngã tư</dt>
            <dd className="tabular-nums">
              <b>{st.grants}</b> lượt · {st.held} ô đang giữ
            </dd>
            <dt className="text-muted">Vượt đèn đỏ</dt>
            <dd className={`inline-flex items-center gap-1 font-bold ${st.redLightRuns === 0 ? "text-safe-ink" : "text-danger-ink"}`}>
              {st.redLightRuns === 0 ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
              {st.redLightRuns} lần
            </dd>
          </>
        )}
        <dt className="text-muted">Chuyển làn</dt>
        <dd className="font-bold tabular-nums">
          {st.laneChanges}
          {st.signalTooShort > 0 && <span className="text-danger-ink"> ({st.signalTooShort} xi nhan &lt; 1 s)</span>}
        </dd>
        <dt className="text-muted">Gần nhất</dt>
        <dd className="tabular-nums">{Number.isFinite(st.minGap) ? `${st.minGap.toFixed(1)} m (đầu–đuôi)` : "–"}</dd>
        <dt className="text-muted">Chồng xe</dt>
        <dd className={`inline-flex items-center gap-1 font-bold ${ok ? "text-safe-ink" : "text-danger-ink"}`}>
          {ok ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
          {st.overlaps} lần
        </dd>
        {junction ? (
          <>
            <dt className="text-muted">Đứng yên khi đèn xanh</dt>
            <dd className="tabular-nums">lâu nhất {st.maxStoppedGreen.toFixed(1)} s</dd>
            <dt className="text-muted">Chờ ở vạch</dt>
            <dd className="tabular-nums">lâu nhất {st.maxWait.toFixed(1)} s (đèn xanh)</dd>
          </>
        ) : (
          <>
            <dt className="text-muted">Đứng yên lâu nhất</dt>
            <dd className="tabular-nums">{st.maxStopped.toFixed(1)} s</dd>
          </>
        )}
        <dt className="text-muted">Phanh khẩn cấp</dt>
        <dd className="tabular-nums">{st.emergencyBrakes} lần</dd>
      </dl>
    </section>
  );
}

function Check({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? <CircleCheck className="mt-0.5 size-5 shrink-0 text-safe-ink" aria-hidden /> : <CircleX className="mt-0.5 size-5 shrink-0 text-danger-ink" aria-hidden />}
      <span>{children}</span>
    </li>
  );
}

function TenMinuteCheck({ net, seed, density }: { net: Network; seed: number; density: number }) {
  const [progress, setProgress] = useState<number | null>(null);
  const [report, setReport] = useState<(InvariantReport & { realSec: number }) | null>(null);
  const alive = useRef(true);
  const junction = net.junctions.length > 0;
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);

  async function run() {
    setReport(null);
    setProgress(0);
    const t0 = performance.now();
    const gen = runInvariantCheck(net, { seed, targetCount: density }, 600, 60, 600);
    for (;;) {
      const r = gen.next();
      if (!alive.current) return;
      if (r.done) {
        setReport({ ...r.value, realSec: (performance.now() - t0) / 1000 });
        setProgress(null);
        return;
      }
      setProgress(r.value);
      await new Promise((res) => setTimeout(res, 0));
    }
  }

  const passed =
    report &&
    report.overlapSteps === 0 &&
    report.minGap > 0 &&
    (junction ? report.maxStoppedGreen : report.maxStopped) < 60 &&
    report.shortSignals === 0 &&
    report.unsafeLaneChanges === 0 &&
    report.redLightRuns === 0 &&
    report.unreservedEntries === 0 &&
    report.coverageSteps === 0;

  return (
    <section className="card p-5" aria-label="Kiểm tra 10 phút">
      <h2 className="text-lg">Kiểm tra 10 phút</h2>
      <p className="mt-1 text-[15px] text-muted">
        Chạy nhanh 10 phút mô phỏng (không vẽ) với seed {seed} và {density} xe, kiểm tra sau từng bước 1/60 giây.
      </p>
      {progress !== null ? (
        <div className="mt-3" role="status">
          <div className="h-3 overflow-hidden rounded-full bg-cream">
            <div className="h-full bg-primary transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <p className="mt-1 text-sm text-muted">Đang chạy… {Math.round(progress * 100)}%</p>
        </div>
      ) : (
        <Button className="mt-3 w-full" variant="secondary" onClick={run}>
          <Timer className="size-5" aria-hidden /> Kiểm tra 10 phút
        </Button>
      )}
      {report && (
        <div className="mt-4" aria-live="polite">
          <Notice tone={passed ? "safe" : "danger"} title={passed ? "Đạt mọi bất biến" : "Có bất biến bị vi phạm"}>
            {fmtTime(report.seconds)} mô phỏng trong {report.realSec.toFixed(1)} s thật · dấu vân tay <code>{report.fingerprint}</code>
          </Notice>
          <ul className="mt-3 grid gap-2 text-[15px]">
            <Check ok={report.overlapSteps === 0}>Không có hai xe chồng lên nhau (OBB) – {report.overlapSteps} bước vi phạm</Check>
            <Check ok={report.minGap > 0}>Khoảng cách đầu–đuôi cùng làn nhỏ nhất: {report.minGap.toFixed(2)} m</Check>
            {junction ? (
              <>
                <Check ok={report.maxStoppedGreen < 60}>
                  Không kẹt cứng: đứng yên khi đèn xanh lâu nhất {report.maxStoppedGreen.toFixed(1)} s (giới hạn 60 s)
                </Check>
                <Check ok={report.redLightRuns === 0}>Xe máy tính không vượt đèn đỏ – {report.redLightRuns} lần</Check>
                <Check ok={report.unreservedEntries === 0 && report.coverageSteps === 0}>
                  {report.junctionGrants} lượt qua ngã tư, xe nào cũng giữ đủ ô trên đường đi của mình
                </Check>
              </>
            ) : (
              <Check ok={report.maxStopped < 60}>Đứng yên lâu nhất: {report.maxStopped.toFixed(1)} s (giới hạn 60 s)</Check>
            )}
            <Check ok={report.shortSignals === 0}>
              {report.laneChanges} lần chuyển làn, xi nhan luôn ≥ 1 s trước khi lượn
            </Check>
            <Check ok={report.unsafeLaneChanges === 0}>Không lần chuyển làn nào ép xe sau phải phanh gấp</Check>
            <Check ok={report.avgVehicles >= density * 0.9}>
              Trung bình {report.avgVehicles.toFixed(1)} xe (ít nhất {report.minVehicles}) sau 1 phút khởi động
            </Check>
          </ul>
          <p className="mt-2 text-sm text-muted">Chạy lại cùng seed và mật độ sẽ ra đúng dấu vân tay trên.</p>
        </div>
      )}
    </section>
  );
}

export default function TrafficDemo() {
  // Xe lớn trong mô phỏng: xe tải (mặc định) – cabin, gương, thân xe khớp mô phỏng
  useHeavy(DEFAULT_HEAVY);
  const [mapId, setMapId] = useState<MapId>("nga-tu");
  const net = useMemo(() => buildNetwork(MAPS[mapId].config), [mapId]);
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [seedText, setSeedText] = useState(String(DEFAULT_SEED));
  const [density, setDensity] = useState(30);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);
  const [showCells, setShowCells] = useState(true);
  const junction = net.junctions.length > 0;

  // Mô phỏng tạo lại khi đổi bản đồ, seed hoặc bấm "Chạy lại"; đổi mật độ thì áp dụng ngay vào mô phỏng đang chạy.
  const densityRef = useRef(density);
  const sim = useMemo(() => {
    void run; // "Chạy lại" với cùng seed cũng phải tạo mô phỏng mới
    const s = new TrafficSim(net, { seed, targetCount: densityRef.current, checkInvariants: true });
    s.warmup(45);
    return s;
  }, [net, seed, run]);
  useEffect(() => {
    densityRef.current = density;
    sim.setTargetCount(density);
  }, [sim, density]);

  const applySeed = (value: number) => {
    const v = Math.max(1, Math.min(2_147_483_647, Math.floor(value) || 1));
    setSeed(v);
    setSeedText(String(v));
    setRun((r) => r + 1);
  };

  return (
    <>
      <PageHeader
        eyebrow="Lái xe góc nhìn thứ nhất · Bản thử nghiệm · Demo mô phỏng"
        title="Giao thông tự chạy – nhìn từ trên cao"
        intro="Nền móng của chế độ lái xe: mỗi xe tự bám làn, giữ khoảng cách, bật xi nhan rồi mới chuyển làn hoặc rẽ. Ở ngã tư, xe chấp hành đèn và phải giữ đủ các ô trên đường đi của mình mới được qua vạch dừng, nên không bao giờ đâm nhau. Làn sát lề dành cho xe máy."
      >
        <DriveModeTabs current="demo" />
      </PageHeader>

      <Container className="py-6 md:py-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="relative h-[58svh] min-h-[340px] overflow-hidden rounded-[var(--radius-card)] border border-line bg-[#E3F0F8] shadow-[var(--shadow-card)] lg:h-[72svh]">
            <SafeCanvas
              key={mapId}
              className="h-full w-full"
              label={`Mô phỏng ${density} xe trên ${MAPS[mapId].describe}, nhìn từ trên cao`}
              onLowPerformance={() => setSlow(true)}
              fallback={<TrafficCanvas2D sim={sim} net={net} speed={speed} paused={paused} showCells={junction && showCells} />}
            >
              <DemoScene sim={sim} net={net} mapId={mapId} speed={speed} paused={paused} showCells={junction && showCells} />
            </SafeCanvas>
            <p className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-ink shadow">
              Kéo để di chuyển · cuộn / chụm 2 ngón để phóng to
            </p>
          </div>

          <aside className="grid content-start gap-4">
            <section className="card p-5" aria-label="Điều khiển mô phỏng">
              <h2 className="text-lg">Điều khiển</h2>
              <div className="mt-3">
                <span className="font-bold">Bản đồ</span>
                <div className="mt-1 grid grid-cols-2 gap-2" role="group" aria-label="Chọn bản đồ">
                  {(Object.keys(MAPS) as MapId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={mapId === id}
                      onClick={() => setMapId(id)}
                      className={`min-h-11 rounded-full border-2 px-3 font-bold ${mapId === id ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
                    >
                      {MAPS[id].label}
                    </button>
                  ))}
                </div>
              </div>
              <label className="mt-3 block">
                <span className="flex justify-between font-bold">
                  Mật độ xe <span className="tabular-nums">{density} xe</span>
                </span>
                <input
                  type="range"
                  min={5}
                  max={60}
                  step={1}
                  value={density}
                  onChange={(e) => setDensity(Number(e.target.value))}
                  className="mt-2 h-11 w-full accent-[var(--color-primary-dark)]"
                />
              </label>
              <form
                className="mt-2 flex items-end gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  applySeed(Number(seedText));
                }}
              >
                <label className="flex-1">
                  <span className="font-bold">Seed</span>
                  <input
                    type="number"
                    inputMode="numeric"
                    min={1}
                    value={seedText}
                    onChange={(e) => setSeedText(e.target.value)}
                    className="mt-1 block min-h-12 w-full rounded-2xl border-2 border-line bg-white px-3 text-base tabular-nums focus:border-ink"
                  />
                </label>
                <Button type="submit" variant="secondary" aria-label="Chạy lại với seed này">
                  <RotateCcw className="size-5" aria-hidden /> Chạy lại
                </Button>
              </form>
              <Button className="mt-2 w-full" variant="ghost" onClick={() => applySeed(1 + Math.floor(Math.random() * 999_999))}>
                <Shuffle className="size-5" aria-hidden /> Seed ngẫu nhiên
              </Button>
              <div className="mt-3">
                <span className="font-bold">Tốc độ mô phỏng</span>
                <div className="mt-1 grid grid-cols-4 gap-2" role="group" aria-label="Tốc độ mô phỏng">
                  {SPEEDS.map((s) => (
                    <button
                      key={s}
                      type="button"
                      aria-pressed={speed === s}
                      onClick={() => setSpeed(s)}
                      className={`min-h-11 rounded-full border-2 font-bold ${speed === s ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
                    >
                      ×{s}
                    </button>
                  ))}
                </div>
              </div>
              {junction && (
                <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-3 font-bold">
                  <input
                    type="checkbox"
                    checked={showCells}
                    onChange={(e) => setShowCells(e.target.checked)}
                    className="size-5 accent-[var(--color-primary-dark)]"
                  />
                  <Grid3x3 className="size-5" aria-hidden /> Hiện ô giữ chỗ ở ngã tư
                </label>
              )}
              <Button className="mt-3 w-full" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
                {paused ? "Chạy tiếp" : "Tạm dừng"}
              </Button>
              {junction && showCells && (
                <p className="mt-3 text-sm text-muted">
                  Ô màu = phần ngã tư một xe đã "giữ chỗ" trước khi qua vạch dừng. Cùng màu: các xe đi cùng một hướng nối đuôi nhau. Ô được trả dần khi xe đi qua.
                </p>
              )}
              {slow && (
                <Notice tone="warn" className="mt-3">
                  Máy đang chạy chậm – thử giảm mật độ xe hoặc tốc độ mô phỏng.
                </Notice>
              )}
            </section>

            <LiveStats key={`${mapId}-${seed}-${run}`} sim={sim} />
            <TenMinuteCheck key={`${mapId}-${seed}-${density}`} net={net} seed={seed} density={density} />
          </aside>
        </div>
      </Container>
    </>
  );
}
