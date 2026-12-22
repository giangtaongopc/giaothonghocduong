// Mô hình 3D các loại xe phổ thông (chuyên đề "Nhận biết các loại xe"): đơn vị mét, X về phía trước xe, Y lên trên, bánh chạm
// đất y = 0. Chất liệu thật (sơn bóng, kính, crôm, cao su). Đèn ưu tiên nhấp nháy đúng màu theo Luật 36 Điều 27 khoản 3
// (đỏ; xanh và đỏ). Chữ trên thân xe vẽ bằng canvas. Hình dạng MINH HOẠ – không theo kiểu xe thật nào.
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/webgl";
import { BB, Chrome as BikeChrome, Crankset, Chain, DiscZ, Paint as BikePaint, Pipe, R as BR, RimSpokes, Saddle, Seg, Tyre } from "@/explode/cityBike";
import { CITY_BIKE } from "@/explode/cityBike";
import type { PriorityLight } from "@/content/roadVehicles";

type V2 = [number, number];
type V3 = [number, number, number];

// ── Vật liệu ─────────────────────────────────────────────────────────────────────────────────────────────────
export const Paint = ({ color }: { color: string }) => (
  <meshPhysicalMaterial color={color} roughness={0.3} metalness={0.15} clearcoat={1} clearcoatRoughness={0.06} />
);
const Glass = () => <meshPhysicalMaterial color="#1B2733" roughness={0.05} metalness={0.2} clearcoat={1} />;
const Chrome = () => <meshStandardMaterial color="#D9DDE2" roughness={0.18} metalness={1} />;
const Rubber = () => <meshStandardMaterial color="#1A1C1F" roughness={0.9} />;
const Dark = () => <meshStandardMaterial color="#26282C" roughness={0.6} />;
const Lamp = ({ color, glow = 0.4 }: { color: string; glow?: number }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={glow} roughness={0.2} />
);

/** Khối ép đùn từ mặt cắt dọc (x, y), bề rộng w theo Z, bo cạnh. */
function Profile({ pts, w, bevel = 0.05, z = 0, children }: { pts: V2[]; w: number; bevel?: number; z?: number; children: ReactNode }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
    const g = new THREE.ExtrudeGeometry(s, {
      depth: w - 2 * bevel,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 4,
      curveSegments: 12,
    });
    g.translate(0, 0, -(w - 2 * bevel) / 2 + z);
    g.computeVertexNormals();
    return g;
  }, [pts, w, bevel, z]);
  return <mesh geometry={geo}>{children}</mesh>;
}

/** Bánh ô tô: lốp, mâm, ốc. Trục theo Z. Mâm/ốc lệch hẳn khỏi mặt lốp (không sát 2 mm) để nhìn xa không nhấp nháy (z-fighting) như bánh đang quay. */
function CarWheel({ x, r, z, w = 0.24 }: { x: number; r: number; z: number; w?: number }) {
  return (
    <group position={[x, r, z]} rotation={[Math.PI / 2, 0, 0]}>
      <mesh>
        <cylinderGeometry args={[r, r, w, 32]} />
        <Rubber />
      </mesh>
      <mesh position={[0, z > 0 ? w / 2 + 0.012 : -w / 2 - 0.012, 0]}>
        <cylinderGeometry args={[r * 0.62, r * 0.62, 0.01, 24]} />
        <Chrome />
      </mesh>
      <mesh position={[0, z > 0 ? w / 2 + 0.03 : -w / 2 - 0.03, 0]}>
        <cylinderGeometry args={[r * 0.18, r * 0.18, 0.02, 12]} />
        <meshStandardMaterial color="#8E949C" metalness={0.9} roughness={0.3} />
      </mesh>
    </group>
  );
}

function Wheels({ xs, r, track, w }: { xs: number[]; r: number; track: number; w?: number }) {
  return <>{xs.flatMap((x) => [<CarWheel key={`${x}+`} x={x} r={r} z={track / 2} w={w} />, <CarWheel key={`${x}-`} x={x} r={r} z={-track / 2} w={w} />])}</>;
}

