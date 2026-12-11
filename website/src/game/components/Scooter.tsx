// Xe đạp điện + bạn học sinh đội mũ bảo hiểm vàng. Gốc ở giữa xe trên mặt đất, quay mặt về -Z.
// Kích thước khớp các điểm mẫu tầm nhìn ở drive/rider.ts (RIDER_LOCAL) – sửa hình thì sửa cả hai: bánh tâm ±0,62 m bán
// kính 0,28 m, ghi đông rộng 0,62 m cao 1,18 m, yên cao 0,77 m, đỉnh mũ cỡ gốc 1,87 m.
// Người lái có tay hai đoạn (vai → khuỷu → bàn tay nắm đúng hai đầu tay lái) và chân đặt lên sàn để chân: các khớp tính
// ngược từ vị trí tay lái / sàn xe theo RIDER_SCALE nên thu nhỏ người bao nhiêu tay vẫn chạm tay lái.

import { useEffect, useLayoutEffect, useMemo, useRef, type Ref } from "react";
import * as THREE from "three";
import { RIDER_PIVOT, RIDER_SCALE } from "../drive/rider";

type V3 = [number, number, number];

interface Props {
  position?: V3;
  rotationY?: number;
  bodyColor?: string;
  helmetColor?: string;
  /**
   * Vẽ "nhìn xuyên": một màu đỏ trong suốt, không bị vật khác che (cho thấy xe đang nằm ở đâu sau táp-lô, thân xe).
   * Kèm `layer` để chỉ camera chính thấy (camera gương không thấy).
   */
  ghost?: boolean;
  /** Lớp three.js cho mọi khối của xe (mặc định 0). */
  layer?: number;
  groupRef?: Ref<THREE.Group>;
}

const GHOST = new THREE.MeshBasicMaterial({ color: "#E5383B", transparent: true, opacity: 0.5, depthTest: false, depthWrite: false });

/** Điểm trên xe (toạ độ thật) → toạ độ cỡ gốc trong nhóm người (đã thu nhỏ quanh RIDER_PIVOT). */
function toBase([x, y, z]: V3): V3 {
  const [px, py, pz] = RIDER_PIVOT;
  return [px + (x - px) / RIDER_SCALE, py + (y - py) / RIDER_SCALE, pz + (z - pz) / RIDER_SCALE];
}

/** Hai đầu tay lái (chỗ bàn tay nắm) và chỗ đặt bàn chân trên sàn – toạ độ thật của xe. */
const GRIP: V3 = [0.27, 1.18, -0.58];
const FOOT: V3 = [0.12, 0.44, -0.16];
const GRIP_B = toBase(GRIP);
const FOOT_B = toBase(FOOT);

const _a = new THREE.Vector3();
const _b = new THREE.Vector3();
const UP = new THREE.Vector3(0, 1, 0);

/** Đoạn chi (bắp tay, cẳng tay, đùi, cẳng chân): khối trụ bo đầu nối hai khớp a → b. */
function Limb({ a, b, r, material }: { a: V3; b: V3; r: number; material: THREE.Material }) {
  const pose = useMemo(() => {
    _a.set(...a);
    _b.set(...b);
    const len = _a.distanceTo(_b);
    const mid: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    const q = new THREE.Quaternion().setFromUnitVectors(UP, _b.sub(_a).normalize());
    return { len, mid, q };
    // a, b thường là mảng mới mỗi lần vẽ – so theo giá trị
  }, [a.join(), b.join()]);
  return (
    <mesh position={pose.mid} quaternion={pose.q} material={material} castShadow>
      <capsuleGeometry args={[r, Math.max(0.01, pose.len - r), 3, 8]} />
    </mesh>
  );
}

