// CẢNH 3D của một câu "Xe nào đi trước?" (Thuật toán E): dựng trên các cảnh có sẵn – ngã tư có 4 cột đèn (World),
// ngã ba (NgaBaWorld), vòng xoay (RoundaboutWorld) – kèm xe (chữ cái tên xe nổi trên nóc), biển QCVN 41 tự đặt ở góc
// đường bên phải chiều đi vào, mũi tên hướng đi đỏ trên mặt đường, đồng hồ đếm lùi của đèn. Không vẽ được 3D → sơ đồ 2D.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { MapControls } from "@react-three/drei";
import * as THREE from "three";
import { cosD, sinD, type Scene, type Vehicle, type VehicleKind } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { World, type LightState } from "@/game/components/World";
import { TagSprite, useScreenScale } from "@/game/components/Sprites";
import { headingToRotY } from "@/game/components/three-utils";
import { NgaBaWorld } from "@/situations/RoadWorlds";
import { RoundaboutWorld } from "@/situations/RoundaboutWorld";
import { Signs3D } from "@/signs/Signs3D";
import type { SignSpot } from "@/signs/place";
import { QCVN41, type SignCode } from "@/signs/qcvn41";
import { drawSign } from "@/signs/draw";
import { ArrowLights } from "./ArrowLights";
import { YieldDiagram } from "./YieldDiagram";
import type { Axis, CycleState } from "./lightCycle";
import { useTx } from "@/i18n/tx";
import { BlobShadow, isQuay, ToonLights, ToonSky } from "@/game/components/Toon";
import { SceneVehicle } from "./SceneVehicle";
import { BIG_KINDS, geoOf, pathOf, placeOf, pt, SMALL_KINDS, widthOf, type Geo } from "./sim/geo";
import { bodyAt, sAt, type SimResult, type Track } from "./sim/simulate";
import { arrowIndex, arrowPassed, arrowVertexCount, writeArrow } from "./sim/arrow";
import { colorOfKind } from "@/game/theme";
import { QUAY_H, QUAY_W } from "@/lib/quay";

/** Mũi tên đỏ phẳng trên mặt đường (dải + đầu tam giác). Có `run`: xe chạy tới đâu phần mũi tên phía sau đầu xe mất tới đó. */
function Arrow({ pts, dim, run }: { pts: { x: number; y: number }[]; dim: boolean; run?: { track: Track; dt: number; clock: { current: number } } }) {
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(arrowVertexCount(pts) * 3);
    writeArrow(pts, 0, pos);
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setIndex(arrowIndex(pts));
    g.computeBoundingSphere(); // khung bao của mũi tên đủ – phần còn lại luôn nằm trong đó
    return g;
  }, [pts]);
  useEffect(() => () => geo.dispose(), [geo]);
  const drawn = useRef({ geo, passed: 0 });
  const update = () => {
    const passed = run ? arrowPassed(run.track, run.dt, run.clock.current) : 0;
    if (drawn.current.geo === geo && drawn.current.passed === passed) return;
    drawn.current = { geo, passed };
    const at = geo.getAttribute("position") as THREE.BufferAttribute;
    writeArrow(pts, passed, at.array as Float32Array);
    at.needsUpdate = true;
  };
  useLayoutEffect(update);
  useFrame(update);
  return (
    <mesh geometry={geo}>
      <meshBasicMaterial color="#E5383B" transparent opacity={dim ? 0.35 : 0.9} side={THREE.DoubleSide} depthWrite={false} />
    </mesh>
  );
}

/** Độ cao nóc xe (m) – chỗ đặt nhãn bong bóng, và để camera "sau xe" bay qua nóc xe đứng chờ phía sau. */
export function roofOf(kind: VehicleKind) {
  return SMALL_KINDS.includes(kind) ? 2.1 : BIG_KINDS.includes(kind) ? 3.9 : kind === "xe-con" || kind === "xe-cong-an" ? 1.8 : 3.2;
}

