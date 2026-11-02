// Xe đạp mini (kiểu xe đạp đi học phổ biến) dựng 3D chất liệu thật: khung sơn bóng cong thấp, phuộc, ghi đông vểnh, giỏ lưới
// trước, ba-ga có đệm ngồi sau, chắn bùn, hộp che xích, chân chống, phản quang, chuông, đèn. Bánh xe tách được thành lốp,
// vành + nan hoa + may-ơ. Toạ độ: X về phía trước xe, Y lên trên, Z sang trái người lái (người xem ở +Z). Mặt đất y = 0.
// Hình dạng MINH HOẠ – không theo bản vẽ kỹ thuật. Bộ phận có căn cứ thì `basis` trỏ tới đoạn trích nguyên văn.
import { useMemo, type ReactNode } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { V3 } from "./kit";
import type { VehiclePart } from "./vehicles";

export const R = 0.66; // bán kính bánh (lốp ngoài)
export const REAR: V3 = [-1.05, R, 0];
export const FRONT: V3 = [1.05, R, 0];
export const BB: V3 = [-0.2, 0.54, 0]; // trục giữa (đùi đĩa)
const HB: V3 = [0.98, 1.42, 0]; // cổ phuộc dưới
const HT: V3 = [0.93, 1.66, 0]; // cổ phuộc trên
const ST: V3 = [-0.45, 1.45, 0]; // đầu ống yên
const PAINT = "#7FCFC4";

const v = (p: V3) => new THREE.Vector3(...p);
const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];

// ── Vật liệu ─────────────────────────────────────────────────────────────────────────────────────────────────
export const Paint = ({ color = PAINT }: { color?: string }) => (
  <meshPhysicalMaterial color={color} roughness={0.28} metalness={0.1} clearcoat={1} clearcoatRoughness={0.08} />
);
export const Chrome = () => <meshStandardMaterial color="#D9DDE2" roughness={0.18} metalness={1} />;
export const Steel = () => <meshStandardMaterial color="#8E949C" roughness={0.4} metalness={0.9} />;
export const Rubber = () => <meshStandardMaterial color="#1D1F22" roughness={0.9} />;
const Plastic = ({ color }: { color: string }) => <meshStandardMaterial color={color} roughness={0.45} />;

// ── Hình học ghép ────────────────────────────────────────────────────────────────────────────────────────────
/** Ống tròn nối a → b (dạng geometry để gộp). */
function segGeo(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 8): THREE.BufferGeometry {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g;
}
const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => (g.index ? g.toNonIndexed() : g)))!;

export function Pipe({ pts, r, children, closed = false }: { pts: V3[]; r: number; children: ReactNode; closed?: boolean }) {
  const geo = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(v), closed), Math.max(24, pts.length * 16), r, 14, closed),
    [pts, r, closed],
  );
  return <mesh geometry={geo}>{children}</mesh>;
}

export function Seg({ a, b, r, children }: { a: V3; b: V3; r: number; children: ReactNode }) {
  const geo = useMemo(() => segGeo(v(a), v(b), r, 16), [a, b, r]);
  return <mesh geometry={geo}>{children}</mesh>;
}

/** Đĩa / trụ tròn có trục theo Z (moay-ơ, đĩa xích, phản quang nan). */
export function DiscZ({ at, r, h, children }: { at: V3; r: number; h: number; children: ReactNode }) {
  return (
    <mesh position={at} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[r, r, h, 32]} />
      {children}
    </mesh>
  );
}

// ── Bánh xe: lốp / vành + nan hoa + may-ơ ───────────────────────────────────────────────────────────────────
export function Tyre({ at }: { at: V3 }) {
  return (
    <group position={at}>
      <mesh>
        <torusGeometry args={[R - 0.045, 0.045, 18, 120]} />
        <Rubber />
      </mesh>
      {/* gai lốp: vòng mảnh hai bên */}
      {[0.03, -0.03].map((z) => (
        <mesh key={z} position={[0, 0, z]}>
          <torusGeometry args={[R - 0.012, 0.006, 6, 120]} />
          <meshStandardMaterial color="#2A2C30" roughness={1} />
        </mesh>
      ))}
    </group>
  );
}

