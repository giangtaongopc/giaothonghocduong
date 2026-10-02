// GĐ1 – Trang demo: giao thông tự chạy trên đường thẳng 3 làn mỗi chiều, nhìn từ trên cao.
// Dùng để nghiệm thu nền móng mô phỏng (bất biến 6.8) trước khi làm góc nhìn lái xe.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useFrame, useThree } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import * as THREE from "three";
import { ArrowLeft, CircleCheck, CircleX, Pause, Play, RotateCcw, Shuffle, Timer } from "lucide-react";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { RoadView } from "@/game/drive/RoadView";
import { TrafficView } from "@/game/drive/TrafficView";
import { TrafficCanvas2D } from "@/game/drive/TrafficCanvas2D";
import { buildNetwork, type Network } from "@/game/traffic/network";
import { STRAIGHT_ROAD } from "@/game/traffic/maps/straightRoad";
import { TrafficSim } from "@/game/traffic/sim";
import { runInvariantCheck, type InvariantReport } from "@/game/traffic/invariants";
import { Button, Container, Notice, PageHeader } from "@/components/ui";

const SPEEDS = [1, 2, 4, 8] as const;
const DEFAULT_SEED = 2026;
const TYPE_LABEL = { motorbike: "xe máy", car: "ô tô", bus: "buýt", truck: "tải", container: "container" } as const;

function SimDriver({ sim, speed, paused }: { sim: TrafficSim; speed: number; paused: boolean }) {
  useFrame((_, dt) => {
    if (!paused) sim.advance(Math.min(dt, 0.1) * speed, 8 * speed);
  });
  return null;
}

/** Camera nhìn chếch từ trên cao; màn hình ngang thì xoay cho đường nằm ngang. Chỉ đặt một lần. */
function CameraSetup() {
  const { camera, size } = useThree();
  const done = useRef(false);
  useLayoutEffect(() => {
    if (done.current) return;
    done.current = true;
    const cam = camera as THREE.PerspectiveCamera;
    const landscape = size.width >= size.height;
    const dist = landscape ? 115 : 150;
    const polar = 0.32;
    const az = landscape ? Math.PI / 2 : 0;
    cam.near = 1;
    cam.far = 2500;
    cam.position.set(Math.sin(polar) * Math.sin(az) * dist, Math.cos(polar) * dist, Math.sin(polar) * Math.cos(az) * dist);
    cam.lookAt(0, 0, 0);
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height]);
  return null;
}

function DemoScene({ sim, net, speed, paused }: { sim: TrafficSim; net: Network; speed: number; paused: boolean }) {
  return (
    <>
      <color attach="background" args={["#E3F0F8"]} />
      <hemisphereLight args={["#FFF8E6", "#A9B79A", 1.25]} />
      <directionalLight position={[60, 140, 30]} intensity={1.7} />
      <CameraSetup />
      <MapControls makeDefault target={[0, 0, 0]} maxPolarAngle={1.25} minDistance={12} maxDistance={700} enableDamping />
      <SimDriver sim={sim} speed={speed} paused={paused} />
      <RoadView net={net} />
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
  return { t: sim.time, n: sim.vehicles.length, by: sim.countByType(), ...sim.stats };
}

function LiveStats({ sim }: { sim: TrafficSim }) {
  const [st, setSt] = useState(() => readStats(sim));
  useEffect(() => {
    const id = window.setInterval(() => setSt(readStats(sim)), 250);
    return () => window.clearInterval(id);
  }, [sim]);
  const ok = st.overlaps === 0;
  return (
    <section className="card p-5" aria-label="Số liệu trực tiếp">
      <h2 className="text-lg">Số liệu trực tiếp</h2>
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
        <dt className="text-muted">Đứng yên lâu nhất</dt>
        <dd className="tabular-nums">{st.maxStopped.toFixed(1)} s</dd>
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
    report.maxStopped < 60 &&
    report.shortSignals === 0 &&
    report.unsafeLaneChanges === 0;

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
            <Check ok={report.maxStopped < 60}>Đứng yên lâu nhất: {report.maxStopped.toFixed(1)} s (giới hạn 60 s)</Check>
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
  const net = useMemo(() => buildNetwork(STRAIGHT_ROAD), []);
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [seedText, setSeedText] = useState(String(DEFAULT_SEED));
  const [density, setDensity] = useState(30);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);

  // Mô phỏng tạo lại khi đổi seed hoặc bấm "Chạy lại"; đổi mật độ thì áp dụng ngay vào mô phỏng đang chạy.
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
        eyebrow="Chế độ lái xe · Giai đoạn 1 (bản thử nghiệm)"
        title="Giao thông tự chạy – nhìn từ trên cao"
        intro="Nền móng của chế độ lái xe: mỗi xe tự bám làn, giữ khoảng cách với xe phía trước, bật xi nhan rồi mới chuyển làn khi đủ an toàn. Làn sát lề dành cho xe máy, chia 2 làn con để chạy song song."
      >
        <Link to="/choi" className="mt-4 inline-flex min-h-11 items-center gap-2 font-bold text-muted hover:text-ink">
          <ArrowLeft className="size-5" aria-hidden /> Về trang trò chơi
        </Link>
      </PageHeader>

      <Container className="py-6 md:py-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="relative h-[58svh] min-h-[340px] overflow-hidden rounded-[var(--radius-card)] border border-line bg-[#E3F0F8] shadow-[var(--shadow-card)] lg:h-[72svh]">
            <SafeCanvas
              className="h-full w-full"
              label={`Mô phỏng ${density} xe trên đường 3 làn mỗi chiều, nhìn từ trên cao`}
              onLowPerformance={() => setSlow(true)}
              fallback={<TrafficCanvas2D sim={sim} net={net} speed={speed} paused={paused} />}
            >
              <DemoScene sim={sim} net={net} speed={speed} paused={paused} />
            </SafeCanvas>
            <p className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-white/85 px-3 py-1 text-xs font-bold text-ink shadow">
              Kéo để di chuyển · cuộn / chụm 2 ngón để phóng to
            </p>
          </div>

          <aside className="grid content-start gap-4">
            <section className="card p-5" aria-label="Điều khiển mô phỏng">
              <h2 className="text-lg">Điều khiển</h2>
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
              <Button className="mt-3 w-full" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
                {paused ? "Chạy tiếp" : "Tạm dừng"}
              </Button>
              {slow && (
                <Notice tone="warn" className="mt-3">
                  Máy đang chạy chậm – thử giảm mật độ xe hoặc tốc độ mô phỏng.
                </Notice>
              )}
            </section>

            <LiveStats key={`${seed}-${run}`} sim={sim} />
            <TenMinuteCheck key={`${seed}-${density}`} net={net} seed={seed} density={density} />
          </aside>
        </div>
      </Container>
    </>
  );
}