function VehicleView({
  scene,
  v,
  g,
  highlight,
  firstPerson,
  tag,
}: {
  scene: Scene;
  v: Vehicle;
  g: Geo;
  highlight: boolean;
  firstPerson?: boolean;
  tag?: string;
}) {
  const { small, p, heading, len, cx, cy } = placeOf(scene, v, g);
  const rot = headingToRotY(heading);
  const letter = tag ?? v.label.match(/\(([A-Z])\)/)?.[1] ?? v.label.slice(0, 1);
  const w = widthOf(v.kind);
  // nhãn bong bóng: đuôi chạm ngay trên nóc xe, thân nhãn nằm phía trên – không che xe
  const roof = roofOf(v.kind);
  return (
    <>
      <SceneVehicle kind={v.kind} color={colorOfKind(v.kind)} front={p} center={{ x: cx, y: cy }} heading={heading} noRider={firstPerson} />
      <group position={[cx, 0, -cy]} rotation={[0, rot, 0]}>
        <BlobShadow w={w} l={len} />
      </group>
      {!firstPerson && (
        <TagSprite
          text={letter}
          tone={v.emergency ? "danger" : highlight ? "safe" : "info"}
          position={small ? [cx, roof, -cy] : [p.x - Math.cos(heading) * 1.5, roof, -(p.y - Math.sin(heading) * 1.5)]}
          px={34}
          bubble
        />
      )}
    </>
  );
}

/** Lượt chạy đang xem: kết quả động cơ + đồng hồ (giây, cập nhật mỗi khung hình) + `t` (giây, cập nhật thưa cho giao diện). */
export interface SimRun {
  result: SimResult;
  clock: { current: number };
  t: number;
}

/** Xe đang chạy: đầu xe trên đường mũi tên, đặt lại mỗi khung hình theo đồng hồ (không dựng lại React). */
function MovingVehicle({
  v,
  track,
  dt,
  clock,
  firstPerson,
  tag,
  waiting,
  waitWord,
}: {
  v: Vehicle;
  track: Track;
  dt: number;
  clock: { current: number };
  firstPerson?: boolean;
  tag?: string;
  waiting: boolean;
  waitWord: string;
}) {
  const ref = useRef<THREE.Group>(null);
  const place = () => {
    const gr = ref.current;
    if (!gr) return;
    const s = sAt(track, dt, clock.current);
    const b = bodyAt(track, s);
    gr.position.set(b.front.x, 0, -b.front.y);
    gr.rotation.set(0, b.heading, 0);
    gr.visible = s < track.route.length - 0.01;
  };
  useLayoutEffect(place);
  useFrame(place);
  const small = SMALL_KINDS.includes(v.kind);
  const len = track.len;
  const letter = tag ?? v.label.match(/\(([A-Z])\)/)?.[1] ?? v.label.slice(0, 1);
  return (
    <group ref={ref}>
      <SceneVehicle kind={v.kind} color={colorOfKind(v.kind)} front={{ x: 0, y: 0 }} center={{ x: -len / 2, y: 0 }} heading={0} noRider={firstPerson} />
      <group position={[-len / 2, 0, 0]} rotation={[0, headingToRotY(0), 0]}>
        <BlobShadow w={track.width} l={len} />
      </group>
      {!firstPerson && (
        <TagSprite
          text={waiting ? `${letter} · ${waitWord}` : letter}
          tone={waiting ? "warn" : v.emergency ? "danger" : "info"}
          position={[small ? -len / 2 : -1.5, roofOf(v.kind), 0]}
          px={34}
          bubble
        />
      )}
    </group>
  );
}

/** Camera bám theo xe của bạn khi xe đang chạy (góc nhìn thứ ba / thứ nhất). */
function FollowCam({
  track,
  dt,
  clock,
  kind,
  view,
  look,
}: {
  track: Track;
  dt: number;
  clock: { current: number };
  kind: VehicleKind;
  view: "ba" | "mot";
  look: number;
}) {
  const { camera } = useThree();
  useFrame(() => {
    const b = bodyAt(track, sAt(track, dt, clock.current));
    const p = followFrom({ cx: b.x, cy: b.y, heading: b.heading, len: track.len, small: SMALL_KINDS.includes(kind) }, kind, view, look);
    camera.position.set(p.pos[0], p.pos[1], p.pos[2]);
    camera.lookAt(p.target[0], p.target[1], p.target[2]);
  });
  return null;
}