export function RimSpokes({ at, reflector = true }: { at: V3; reflector?: boolean }) {
  const spokes = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    const n = 36;
    const rr = R - 0.1;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      const side = i % 2 ? 1 : -1;
      const h = a + side * 0.42; // nan bắt chéo (tiếp tuyến)
      gs.push(
        segGeo(new THREE.Vector3(0.055 * Math.cos(h), 0.055 * Math.sin(h), side * 0.04), new THREE.Vector3(rr * Math.cos(a), rr * Math.sin(a), 0), 0.0045, 5),
      );
    }
    return merge(gs);
  }, []);
  return (
    <group position={at}>
      <mesh>
        <torusGeometry args={[R - 0.085, 0.02, 10, 120]} />
        <Chrome />
      </mesh>
      <mesh geometry={spokes}>
        <Steel />
      </mesh>
      {/* may-ơ */}
      <DiscZ at={[0, 0, 0]} r={0.05} h={0.12}>
        <Chrome />
      </DiscZ>
      {[0.045, -0.045].map((z) => (
        <DiscZ key={z} at={[0, 0, z]} r={0.065} h={0.012}>
          <Steel />
        </DiscZ>
      ))}
      {/* van */}
      <mesh position={[(R - 0.13) * Math.cos(-1.9), (R - 0.13) * Math.sin(-1.9), 0]} rotation={[0, 0, -1.9 - Math.PI / 2]}>
        <cylinderGeometry args={[0.012, 0.012, 0.07, 10]} />
        <Chrome />
      </mesh>
      {/* phản quang gắn nan */}
      {reflector && (
        <DiscZ at={[0.32, 0.12, 0.012]} r={0.055} h={0.012}>
          <meshStandardMaterial color="#FF9F1C" roughness={0.3} emissive="#7A3A00" />
        </DiscZ>
      )}
    </group>
  );
}

/** Chắn bùn: dải cong ôm bánh từ góc a0 tới a1 (radian, tính từ +X ngược kim đồng hồ). */
export function Fender({ at, a0, a1, color = "#E8ECEF" }: { at: V3; a0: number; a1: number; color?: string }) {
  const geo = useMemo(() => {
    const nu = 64;
    const nv = 6;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let j = 0; j <= nv; j++)
      for (let i = 0; i <= nu; i++) {
        const a = a0 + ((a1 - a0) * i) / nu;
        const t = j / nv - 0.5; // ngang bánh
        const r = R + 0.06 - 0.05 * (2 * t) ** 2; // mặt cắt cong
        pos.push(r * Math.cos(a), r * Math.sin(a), t * 0.14);
      }
    for (let j = 0; j < nv; j++)
      for (let i = 0; i < nu; i++) {
        const k = j * (nu + 1) + i;
        idx.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [a0, a1]);
  return (
    <mesh geometry={geo} position={at}>
      <meshPhysicalMaterial color={color} roughness={0.25} metalness={0.6} clearcoat={0.8} side={THREE.DoubleSide} />
    </mesh>
  );
}

// ── Giỏ lưới ─────────────────────────────────────────────────────────────────────────────────────────────────
const BASKET_C: V3 = [1.33, 1.7, 0];
export function Basket() {
  const geo = useMemo(() => {
    const [cx, cy, cz] = BASKET_C;
    const [w, h, d] = [0.6, 0.4, 0.62];
    const x0 = cx - w / 2,
      x1 = cx + w / 2,
      y0 = cy - h / 2,
      y1 = cy + h / 2,
      z0 = cz - d / 2,
      z1 = cz + d / 2;
    const gs: THREE.BufferGeometry[] = [];
    const s = (a: V3, b: V3, r = 0.006) => gs.push(segGeo(v(a), v(b), r, 5));
    // dây dọc trên 4 mặt + dây ngang vòng quanh
    for (let x = x0; x <= x1 + 1e-6; x += 0.06) {
      s([x, y0, z0], [x, y1, z0]);
      s([x, y0, z1], [x, y1, z1]);
      s([x, y0, z0], [x, y0, z1]);
    }
    for (let z = z0; z <= z1 + 1e-6; z += 0.062) {
      s([x0, y0, z], [x0, y1, z]);
      s([x1, y0, z], [x1, y1, z]);
      s([x0, y0, z], [x1, y0, z]);
    }
    for (let y = y0; y <= y1 + 1e-6; y += 0.08) {
      s([x0, y, z0], [x1, y, z0]);
      s([x0, y, z1], [x1, y, z1]);
      s([x0, y, z0], [x0, y, z1]);
      s([x1, y, z0], [x1, y, z1]);
    }
    // viền miệng giỏ dày hơn
    for (const [a, b] of [
      [
        [x0, y1, z0],
        [x1, y1, z0],
      ],
      [
        [x0, y1, z1],
        [x1, y1, z1],
      ],
      [
        [x0, y1, z0],
        [x0, y1, z1],
      ],
      [
        [x1, y1, z0],
        [x1, y1, z1],
      ],
    ] as [V3, V3][])
      s(a, b, 0.013);
    // thanh đỡ xuống trục bánh trước
    s([x1 - 0.05, y0, 0.12], add(FRONT, [0, 0, 0.07]), 0.01);
    s([x1 - 0.05, y0, -0.12], add(FRONT, [0, 0, -0.07]), 0.01);
    return merge(gs);
  }, []);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color="#F2F4F5" roughness={0.35} metalness={0.4} />
    </mesh>
  );
}