/** Tấm chữ dán hai bên thân xe (canvas). */
function SideText({
  text,
  at,
  size,
  color = "#1E3A8A",
  bg = "rgba(0,0,0,0)",
  rotY = 0,
}: {
  text: string;
  at: V3;
  size: V2;
  color?: string;
  bg?: string;
  rotY?: number;
}) {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 512;
    cv.height = Math.round((512 * size[1]) / size[0]);
    const c = cv.getContext("2d")!;
    c.fillStyle = bg;
    c.fillRect(0, 0, cv.width, cv.height);
    c.fillStyle = color;
    c.font = `bold ${Math.round(cv.height * 0.72)}px Arial, sans-serif`;
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(text, cv.width / 2, cv.height / 2 + 2);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text, size, color, bg]);
  useEffect(() => () => tex.dispose(), [tex]);
  return (
    <mesh position={at} rotation={[0, rotY, 0]}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={tex} transparent roughness={0.5} />
    </mesh>
  );
}

/** Chữ hai bên xe (bên trái +Z, bên phải −Z – lật để đọc xuôi). */
function BothSides({ text, x, y, z, size, color, bg }: { text: string; x: number; y: number; z: number; size: V2; color?: string; bg?: string }) {
  return (
    <>
      <SideText text={text} at={[x, y, z]} size={size} color={color} bg={bg} />
      <SideText text={text} at={[x, y, -z]} size={size} color={color} bg={bg} rotY={Math.PI} />
    </>
  );
}

/** Dải màu dọc thân xe. */
function Stripe({ x0, x1, y, h, z, color }: { x0: number; x1: number; y: number; h: number; z: number; color: string }) {
  return (
    <>
      {[z, -z].map((zz) => (
        <mesh key={zz} position={[(x0 + x1) / 2, y, zz]} rotation={[0, zz < 0 ? Math.PI : 0, 0]}>
          <planeGeometry args={[x1 - x0, h]} />
          <meshStandardMaterial color={color} roughness={0.4} />
        </mesh>
      ))}
    </>
  );
}

/** Dàn đèn ưu tiên trên nóc: "do" – hai nửa đỏ; "xanh-do" – nửa xanh, nửa đỏ; nhấp nháy luân phiên. */
export function LightBar({ at, w = 1.1, kind }: { at: V3; w?: number; kind: PriorityLight }) {
  const [steady] = useState(prefersReducedMotion);
  const a = useRef<THREE.MeshStandardMaterial>(null);
  const b = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    const on = steady || Math.floor(clock.elapsedTime * 3) % 2 === 0;
    if (a.current) a.current.emissiveIntensity = on ? 2.4 : 0.15;
    if (b.current) b.current.emissiveIntensity = steady || !on ? 2.4 : 0.15;
  });
  const left = kind === "xanh-do" ? "#1E6FF0" : "#FF2A2A";
  return (
    <group position={at}>
      <RoundedBox args={[0.32, 0.06, w + 0.06]} radius={0.02}>
        <Dark />
      </RoundedBox>
      <RoundedBox args={[0.26, 0.12, w / 2 - 0.02]} radius={0.04} position={[0, 0.08, w / 4]}>
        <meshStandardMaterial ref={a} color={left} emissive={left} emissiveIntensity={2} roughness={0.2} transparent opacity={0.92} />
      </RoundedBox>
      <RoundedBox args={[0.26, 0.12, w / 2 - 0.02]} radius={0.04} position={[0, 0.08, -w / 4]}>
        <meshStandardMaterial ref={b} color="#FF2A2A" emissive="#FF2A2A" emissiveIntensity={2} roughness={0.2} transparent opacity={0.92} />
      </RoundedBox>
    </group>
  );
}

function Lights({ front, rear, y, z }: { front: number; rear: number; y: number; z: number }) {
  return (
    <>
      {[z, -z].map((zz) => (
        <group key={zz}>
          <RoundedBox args={[0.06, 0.12, 0.3]} radius={0.02} position={[front, y, zz]}>
            <Lamp color="#FFF6D5" />
          </RoundedBox>
          <RoundedBox args={[0.06, 0.12, 0.26]} radius={0.02} position={[rear, y, zz]}>
            <Lamp color="#E5383B" glow={0.6} />
          </RoundedBox>
        </group>
      ))}
    </>
  );
}