/** Biển tự đặt theo dữ liệu nhánh: góc đường bên phải chiều đi vào, trước vạch dừng. */
function signSpots(scene: Scene, g: Geo): SignSpot[] {
  const out: SignSpot[] = [];
  for (const arm of scene.arms) {
    const codes = (arm.signs ?? []).filter((c): c is SignCode => c in QCVN41);
    if (!codes.length) continue;
    const a = arm.angle;
    const p = pt(g.stop(a) + 5, a, g.half(a) + 2, a + 90);
    out.push({ codes, x: p.x, y: p.y, face: (a * Math.PI) / 180 });
  }
  return out;
}

const signTex = new Map<string, THREE.CanvasTexture>();
function signTexture(code: SignCode): THREE.CanvasTexture {
  let t = signTex.get(code);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    if (ctx) drawSign(ctx, code, 128);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    signTex.set(code, t);
  }
  return t;
}

/** Biển nổi cỡ cố định trên màn hình, ngay trên cột biển thật – nhìn từ trên cao vẫn đọc được (cột biển 3D giữ cỡ quy chuẩn). */
export function SignBillboards({ spots }: { spots: readonly SignSpot[] }) {
  const s = useScreenScale(46);
  return (
    <>
      {spots.flatMap((p) =>
        p.codes.map((code, i) => (
          <sprite
            key={`${p.x}:${p.y}:${code}`}
            position={[p.x, 5.2 + i * 0.1, -p.y]}
            center={new THREE.Vector2(0.5 - i * 1.05, 0)}
            scale={[s, s, 1]}
            renderOrder={9}
          >
            <spriteMaterial map={signTexture(code)} sizeAttenuation={false} depthTest={false} transparent />
          </sprite>
        )),
      )}
    </>
  );
}

const toState = (l: string | undefined): LightState => (l === "xanh" ? "green" : l === "vang" ? "yellow" : l === "do" ? "red" : "off");

function Lights({ scene }: { scene: Scene }) {
  const bn = useRef<LightState>("off");
  const dt = useRef<LightState>("off");
  // nhánh chỉ có đèn mũi tên: cột đèn 3D hiện màu mũi tên đi thẳng (bảng mũi tên đầy đủ ở góc cảnh)
  const lit = (a: Scene["arms"][number] | undefined) => a?.light ?? a?.arrows?.thang;
  bn.current = toState(lit(scene.arms.find((a) => (a.angle === 90 || a.angle === 270) && lit(a))));
  dt.current = toState(lit(scene.arms.find((a) => (a.angle === 0 || a.angle === 180) && lit(a))));
  const has = scene.arms.some((a) => (a.light && a.light !== "tat") || a.arrows);
  return <World lightRef={bn} crossRef={dt} showLights={has} showSigns={false} />;
}

/**
 * Góc máy. Thường: toàn cảnh nút giao. Quay video dọc (?quay=1, khung 9:16, góc nhìn dọc 50°): gom MỌI xe vào giữa khung
 * – tâm khung là trọng tâm các xe, thử 24 hướng máy và chọn hướng cần lùi ít nhất (khung dọc hẹp: dàn xe theo chiều dọc
 * màn hình), ưu tiên hướng nhìn từ sau lưng xe chính; máy nghiêng 48°, cách ít nhất 14 m.
 */
