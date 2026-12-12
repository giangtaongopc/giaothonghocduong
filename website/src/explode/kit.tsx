// Bộ công cụ "bóc tách 3D" dùng chung (xe đạp, xe đạp điện, xe máy): vật liệu hoạt hình nhiều bậc màu + viền nét, ống nối
// hai điểm, bánh xe, và mô hình bóc tách theo danh sách bộ phận (mỗi bộ phận bay ra theo vectơ riêng, có nhãn + đường chỉ dẫn).
import { useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, Line, OrbitControls, Outlines, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { focusState, useFocusFade } from "./focus";

export const INK = "#3B3340";
export type V3 = [number, number, number];

/** Bậc màu cho vật liệu hoạt hình (3 bậc sáng – tối) – dùng chung một texture. */
let gradientTex: THREE.DataTexture | null = null;
export function toonGradient(): THREE.DataTexture {
  if (!gradientTex) {
    gradientTex = new THREE.DataTexture(new Uint8Array([110, 190, 255]), 3, 1, THREE.RedFormat);
    gradientTex.minFilter = THREE.NearestFilter;
    gradientTex.magFilter = THREE.NearestFilter;
    gradientTex.generateMipmaps = false;
    gradientTex.needsUpdate = true;
  }
  return gradientTex;
}

export function Toon({ color, opacity }: { color: string; opacity?: number }) {
  return <meshToonMaterial color={color} gradientMap={toonGradient()} transparent={opacity !== undefined} opacity={opacity ?? 1} />;
}

/** Ống tròn nối hai điểm (khung xe, càng, tay lái…). */
export function Tube({ a, b, r, color, outline = true }: { a: V3; b: V3; r: number; color: string; outline?: boolean }) {
  const { pos, quat, len } = useMemo(() => {
    const va = new THREE.Vector3(...a);
    const vb = new THREE.Vector3(...b);
    const d = vb.clone().sub(va);
    return {
      pos: va.clone().add(vb).multiplyScalar(0.5),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 16]} />
      <Toon color={color} />
      {outline && <Outlines thickness={0.012} color={INK} />}
    </mesh>
  );
}

/** Bánh xe trong mặt phẳng XY: lốp, vành, nan hoa (hoặc mâm đúc), moay-ơ. */
export function Wheel({
  at,
  r,
  tyre = 0.07,
  spokes = 14,
  cast = false,
  rim = "#C9CED6",
}: {
  at: V3;
  r: number;
  tyre?: number;
  spokes?: number;
  cast?: boolean;
  rim?: string;
}) {
  return (
    <group position={at}>
      <mesh>
        <torusGeometry args={[r - tyre, tyre, 14, 48]} />
        <Toon color="#2B2B2B" />
        <Outlines thickness={0.012} color={INK} />
      </mesh>
      <mesh>
        <torusGeometry args={[r - tyre * 2.1, tyre * 0.35, 8, 48]} />
        <Toon color={rim} />
      </mesh>
      {cast
        ? Array.from({ length: 5 }, (_, i) => {
            const t = (i / 5) * Math.PI * 2;
            const e = r - tyre * 2.2;
            return <Tube key={i} a={[0, 0, 0]} b={[Math.cos(t) * e, Math.sin(t) * e, 0]} r={tyre * 0.45} color={rim} outline={false} />;
          })
        : Array.from({ length: spokes }, (_, i) => {
            const t = (i / spokes) * Math.PI * 2;
            const e = r - tyre * 2.2;
            return <Tube key={i} a={[0, 0, 0]} b={[Math.cos(t) * e, Math.sin(t) * e, 0]} r={0.008} color="#9AA1AB" outline={false} />;
          })}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[r * 0.12, r * 0.12, 0.16, 20]} />
        <Toon color="#9AA1AB" />
      </mesh>
    </group>
  );
}

export interface ExplodePart {
  id: string;
  name: string;
  /** Vectơ dịch chuyển khi bóc tách hẳn. */
  off: V3;
  /** Điểm trên bộ phận để nối đường chỉ dẫn (toạ độ khi chưa bóc tách). */
  anchor: V3;
  /** Vị trí nhãn (toạ độ thế giới, khi đã bóc tách). */
  label: V3;
  node: ReactNode;
}

function PartGroup({
  part,
  explode,
  picked,
  onPick,
}: {
  part: ExplodePart;
  explode: { current: number };
  picked: string | null;
  onPick: (id: string) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  // chọn một bộ phận → các bộ phận khác mờ đi, bộ phận này sáng nhấp nháy
  useFocusFade(ref, focusState(part.id, picked));
  useFrame(() => ref.current?.position.set(part.off[0] * explode.current, part.off[1] * explode.current, part.off[2] * explode.current));
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        onPick(part.id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => (document.body.style.cursor = "")}
    >
      {part.node}
      {picked === part.id && (
        <mesh position={part.anchor}>
          <sphereGeometry args={[0.09, 16, 12]} />
          <meshBasicMaterial color="#FFC20E" />
        </mesh>
      )}
    </group>
  );
}

