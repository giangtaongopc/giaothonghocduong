// Trang demo chế độ lái xe (bản thử nghiệm): giao thông tự chạy nhìn từ trên cao.
//  - GĐ1: đường thẳng 3 làn mỗi chiều – nền móng mô phỏng (bất biến 6.8).
//  - GĐ2: ngã tư có đèn tín hiệu + ô giữ chỗ – không chồng xe, không kẹt cứng.

import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ComponentRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { CircleCheck, CircleX, Grid3x3, Pause, Play, RotateCcw, Shuffle, Timer } from "lucide-react";
import type { Vehicle } from "@/game/traffic/vehicle";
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
import { useTx } from "@/i18n/tx";
import { Rich } from "@/i18n/Rich";

const SPEEDS = [1, 2, 4, 8] as const;
/** Mô phỏng đã chạy trước (StrictMode gọi hiệu ứng hai lần – chỉ chạy một lần). */
const WARMED = new WeakSet<TrafficSim>();
const DEFAULT_SEED = 2026;
const TYPE_LABEL = { motorbike: "xe máy", car: "ô tô", bus: "buýt", truck: "tải nhẹ", container: "xe tải lớn" } as const;

type MapId = "nga-tu" | "duong-thang";
const MAPS: Record<MapId, { label: string; config: NetworkConfig; describe: string }> = {
  "nga-tu": { label: "Ngã tư có đèn", config: INTERSECTION, describe: "ngã tư có đèn tín hiệu, mỗi chiều 3 làn" },
  "duong-thang": { label: "Đường thẳng", config: STRAIGHT_ROAD, describe: "đường thẳng 3 làn mỗi chiều" },
};
const VIEW_BUTTONS: [ViewKind, string][] = [
  ["tren", "Trên cao"],
  ["ngang", "Ngang"],
  ["truoc", "Phía trước"],
  ["sau", "Phía sau"],
];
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

/** Góc nhìn nhanh: trên cao, ngang hông, phía trước, phía sau (theo xe đang bám; chưa bám xe thì theo hướng đang nhìn). */
export type ViewKind = "tren" | "ngang" | "truoc" | "sau";
export interface ViewCmd {
  kind: ViewKind;
  /** Đổi mỗi lần bấm để bấm lại cùng nút vẫn chạy. */
  n: number;
}

type OrbitControlsImpl = ComponentRef<typeof OrbitControls>;
const UP = new THREE.Vector3(0, 1, 0);
/** Tâm xe (toạ độ three) – gốc xe nền là mũi xe, thân kéo về sau. */
function vehicleCenter(v: Vehicle, alpha: number, out: THREE.Vector3): THREE.Vector3 {
  const x = v.prev.x + (v.pose.x - v.prev.x) * alpha;
  const y = v.prev.y + (v.pose.y - v.prev.y) * alpha;
  const h = v.pose.h;
  return out.set(x - Math.cos(h) * v.length * 0.5, v.length > 3 ? 1.2 : 0.8, -(y - Math.sin(h) * v.length * 0.5));
}
function vehicleForward(v: Vehicle, out: THREE.Vector3): THREE.Vector3 {
  return out.set(Math.cos(v.pose.h), 0, -Math.sin(v.pose.h));
}

/**
 * Camera tự do kiểu bản đồ: nhấn giữ chuột trái / một ngón rồi kéo để dời, chuột phải (hoặc Ctrl + chuột trái) / hai ngón để xoay 360°,
 * cuộn (phóng to đúng chỗ con trỏ) / chụm để phóng to – thu nhỏ.
 * Bấm đúp vào một xe → camera bám theo xe đó; bấm đúp mặt đường → bay tới xem gần chỗ đó. Nút góc nhìn chuyển êm.
 */