// ── Xe con ───────────────────────────────────────────────────────────────────────────────────────────────────
const SEDAN_BODY: V2[] = [
  [-2.25, 0.32],
  [2.22, 0.32],
  [2.3, 0.62],
  [2.18, 0.86],
  [0.95, 1.0],
  [-1.55, 1.04],
  [-2.22, 0.96],
  [-2.3, 0.62],
];
const SEDAN_GLASS: V2[] = [
  [-1.55, 1.0],
  [0.95, 1.0],
  [0.3, 1.44],
  [-1.08, 1.46],
];
export function Sedan({ color = "#C9CED6", police }: { color?: string; police?: PriorityLight }) {
  return (
    <group>
      <Profile pts={SEDAN_BODY} w={1.8} bevel={0.08}>
        <Paint color={color} />
      </Profile>
      <Profile pts={SEDAN_GLASS} w={1.6} bevel={0.06}>
        <Glass />
      </Profile>
      <Profile
        pts={[
          [-1.12, 1.42],
          [0.33, 1.42],
          [0.28, 1.48],
          [-1.08, 1.5],
        ]}
        w={1.62}
        bevel={0.04}
      >
        <Paint color={color} />
      </Profile>
      {[-0.35, 0.33].map((x) => (
        <RoundedBox key={x} args={[0.08, 0.42, 1.63]} radius={0.02} position={[x, 1.22, 0]}>
          <Paint color={color} />
        </RoundedBox>
      ))}
      <Wheels xs={[1.38, -1.4]} r={0.33} track={1.56} />
      <Lights front={2.27} rear={-2.28} y={0.72} z={0.6} />
      {police && (
        <>
          <Stripe x0={-2.1} x1={2.05} y={0.68} h={0.16} z={0.91} color="#1E4FB3" />
          <BothSides text="CÔNG AN" x={-0.1} y={0.86} z={0.912} size={[1.3, 0.2]} color="#B42318" />
          <LightBar at={[-0.4, 1.53, 0]} w={1.0} kind={police} />
        </>
      )}
    </group>
  );
}

// ── Xe cứu thương (xe van cao) ───────────────────────────────────────────────────────────────────────────────
export function Ambulance() {
  return (
    <group>
      <Profile
        pts={[
          [-2.6, 0.34],
          [2.45, 0.34],
          [2.55, 0.75],
          [2.42, 1.02],
          [1.75, 1.2],
          [1.2, 2.2],
          [-2.6, 2.3],
        ]}
        w={1.95}
        bevel={0.08}
      >
        <Paint color="#F6F7F8" />
      </Profile>
      <Profile
        pts={[
          [1.7, 1.24],
          [1.98, 1.24],
          [1.35, 2.1],
          [1.22, 2.1],
        ]}
        w={1.8}
        bevel={0.03}
      >
        <Glass />
      </Profile>
      {[0.99, -0.99].map((z) => (
        <RoundedBox key={z} args={[0.6, 0.42, 0.02]} radius={0.02} position={[0.75, 1.62, z]}>
          <Glass />
        </RoundedBox>
      ))}
      <Stripe x0={-2.5} x1={2.3} y={0.95} h={0.18} z={0.985} color="#D62828" />
      <BothSides text="CẤP CỨU" x={-0.7} y={1.45} z={0.986} size={[1.8, 0.36]} color="#D62828" />
      <SideText text="+" at={[-2.62, 1.5, 0]} size={[0.6, 0.6]} color="#D62828" rotY={-Math.PI / 2} />
      <Wheels xs={[1.65, -1.75]} r={0.34} track={1.68} w={0.26} />
      <Lights front={2.52} rear={-2.63} y={0.82} z={0.7} />
      <LightBar at={[0.9, 2.33, 0]} w={1.2} kind="do" />
    </group>
  );
}

/** Xe van chở hàng (dài 5,2 m): cùng thân với xe cứu thương nhưng trơn – không chữ, không đèn ưu tiên (Thoát Điểm Mù: xe giao hàng đỗ). */
export function Van({ color = "#F6F7F8" }: { color?: string }) {
  return (
    <group>
      <Profile
        pts={[
          [-2.6, 0.34],
          [2.45, 0.34],
          [2.55, 0.75],
          [2.42, 1.02],
          [1.75, 1.2],
          [1.2, 2.2],
          [-2.6, 2.3],
        ]}
        w={1.95}
        bevel={0.08}
      >
        <Paint color={color} />
      </Profile>
      <Profile
        pts={[
          [1.7, 1.24],
          [1.98, 1.24],
          [1.35, 2.1],
          [1.22, 2.1],
        ]}
        w={1.8}
        bevel={0.03}
      >
        <Glass />
      </Profile>
      {[0.99, -0.99].map((z) => (
        <RoundedBox key={z} args={[0.6, 0.42, 0.02]} radius={0.02} position={[0.75, 1.62, z]}>
          <Glass />
        </RoundedBox>
      ))}
      <Wheels xs={[1.65, -1.75]} r={0.34} track={1.68} w={0.26} />
      <Lights front={2.52} rear={-2.63} y={0.82} z={0.7} />
    </group>
  );
}