function camPose(scene: Scene, g: Geo, focus: Vehicle | undefined, quay: boolean) {
  if (!quay || !focus) return { pos: [26, 52, 46] as const, target: [0, 0, 0] as const };
  const pts = scene.vehicles.map((v) => {
    const o = placeOf(scene, v, g);
    return { x: o.cx, y: o.cy, r: o.small ? 1.6 : o.len / 2 + 1.2 };
  });
  const mx = pts.reduce((s, p) => s + p.x, 0) / pts.length;
  const my = pts.reduce((s, p) => s + p.y, 0) / pts.length;
  const elev = (48 * Math.PI) / 180;
  const vHalf = (25 * Math.PI) / 180;
  const hHalf = Math.atan(Math.tan(vHalf) * (QUAY_W / QUAY_H));
  const fa = placeOf(scene, focus, g).a;
  let best = { D: Infinity, az: 0 };
  for (let az = 0; az < 360; az += 15) {
    // máy nhìn theo hướng az (độ, trên mặt đường); ngang màn hình = vuông góc với hướng nhìn
    const fx = cosD(az);
    const fy = sinD(az);
    let D = 14;
    for (const p of pts) {
      const dx = p.x - mx;
      const dy = p.y - my;
      const side = Math.abs(dx * fy - dy * fx) + p.r + 1;
      const depth = Math.abs(dx * fx + dy * fy) * Math.sin(elev) + p.r + 2.5;
      D = Math.max(D, side / Math.tan(hHalf), depth / Math.tan(vHalf));
    }
    // nhìn từ sau lưng xe chính (xe đi về phía tâm nút giao: hướng a + 180°) được ưu tiên khi gần bằng nhau
    const score = D * (1.06 - 0.06 * cosD(az - (fa + 180)));
    if (score < best.D) best = { D: score, az };
  }
  const D = best.D / (1.06 - 0.06 * cosD(best.az - (fa + 180)));
  const h = D * Math.cos(elev);
  const pos = [mx - cosD(best.az) * h, D * Math.sin(elev), -(my - sinD(best.az) * h)] as const;
  return { pos, target: [mx, 0, -my] as const };
}

/** Góc nhìn cảnh: trên cao (toàn nút giao), thứ ba (sau lưng xe của bạn), thứ nhất (mắt bạn). */
export type CamView = "tren" | "ba" | "mot";

/**
 * Máy quay theo xe của bạn. `look`: ngoái nhìn (độ, + trái, − phải) – thứ ba thì máy vòng quanh xe, thứ nhất thì quay đầu.
 * Mắt người lái: xe hai bánh ~1,55 m giữa yên; ô tô con ~1,2 m, ngồi lệch trái (tay lái thuận); xe lớn ~2,4 m.
 */
/** Tư thế xe cho camera bám theo (tâm thân xe, hướng, dài, xe nhỏ?). */
type BodyPose = { cx: number; cy: number; heading: number; len: number; small: boolean };

function followPose(scene: Scene, g: Geo, me: Vehicle, view: "ba" | "mot", look: number) {
  const o = placeOf(scene, me, g);
  const base = followFrom(o, me.kind, view, look);
  if (view !== "ba") return base;
  const back = o.small ? 6 : o.len / 2 + 6;
  let up: number = base.pos[1];
  // xe đứng chờ ngay sau (cùng nhánh, hàng sau) che chỗ đặt camera → nâng camera lên trên nóc xe đó
  for (const v of scene.vehicles) {
    if (v === me || v.arm !== me.arm || (v.queue ?? 0) <= (me.queue ?? 0)) continue;
    const b = placeOf(scene, v, g);
    const gap = Math.hypot(b.cx - o.cx, b.cy - o.cy) - b.len / 2;
    if (gap < back + 1) up = Math.max(up, roofOf(v.kind) + 2.5);
  }
  return { ...base, pos: [base.pos[0], up, base.pos[2]] as readonly [number, number, number] };
}

/** Góc nhìn thứ ba (sau lưng) / thứ nhất (mắt người lái) từ tư thế xe – dùng cả khi xe đang chạy. */
function followFrom(o: BodyPose, kind: VehicleKind, view: "ba" | "mot", look: number) {
  const h = o.heading + (look * Math.PI) / 180;
  const dir = { x: Math.cos(h), y: Math.sin(h) };
  const fwd = { x: Math.cos(o.heading), y: Math.sin(o.heading) };
  const left = { x: -fwd.y, y: fwd.x };
  const big = BIG_KINDS.includes(kind);
  if (view === "ba") {
    const back = o.small ? 6 : o.len / 2 + 6;
    const up = o.small ? 3 : big ? 6 : 4;
    const pos = [o.cx - dir.x * back, up, -(o.cy - dir.y * back)] as const;
    const target = [o.cx + dir.x * 6, 1, -(o.cy + dir.y * 6)] as const;
    return { pos, target, fov: 50 };
  }
  const ahead = o.small ? -0.15 : big ? o.len / 2 - 1.2 : 0.2;
  const side = o.small ? 0 : big ? 0.5 : 0.38;
  const eyeH = o.small ? 1.55 : big ? 2.4 : 1.2;
  const ex = o.cx + fwd.x * ahead + left.x * side;
  const ey = o.cy + fwd.y * ahead + left.y * side;
  const pos = [ex, eyeH, -ey] as const;
  const target = [ex + dir.x * 12, eyeH - 0.9, -(ey + dir.y * 12)] as const;
  return { pos, target, fov: 62 };
}