function DemoCamera({ sim, cmd, release, onFollow }: { sim: TrafficSim; cmd: ViewCmd | null; release: number; onFollow: (on: boolean) => void }) {
  const ctrl = useRef<OrbitControlsImpl>(null);
  const { camera, gl } = useThree();
  const follow = useRef<Vehicle | null>(null);
  const tween = useRef<{ off: THREE.Vector3; tgt: THREE.Vector3 | null } | null>(null);
  const tmp = useMemo(() => ({ a: new THREE.Vector3(), b: new THREE.Vector3(), f: new THREE.Vector3() }), []);

  const setFollow = (v: Vehicle | null) => {
    follow.current = v;
    onFollow(!!v);
  };

  /** Độ lệch camera so với tâm nhìn cho một góc nhìn. */
  const offsetFor = (kind: ViewKind, d: number): THREE.Vector3 => {
    const f = tmp.f;
    if (follow.current) vehicleForward(follow.current, f);
    else f.copy(ctrl.current!.target).sub(camera.position).setY(0);
    if (f.lengthSq() < 1e-6) f.set(0, 0, -1);
    f.normalize();
    const right = new THREE.Vector3(-f.z, 0, f.x);
    // bám xe: camera thấp ngang tầm xe; nhìn cả khu (chưa bám xe): cao hơn để nhà hai bên không che
    const lift = follow.current ? 1 : 2.2;
    const out = new THREE.Vector3();
    if (kind === "tren") out.addScaledVector(UP, d).addScaledVector(f, -0.02 * d);
    else if (kind === "ngang") out.addScaledVector(right, d).addScaledVector(UP, 0.18 * lift * d);
    else if (kind === "truoc") out.addScaledVector(f, d).addScaledVector(UP, 0.22 * lift * d);
    else out.addScaledVector(f, -d).addScaledVector(UP, 0.3 * lift * d);
    return out;
  };
  const followDist = (v: Vehicle) => (v.type === "motorbike" ? 5 : v.length < 6 ? 10 : 20);

  // nút góc nhìn
  useEffect(() => {
    if (!cmd || !ctrl.current) return;
    const v = follow.current;
    const cur = camera.position.distanceTo(ctrl.current.target);
    const d = v ? followDist(v) : Math.min(160, Math.max(14, cur));
    tween.current = { off: offsetFor(cmd.kind, d), tgt: null };
  }, [cmd]); // eslint-disable-line react-hooks/exhaustive-deps

  // nút "Thôi bám xe"
  useEffect(() => {
    if (release > 0) setFollow(null);
  }, [release]); // eslint-disable-line react-hooks/exhaustive-deps

  // bấm đúp: chọn xe hoặc chỗ trên mặt đường
  useEffect(() => {
    const el = gl.domElement;
    const ray = new THREE.Raycaster();
    const plane = new THREE.Plane(UP, 0);
    const onDbl = (e: MouseEvent) => {
      if (!ctrl.current) return;
      const rect = el.getBoundingClientRect();
      ray.setFromCamera(new THREE.Vector2(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1), camera);
      const hit = ray.ray.intersectPlane(plane, new THREE.Vector3());
      if (!hit) return;
      let best: Vehicle | null = null;
      let bestD = Infinity;
      for (const v of sim.vehicles) {
        const c = vehicleCenter(v, sim.alpha, tmp.a).setY(0);
        const dd = c.distanceTo(hit);
        if (dd < Math.max(2.2, v.length * 0.6) && dd < bestD) {
          best = v;
          bestD = dd;
        }
      }
      if (best) {
        setFollow(best);
        tween.current = { off: offsetFor("sau", followDist(best)), tgt: null };
      } else {
        setFollow(null);
        const off = camera.position.clone().sub(ctrl.current.target);
        off.setLength(Math.max(14, off.length() * 0.45));
        tween.current = { off, tgt: hit };
      }
    };
    // nhấn giữ chuột trái / một ngón rồi kéo = dời bản đồ → đang bám xe thì thả xe ra (bấm một cái không kéo thì vẫn bám)
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = e.button === 0 ? { x: e.clientX, y: e.clientY } : null;
    };
    const onMove = (e: PointerEvent) => {
      if (down && follow.current && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) setFollow(null);
    };
    const onUp = () => (down = null);
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("dblclick", onDbl);
    // bản dev: toạ độ màn hình của các xe (thử tự động thao tác bấm đúp vào xe)
    if (import.meta.env.DEV)
      (window as unknown as { __demoScreen?: () => unknown }).__demoScreen = () =>
        sim.vehicles.map((v) => {
          const p = vehicleCenter(v, sim.alpha, new THREE.Vector3()).project(camera);
          const r = el.getBoundingClientRect();
          return { type: v.type, signal: v.signal, f: v === follow.current, x: r.left + ((p.x + 1) / 2) * r.width, y: r.top + ((1 - p.y) / 2) * r.height };
        });
    return () => {
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("dblclick", onDbl);
    };
  }, [gl, camera, sim]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, dt) => {
    const c = ctrl.current;
    if (!c) return;
    const v = follow.current;
    // cuộn chuột phóng to đúng chỗ con trỏ; đang bám xe thì phóng về phía xe
    c.zoomToCursor = !v;
    if (v) {
      if (!sim.vehicles.includes(v)) setFollow(null);
      else {
        const center = vehicleCenter(v, sim.alpha, tmp.a);
        const delta = tmp.b.copy(center).sub(c.target);
        c.target.add(delta);
        camera.position.add(delta);
      }
    }
    const tw = tween.current;
    if (tw) {
      const k = 1 - Math.exp(-dt * 5);
      if (tw.tgt && !follow.current) c.target.lerp(tw.tgt, k);
      const off = tmp.b.copy(camera.position).sub(c.target);
      const len = off.length() + (tw.off.length() - off.length()) * k;
      off.normalize().lerp(tw.off.clone().normalize(), k).setLength(len);
      camera.position.copy(c.target).add(off);
      if (off.distanceTo(tw.off) < 0.05 && (!tw.tgt || follow.current || c.target.distanceTo(tw.tgt) < 0.05)) tween.current = null;
    }
  });

  return (
    <OrbitControls
      ref={ctrl}
      makeDefault
      target={[0, 0, 0]}
      enableDamping
      screenSpacePanning={false}
      mouseButtons={{ LEFT: THREE.MOUSE.PAN, MIDDLE: THREE.MOUSE.DOLLY, RIGHT: THREE.MOUSE.ROTATE }}
      touches={{ ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_ROTATE }}
      zoomToCursor
      maxPolarAngle={Math.PI / 2 - 0.03}
      minDistance={2.5}
      maxDistance={700}
      onStart={() => (tween.current = null)}
    />
  );
}

