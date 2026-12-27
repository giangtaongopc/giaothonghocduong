// Đường nông thôn (nhóm 19): máy gặt đập liên hợp, máy kéo + rơ-moóc, trâu bò, nón lá + roi của người chăn, đống rơm, cánh tay giơ xin đường.
// Hình minh hoạ, không theo hãng máy nào. Khung chung: đầu xe về +X, gốc ở tâm sát mặt đất.
import { useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneObject } from "@/diemMu/scene/types";

type V3 = [number, number, number];
type Den = readonly [THREE.Material, THREE.Material, THREE.Material, THREE.Material];
function Hop({ p, s, mau, r = [0, 0, 0] }: { p: V3; s: V3; mau: string; r?: V3 }) {
  return (
    <mesh position={p} rotation={r}>
      <boxGeometry args={s} />
      <meshLambertMaterial color={mau} />
    </mesh>
  );
}
function Tru({ p, r, d, mau, n = 16, truc = "z" }: { p: V3; r: number; d: number; mau: string; n?: number; truc?: "x" | "y" | "z" }) {
  return (
    <mesh position={p} rotation={truc === "z" ? [Math.PI / 2, 0, 0] : truc === "x" ? [0, 0, Math.PI / 2] : [0, 0, 0]}>
      <cylinderGeometry args={[r, r, d, n]} />
      <meshLambertMaterial color={mau} />
    </mesh>
  );
}
const SAM = "#2B3140";
const LOP = "#1B1E24";
const XAM = "#ADB5BD";