// ── Ba-ga + đệm ngồi sau ─────────────────────────────────────────────────────────────────────────────────────
export function Rack() {
  const geo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    const s = (a: V3, b: V3, r = 0.012) => gs.push(segGeo(v(a), v(b), r, 8));
    for (const z of [0.12, -0.12]) {
      s([-0.5, 1.44, z], [-1.5, 1.44, z]);
      s([-1.45, 1.44, z], add(REAR, [0, 0, z * 0.6]));
      s([-1.0, 1.44, z], add(REAR, [0.03, 0, z * 0.6]));
      s([-0.5, 1.44, z], [-0.44, 1.34, z * 0.3]);
    }
    for (const x of [-0.55, -0.8, -1.05, -1.3, -1.48]) s([x, 1.44, 0.12], [x, 1.44, -0.12], 0.009);
    return merge(gs);
  }, []);
  return (
    <>
      <mesh geometry={geo}>
        <Chrome />
      </mesh>
      <RoundedBox args={[0.82, 0.1, 0.34]} radius={0.045} smoothness={4} position={[-0.98, 1.52, 0]}>
        <meshStandardMaterial color="#2C2E33" roughness={0.6} />
      </RoundedBox>
    </>
  );
}

// ── Truyền động ──────────────────────────────────────────────────────────────────────────────────────────────
export function Crankset() {
  const pedal = (z: number, a: number) => {
    const p: V3 = [BB[0] + 0.17 * Math.cos(a), BB[1] + 0.17 * Math.sin(a), z];
    return (
      <group key={z}>
        <Seg a={add(BB, [0, 0, z * 0.7])} b={p} r={0.018}>
          <Chrome />
        </Seg>
        <RoundedBox args={[0.11, 0.025, 0.09]} radius={0.01} position={add(p, [0, 0, z > 0 ? 0.06 : -0.06])}>
          <Rubber />
        </RoundedBox>
      </group>
    );
  };
  return (
    <>
      <mesh position={add(BB, [0, 0, 0.1])}>
        <torusGeometry args={[0.2, 0.018, 10, 64]} />
        <Chrome />
      </mesh>
      <DiscZ at={add(BB, [0, 0, 0.1])} r={0.17} h={0.008}>
        <Steel />
      </DiscZ>
      <DiscZ at={BB} r={0.04} h={0.24}>
        <Steel />
      </DiscZ>
      {pedal(0.14, -1.0)}
      {pedal(-0.14, Math.PI - 1.0)}
    </>
  );
}

export function Chain() {
  const pts: V3[] = [];
  const r1 = 0.2,
    r2 = 0.075;
  for (let i = 0; i <= 16; i++) {
    const a = -Math.PI / 2 + (i / 16) * Math.PI; // nửa phải đĩa
    pts.push([BB[0] + r1 * Math.cos(a), BB[1] + r1 * Math.sin(a), 0.1]);
  }
  for (let i = 0; i <= 12; i++) {
    const a = Math.PI / 2 + (i / 12) * Math.PI; // nửa trái líp
    pts.push([REAR[0] + r2 * Math.cos(a), REAR[1] + r2 * Math.sin(a), 0.1]);
  }
  return (
    <>
      <Pipe pts={pts} r={0.011} closed>
        <meshStandardMaterial color="#4A4D52" roughness={0.5} metalness={0.8} />
      </Pipe>
      <DiscZ at={add(REAR, [0, 0, 0.1])} r={0.07} h={0.02}>
        <Steel />
      </DiscZ>
    </>
  );
}