function DemoScene({
  sim,
  net,
  mapId,
  speed,
  paused,
  showCells,
  cmd,
  release,
  onFollow,
}: {
  sim: TrafficSim;
  net: Network;
  mapId: MapId;
  speed: number;
  paused: boolean;
  showCells: boolean;
  cmd: ViewCmd | null;
  release: number;
  onFollow: (on: boolean) => void;
}) {
  const layout = useRoadLayout(net);
  return (
    <>
      <color attach="background" args={["#E3F0F8"]} />
      <hemisphereLight args={["#FFF8E6", "#A9B79A", 1.25]} />
      <directionalLight position={[60, 140, 30]} intensity={1.7} />
      <CameraSetup mapId={mapId} />
      <DemoCamera sim={sim} cmd={cmd} release={release} onFollow={onFollow} />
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
  const tx = useTx("laiXe");
  const [st, setSt] = useState(() => readStats(sim));
  useEffect(() => {
    const id = window.setInterval(() => setSt(readStats(sim)), 250);
    return () => window.clearInterval(id);
  }, [sim]);
  const ok = st.overlaps === 0;
  const junction = sim.junctions.length > 0;
  return (
    <section className="card p-5" aria-label={tx("Số liệu trực tiếp")}>
      <h2 className="text-lg">{tx("Số liệu trực tiếp")}</h2>
      {junction && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label={tx("Đèn tín hiệu")}>
          {st.lights.map((l) => (
            <li key={l.g} className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3 py-1 text-sm font-bold tabular-nums">
              <span className={`inline-block size-3 rounded-full ring-2 ring-ink/20 ${LIGHT_DOT[l.color]}`} aria-hidden />
              {GROUP_LABEL[l.g] ? tx(GROUP_LABEL[l.g]) : l.g}: {tx(LIGHT_LABEL[l.color])} · {Math.ceil(l.remaining)} s
            </li>
          ))}
        </ul>
      )}
      <dl className="mt-3 grid grid-cols-[auto_1fr] gap-x-4 gap-y-2 text-[15px]">
        <dt className="text-muted">{tx("Thời gian")}</dt>
        <dd className="font-bold tabular-nums">{fmtTime(st.t)}</dd>
        <dt className="text-muted">{tx("Số xe")}</dt>
        <dd>
          <span className="font-bold tabular-nums">{st.n}</span>{" "}
          <span className="text-sm text-muted">
            ({(Object.keys(TYPE_LABEL) as (keyof typeof TYPE_LABEL)[]).map((k) => `${st.by[k]} ${tx(TYPE_LABEL[k])}`).join(" · ")})
          </span>
        </dd>
        {junction && (
          <>
            <dt className="text-muted">{tx("Qua ngã tư")}</dt>
            <dd className="tabular-nums">
              <Rich text={tx("<b>{a}</b> lượt · {b} ô đang giữ", { a: st.grants, b: st.held })} />
            </dd>
            <dt className="text-muted">{tx("Vượt đèn đỏ")}</dt>
            <dd className={`inline-flex items-center gap-1 font-bold ${st.redLightRuns === 0 ? "text-safe-ink" : "text-danger-ink"}`}>
              {st.redLightRuns === 0 ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
              {tx("{n} lần", { n: st.redLightRuns })}
            </dd>
          </>
        )}
        <dt className="text-muted">{tx("Chuyển làn")}</dt>
        <dd className="font-bold tabular-nums">
          {st.laneChanges}
          {st.signalTooShort > 0 && <span className="text-danger-ink"> {tx("({n} xi nhan < 1 s)", { n: st.signalTooShort })}</span>}
        </dd>
        <dt className="text-muted">{tx("Gần nhất")}</dt>
        <dd className="tabular-nums">{Number.isFinite(st.minGap) ? tx("{n} m (đầu–đuôi)", { n: st.minGap.toFixed(1) }) : "–"}</dd>
        <dt className="text-muted">{tx("Chồng xe")}</dt>
        <dd className={`inline-flex items-center gap-1 font-bold ${ok ? "text-safe-ink" : "text-danger-ink"}`}>
          {ok ? <CircleCheck className="size-4" aria-hidden /> : <CircleX className="size-4" aria-hidden />}
          {tx("{n} lần", { n: st.overlaps })}
        </dd>
        {junction ? (
          <>
            <dt className="text-muted">{tx("Đứng yên khi đèn xanh")}</dt>
            <dd className="tabular-nums">{tx("lâu nhất {n} s", { n: st.maxStoppedGreen.toFixed(1) })}</dd>
            <dt className="text-muted">{tx("Chờ ở vạch")}</dt>
            <dd className="tabular-nums">{tx("lâu nhất {n} s (đèn xanh)", { n: st.maxWait.toFixed(1) })}</dd>
          </>
        ) : (
          <>
            <dt className="text-muted">{tx("Đứng yên lâu nhất")}</dt>
            <dd className="tabular-nums">{st.maxStopped.toFixed(1)} s</dd>
          </>
        )}
        <dt className="text-muted">{tx("Phanh khẩn cấp")}</dt>
        <dd className="tabular-nums">{tx("{n} lần", { n: st.emergencyBrakes })}</dd>
      </dl>
    </section>
  );
}

function Check({ ok, children }: { ok: boolean; children: ReactNode }) {
  return (
    <li className="flex items-start gap-2">
      {ok ? (
        <CircleCheck className="mt-0.5 size-5 shrink-0 text-safe-ink" aria-hidden />
      ) : (
        <CircleX className="mt-0.5 size-5 shrink-0 text-danger-ink" aria-hidden />
      )}
      <span>{children}</span>
    </li>
  );
}

function TenMinuteCheck({ net, seed, density }: { net: Network; seed: number; density: number }) {
  const tx = useTx("laiXe");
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
    <section className="card p-5" aria-label={tx("Kiểm tra 10 phút")}>
      <h2 className="text-lg">{tx("Kiểm tra 10 phút")}</h2>
      <p className="mt-1 text-[15px] text-muted">
        {tx("Chạy nhanh 10 phút mô phỏng (không vẽ) với seed {seed} và {n} xe, kiểm tra sau từng bước 1/60 giây.", { seed, n: density })}
      </p>
      {progress !== null ? (
        <div className="mt-3" role="status">
          <div className="h-3 overflow-hidden rounded-full bg-cream">
            <div className="h-full bg-primary transition-[width]" style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
          <p className="mt-1 text-sm text-muted">{tx("Đang chạy… {n}%", { n: Math.round(progress * 100) })}</p>
        </div>
      ) : (
        <Button className="mt-3 w-full" variant="secondary" onClick={run}>
          <Timer className="size-5" aria-hidden /> {tx("Kiểm tra 10 phút")}
        </Button>
      )}
      {report && (
        <div className="mt-4" aria-live="polite">
          <Notice tone={passed ? "safe" : "danger"} title={passed ? tx("Đạt mọi bất biến") : tx("Có bất biến bị vi phạm")}>
            {tx("{t} mô phỏng trong {n} s thật · dấu vân tay", { t: fmtTime(report.seconds), n: report.realSec.toFixed(1) })} <code>{report.fingerprint}</code>
          </Notice>
          <ul className="mt-3 grid gap-2 text-[15px]">
            <Check ok={report.overlapSteps === 0}>{tx("Không có hai xe chồng lên nhau (OBB) – {n} bước vi phạm", { n: report.overlapSteps })}</Check>
            <Check ok={report.minGap > 0}>{tx("Khoảng cách đầu–đuôi cùng làn nhỏ nhất: {n} m", { n: report.minGap.toFixed(2) })}</Check>
            {junction ? (
              <>
                <Check ok={report.maxStoppedGreen < 60}>
                  {tx("Không kẹt cứng: đứng yên khi đèn xanh lâu nhất {n} s (giới hạn 60 s)", { n: report.maxStoppedGreen.toFixed(1) })}
                </Check>
                <Check ok={report.redLightRuns === 0}>{tx("Xe máy tính không vượt đèn đỏ – {n} lần", { n: report.redLightRuns })}</Check>
                <Check ok={report.unreservedEntries === 0 && report.coverageSteps === 0}>
                  {tx("{n} lượt qua ngã tư, xe nào cũng giữ đủ ô trên đường đi của mình", { n: report.junctionGrants })}
                </Check>
              </>
            ) : (
              <Check ok={report.maxStopped < 60}>{tx("Đứng yên lâu nhất: {n} s (giới hạn 60 s)", { n: report.maxStopped.toFixed(1) })}</Check>
            )}
            <Check ok={report.shortSignals === 0}>{tx("{n} lần chuyển làn, xi nhan luôn ≥ 1 s trước khi lượn", { n: report.laneChanges })}</Check>
            <Check ok={report.unsafeLaneChanges === 0}>{tx("Không lần chuyển làn nào ép xe sau phải phanh gấp")}</Check>
            <Check ok={report.avgVehicles >= density * 0.9}>
              {tx("Trung bình {n} xe (ít nhất {m}) sau 1 phút khởi động", { n: report.avgVehicles.toFixed(1), m: report.minVehicles })}
            </Check>
          </ul>
          <p className="mt-2 text-sm text-muted">{tx("Chạy lại cùng seed và mật độ sẽ ra đúng dấu vân tay trên.")}</p>
        </div>
      )}
    </section>
  );
}