export function Cam({ pos, target, fov = 45 }: { pos: readonly [number, number, number]; target: readonly [number, number, number]; fov?: number }) {
  const { camera } = useThree();
  // chỉ đặt lại khi góc mặc định ĐỔI THẬT (đèn đổi màu dựng lại cảnh – không được kéo camera người dùng đang xem về chỗ cũ)
  const key = [...pos, ...target, fov].map((n) => n.toFixed(2)).join(",");
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.fov = fov;
    cam.near = 0.1;
    cam.updateProjectionMatrix();
    camera.position.set(pos[0], pos[1], pos[2]);
    camera.lookAt(target[0], target[1], target[2]);
  }, [camera, key]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

const DOT: Record<string, string> = { xanh: "bg-safe", vang: "bg-primary", do: "bg-danger" };
const AXIS_NAME: Record<Axis, string> = { bn: "Bắc – Nam", dt: "Đông – Tây" };

/**
 * Lăn chuột / bàn di trong khung cảnh 3D chỉ để phóng to – thu nhỏ: chặn trang cuộn theo (khung đứng yên). Gắn listener
 * không thụ động vì React gắn onWheel thụ động, không preventDefault được. Cả lúc góc nhìn thứ nhất (điều khiển camera tắt).
 */
export function useNoPageWheel(ref: React.RefObject<HTMLElement | null>, key?: unknown, media?: string) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // media: chỉ chặn khi màn hình khớp (vd. màn rộng chia cột) – màn nhỏ xếp dọc vẫn cuộn trang được
    const mq = media ? window.matchMedia(media) : null;
    const stop = (e: WheelEvent) => {
      if (!mq || mq.matches) e.preventDefault();
    };
    el.addEventListener("wheel", stop, { passive: false });
    return () => el.removeEventListener("wheel", stop);
  }, [ref, key, media]); // key: khung được dựng lại (đổi 3D ↔ sơ đồ) → gắn lại
}