// ── Xe tải cabin trước (dùng cho xe chữa cháy, xe quân sự) ──────────────────────────────────────────────────
function Cab({ color, x = 2.0 }: { color: string; x?: number }) {
  return (
    <group position={[x, 0, 0]}>
      <Profile
        pts={[
          [-0.9, 0.55],
          [0.95, 0.55],
          [1.0, 1.1],
          [0.88, 2.3],
          [-0.9, 2.4],
        ]}
        w={2.2}
        bevel={0.08}
      >
        <Paint color={color} />
      </Profile>
      <Profile
        pts={[
          [0.7, 1.55],
          [0.97, 1.55],
          [0.9, 2.2],
          [0.66, 2.2],
        ]}
        w={2.05}
        bevel={0.02}
      >
        <Glass />
      </Profile>
      {[1.105, -1.105].map((z) => (
        <RoundedBox key={z} args={[0.7, 0.55, 0.02]} radius={0.02} position={[0.2, 1.85, z]}>
          <Glass />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.1, 0.32, 1.6]} radius={0.03} position={[1.0, 0.85, 0]}>
        <meshStandardMaterial color="#3A3D42" metalness={0.6} roughness={0.4} />
      </RoundedBox>
      {[0.85, -0.85].map((z) => (
        <RoundedBox key={z} args={[0.06, 0.16, 0.28]} radius={0.02} position={[1.0, 1.15, z]}>
          <Lamp color="#FFF6D5" />
        </RoundedBox>
      ))}
    </group>
  );
}

export function FireTruck() {
  return (
    <group>
      <Cab color="#C1121F" x={2.4} />
      <RoundedBox args={[4.6, 1.85, 2.3]} radius={0.08} position={[-0.75, 1.5, 0]}>
        <Paint color="#C1121F" />
      </RoundedBox>
      {/* cửa khoang thiết bị */}
      {[-2.4, -1.4, -0.4, 0.6].map((x) =>
        [1.16, -1.16].map((z) => (
          <RoundedBox key={`${x}${z}`} args={[0.86, 1.15, 0.02]} radius={0.02} position={[x, 1.45, z]}>
            <meshStandardMaterial color="#B9BEC5" metalness={0.8} roughness={0.35} />
          </RoundedBox>
        )),
      )}
      <Stripe x0={-3.0} x1={3.35} y={0.72} h={0.14} z={1.17} color="#F2F2F2" />
      <BothSides text="CỨU HOẢ" x={2.35} y={1.25} z={1.112} size={[1.2, 0.26]} color="#FFFFFF" />
      {/* thang trên nóc */}
      {[0.32, -0.32].map((z) => (
        <Seg key={z} a={[-2.9, 2.6, z]} b={[1.4, 2.75, z]} r={0.04}>
          <Chrome />
        </Seg>
      ))}
      {Array.from({ length: 13 }, (_, i) => -2.8 + i * 0.34).map((x) => (
        <Seg key={x} a={[x, 2.6 + (x + 2.9) * 0.035, 0.32]} b={[x, 2.6 + (x + 2.9) * 0.035, -0.32]} r={0.025}>
          <Chrome />
        </Seg>
      ))}
      <Wheels xs={[2.6, -1.5, -2.6]} r={0.5} track={1.95} w={0.32} />
      <LightBar at={[2.45, 2.48, 0]} w={1.5} kind="do" />
      <RoundedBox args={[0.06, 0.14, 0.24]} radius={0.02} position={[-3.06, 0.9, 0.85]}>
        <Lamp color="#E5383B" glow={0.6} />
      </RoundedBox>
    </group>
  );
}

export function MilitaryTruck() {
  // mui bạt: vòm bán elip theo mặt cắt ngang (Y–Z), ép dài theo X
  const tarp = useMemo(() => {
    const sh = new THREE.Shape();
    sh.moveTo(-1.15, 0);
    for (let k = 0; k <= 24; k++) {
      const a = Math.PI - (k / 24) * Math.PI;
      sh.lineTo(1.15 * Math.cos(a), 1.05 * Math.sin(a));
    }
    sh.lineTo(1.15, 0);
    const g = new THREE.ExtrudeGeometry(sh, { depth: 4.1, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 });
    g.rotateY(-Math.PI / 2);
    g.translate(2.05, 0, 0);
    return g;
  }, []);
  return (
    <group>
      <Cab color="#4B5D3A" x={2.3} />
      <RoundedBox args={[4.2, 0.6, 2.3]} radius={0.05} position={[-0.75, 1.1, 0]}>
        <Paint color="#3F4F31" />
      </RoundedBox>
      <mesh geometry={tarp} position={[-0.75, 1.4, 0]}>
        <meshStandardMaterial color="#56663F" roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <Wheels xs={[2.5, -1.4, -2.4]} r={0.52} track={1.95} w={0.36} />
      <LightBar at={[2.3, 2.48, 0]} w={1.2} kind="xanh-do" />
    </group>
  );
}

// ── Xe hai bánh tay ga (xe gắn máy 50 cm³, xe máy điện) ────────────────────────────────────────────────────
export function Scooter({ color, electric, small }: { color: string; electric?: boolean; small?: boolean }) {
  const r = small ? 0.24 : 0.27;
  const k = small ? 0.9 : 1;
  return (
    <group scale={[k, k, k]}>
      {[0.68, -0.62].map((x) => (
        <group key={x} position={[x, r, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <mesh>
            <torusGeometry args={[r - 0.05, 0.055, 14, 40]} />
            <Rubber />
          </mesh>
          <mesh>
            <cylinderGeometry args={[r - 0.09, r - 0.09, 0.08, 24]} />
            <meshStandardMaterial color="#B9BEC5" metalness={0.9} roughness={0.3} />
          </mesh>
        </group>
      ))}
      {/* thân xe: yếm trước, sàn để chân, thân sau */}
      <Profile
        pts={[
          [0.62, 0.62],
          [0.78, 0.66],
          [0.66, 1.18],
          [0.5, 1.22],
          [0.38, 0.6],
          [-0.12, 0.42],
          [-0.3, 0.46],
          [-0.42, 0.85],
          [-0.92, 0.9],
          [-0.98, 0.62],
          [-0.6, 0.36],
          [0.28, 0.32],
        ]}
        w={0.42}
        bevel={0.06}
      >
        <Paint color={color} />
      </Profile>
      <RoundedBox args={[0.62, 0.1, 0.3]} radius={0.04} position={[-0.6, 0.97, 0]}>
        <meshStandardMaterial color="#1F2023" roughness={0.6} />
      </RoundedBox>
      <Seg a={[0.55, 1.15, 0]} b={[0.68, 0.32, 0]} r={0.03}>
        <Chrome />
      </Seg>
      <Seg a={[0.5, 1.28, 0.32]} b={[0.5, 1.28, -0.32]} r={0.022}>
        <Chrome />
      </Seg>
      {[0.32, -0.32].map((z) => (
        <Seg key={z} a={[0.5, 1.28, z]} b={[0.42, 1.28, z * 1.12]} r={0.03}>
          <Dark />
        </Seg>
      ))}
      <RoundedBox args={[0.06, 0.1, 0.18]} radius={0.02} position={[0.74, 1.05, 0]}>
        <Lamp color="#FFF6D5" />
      </RoundedBox>
      <RoundedBox args={[0.04, 0.06, 0.16]} radius={0.015} position={[-0.98, 0.82, 0]}>
        <Lamp color="#E5383B" glow={0.6} />
      </RoundedBox>
      {electric ? (
        // động cơ điện ở may-ơ bánh sau, không có ống xả
        <mesh position={[-0.62, r, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.14, 0.14, 0.16, 24]} />
          <meshStandardMaterial color="#555B66" metalness={0.8} roughness={0.35} />
        </mesh>
      ) : (
        <>
          <RoundedBox args={[0.42, 0.18, 0.16]} radius={0.04} position={[-0.42, 0.34, -0.1]}>
            <meshStandardMaterial color="#8E949C" metalness={0.7} roughness={0.4} />
          </RoundedBox>
          <Seg a={[-0.3, 0.3, -0.2]} b={[-0.95, 0.42, -0.2]} r={0.045}>
            <Chrome />
          </Seg>
        </>
      )}
    </group>
  );
}

// ── Xe đạp, xe đạp điện, xích lô (dựng theo đơn vị của mô hình xe đạp – thu về mét) ─────────────────────────
const BIKE_SCALE = 0.5;
export function Bicycle() {
  return (
    <group scale={BIKE_SCALE}>
      {CITY_BIKE.map((p) => (
        <group key={p.id}>{p.node}</group>
      ))}
    </group>
  );
}

export function EBike() {
  return (
    <group scale={BIKE_SCALE}>
      {CITY_BIKE.filter((p) => p.id !== "gio").map((p) => (
        <group key={p.id}>{p.node}</group>
      ))}
      {/* ắc quy dưới ba-ga + động cơ trợ lực ở may-ơ sau */}
      <RoundedBox args={[0.7, 0.2, 0.22]} radius={0.04} position={[-0.95, 1.3, 0]}>
        <meshPhysicalMaterial color="#1E3A8A" roughness={0.3} clearcoat={1} />
      </RoundedBox>
      <DiscZ at={[-1.05, BR, 0]} r={0.17} h={0.2}>
        <meshStandardMaterial color="#555B66" metalness={0.8} roughness={0.35} />
      </DiscZ>
    </group>
  );
}

export function Cyclo() {
  // ghế khách phía trước giữa hai bánh, người đạp ngồi trên yên phía sau
  const FX = 1.2;
  return (
    <group scale={BIKE_SCALE}>
      {[0.62, -0.62].map((z) => (
        <group key={z}>
          <Tyre at={[FX, BR * 0.8, z]} />
          <RimSpokes at={[FX, BR * 0.8, z]} reflector={false} />
        </group>
      ))}
      <Tyre at={[-1.5, BR, 0]} />
      <RimSpokes at={[-1.5, BR, 0]} reflector={false} />
      {/* ghế khách + mui */}
      <RoundedBox args={[0.9, 0.18, 1.15]} radius={0.06} position={[FX - 0.05, 1.25, 0]}>
        <meshStandardMaterial color="#B42318" roughness={0.6} />
      </RoundedBox>
      <RoundedBox args={[0.16, 0.8, 1.15]} radius={0.06} position={[FX - 0.48, 1.65, 0]}>
        <meshStandardMaterial color="#B42318" roughness={0.6} />
      </RoundedBox>
      <Pipe
        pts={[
          [FX - 0.55, 2.05, 0.6],
          [FX - 0.2, 2.45, 0.6],
          [FX + 0.35, 2.3, 0.6],
        ]}
        r={0.02}
      >
        <BikeChrome />
      </Pipe>
      <Seg a={[FX, BR * 0.8, 0.62]} b={[FX, BR * 0.8, -0.62]} r={0.035}>
        <BikePaint color="#2E4A86" />
      </Seg>
      <Seg a={[FX - 0.3, 1.15, 0]} b={[FX, BR * 0.8, 0]} r={0.04}>
        <BikePaint color="#2E4A86" />
      </Seg>
      {/* khung nối ra bánh sau, yên người đạp */}
      <Pipe
        pts={[
          [FX - 0.45, 1.2, 0],
          [0.2, 1.0, 0],
          [BB[0] - 0.4, BB[1] + 0.1, 0],
          [-1.5, BR, 0],
        ]}
        r={0.045}
      >
        <BikePaint color="#2E4A86" />
      </Pipe>
      <Seg a={[BB[0] - 0.4, BB[1] + 0.1, 0]} b={[-0.75, 1.75, 0]} r={0.04}>
        <BikePaint color="#2E4A86" />
      </Seg>
      <Seg a={[-0.75, 1.75, 0]} b={[-1.5, BR, 0]} r={0.025}>
        <BikePaint color="#2E4A86" />
      </Seg>
      <group position={[-0.25, 0.05, 0]}>
        <Saddle />
      </group>
      <group position={[-0.4, 0.1, 0]}>
        <Crankset />
      </group>
      <group position={[-0.4, 0.1, 0]}>
        <Chain />
      </group>
      {/* tay lái người đạp: sau lưng ghế khách */}
      <Seg a={[FX - 0.6, 2.1, 0.5]} b={[FX - 0.6, 2.1, -0.5]} r={0.025}>
        <BikeChrome />
      </Seg>
    </group>
  );
}

// ── Xe CSGT dẫn đường: mô tô trắng + đèn xanh đỏ ─────────────────────────────────────────────────────────────
export function PoliceMoto({ children }: { children: ReactNode }) {
  return (
    <group>
      {children}
      <LightBar at={[-0.75, 1.15, 0]} w={0.45} kind="xanh-do" />
    </group>
  );
}