export default function TrafficDemo() {
  // Xe lớn trong mô phỏng: xe tải (mặc định) – cabin, gương, thân xe khớp mô phỏng
  useHeavy(DEFAULT_HEAVY);
  const [mapId, setMapId] = useState<MapId>("nga-tu");
  const tx = useTx("laiXe");
  const net = useMemo(() => buildNetwork(MAPS[mapId].config), [mapId]);
  const [seed, setSeed] = useState(DEFAULT_SEED);
  const [seedText, setSeedText] = useState(String(DEFAULT_SEED));
  const [density, setDensity] = useState(30);
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>(1);
  const [paused, setPaused] = useState(false);
  const [run, setRun] = useState(0);
  const [slow, setSlow] = useState(false);
  const [showCells, setShowCells] = useState(true);
  const [viewCmd, setViewCmd] = useState<ViewCmd | null>(null);
  const [release, setRelease] = useState(0);
  const [following, setFollowing] = useState(false);
  const junction = net.junctions.length > 0;

  // Mô phỏng tạo lại khi đổi bản đồ, seed hoặc bấm "Chạy lại"; đổi mật độ thì áp dụng ngay vào mô phỏng đang chạy.
  const densityRef = useRef(density);
  const sim = useMemo(() => {
    void run; // "Chạy lại" với cùng seed cũng phải tạo mô phỏng mới
    return new TrafficSim(net, { seed, targetCount: densityRef.current, checkInvariants: true });
  }, [net, seed, run]);
  // Chạy trước 45 s cho đường đã đông xe – làm SAU khi dựng trang (không làm trong lúc render: bước này mất ~0,5–1 s,
  // React có thể bỏ dở lượt dựng giữa chừng rồi dựng lại từ đầu → máy chậm kẹt mãi ở "Đang tải…").
  useLayoutEffect(() => {
    if (WARMED.has(sim)) return;
    WARMED.add(sim);
    sim.warmup(45);
  }, [sim]);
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
        eyebrow={tx("Lái xe góc nhìn thứ nhất · Bản thử nghiệm · Demo mô phỏng")}
        title={tx("Giao thông tự chạy – nhìn từ trên cao")}
        intro={tx(
          "Nền móng của chế độ lái xe: mỗi xe tự bám làn, giữ khoảng cách, bật xi nhan rồi mới chuyển làn hoặc rẽ. Ở ngã tư, xe chấp hành đèn và phải giữ đủ các ô trên đường đi của mình mới được qua vạch dừng, nên không bao giờ đâm nhau. Làn sát lề dành cho xe máy.",
        )}
      >
        <DriveModeTabs current="demo" />
      </PageHeader>

      <Container className="py-6 md:py-8">
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="relative h-[58svh] min-h-[340px] overflow-hidden rounded-[var(--radius-card)] border border-line bg-[#E3F0F8] shadow-[var(--shadow-card)] lg:h-[72svh]">
            <SafeCanvas
              key={mapId}
              className="h-full w-full"
              label={tx("Mô phỏng {n} xe trên {map}, nhìn từ trên cao", { n: density, map: tx(MAPS[mapId].describe) })}
              onLowPerformance={() => setSlow(true)}
              fallback={<TrafficCanvas2D sim={sim} net={net} speed={speed} paused={paused} showCells={junction && showCells} />}
            >
              <DemoScene
                sim={sim}
                net={net}
                mapId={mapId}
                speed={speed}
                paused={paused}
                showCells={junction && showCells}
                cmd={viewCmd}
                release={release}
                onFollow={setFollowing}
              />
            </SafeCanvas>
            <div className="absolute left-2 top-2 flex flex-wrap gap-1.5" role="group" aria-label={tx("Góc nhìn")}>
              {VIEW_BUTTONS.map(([kind, label]) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setViewCmd((c) => ({ kind, n: (c?.n ?? 0) + 1 }))}
                  className="rounded-full border border-line bg-white/90 px-3 py-1.5 text-xs font-bold text-ink shadow hover:bg-primary"
                >
                  {tx(label)}
                </button>
              ))}
              {following && (
                <button
                  type="button"
                  onClick={() => setRelease((n) => n + 1)}
                  className="rounded-full border border-ink bg-ink px-3 py-1.5 text-xs font-bold text-white shadow"
                >
                  {tx("Thôi bám xe")}
                </button>
              )}
            </div>
            <p className="pointer-events-none absolute bottom-2 left-2 right-2 rounded-2xl bg-white/85 px-3 py-1 text-xs font-bold text-ink shadow sm:right-auto">
              {tx(
                "Nhấn giữ chuột trái rồi kéo để dời · chuột phải kéo để xoay 360° · cuộn chuột để phóng to đúng chỗ con trỏ · điện thoại: một ngón dời, hai ngón chụm / xoay · bấm đúp vào xe để bám theo xe",
              )}
            </p>
          </div>

          <aside className="grid content-start gap-4">
            <section className="card p-5" aria-label={tx("Điều khiển mô phỏng")}>
              <h2 className="text-lg">{tx("Điều khiển")}</h2>
              <div className="mt-3">
                <span className="font-bold">{tx("Bản đồ")}</span>
                <div className="mt-1 grid grid-cols-2 gap-2" role="group" aria-label={tx("Chọn bản đồ")}>
                  {(Object.keys(MAPS) as MapId[]).map((id) => (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={mapId === id}
                      onClick={() => setMapId(id)}
                      className={`min-h-11 rounded-full border-2 px-3 font-bold ${mapId === id ? "border-ink bg-primary" : "border-line bg-white hover:bg-cream"}`}
                    >
                      {tx(MAPS[id].label)}
                    </button>
                  ))}
                </div>
              </div>
              <label className="mt-3 block">
                <span className="flex justify-between font-bold">
                  {tx("Mật độ xe")} <span className="tabular-nums">{tx("{n} xe", { n: density })}</span>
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
                <Button type="submit" variant="secondary" aria-label={tx("Chạy lại với seed này")}>
                  <RotateCcw className="size-5" aria-hidden /> {tx("Chạy lại")}
                </Button>
              </form>
              <Button className="mt-2 w-full" variant="ghost" onClick={() => applySeed(1 + Math.floor(Math.random() * 999_999))}>
                <Shuffle className="size-5" aria-hidden /> {tx("Seed ngẫu nhiên")}
              </Button>
              <div className="mt-3">
                <span className="font-bold">{tx("Tốc độ mô phỏng")}</span>
                <div className="mt-1 grid grid-cols-4 gap-2" role="group" aria-label={tx("Tốc độ mô phỏng")}>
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
                  <Grid3x3 className="size-5" aria-hidden /> {tx("Hiện ô giữ chỗ ở ngã tư")}
                </label>
              )}
              <Button className="mt-3 w-full" onClick={() => setPaused((p) => !p)}>
                {paused ? <Play className="size-5" aria-hidden /> : <Pause className="size-5" aria-hidden />}
                {paused ? tx("Chạy tiếp") : tx("Tạm dừng")}
              </Button>
              {junction && showCells && (
                <p className="mt-3 text-sm text-muted">
                  {tx(
                    "Ô màu = phần ngã tư một xe đã “giữ chỗ” trước khi qua vạch dừng. Cùng màu: các xe đi cùng một hướng nối đuôi nhau. Ô được trả dần khi xe đi qua.",
                  )}
                </p>
              )}
              {slow && (
                <Notice tone="warn" className="mt-3">
                  {tx("Máy đang chạy chậm – thử giảm mật độ xe hoặc tốc độ mô phỏng.")}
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