export function ChainGuard() {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const [bx, by] = BB;
    const [rx, ry] = REAR;
    s.moveTo(bx + 0.02, by + 0.27);
    s.absarc(bx, by, 0.27, Math.PI / 2, -Math.PI / 2, true);
    s.lineTo(rx + 0.02, ry - 0.11);
    s.absarc(rx, ry, 0.11, -Math.PI / 2, Math.PI / 2, true);
    s.lineTo(bx + 0.02, by + 0.27);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 2 });
    g.translate(0, 0, 0.15);
    return g;
  }, []);
  return (
    <mesh geometry={geo}>
      <meshPhysicalMaterial color="#9BA3AB" roughness={0.3} metalness={0.7} clearcoat={0.6} />
    </mesh>
  );
}

// ── Khung, phuộc, ghi đông, yên ──────────────────────────────────────────────────────────────────────────────
export function Frame() {
  return (
    <>
      <Pipe pts={[add(HT, [0.01, -0.1, 0]), [0.6, 1.3, 0], [0.18, 0.86, 0], [-0.08, 0.62, 0], BB]} r={0.04}>
        <Paint />
      </Pipe>
      <Pipe pts={[add(HB, [0, 0.02, 0]), [0.45, 1.05, 0], [0.1, 0.7, 0], add(BB, [0.06, 0.02, 0])]} r={0.034}>
        <Paint />
      </Pipe>
      <Seg a={BB} b={ST} r={0.036}>
        <Paint />
      </Seg>
      <Seg a={HB} b={HT} r={0.045}>
        <Paint />
      </Seg>
      {[0.07, -0.07].map((z) => (
        <group key={z}>
          <Seg a={add(BB, [0, 0, z * 0.6])} b={add(REAR, [0, 0, z])} r={0.018}>
            <Paint />
          </Seg>
          <Seg a={add(ST, [0.02, -0.08, z * 0.3])} b={add(REAR, [0, 0, z])} r={0.016}>
            <Paint />
          </Seg>
        </group>
      ))}
      {/* tem trang trí trên ống chính */}
      <mesh position={[0.36, 1.08, 0.04]} rotation={[0, 0, 0.83]}>
        <boxGeometry args={[0.36, 0.035, 0.005]} />
        <meshStandardMaterial color="#1E6FD9" roughness={0.4} />
      </mesh>
    </>
  );
}

export function Fork() {
  return (
    <>
      {[0.06, -0.06].map((z) => (
        <Pipe key={z} pts={[add(HB, [0, 0, z * 0.6]), [1.0, 1.1, z], [1.02, 0.85, z], add(FRONT, [0, 0, z])]} r={0.02}>
          <Chrome />
        </Pipe>
      ))}
      <mesh position={HB}>
        <boxGeometry args={[0.09, 0.05, 0.16]} />
        <Chrome />
      </mesh>
    </>
  );
}

const BAR: V3 = [0.86, 1.96, 0];
const GRIP_L: V3 = [0.5, 1.98, 0.36];
const GRIP_R: V3 = [0.5, 1.98, -0.36];
export function Handlebar() {
  return (
    <>
      <Seg a={HT} b={BAR} r={0.022}>
        <Chrome />
      </Seg>
      <Pipe pts={[GRIP_L, [0.66, 1.98, 0.3], [0.82, 1.97, 0.12], BAR, [0.82, 1.97, -0.12], [0.66, 1.98, -0.3], GRIP_R]} r={0.016}>
        <Chrome />
      </Pipe>
      {[GRIP_L, GRIP_R].map((g) => (
        <Seg key={g[2]} a={g} b={[g[0] - 0.13, g[1], g[2] * 1.05]} r={0.024}>
          <meshStandardMaterial color="#7C828A" roughness={0.8} />
        </Seg>
      ))}
    </>
  );
}

export function Saddle() {
  return (
    <>
      <Seg a={ST} b={[-0.49, 1.72, 0]} r={0.016}>
        <Chrome />
      </Seg>
      <mesh position={[-0.52, 1.79, 0]} scale={[0.27, 0.06, 0.15]}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshStandardMaterial color="#2A2C31" roughness={0.55} />
      </mesh>
      {[0.07, -0.07].map((z) => (
        <mesh key={z} position={[-0.68, 1.71, z]}>
          <torusGeometry args={[0.025, 0.007, 6, 16]} />
          <Chrome />
        </mesh>
      ))}
    </>
  );
}