/** Khớp tay/chân một bên (s = −1 trái, +1 phải), toạ độ cỡ gốc. */
function joints(s: number) {
  const shoulder: V3 = [0.19 * s, 1.44, 0.12];
  const hand: V3 = [GRIP_B[0] * s, GRIP_B[1], GRIP_B[2]];
  // khuỷu tay hơi chĩa ra ngoài, thấp xuống – tay cong tự nhiên chứ không duỗi thẳng đơ
  const elbow: V3 = [(shoulder[0] + hand[0]) / 2 + 0.07 * s, (shoulder[1] + hand[1]) / 2 - 0.08, (shoulder[2] + hand[2]) / 2 + 0.02];
  const hip: V3 = [0.1 * s, 0.88, 0.2];
  const foot: V3 = [FOOT_B[0] * s, FOOT_B[1] + 0.06, FOOT_B[2]];
  const knee: V3 = [0.13 * s, 1.0, -0.2];
  return { shoulder, elbow, hand, hip, knee, foot };
}
const SIDES = [-1, 1].map((s) => ({ s, ...joints(s) }));

export function Scooter({ position = [0, 0, 0], rotationY = 0, bodyColor = "#21A0C9", helmetColor = "#FFC20E", ghost = false, layer, groupRef }: Props) {
  const m = useMemo(() => {
    if (ghost) {
      return {
        body: GHOST,
        dark: GHOST,
        tyre: GHOST,
        rim: GHOST,
        shirt: GHOST,
        pants: GHOST,
        skin: GHOST,
        shoe: GHOST,
        helmet: GHOST,
        bag: GHOST,
        light: GHOST,
        tail: GHOST,
        mirror: GHOST,
      };
    }
    const std = (color: string) => new THREE.MeshLambertMaterial({ color });
    return {
      body: std(bodyColor),
      dark: std("#2B3140"),
      tyre: std("#1B1D22"),
      rim: std("#C3C9D3"),
      shirt: std("#FFFFFF"),
      pants: std("#24407A"),
      skin: std("#F2C49B"),
      shoe: std("#3A3F4B"),
      helmet: std(helmetColor),
      bag: std("#3A86FF"),
      light: new THREE.MeshLambertMaterial({ color: "#FFFDF2", emissive: "#FFF6D5", emissiveIntensity: 0.8 }),
      tail: new THREE.MeshLambertMaterial({ color: "#E5383B", emissive: "#B3141A", emissiveIntensity: 0.5 }),
      mirror: std("#9FB4C8"),
    };
  }, [bodyColor, helmetColor, ghost]);
  useEffect(
    () => () => {
      if (ghost) return;
      for (const mat of new Set(Object.values(m))) mat.dispose();
    },
    [m, ghost],
  );

  // Lớp three.js xét theo từng vật (không thừa kế) → đặt cho cả cây con
  const own = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    own.current?.traverse((o) => {
      o.layers.set(layer ?? 0);
      if (ghost) o.renderOrder = 20;
    });
  }, [layer, ghost]);

  return (
    <group position={position} rotation={[0, rotationY, 0]} ref={groupRef}>
      <group ref={own}>
        {/* Bánh xe: lốp tròn + vành đúc màu bạc + trục */}
        {[-0.62, 0.62].map((z) => (
          <group key={z} position={[0, 0.28, z]}>
            <mesh rotation={[0, Math.PI / 2, 0]} material={m.tyre} castShadow>
              <torusGeometry args={[0.225, 0.055, 8, 22]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={m.rim}>
              <cylinderGeometry args={[0.175, 0.175, 0.05, 16]} />
            </mesh>
            <mesh rotation={[0, 0, Math.PI / 2]} material={m.dark}>
              <cylinderGeometry args={[0.06, 0.06, 0.13, 10]} />
            </mesh>
          </group>
        ))}
        {/* Chắn bùn trước / sau ôm theo bánh */}
        <mesh position={[0, 0.28, -0.62]} rotation={[0, Math.PI / 2, 0]} material={m.body}>
          <torusGeometry args={[0.32, 0.05, 6, 14, Math.PI * 0.55]} />
        </mesh>
        <mesh position={[0, 0.28, 0.62]} rotation={[0, -Math.PI / 2, 0]} material={m.body}>
          <torusGeometry args={[0.32, 0.05, 6, 14, Math.PI * 0.5]} />
        </mesh>
        {/* Phuộc trước: hai ống từ trục bánh lên cổ xe */}
        {[-0.07, 0.07].map((x) => (
          <mesh key={x} position={[x, 0.44, -0.6]} rotation={[0.2, 0, 0]} material={m.dark}>
            <cylinderGeometry args={[0.025, 0.025, 0.34, 8]} />
          </mesh>
        ))}
        {/* Mặt nạ trước (yếm xe) + đèn pha */}
        <mesh position={[0, 0.84, -0.55]} rotation={[0.18, 0, 0]} material={m.body} castShadow>
          <boxGeometry args={[0.34, 0.6, 0.1]} />
        </mesh>
        <mesh position={[0, 0.96, -0.62]} rotation={[Math.PI / 2 + 0.18, 0, 0]} material={m.light}>
          <cylinderGeometry args={[0.075, 0.075, 0.05, 14]} />
        </mesh>
        {/* Cổ lái + ghi đông + tay nắm + đồng hồ */}
        <mesh position={[0, 1.14, -0.56]} rotation={[0.18, 0, 0]} material={m.dark}>
          <cylinderGeometry args={[0.035, 0.035, 0.12, 8]} />
        </mesh>
        <mesh position={[0, 1.18, -0.6]} rotation={[0, 0, Math.PI / 2]} material={m.dark}>
          <cylinderGeometry args={[0.022, 0.022, 0.62, 8]} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[0.27 * s, 1.18, -0.6]} rotation={[0, 0, Math.PI / 2]} material={m.tyre}>
            <cylinderGeometry args={[0.032, 0.032, 0.11, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 1.21, -0.6]} material={m.body}>
          <boxGeometry args={[0.3, 0.07, 0.12]} />
        </mesh>
        {/* Gương chiếu hậu hai bên */}
        {[-1, 1].map((s) => (
          <group key={s}>
            <mesh position={[0.21 * s, 1.25, -0.6]} rotation={[0, 0, -0.5 * s]} material={m.dark}>
              <cylinderGeometry args={[0.01, 0.01, 0.14, 6]} />
            </mesh>
            <mesh position={[0.25 * s, 1.31, -0.6]} rotation={[Math.PI / 2, 0, 0]} scale={[1.3, 1, 1]} material={m.mirror}>
              <cylinderGeometry args={[0.04, 0.04, 0.02, 12]} />
            </mesh>
          </group>
        ))}
        {/* Sàn để chân thấp giữa hai bánh */}
        <mesh position={[0, 0.4, -0.15]} material={m.dark} castShadow>
          <boxGeometry args={[0.34, 0.06, 0.52]} />
        </mesh>
        <mesh position={[0, 0.33, -0.15]} material={m.body}>
          <boxGeometry args={[0.3, 0.1, 0.56]} />
        </mesh>
        {/* Thân sau (chứa pin) + yên + đèn hậu + baga */}
        <mesh position={[0, 0.56, 0.3]} material={m.body} castShadow>
          <boxGeometry args={[0.34, 0.3, 0.62]} />
        </mesh>
        <mesh position={[0, 0.52, 0.0]} rotation={[0.6, 0, 0]} material={m.body}>
          <boxGeometry args={[0.32, 0.22, 0.22]} />
        </mesh>
        <mesh position={[0, 0.74, 0.25]} material={m.dark}>
          <boxGeometry args={[0.28, 0.07, 0.56]} />
        </mesh>
        <mesh position={[0, 0.62, 0.62]} material={m.tail}>
          <boxGeometry args={[0.2, 0.07, 0.04]} />
        </mesh>
        <mesh position={[0, 0.74, 0.6]} material={m.rim}>
          <boxGeometry args={[0.22, 0.025, 0.16]} />
        </mesh>

        {/* Người lái: vẽ ở cỡ gốc (đỉnh mũ 1,87 m) rồi thu nhỏ đều quanh điểm ngồi theo RIDER_SCALE (drive/rider.ts) – đỉnh
            mũ đúng chiều cao "học sinh đi xe đạp / xe đạp điện" của bảng thông số vùng mù */}
        <group position={RIDER_PIVOT as V3} scale={RIDER_SCALE}>
          <group position={[-RIDER_PIVOT[0], -RIDER_PIVOT[1], -RIDER_PIVOT[2]]}>
            {/* Hông + thân trên hơi nghiêng về trước */}
            <mesh position={[0, 0.9, 0.2]} material={m.pants}>
              <boxGeometry args={[0.32, 0.16, 0.26]} />
            </mesh>
            <Limb a={[0, 0.95, 0.2]} b={[0, 1.42, 0.13]} r={0.16} material={m.shirt} />
            {/* Cổ áo đồng phục */}
            <mesh position={[0, 1.5, 0.12]} material={m.skin}>
              <cylinderGeometry args={[0.055, 0.06, 0.08, 8]} />
            </mesh>
            {/* Cặp sách sau lưng + quai */}
            <mesh position={[0, 1.26, 0.4]} material={m.bag} castShadow>
              <boxGeometry args={[0.3, 0.36, 0.14]} />
            </mesh>
            {SIDES.map(({ s, shoulder, elbow, hand, hip, knee, foot }) => (
              <group key={s}>
                {/* quai cặp vắt qua vai */}
                <mesh position={[0.1 * s, 1.36, 0.27]} rotation={[0.3, 0, 0]} material={m.bag}>
                  <boxGeometry args={[0.05, 0.22, 0.03]} />
                </mesh>
                {/* tay: vai (tròn) → bắp tay (tay áo trắng) → cẳng tay (da) → bàn tay nắm tay lái */}
                <mesh position={shoulder} material={m.shirt}>
                  <sphereGeometry args={[0.07, 10, 8]} />
                </mesh>
                <Limb a={shoulder} b={elbow} r={0.058} material={m.shirt} />
                <Limb a={elbow} b={hand} r={0.045} material={m.skin} />
                <mesh position={hand} material={m.skin}>
                  <sphereGeometry args={[0.055, 10, 8]} />
                </mesh>
                {/* chân: đùi → đầu gối → cẳng chân → giày đặt trên sàn xe */}
                <Limb a={hip} b={knee} r={0.075} material={m.pants} />
                <Limb a={knee} b={foot} r={0.06} material={m.pants} />
                <mesh position={[foot[0], foot[1] - 0.03, foot[2] - 0.06]} material={m.shoe}>
                  <boxGeometry args={[0.1, 0.07, 0.22]} />
                </mesh>
              </group>
            ))}
            {/* Đầu + mũ bảo hiểm nửa đầu + lưỡi trai + quai cài dưới cằm */}
            <mesh position={[0, 1.65, 0.11]} material={m.skin}>
              <sphereGeometry args={[0.13, 14, 12]} />
            </mesh>
            {/* hai tai lộ ra dưới vành mũ */}
            {[-1, 1].map((s) => (
              <mesh key={s} position={[0.132 * s, 1.645, 0.125]} scale={[0.55, 1, 0.8]} material={m.skin}>
                <sphereGeometry args={[0.048, 8, 6]} />
              </mesh>
            ))}
            {/* mắt nhìn về phía trước */}
            {[-0.045, 0.045].map((x) => (
              <mesh key={x} position={[x, 1.66, -0.012]} material={m.tyre}>
                <sphereGeometry args={[0.017, 6, 5]} />
              </mesh>
            ))}
            <mesh position={[0, 1.7, 0.12]} material={m.helmet} castShadow>
              <sphereGeometry args={[0.17, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
            </mesh>
            <mesh position={[0, 1.7, 0.12]} rotation={[-Math.PI / 2, 0, 0]} material={m.dark}>
              <torusGeometry args={[0.168, 0.012, 6, 24]} />
            </mesh>
            <mesh position={[0, 1.7, 0.0]} rotation={[-0.3, 0, 0]} material={m.helmet}>
              <boxGeometry args={[0.24, 0.025, 0.12]} />
            </mesh>
            <mesh position={[0, 1.7, 0.1]} rotation={[0.25, 0, Math.PI]} material={m.dark}>
              <torusGeometry args={[0.152, 0.014, 6, 20, Math.PI]} />
            </mesh>
            <mesh position={[0, 1.553, 0.065]} material={m.dark}>
              <boxGeometry args={[0.05, 0.03, 0.03]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}