export function ExplodeModel({
  parts,
  exploded,
  picked,
  onPick,
}: {
  parts: readonly ExplodePart[];
  exploded: boolean;
  picked: string | null;
  /** null = bỏ chọn (bấm ra chỗ trống). */
  onPick: (id: string | null) => void;
}) {
  const explode = useRef(0);
  useFrame((_, dt) => {
    explode.current = THREE.MathUtils.damp(explode.current, exploded ? 1 : 0, 4.5, dt);
  });
  return (
    <group onPointerMissed={() => onPick(null)}>
      {parts.map((p) => (
        <PartGroup key={p.id} part={p} explode={explode} picked={picked} onPick={onPick} />
      ))}
      {exploded &&
        parts.map((p) => {
          const a: V3 = [p.anchor[0] + p.off[0], p.anchor[1] + p.off[1], p.anchor[2] + p.off[2]];
          return (
            <group key={`l-${p.id}`}>
              <Line points={[a, p.label]} color={INK} lineWidth={1.4} dashed dashSize={0.1} gapSize={0.06} />
              <mesh position={a}>
                <sphereGeometry args={[0.05, 12, 8]} />
                <meshBasicMaterial color={INK} />
              </mesh>
              <Html position={p.label} center zIndexRange={[20, 0]}>
                <button
                  type="button"
                  onClick={() => onPick(p.id)}
                  className={`whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-xs font-bold shadow-card transition-opacity ${picked === p.id ? "border-ink bg-primary" : "border-ink/70 bg-white"} ${picked && picked !== p.id ? "opacity-40" : ""}`}
                >
                  {p.name}
                </button>
              </Html>
            </group>
          );
        })}
    </group>
  );
}

/** Máy quay tự lại gần khi xe đang ráp, lùi ra khi bóc tách (giữ hướng nhìn người dùng đang xoay). */
function CameraRig({ exploded, near, far, target }: { exploded: boolean; near: number; far: number; target: V3 }) {
  const { camera } = useThree();
  const left = useRef(0);
  const t = useMemo(() => new THREE.Vector3(...target), [target]);
  useEffect(() => {
    left.current = 1.2; // giây chuyển cảnh
  }, [exploded]);
  useFrame((_, dt) => {
    if (left.current <= 0) return;
    left.current -= dt;
    const dir = camera.position.clone().sub(t);
    const d = THREE.MathUtils.damp(dir.length(), exploded ? far : near, 4, dt);
    camera.position.copy(t).add(dir.setLength(d));
  });
  return null;
}

/** Máy quay bay tới góc nhìn chính diện khi bóc tách (các bộ phận dàn ngang), về góc ban đầu khi ráp. */
function CameraFly({ exploded, from, to, target }: { exploded: boolean; from: V3; to: V3; target: V3 }) {
  const left = useRef(0);
  const last = useRef(exploded);
  const a = useMemo(() => new THREE.Vector3(...from), [from]);
  const b = useMemo(() => new THREE.Vector3(...to), [to]);
  useFrame(({ camera }, dt) => {
    if (last.current !== exploded) {
      last.current = exploded;
      left.current = 1.4;
    }
    if (left.current <= 0) return;
    left.current -= dt;
    camera.position.lerp(exploded ? b : a, 1 - Math.exp(-4 * dt));
    camera.lookAt(target[0], exploded ? target[1] : target[1], target[2]);
  });
  return null;
}

export function ExplodeStage({
  camera,
  target,
  exploded,
  explodedCamera,
  realistic,
  night,
  children,
}: {
  camera: V3;
  target: V3;
  exploded: boolean;
  /** Góc nhìn khi bóc tách (có thì máy quay bay tới đó). */
  explodedCamera?: V3;
  /** Vật liệu thật (kim loại, sơn bóng): thêm ánh sáng phản chiếu + bóng đổ. */
  realistic?: boolean;
  /** Trời tối: tắt bớt ánh sáng, nền tối + mặt đường để thấy đèn xe chiếu. */
  night?: boolean;
  children: ReactNode;
}) {
  const k = night ? 0.2 : 1;
  const near = new THREE.Vector3(...camera).distanceTo(new THREE.Vector3(...target));
  return (
    <>
      <PerspectiveCamera makeDefault position={camera} fov={40} near={0.1} far={200} />
      <OrbitControls enablePan={false} minDistance={3} maxDistance={24} target={target} />
      {explodedCamera ? (
        <CameraFly exploded={exploded} from={camera} to={explodedCamera} target={target} />
      ) : (
        <CameraRig exploded={exploded} near={near} far={near * 1.5} target={target} />
      )}
      <ambientLight intensity={(realistic ? 0.35 : 0.8) * k} />
      <directionalLight position={[4, 8, 6]} intensity={(realistic ? 1.3 : 1.5) * k} />
      <directionalLight position={[-6, 3, -4]} intensity={0.4 * k} />
      {realistic && (
        <Environment key={night ? "dem" : "ngay"} resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3 * k} position={[0, 6, 3]} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={1.5 * k} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
          <Lightformer form="rect" intensity={1.2 * k} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
        </Environment>
      )}
      {night && (
        <>
          <color attach="background" args={["#0A0F1E"]} />
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.005, 0]}>
            <circleGeometry args={[14, 48]} />
            <meshStandardMaterial color="#3A3F48" roughness={0.9} />
          </mesh>
        </>
      )}
      {/* bóng tiếp đất chỉ vẽ ~1,5 giây đầu (vật đã đứng yên) – vẽ mỗi khung hình tốn gấp 3 lần sức máy, điện thoại khựng */}
      {realistic && !exploded && <ContactShadows frames={90} position={[0, 0, 0]} opacity={0.35} scale={9} blur={2.4} far={2} />}
      {children}
    </>
  );
}