export function Brakes() {
  const lever = (g: V3, s: 1 | -1) => (
    <Seg key={s} a={[g[0] + 0.02, g[1] - 0.01, g[2] - s * 0.04]} b={[g[0] - 0.12, g[1] - 0.05, g[2] + s * 0.02]} r={0.01}>
      <Chrome />
    </Seg>
  );
  return (
    <>
      {lever(GRIP_L, 1)}
      {lever(GRIP_R, -1)}
      {/* phanh trước (gọng kẹp vành) */}
      <mesh position={[1.08, 1.37, 0]}>
        <boxGeometry args={[0.06, 0.07, 0.2]} />
        <Chrome />
      </mesh>
      {[0.075, -0.075].map((z) => (
        <Seg key={z} a={[1.08, 1.36, z]} b={[1.14, 1.27, z]} r={0.01}>
          <Chrome />
        </Seg>
      ))}
      {/* phanh sau (phanh đùm ở may-ơ) */}
      <DiscZ at={add(REAR, [0, 0, -0.1])} r={0.1} h={0.03}>
        <Steel />
      </DiscZ>
      {/* dây phanh */}
      <Pipe
        pts={[
          [0.46, 1.97, -0.33],
          [0.62, 1.86, -0.2],
          [0.95, 1.62, -0.05],
          [1.08, 1.42, 0],
        ]}
        r={0.007}
      >
        <meshStandardMaterial color="#202226" roughness={0.6} />
      </Pipe>
      <Pipe
        pts={[
          [0.46, 1.97, 0.33],
          [0.66, 1.82, 0.12],
          [0.62, 1.32, 0.05],
          [0.18, 0.9, 0.05],
          [-0.15, 0.64, 0.06],
          [-0.7, 0.62, -0.08],
          add(REAR, [0.05, 0, -0.1]),
        ]}
        r={0.007}
      >
        <meshStandardMaterial color="#202226" roughness={0.6} />
      </Pipe>
    </>
  );
}

export function Kickstand() {
  return (
    <>
      <Seg a={[-0.82, 0.6, -0.09]} b={[-0.66, 0.03, -0.34]} r={0.016}>
        <Chrome />
      </Seg>
      <RoundedBox args={[0.1, 0.02, 0.05]} radius={0.008} position={[-0.66, 0.02, -0.35]}>
        <Chrome />
      </RoundedBox>
    </>
  );
}

// ── Danh sách bộ phận bóc tách ───────────────────────────────────────────────────────────────────────────────
/** Nhãn đặt lệch `lbl` so với điểm neo đã bóc tách. */
function part(p: Omit<VehiclePart, "label"> & { lbl: V3 }): VehiclePart {
  const a = add(p.anchor, p.off);
  return { ...p, label: add(a, p.lbl) };
}