/** Đèn báo rẽ hai bên (vật liệu dùng chung với đèn của xe: [trái, phải]). */
function DenBen({ x, y, ngang, den }: { x: number; y: number; ngang: number; den: Den }) {
  return (
    <>
      {([-1, 1] as const).map((b) => (
        <group key={b} position={[x, y, b * ngang]}>
          <mesh material={b < 0 ? den[0] : den[1]}>
            <boxGeometry args={[0.16, 0.16, 0.16]} />
          </mesh>
          <mesh material={b < 0 ? den[2] : den[3]}>
            <sphereGeometry args={[0.3, 10, 8]} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Máy gặt 6 × 3 × 3,4 m: giàn cắt + guồng gạt quay ở đầu, ca-bin, thùng lúa, hai dải xích. */
export function MayGat({ L, W, H, mau, den, layT }: { L: number; W: number; H: number; mau: string; den: Den; layT: () => number }) {
  const guong = useRef<THREE.Group>(null);
  useFrame(() => {
    if (guong.current) guong.current.rotation.z = -layT() * 1.6;
  });
  return (
    <group scale={[L / 6, H / 3.4, W / 3]}>
      {/* giàn cắt: máng, răng cắt, vách hai đầu */}
      <Hop p={[2.3, 0.42, 0]} s={[0.12, 0.62, 2.9]} mau={mau} />
      <Hop p={[2.62, 0.16, 0]} s={[0.66, 0.1, 2.9]} mau={XAM} />
      {Array.from({ length: 13 }, (_, k) => (
        <Hop key={k} p={[2.96, 0.15, -1.35 + k * 0.225]} s={[0.1, 0.05, 0.08]} mau="#6C757D" />
      ))}
      {[-1.46, 1.46].map((z) => (
        <Hop key={z} p={[2.6, 0.42, z]} s={[0.76, 0.62, 0.07]} mau="#C92A2A" />
      ))}
      <Tru p={[2.5, 0.38, 0]} r={0.16} d={2.7} mau="#FFC20E" />
      <group ref={guong} position={[2.62, 0.95, 0]}>
        {[0, 1, 2, 3, 4].map((k) => (
          <group key={k} rotation={[0, 0, (k * Math.PI * 2) / 5]}>
            <Hop p={[0.4, 0, 0]} s={[0.05, 0.05, 2.7]} mau="#FFC20E" />
            {[-1.3, 0, 1.3].map((z) => (
              <Hop key={z} p={[0.2, 0, z]} s={[0.42, 0.035, 0.035]} mau="#868E96" />
            ))}
          </group>
        ))}
        <Tru p={[0, 0, 0]} r={0.05} d={2.75} mau={SAM} n={8} />
      </group>
      {[-1.42, 1.42].map((z) => (
        <Hop key={z} p={[2.15, 1.05, z]} s={[1.1, 0.07, 0.07]} r={[0, 0, -0.18]} mau="#868E96" />
      ))}
      {/* họng cuốn lúa lên thân máy */}
      <Hop p={[1.75, 0.85, -0.35]} s={[1.3, 0.42, 0.75]} r={[0, 0, -0.5]} mau="#C92A2A" />
      {/* xích */}
      {[-0.95, 0.95].map((z) => (
        <group key={z} position={[-0.5, 0, z]}>
          <Hop p={[0, 0.42, 0]} s={[2.7, 0.74, 0.5]} mau={LOP} />
          {[-1.35, 1.35].map((x) => (
            <Tru key={x} p={[x, 0.42, 0]} r={0.37} d={0.5} mau={LOP} />
          ))}
          {[-1.1, -0.55, 0, 0.55, 1.1].map((x) => (
            <Tru key={x} p={[x, 0.34, 0]} r={0.19} d={0.54} mau="#6C757D" n={10} />
          ))}
        </group>
      ))}
      {/* thân máy đập, thùng lúa, cửa xả rơm */}
      <Hop p={[-0.9, 1.45, 0]} s={[3.7, 1.15, 2.3]} mau={mau} />
      <Hop p={[-0.9, 1.35, 0]} s={[3.72, 0.16, 2.34]} mau="#F8F9FA" />
      <Hop p={[-1.1, 2.3, 0.25]} s={[1.9, 0.75, 1.7]} mau="#E9ECEF" />
      <Hop p={[-1.1, 2.7, 0.25]} s={[1.7, 0.08, 1.5]} mau="#E3B341" />
      <Hop p={[-2.65, 1.25, 0]} s={[0.7, 1.0, 1.9]} mau="#C92A2A" />
      <Hop p={[-2.98, 0.95, 0]} s={[0.06, 0.6, 1.6]} mau={SAM} />
      <Tru p={[-2, 2.6, -0.85]} r={0.07} d={1.1} mau="#495057" n={8} truc="y" />
      {/* ống xả lúa gập dọc thân */}
      <Tru p={[-1.4, 2.85, 1.2]} r={0.13} d={3} mau="#FFC20E" truc="x" />
      {/* ca-bin bên trái người lái */}
      <Hop p={[0.95, 1.55, -0.55]} s={[1.2, 0.5, 1.2]} mau={mau} />
      <Hop p={[0.95, 2.4, -0.55]} s={[1.12, 1.25, 1.12]} mau="#7FA3BF" />
      {[-1.1, 0.0].flatMap((z) => [0.4, 1.5].map((x) => <Hop key={`${x}${z}`} p={[x, 2.4, z]} s={[0.08, 1.3, 0.08]} mau={mau} />))}
      <Hop p={[0.95, 3.1, -0.55]} s={[1.45, 0.14, 1.4]} mau="#F8F9FA" />
      <Hop p={[1.0, 1.95, 0.5]} s={[0.9, 0.06, 0.8]} mau={SAM} />
      {[-0.95, -0.2].map((z) => (
        <Hop key={z} p={[1.66, 2.98, z]} s={[0.1, 0.12, 0.24]} mau="#FFF3BF" />
      ))}
      <DenBen x={1.55} y={1.85} ngang={1.22} den={den} />
      <DenBen x={-2.95} y={1.65} ngang={1} den={den} />
    </group>
  );
}

function BanhLon({ x, z, r, d }: { x: number; z: number; r: number; d: number }) {
  return (
    <group position={[x, r, z]}>
      <Tru p={[0, 0, 0]} r={r} d={d} mau={LOP} n={20} />
      {Array.from({ length: 12 }, (_, k) => {
        const a = (k * Math.PI) / 6;
        return <Hop key={k} p={[Math.cos(a) * r * 0.98, Math.sin(a) * r * 0.98, 0]} s={[0.09, 0.09, d * 1.02]} r={[0, 0, a]} mau="#31363F" />;
      })}
      <Tru p={[0, 0, 0]} r={r * 0.52} d={d + 0.04} mau="#F2C037" />
      <Tru p={[0, 0, 0]} r={r * 0.16} d={d + 0.1} mau={SAM} n={8} />
    </group>
  );
}

/** Máy kéo 3,4 × 1,8 × 2,3 m, có mái che, bánh sau to. */
export function MayKeo({ L, W, H, mau, den, anNguoi }: { L: number; W: number; H: number; mau: string; den: Den; anNguoi?: boolean }) {
  return (
    <group scale={[L / 3.4, H / 2.3, W / 1.8]}>
      {[-0.68, 0.68].map((z) => (
        <group key={z}>
          <BanhLon x={-0.95} z={z} r={0.72} d={0.42} />
          <BanhLon x={1.15} z={z * 0.95} r={0.42} d={0.28} />
          <Hop p={[-0.95, 1.5, z]} s={[1.25, 0.08, 0.46]} mau={mau} />
          <Hop p={[-0.36, 1.36, z]} s={[0.4, 0.07, 0.46]} r={[0, 0, -0.8]} mau={mau} />
        </group>
      ))}
      <Hop p={[0.25, 0.72, 0]} s={[2.6, 0.36, 0.5]} mau={SAM} />
      <Hop p={[0.95, 1.14, 0]} s={[1.4, 0.58, 0.68]} mau={mau} />
      <Hop p={[0.95, 1.44, 0]} s={[1.36, 0.06, 0.6]} mau="#F8F9FA" />
      <Hop p={[1.66, 1.12, 0]} s={[0.05, 0.46, 0.56]} mau={SAM} />
      {[-0.2, 0.2].map((z) => (
        <Hop key={z} p={[1.69, 1.24, z]} s={[0.05, 0.13, 0.16]} mau="#FFF3BF" />
      ))}
      <Tru p={[0.75, 1.75, 0.22]} r={0.04} d={0.7} mau="#495057" n={8} truc="y" />
      {/* sàn, ghế, vô lăng, khung mái */}
      <Hop p={[-0.35, 0.98, 0]} s={[1.1, 0.08, 0.9]} mau={SAM} />
      <Hop p={[-0.8, 1.2, 0]} s={[0.42, 0.12, 0.44]} mau={LOP} />
      <Hop p={[-1, 1.42, 0]} s={[0.1, 0.4, 0.44]} mau={LOP} />
      <mesh position={[-0.05, 1.52, 0]} rotation={[0, Math.PI / 2, 0.5]}>
        <torusGeometry args={[0.17, 0.02, 6, 16]} />
        <meshLambertMaterial color={LOP} />
      </mesh>
      {[-0.42, 0.42].flatMap((z) => [-1.15, 0.12].map((x) => <Hop key={`${x}${z}`} p={[x, 1.75, z]} s={[0.05, 1.05, 0.05]} mau={SAM} />))}
      <Hop p={[-0.5, 2.27, 0]} s={[1.55, 0.07, 1.15]} mau="#F8F9FA" />
      {!anNguoi && (
        <group position={[-0.72, 1.26, 0]}>
          {[-0.1, 0.1].map((z) => (
            <group key={z}>
              <Hop p={[0.22, 0.05, z]} s={[0.46, 0.14, 0.14]} mau="#33415C" />
              <Hop p={[0.45, -0.16, z]} s={[0.13, 0.4, 0.13]} mau="#33415C" />
              <Hop p={[0.34, 0.36, z * 2]} s={[0.48, 0.09, 0.09]} r={[0, 0, -0.25]} mau="#6BA3C8" />
            </group>
          ))}
          <mesh position={[0, 0.32, 0]}>
            <capsuleGeometry args={[0.17, 0.28, 4, 10]} />
            <meshLambertMaterial color="#6BA3C8" />
          </mesh>
          <mesh position={[0.02, 0.68, 0]}>
            <sphereGeometry args={[0.13, 12, 10]} />
            <meshLambertMaterial color="#E8B98F" />
          </mesh>
          <NonLa y={0.74} />
        </group>
      )}
      <DenBen x={0.35} y={1.5} ngang={0.44} den={den} />
      <DenBen x={-1.55} y={1.5} ngang={0.68} den={den} />
    </group>
  );
}

/** Rơ-moóc nông nghiệp chở lúa: gốc ở chốt nối, thùng hở phía sau thanh kéo, trục cách chốt 2,4 m. */
export function RoMoocLua({ L, W, H }: { L: number; W: number; H: number }) {
  const dau = 0.8;
  const dai = L - dau;
  const x = -dau - dai / 2;
  return (
    <group>
      {[-1, 1].map((b) => (
        <Hop key={b} p={[-0.45, 0.56, b * 0.2]} s={[1, 0.08, 0.08]} r={[0, b * 0.42, 0]} mau={SAM} />
      ))}
      <Hop p={[x, 0.66, 0]} s={[dai, 0.12, W * 0.94]} mau={SAM} />
      <Hop p={[x, 0.74, 0]} s={[dai, 0.06, W]} mau="#8D6E63" />
      {[-1, 1].map((b) => (
        <group key={b}>
          <Hop p={[x, 1.02, b * (W / 2 - 0.03)]} s={[dai, 0.52, 0.06]} mau="#3B82A0" />
          {[-0.42, 0, 0.42].map((k) => (
            <Hop key={k} p={[x + k * dai, 1.02, b * (W / 2)]} s={[0.07, 0.56, 0.07]} mau="#2C6379" />
          ))}
          <BanhLon x={-2.4} z={b * (W / 2 - 0.12)} r={0.4} d={0.24} />
          <Hop p={[-L - 0.01, 0.86, b * (W / 2 - 0.2)]} s={[0.05, 0.14, 0.2]} mau="#C92A2A" />
        </group>
      ))}
      {[-dau - 0.03, -L + 0.03].map((k) => (
        <Hop key={k} p={[k, 1.02, 0]} s={[0.06, 0.52, W - 0.06]} mau="#3B82A0" />
      ))}
      {/* bao lúa */}
      {[0, 1, 2, 3].flatMap((i) =>
        [-1, 0, 1].map((j) => (
          <mesh key={`${i}${j}`} position={[-dau - 0.48 - i * ((dai - 0.9) / 3), H - 0.18 + ((i + j) % 2 ? 0.04 : 0), j * 0.56]} scale={[0.4, 0.2, 0.27]}>
            <sphereGeometry args={[1, 10, 8]} />
            <meshLambertMaterial color={(i + j) % 2 ? "#E9DCC0" : "#D9C79E"} />
          </mesh>
        )),
      )}
    </group>
  );
}

/** Bò ta 2,3 × 0,8 × 1,45 m, chân bước theo quãng đường đi. `buoc` trả [pha bước, độ vung 0..1]. */
export function Bo({ L, W, H, mau, buoc }: { L: number; W: number; H: number; mau: string; buoc: () => [number, number] }) {
  const chan = useRef<(THREE.Group | null)[]>([]);
  const dau = useRef<THREE.Group>(null);
  useFrame(() => {
    const [pha, k] = buoc();
    chan.current.forEach((c, i) => {
      if (c) c.rotation.z = 0.42 * k * Math.sin(pha + [0, Math.PI, Math.PI, 0][i]);
    });
    if (dau.current) dau.current.rotation.z = 0.06 * Math.sin(pha * 0.5) - 0.05;
  });
  return (
    <group scale={[L / 2.3, H / 1.45, W / 0.8]}>
      <mesh position={[-0.12, 0.98, 0]} rotation={[0, 0, Math.PI / 2]} scale={[1.12, 1, 0.92]}>
        <capsuleGeometry args={[0.31, 0.86, 6, 14]} />
        <meshLambertMaterial color={mau} />
      </mesh>
      <mesh position={[-0.12, 0.8, 0]} scale={[0.6, 0.2, 0.24]}>
        <sphereGeometry args={[1, 12, 8]} />
        <meshLambertMaterial color="#EBD5B8" />
      </mesh>
      {/* u vai */}
      <mesh position={[0.36, 1.3, 0]} scale={[0.22, 0.14, 0.14]}>
        <sphereGeometry args={[1, 10, 8]} />
        <meshLambertMaterial color={mau} />
      </mesh>
      {(
        [
          [0.38, -0.18],
          [0.38, 0.18],
          [-0.6, -0.18],
          [-0.6, 0.18],
        ] as const
      ).map(([x, z], i) => (
        <group
          key={i}
          position={[x, 0.74, z]}
          ref={(e) => {
            chan.current[i] = e;
          }}
        >
          <Tru p={[0, -0.18, 0]} r={0.085} d={0.42} mau={mau} n={8} truc="y" />
          <Tru p={[0, -0.5, 0]} r={0.055} d={0.34} mau="#EBD5B8" n={8} truc="y" />
          <Hop p={[0.02, -0.7, 0]} s={[0.15, 0.08, 0.13]} mau={SAM} />
        </group>
      ))}
      <group ref={dau} position={[0.5, 1.12, 0]}>
        <mesh position={[0.2, 0.08, 0]} rotation={[0, 0, -1.05]}>
          <capsuleGeometry args={[0.15, 0.3, 4, 10]} />
          <meshLambertMaterial color={mau} />
        </mesh>
        <mesh position={[0.46, 0.14, 0]} rotation={[0, 0, -2.2]}>
          <capsuleGeometry args={[0.12, 0.24, 4, 10]} />
          <meshLambertMaterial color={mau} />
        </mesh>
        <mesh position={[0.6, 0.02, 0]} scale={[0.1, 0.1, 0.11]}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshLambertMaterial color="#EBD5B8" />
        </mesh>
        {[-1, 1].map((b) => (
          <group key={b}>
            <mesh position={[0.4, 0.38, b * 0.12]} rotation={[b * 0.5, 0, -0.25]}>
              <coneGeometry args={[0.035, 0.24, 8]} />
              <meshLambertMaterial color="#F1E6D0" />
            </mesh>
            <mesh position={[0.34, 0.22, b * 0.2]} scale={[0.06, 0.04, 0.12]}>
              <sphereGeometry args={[1, 8, 6]} />
              <meshLambertMaterial color={mau} />
            </mesh>
            <mesh position={[0.52, 0.19, b * 0.1]}>
              <sphereGeometry args={[0.022, 6, 6]} />
              <meshLambertMaterial color={LOP} />
            </mesh>
          </group>
        ))}
      </group>
      <group position={[-0.88, 1.12, 0]} rotation={[0, 0, -0.2]}>
        <Tru p={[0, -0.24, 0]} r={0.025} d={0.52} mau={mau} n={6} truc="y" />
        <mesh position={[0, -0.54, 0]} scale={[0.05, 0.11, 0.05]}>
          <sphereGeometry args={[1, 8, 6]} />
          <meshLambertMaterial color={SAM} />
        </mesh>
      </group>
    </group>
  );
}

export function NonLa({ y }: { y: number }) {
  return (
    <mesh position={[0, y, 0]}>
      <coneGeometry args={[0.27, 0.2, 18]} />
      <meshLambertMaterial color="#EAD9A6" />
    </mesh>
  );
}

/** Đồ của người chăn (đặt trong khung người cao 1,6 m, mặt hướng +X): nón lá, roi tre. */
export function DoNguoiChan() {
  return (
    <group>
      <NonLa y={1.6} />
      <Tru p={[0.2, 1.05, 0.28]} r={0.018} d={1.5} mau="#A67C3D" n={6} truc="y" />
    </group>
  );
}

/** Cánh tay giơ cao xin đường (khung người cao 1,6 m, mặt hướng +X), chỉ hiện trong khoảng `luc`. */
export function TayGio({ luc, layT, mau }: { luc: [number, number]; layT: () => number; mau: string }) {
  const g = useRef<THREE.Group>(null) as RefObject<THREE.Group>;
  useFrame(() => {
    const t = layT();
    if (g.current) g.current.visible = t >= luc[0] && t <= luc[1];
  });
  return (
    <group ref={g} visible={false} position={[0.04, 1.24, -0.24]} rotation={[-0.18, 0, 0]}>
      <mesh position={[0, 0.27, 0]}>
        <capsuleGeometry args={[0.055, 0.42, 3, 8]} />
        <meshLambertMaterial color={mau} />
      </mesh>
      <mesh position={[0, 0.58, 0]}>
        <sphereGeometry args={[0.065, 8, 6]} />
        <meshLambertMaterial color="#E8B98F" />
      </mesh>
    </group>
  );
}

/** Hàng cây bụi rậm liền nhau dọc trục x: các tán tròn gối lên nhau, kín từ gốc tới đỉnh. */
export function HangCay({ o, i }: { o: SceneObject; i: number }) {
  const n = Math.max(2, Math.round(o.l / Math.max(1, o.w * 0.85)));
  const b = o.l / n;
  return (
    <group position={[o.x, 0, -o.y]}>
      {Array.from({ length: n }, (_, k) => {
        const cao = o.h * [1, 0.9, 0.96][(k + i) % 3];
        return (
          <mesh key={k} position={[-o.l / 2 + b * (k + 0.5), cao * 0.46, (k % 2 ? 0.06 : -0.06) * o.w]} scale={[b * 0.74, cao * 0.54, o.w * 0.54]}>
            <icosahedronGeometry args={[1, 1]} />
            <meshLambertMaterial color={["#3E8E41", "#4C9F45", "#357A38"][(i + k) % 3]} flatShading />
          </mesh>
        );
      })}
    </group>
  );
}

/** Đống rơm tròn quanh cọc, đỉnh nhọn. */
export function DongRom({ o }: { o: SceneObject }) {
  const r = o.l / 2;
  return (
    <group position={[o.x, 0, -o.y]}>
      <mesh position={[0, o.h * 0.3, 0]}>
        <cylinderGeometry args={[r, r * 0.86, o.h * 0.6, 14]} />
        <meshLambertMaterial color="#DDB65A" />
      </mesh>
      <mesh position={[0, o.h * 0.78, 0]}>
        <coneGeometry args={[r * 1.08, o.h * 0.44, 14]} />
        <meshLambertMaterial color="#E8C772" />
      </mesh>
      <Tru p={[0, o.h * 0.6, 0]} r={0.05} d={o.h * 1.2} mau="#7A5230" n={6} truc="y" />
    </group>
  );
}