export function YieldScene3D({
  scene,
  highlight,
  me = null,
  camView = "tren",
  look = 0,
  countdown,
  tags,
  run,
  className = "",
}: {
  scene: Scene;
  highlight?: string | null;
  /** Xe của bạn (góc nhìn thứ nhất / thứ ba bám theo xe này). */
  me?: string | null;
  camView?: CamView;
  /** Ngoái nhìn: độ, + trái, − phải. */
  look?: number;
  /** Đồng hồ đếm lùi của đèn (ngã tư có chu kỳ đèn). */
  countdown?: CycleState | null;
  /** Chữ trên bong bóng của từng xe (id → chữ); không có: chữ trong tên xe "(A)". */
  tags?: Readonly<Record<string, string>>;
  /** Đang cho xe chạy (động cơ "luật chạy được"): xe đặt theo đồng hồ `clock`, nhãn đổi màu khi xe đang dừng chờ. */
  run?: SimRun | null;
  className?: string;
}) {
  const tx = useTx("nhuongDuong");
  const g = useMemo(() => geoOf(scene.kind), [scene.kind]);
  const paths = useMemo(() => scene.vehicles.map((v) => ({ id: v.id, pts: pathOf(scene, v, g) })), [scene, g]);
  const signs = useMemo(() => signSpots(scene, g), [scene, g]);
  const [quay] = useState(isQuay);
  const focus = scene.vehicles.find((v) => v.id === highlight) ?? scene.vehicles[0];
  const meV = scene.vehicles.find((v) => v.id === me);
  const follow = camView !== "tren" && meV ? camView : null;
  const camRaw = useMemo(
    () => (follow && meV ? followPose(scene, g, meV, follow, look) : { ...camPose(scene, g, focus, quay), fov: 45 }),
    [scene, g, focus, quay, follow, meV, look],
  );
  const root = useRef<HTMLDivElement>(null);
  useNoPageWheel(root);
  const camKey = [...camRaw.pos, ...camRaw.target].map((n) => n.toFixed(2)).join(",");
  const cam = useMemo(() => camRaw, [camKey]); // eslint-disable-line react-hooks/exhaustive-deps
  const moving = run && run.result.status !== "khong-chay" ? run : null;
  const trackOf = (id: string) => moving?.result.tracks.find((x) => x.id === id);
  // xe đang dừng chờ lúc này (nhãn vàng "… chờ")
  const holding = new Set(moving ? moving.result.holds.filter((h) => h.from <= moving.t && moving.t <= h.to + 0.15).map((h) => h.id) : []);
  const meTrack = me ? trackOf(me) : undefined;
  return (
    <div ref={root} className={`relative overscroll-contain ${className}`}>
      <SafeCanvas
        className="absolute inset-0"
        fov={45}
        allowShadows={false}
        label={tx("Cảnh 3D nút giao: các xe, biển báo, đèn tín hiệu và hướng đi")}
        fallback={<YieldDiagram scene={scene} highlight={highlight} className="h-full w-full" />}
      >
        <ToonSky fog={[90, 220]} />
        <ToonLights />
        <Cam pos={cam.pos} target={cam.target} fov={cam.fov} />
        <MapControls
          makeDefault
          enabled={follow !== "mot" && !(moving && follow)}
          target={cam.target as [number, number, number]}
          maxPolarAngle={1.45}
          minDistance={quay ? 10 : 4}
          zoomToCursor
          maxDistance={140}
          enableDamping
        />
        {scene.kind === "nga-tu" && <Lights scene={scene} />}
        {scene.kind === "nga-ba" && <NgaBaWorld />}
        {scene.kind === "vong-xuyen" && <RoundaboutWorld showSigns={!!scene.ringSigned} busStop={{ x: 200, y: 200 }} />}
        <Signs3D spots={signs} />
        <SignBillboards spots={signs} />
        {paths.map((p) => {
          const tr = trackOf(p.id);
          return (
            <Arrow
              key={p.id}
              pts={p.pts}
              dim={!!highlight && highlight !== p.id}
              run={moving && tr ? { track: tr, dt: moving.result.dt, clock: moving.clock } : undefined}
            />
          );
        })}
        {moving && follow && meV && meTrack && (
          <FollowCam track={meTrack} dt={moving.result.dt} clock={moving.clock} kind={meV.kind} view={follow} look={look} />
        )}
        {scene.vehicles.map((v) => {
          const tr = trackOf(v.id);
          return moving && tr ? (
            <MovingVehicle
              key={v.id}
              v={v}
              track={tr}
              dt={moving.result.dt}
              clock={moving.clock}
              firstPerson={follow === "mot" && v.id === me}
              tag={tags?.[v.id]}
              waiting={holding.has(v.id)}
              waitWord={tx("chờ")}
            />
          ) : (
            <VehicleView key={v.id} scene={scene} v={v} g={g} highlight={highlight === v.id} firstPerson={follow === "mot" && v.id === me} tag={tags?.[v.id]} />
          );
        })}
      </SafeCanvas>
      <ArrowLights scene={scene} className="pointer-events-none absolute bottom-2 left-2" />
      {countdown && (
        <div className="pointer-events-none absolute left-2 top-2 grid gap-1 text-[11px] font-extrabold sm:text-sm [@media(max-height:500px)]:text-[11px]">
          {(["bn", "dt"] as const).map((ax) => (
            <span
              key={ax}
              className="flex items-center gap-2 rounded-full bg-ink/85 px-2 py-0.5 text-white sm:px-3 sm:py-1 [@media(max-height:500px)]:px-2 [@media(max-height:500px)]:py-0.5"
            >
              <span className={`inline-block size-3 rounded-full ${DOT[countdown.light[ax]] ?? "bg-muted"}`} aria-hidden />
              {tx(AXIS_NAME[ax])}: {tx(countdown.light[ax] === "xanh" ? "xanh" : countdown.light[ax] === "vang" ? "vàng" : "đỏ")} · {countdown.left[ax]} s
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