export const CITY_BIKE: readonly VehiclePart[] = [
  part({
    id: "khung",
    name: "Khung xe",
    note: "Khung cong thấp (dễ lên xuống) – nối mọi bộ phận. Xe đạp vận hành do sức người qua bàn đạp.",
    basis: [{ law36: "D34_K2_A" }],
    off: [0, 0.2, 0],
    anchor: [0.3, 1.18, 0],
    lbl: [0.9, 0.25, 0],
    node: <Frame />,
  }),
  part({
    id: "phuoc",
    name: "Phuộc, cổ phuộc",
    note: "Giữ bánh trước, xoay theo tay lái.",
    off: [0.95, 0.2, 0],
    anchor: [1.02, 0.95, 0],
    lbl: [0.3, -0.85, 0],
    node: <Fork />,
  }),
  part({
    id: "ghi-dong",
    name: "Tay lái (ghi đông)",
    note: "Giữ hướng xe – luôn cầm lái bằng hai tay.",
    off: [0.1, 1.15, 0],
    anchor: [0.86, 1.96, 0],
    lbl: [0.75, 0.15, 0],
    node: <Handlebar />,
  }),
  part({
    id: "phanh",
    name: "Phanh, tay phanh, dây phanh",
    note: "Phanh trước kẹp vành, phanh sau ở may-ơ – phải có hiệu lực.",
    basis: [{ std: "ND151_D26_K1" }],
    off: [0.1, 2.3, 0],
    anchor: [0.62, 1.32, 0.05],
    lbl: [-0.9, 0.5, 0],
    node: <Brakes />,
  }),
  part({
    id: "gio",
    name: "Giỏ xe",
    note: "Đựng cặp sách – xếp gọn, không che tầm nhìn, không quá nặng làm lệch tay lái.",
    off: [1.4, 1.7, 0],
    anchor: [1.6, 1.86, 0.3],
    lbl: [0.3, 0.35, 0],
    node: <Basket />,
  }),
  part({
    id: "yen",
    name: "Yên xe, cọc yên",
    note: "Chỉnh độ cao yên vừa người để chân chạm đất khi dừng.",
    off: [-1.55, 1.15, 0],
    anchor: [-0.52, 1.84, 0],
    lbl: [-0.4, 0.45, 0],
    node: <Saddle />,
  }),
  part({
    id: "ba-ga",
    name: "Ba-ga, yên sau",
    note: "Chỗ chở người hoặc đồ phía sau.",
    basis: [{ law36: "D31_K1" }],
    off: [-2.3, 0.95, 0],
    anchor: [-1.3, 1.57, 0],
    lbl: [-0.4, 0.45, 0],
    node: <Rack />,
  }),
  part({
    id: "lop-truoc",
    name: "Lốp xe",
    note: "Cao su có gai bám đường – bơm đủ hơi, gai mòn thì thay.",
    off: [2.35, -0.1, 0],
    anchor: [1.05 + R * 0.7, R + R * 0.7, 0],
    lbl: [0.55, 0.3, 0],
    node: <Tyre at={FRONT} />,
  }),
  part({
    id: "vanh-truoc",
    name: "Vành, nan hoa, may-ơ, van",
    note: "Vành giữ lốp, nan hoa nối vành với may-ơ (trục bánh); van để bơm hơi.",
    off: [2.35, -1.55, 0],
    anchor: [1.05 + 0.4, R - 0.4, 0],
    lbl: [-0.6, -0.95, 0],
    node: <RimSpokes at={FRONT} />,
  }),
  part({
    id: "banh-sau",
    name: "Bánh sau",
    note: "Nhận lực từ bàn đạp qua xích và líp.",
    off: [-2.1, -0.6, 0],
    anchor: [-1.05 - R * 0.7, R + R * 0.7, 0],
    lbl: [-0.45, 0.35, 0],
    node: (
      <>
        <Tyre at={REAR} />
        <RimSpokes at={REAR} />
      </>
    ),
  }),
  part({
    id: "chan-bun-truoc",
    name: "Chắn bùn trước",
    note: "Che nước, bùn bắn lên người khi trời mưa.",
    off: [2.35, 0.85, 0],
    anchor: [1.05, R + 0.72, 0],
    lbl: [-0.2, 0.4, 0],
    node: <Fender at={FRONT} a0={0.35} a1={2.3} />,
  }),
  part({
    id: "chan-bun-sau",
    name: "Chắn bùn sau",
    note: "Che nước, bùn từ bánh sau bắn lên lưng người ngồi.",
    off: [-2.1, -0.15, 0],
    anchor: [-1.05, R + 0.72, 0],
    lbl: [0.65, 0.25, 0],
    node: <Fender at={REAR} a0={0.75} a1={2.95} />,
  }),
  part({
    id: "dui-dia",
    name: "Đùi đĩa, bàn đạp",
    note: "Đạp bàn đạp → đùi đĩa quay → kéo xích.",
    basis: [{ law36: "D34_K2_A" }],
    off: [0.75, -1.15, 0.3],
    anchor: [-0.05, 0.38, 0.14],
    lbl: [0.7, -0.35, 0],
    node: <Crankset />,
  }),
  part({
    id: "xich",
    name: "Xích, líp",
    note: "Truyền lực từ đĩa tới líp ở bánh sau.",
    off: [-0.25, -1.7, 0],
    anchor: [-0.6, BB[1] + 0.2, 0.1],
    lbl: [0, -0.75, 0],
    node: <Chain />,
  }),
  part({
    id: "hop-xich",
    name: "Hộp che xích",
    note: "Che xích để quần áo không bị cuốn vào.",
    off: [-0.25, -0.95, 0.2],
    anchor: [-0.62, 0.8, 0.17],
    lbl: [0.9, -0.55, 0],
    node: <ChainGuard />,
  }),
  part({
    id: "chan-chong",
    name: "Chân chống",
    note: "Gạt lên trước khi đi để không quệt xuống đường.",
    off: [-0.85, -0.25, 0.4],
    anchor: [-0.7, 0.15, -0.3],
    lbl: [0.25, 0.55, 0],
    node: <Kickstand />,
  }),
  part({
    id: "chuong",
    name: "Chuông",
    note: "Bộ phận phát âm thanh cảnh báo.",
    basis: [{ std: "ND151_D26_K1" }],
    off: [-1.6, 1.6, 0.5],
    anchor: [0.62, 2.03, 0.27],
    lbl: [0.45, -0.5, 0],
    node: (
      <mesh position={[0.62, 2.0, 0.27]}>
        <sphereGeometry args={[0.055, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Chrome />
      </mesh>
    ),
  }),
  part({
    id: "den-phan-quang-truoc",
    name: "Đèn, phản quang trước",
    note: "Phía trước có đèn chiếu sáng hoặc tấm phản quang (kể cả phản quang gắn nan bánh).",
    basis: [{ std: "ND151_D26_K1" }],
    off: [2.6, 1.3, 0.2],
    anchor: [1.21, 1.42, 0],
    lbl: [-0.15, 0.6, 0],
    node: (
      <>
        <mesh position={[1.17, 1.42, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.045, 0.055, 0.1, 24]} />
          <Plastic color="#2B2E35" />
        </mesh>
        <mesh position={[1.225, 1.42, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.042, 0.042, 0.01, 24]} />
          <meshStandardMaterial color="#FFF3B0" emissive="#FFE07A" emissiveIntensity={0.6} />
        </mesh>
        <mesh position={[1.64, 1.7, 0]} rotation={[0, 0, -Math.PI / 2]}>
          <cylinderGeometry args={[0.05, 0.05, 0.015, 24]} />
          <meshStandardMaterial color="#F7F7F7" roughness={0.2} />
        </mesh>
      </>
    ),
  }),
  part({
    id: "phan-quang-sau",
    name: "Phản quang sau",
    note: "Phía sau có đèn tín hiệu hoặc tấm phản quang (màu đỏ).",
    basis: [{ std: "ND151_D26_K1" }],
    off: [-2.8, -0.4, 0.3],
    anchor: [-1.55, 1.36, 0],
    lbl: [0.1, -0.45, 0],
    node: (
      <RoundedBox args={[0.02, 0.07, 0.14]} radius={0.008} position={[-1.55, 1.36, 0]}>
        <meshStandardMaterial color="#E5383B" roughness={0.25} emissive="#5A0A0A" />
      </RoundedBox>
    ),
  }),
];

// ── Xe đạp điện: cùng khung xe đạp mini, bỏ giỏ + chuông, thêm ắc quy, động cơ may-ơ, bộ điều khiển, đồng hồ, còi ──────
/** Ghi đè căn cứ / ghi chú của bộ phận xe đạp cho xe đạp điện (QCVN 68:2013 + Sửa đổi 1:2015, Luật 36 Điều 34 khoản 2 điểm b). */
const EBIKE_OVERRIDE: Partial<Record<string, Pick<VehiclePart, "note" | "basis">>> = {
  khung: { note: "Xe đạp điện là xe đạp máy – xe đạp có trợ lực từ động cơ.", basis: [{ law36: "D34_K2_B" }] },
  phanh: { note: "Hai hệ thống phanh độc lập: một phanh bánh trước, một phanh bánh sau.", basis: [{ std: "Q68_2_1_10_1" }] },
  "dui-dia": {
    note: "Dấu hiệu nhận biết xe đạp điện: có bàn đạp và đạp chạy được. Không có thì là mô tô điện / xe máy điện.",
    basis: [{ std: "SD1_1_4" }, { law36: "D34_K2_B" }],
  },
  "den-phan-quang-truoc": {
    note: "Bắt buộc có đèn chiếu sáng phía trước.",
    basis: [{ std: "Q68_2_1_1_4" }],
  },
  "phan-quang-sau": { note: "Bắt buộc có tấm phản quang phía sau.", basis: [{ std: "Q68_2_1_1_4" }] },
};

function HeadLamp() {
  return (
    <>
      <mesh position={[1.17, 1.42, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.045, 0.055, 0.1, 24]} />
        <Plastic color="#2B2E35" />
      </mesh>
      <mesh position={[1.225, 1.42, 0]} rotation={[0, 0, -Math.PI / 2]}>
        <cylinderGeometry args={[0.042, 0.042, 0.01, 24]} />
        <meshStandardMaterial color="#FFF3B0" emissive="#FFE07A" emissiveIntensity={0.6} />
      </mesh>
      <Seg a={[1.0, 1.42, 0]} b={[1.12, 1.42, 0]} r={0.012}>
        <Chrome />
      </Seg>
    </>
  );
}

export const EBIKE_REAL: readonly VehiclePart[] = [
  ...CITY_BIKE.filter((p) => p.id !== "gio" && p.id !== "chuong").map((p) =>
    p.id === "den-phan-quang-truoc" ? { ...p, ...EBIKE_OVERRIDE[p.id], node: <HeadLamp /> } : { ...p, ...EBIKE_OVERRIDE[p.id] },
  ),
  part({
    id: "ac-quy",
    name: "Ắc quy (pin)",
    note: "Nguồn điện cho động cơ – tổng điện áp danh định không lớn hơn 48 V.",
    basis: [{ std: "SD1_2_1_8_2" }],
    off: [0.2, 0.85, 0],
    anchor: [-0.95, 1.4, 0.11],
    lbl: [0.55, 0.35, 0],
    node: (
      <RoundedBox args={[0.72, 0.2, 0.22]} radius={0.04} position={[-0.95, 1.31, 0]}>
        <meshPhysicalMaterial color="#1E3A8A" roughness={0.3} clearcoat={1} />
      </RoundedBox>
    ),
  }),
  part({
    id: "dong-co",
    name: "Động cơ điện (may-ơ sau)",
    note: "Công suất không lớn hơn 250 W; chạy bằng động cơ không quá 25 km/h.",
    basis: [{ std: "SD1_2_1_3_2" }, { std: "SD1_2_1_4" }],
    off: [-1.2, -1.5, 0.3],
    anchor: [REAR[0] + 0.17, REAR[1], 0.1],
    lbl: [0.55, -0.35, 0],
    node: (
      <DiscZ at={REAR} r={0.17} h={0.2}>
        <meshStandardMaterial color="#555B66" metalness={0.8} roughness={0.35} />
      </DiscZ>
    ),
  }),
  part({
    id: "bo-dieu-khien",
    name: "Bộ điều khiển điện",
    note: "Xe trợ lực điện: tự ngắt trợ lực khi ngừng đạp hoặc khi chạy quá 25 km/h.",
    basis: [{ std: "Q68_2_1_9_4_B" }],
    off: [1.15, -2.4, 0.4],
    anchor: [-0.22, 1.0, 0.07],
    lbl: [0.55, -0.35, 0],
    node: (
      <RoundedBox args={[0.16, 0.24, 0.1]} radius={0.02} position={[-0.25, 1.0, 0.07]} rotation={[0, 0, -0.45]}>
        <meshStandardMaterial color="#2B2E35" roughness={0.5} />
      </RoundedBox>
    ),
  }),
  part({
    id: "dong-ho",
    name: "Đồng hồ báo mức điện",
    note: "Thiết bị hiển thị mức năng lượng điện.",
    basis: [{ std: "Q68_2_1_1_4" }],
    off: [1.1, 2.55, 0.3],
    anchor: [BAR[0] - 0.02, BAR[1] + 0.09, 0],
    lbl: [0.6, 0.25, 0],
    node: (
      <group position={[BAR[0] - 0.02, BAR[1] + 0.07, 0]}>
        <RoundedBox args={[0.07, 0.08, 0.18]} radius={0.015}>
          <meshStandardMaterial color="#202226" roughness={0.5} />
        </RoundedBox>
        <mesh position={[0.036, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.14, 0.05]} />
          <meshStandardMaterial color="#34C759" emissive="#34C759" emissiveIntensity={0.6} />
        </mesh>
      </group>
    ),
  }),
  part({
    id: "coi",
    name: "Còi",
    note: "Thiết bị cảnh báo bằng âm thanh.",
    basis: [{ std: "Q68_2_1_1_4" }],
    off: [-1.6, 1.6, 0.5],
    anchor: [0.62, 1.96, 0.27],
    lbl: [0.45, -0.5, 0],
    node: (
      <mesh position={[0.62, 1.96, 0.27]} rotation={[0, 0, -Math.PI / 2]}>
        <coneGeometry args={[0.05, 0.1, 18]} />
        <meshStandardMaterial color="#FFC20E" roughness={0.4} />
      </mesh>
    ),
  }),
];
