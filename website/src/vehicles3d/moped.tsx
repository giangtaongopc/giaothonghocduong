// Xe gắn máy kiểu xe số phổ thông (dáng "cub" kiểu mới: yếm ôm cổ lái, lối bước qua chữ U, máy nằm ngang dưới bụng, vành nan hoa
// 17 inch, phanh đùm hai bánh, hộp xích kín). Tỉ lệ đo từ ảnh nhìn ngang của một mẫu xe phổ thông; KHÔNG gắn logo / tên hãng /
// tem tên dòng xe / con số dung tích, không chép nguyên thiết kế của hãng nào. Đơn vị mét. X về trước, Y lên, đất y = 0.
// Trái/phải: dựng với +Z = bên TRÁI người ngồi trên xe rồi lật gương ở lớp ngoài (giống vehicles3d/eScooter.tsx).
//   Bên trái: cần số, hộp xích, nắp máy nhỏ, phanh đùm trước, chân chống nghiêng; tay trái: công tắc đèn / xi nhan / còi (không có tay phanh).
//   Bên phải: ống xả, nắp máy tròn to, cần đạp khởi động, bàn đạp phanh sau + phanh đùm sau, ổ khóa; tay phải: tay ga, phanh trước, nút đề.
import { useEffect, useMemo, type ReactNode } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Alu, Arc, Black, Chrome, DiscZ, Gloss, Glow, MIRROR, Paint, Pipe, Rubber, Satin, Seg, Slab, Spring, type V3 } from "./ebikeScooter";

// ── Kích thước chính ────────────────────────────────────────────────────────────────────────────────────────
export const GM = {
  rF: 0.28, // bánh trước vành 17 inch, lốp 70/90
  rR: 0.287, // bánh sau lốp 80/90
  front: 0.62,
  rear: -0.61,
  seatH: 0.77,
} as const;
const FW: V3 = [GM.front, GM.rF, 0];
const RW: V3 = [GM.rear, GM.rR, 0];
/** Trục lái nghiêng ~25°: đi qua tâm bánh trước. */
const steer = (y: number): number => GM.front - 0.47 * (y - GM.rF);

const Engine = () => <meshStandardMaterial color="#9DA3AB" roughness={0.42} metalness={0.6} />;
const EngineDark = () => <meshStandardMaterial color="#5C6168" roughness={0.5} metalness={0.5} />;
const Knurl = () => <meshStandardMaterial color="#C8CCD2" roughness={0.55} metalness={0.8} />;

function Bar({ a, b, w, d, z = 0, children }: { a: [number, number]; b: [number, number]; w: number; d: number; z?: number; children: ReactNode }) {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  return (
    <mesh position={[(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, z]} rotation={[0, 0, Math.atan2(dy, dx)]}>
      <boxGeometry args={[Math.hypot(dx, dy), w, d]} />
      {children}
    </mesh>
  );
}
const polar = (r: number, a: number): [number, number] => [r * Math.cos(a), r * Math.sin(a)];

// ── Bánh xe nan hoa 17 inch ─────────────────────────────────────────────────────────────────────────────────
const T = 0.037; // nửa chiều dày lốp

/** Gai lốp: khía xiên hai vai + rãnh giữa (gộp một khối). */
function useTread(R: number, w: number): THREE.BufferGeometry {
  return useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    const n = 48;
    const hz = w / 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (const s of [1, -1]) {
        const zc = s * hz * 0.52;
        const rr = R - T + T * Math.sqrt(Math.max(0, 1 - (zc / hz) ** 2)) - 0.0026;
        const g = new THREE.BoxGeometry(0.004, 0.026, 0.004);
        g.rotateX(s * 0.6);
        g.translate(0, 0, zc);
        g.rotateZ(a + s * 0.03);
        g.translate(rr * Math.cos(a), rr * Math.sin(a), 0);
        gs.push(g.toNonIndexed());
      }
    }
    return mergeGeometries(gs)!;
  }, [R, w]);
}

/** 36 nan hoa đan chéo: từ hai vành may-ơ ra vành bánh, gộp một khối. */
function useSpokes(rim: number, hubR: number, flange: number): THREE.BufferGeometry {
  return useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < 36; i++) {
      const side = i % 2 ? 1 : -1;
      const dir = Math.floor(i / 2) % 2 ? 1 : -1;
      const a = (i / 36) * Math.PI * 2;
      const h = new THREE.Vector3(...polar(hubR, a + dir * 0.9), side * flange);
      const r = new THREE.Vector3(...polar(rim, a), side * 0.006);
      const d = r.clone().sub(h);
      const g = new THREE.CylinderGeometry(0.0013, 0.0013, d.length(), 5);
      g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, d.clone().normalize()));
      g.translate(h.x + d.x / 2, h.y + d.y / 2, h.z + d.z / 2);
      gs.push(g.toNonIndexed());
    }
    return mergeGeometries(gs)!;
  }, [rim, hubR, flange]);
}

/** Bánh nan hoa + may-ơ phanh đùm. `drum` = phía mặt phanh (+1 trái, −1 phải). */
function SpokeWheel({ at, R, w, drum }: { at: V3; R: number; w: number; drum: 1 | -1 }) {
  const RIM = R - 2 * T + 0.004;
  const tread = useTread(R, w);
  const spokes = useSpokes(RIM - 0.006, 0.04, 0.034);
  return (
    <group position={at}>
      <mesh scale={[1, 1, w / (2 * T)]}>
        <torusGeometry args={[R - T, T, 24, 80]} />
        <Rubber />
      </mesh>
      <mesh geometry={tread}>
        <meshStandardMaterial color="#0C0D0F" roughness={1} />
      </mesh>
      {/* vành thép mạ crôm: lòng vành + hai mép */}
      <mesh scale={[1, 1, 2.6]}>
        <torusGeometry args={[RIM, 0.009, 10, 90]} />
        <Chrome />
      </mesh>
      {[1, -1].map((s) => (
        <mesh key={s} position={[0, 0, s * 0.022]}>
          <torusGeometry args={[RIM + 0.006, 0.004, 6, 90]} />
          <Chrome />
        </mesh>
      ))}
      <mesh geometry={spokes}>
        <Chrome />
      </mesh>
      {/* may-ơ: thân nhôm + vành bắt nan + mặt phanh đùm to về một phía */}
      <DiscZ at={[0, 0, 0]} r={0.032} h={0.07}>
        <Alu />
      </DiscZ>
      {[1, -1].map((s) => (
        <DiscZ key={s} at={[0, 0, s * 0.034]} r={0.046} h={0.006}>
          <Alu />
        </DiscZ>
      ))}
      <DiscZ at={[0, 0, drum * 0.045]} r={0.062} h={0.03} seg={40}>
        <Alu />
      </DiscZ>
      <DiscZ at={[0, 0, drum * 0.062]} r={0.056} h={0.008} seg={40}>
        <Satin />
      </DiscZ>
      {/* trục + ốc trục */}
      <DiscZ at={[0, 0, 0]} r={0.01} h={0.19}>
        <Chrome />
      </DiscZ>
      {[0.092, -0.092].map((z) => (
        <DiscZ key={z} at={[0, 0, z]} r={0.016} h={0.012} seg={6}>
          <Chrome />
        </DiscZ>
      ))}
    </group>
  );
}

/** Tay đòn phanh đùm trước (bên trái) + dây phanh chạy dọc phuộc lên tay phanh phải. */
function FrontBrake() {
  const z = 0.07;
  return (
    <group>
      <Bar a={[GM.front - 0.01, GM.rF - 0.02]} b={[GM.front - 0.06, GM.rF - 0.075]} w={0.014} d={0.008} z={z}>
        <Satin />
      </Bar>
      <Pipe
        pts={[
          [GM.front - 0.065, GM.rF - 0.075, z],
          [GM.front - 0.11, GM.rF - 0.03, z + 0.01],
          [steer(0.45) - 0.05, 0.45, 0.1],
          [steer(0.62) - 0.04, 0.62, 0.09],
          [steer(0.78) - 0.03, 0.78, 0.06],
        ]}
        r={0.0042}
      >
        <Black />
      </Pipe>
    </group>
  );
}

// ── Vỏ xe dựng bằng khối "loft": tiết diện siêu elip (bo tròn, mặt hơi phẳng) thay đổi dọc theo một đường dẫn ───────────
/** Một tiết diện: tâm (x, y), nửa bề rộng theo Z, nửa bề dày vuông góc với đường dẫn. */
type Sec = readonly [number, number, number, number];

function useLoft(sec: readonly Sec[], n: number, z: number, axis?: "x" | "y"): THREE.BufferGeometry {
  return useMemo(() => {
    const K = 10;
    const RS = 36;
    const at = (i: number) => sec[Math.max(0, Math.min(sec.length - 1, i))];
    const cr = (a: number, b: number, c: number, d: number, t: number) =>
      0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    const S: number[][] = [];
    for (let i = 0; i < sec.length - 1; i++)
      for (let k = 0; k < K; k++) S.push([0, 1, 2, 3].map((j) => cr(at(i - 1)[j], at(i)[j], at(i + 1)[j], at(i + 2)[j], k / K)));
    S.push([...sec[sec.length - 1]]);
    const e = 2 / n;
    const pw = (v: number) => Math.sign(v) * Math.abs(v) ** e;
    const P: THREE.Vector3[] = [];
    const C: THREE.Vector3[] = [];
    const Tg: THREE.Vector3[] = [];
    S.forEach((s, i) => {
      const a = S[Math.max(0, i - 1)];
      const b = S[Math.min(S.length - 1, i + 1)];
      const t = new THREE.Vector3(b[0] - a[0], b[1] - a[1], 0).normalize();
      // axis "x": lát cắt đứng (bề dày theo Y); "y": lát cắt ngang (bề dày theo X); không có: vuông góc đường dẫn
      const nx = axis === "x" ? 0 : axis === "y" ? 1 : -t.y;
      const ny = axis === "x" ? 1 : axis === "y" ? 0 : t.x;
      C.push(new THREE.Vector3(s[0], s[1], z));
      Tg.push(t);
      for (let j = 0; j < RS; j++) {
        const th = (j / RS) * Math.PI * 2;
        const fy = pw(Math.sin(th)) * Math.max(s[3], 1e-4);
        const fz = pw(Math.cos(th)) * Math.max(s[2], 1e-4);
        P.push(new THREE.Vector3(s[0] + nx * fy, s[1] + ny * fy, z + fz));
      }
    });
    const c0 = P.length;
    P.push(C[0].clone());
    const c1 = P.length;
    P.push(C[C.length - 1].clone());
    const idx: number[] = [];
    const tri = (a: number, b: number, c: number, out: THREE.Vector3) => {
      const nrm = P[b].clone().sub(P[a]).cross(P[c].clone().sub(P[a]));
      if (nrm.dot(out) >= 0) idx.push(a, b, c);
      else idx.push(a, c, b);
    };
    for (let i = 0; i < S.length - 1; i++)
      for (let j = 0; j < RS; j++) {
        const a = i * RS + j;
        const b = i * RS + ((j + 1) % RS);
        const c = (i + 1) * RS + j;
        const d = (i + 1) * RS + ((j + 1) % RS);
        const out = P[a]
          .clone()
          .add(P[d])
          .multiplyScalar(0.5)
          .sub(
            C[i]
              .clone()
              .add(C[i + 1])
              .multiplyScalar(0.5),
          );
        tri(a, c, b, out);
        tri(b, c, d, out);
      }
    const last = (S.length - 1) * RS;
    for (let j = 0; j < RS; j++) {
      tri(c0, j, (j + 1) % RS, Tg[0].clone().negate());
      tri(c1, last + j, last + ((j + 1) % RS), Tg[Tg.length - 1]);
    }
    const g = new THREE.BufferGeometry().setFromPoints(P);
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [sec, n, z, axis]);
}

function Loft({ sec, n = 3, z = 0, axis, children }: { sec: readonly Sec[]; n?: number; z?: number; axis?: "x" | "y"; children: ReactNode }) {
  const geo = useLoft(sec, n, z, axis);
  return <mesh geometry={geo}>{children}</mesh>;
}

// Số đo lấy từ ảnh nhìn ngang (vành 17 inch, chiều dài cơ sở ~1,23 m).
// Yếm sơn bóng: từ dưới ốp đầu xuống sau bánh trước; mũi nhọn chìa ra trước ở ngang tầm chắn bùn.
const YEM: readonly Sec[] = [
  [0.26, 0.84, 0.08, 0.04],
  [0.3, 0.8, 0.12, 0.08],
  [0.335, 0.76, 0.15, 0.115],
  [0.36, 0.71, 0.165, 0.14],
  [0.34, 0.66, 0.175, 0.12],
  [0.318, 0.55, 0.178, 0.097],
  [0.295, 0.42, 0.17, 0.075],
  [0.27, 0.28, 0.15, 0.05],
  [0.27, 0.18, 0.08, 0.02],
];
// Mặt trong yếm (đen nhám) lộ ra phía sau – chỗ gắn ổ khóa.
const YEM_IN: readonly Sec[] = YEM.map(([x, y, w, h]) => [x - h + 0.02, y, w * 0.9, 0.035] as const);
// Ốp sống xe đen nhám: lối bước qua chữ U giữa yếm và yên.
const SPINE: readonly Sec[] = [
  [0.215, 0.73, 0.07, 0.04],
  [0.17, 0.63, 0.11, 0.06],
  [0.11, 0.53, 0.12, 0.06],
  [0.06, 0.48, 0.12, 0.055],
];
// Ốp sườn dưới yếm (sơn bóng), che đầu máy; có khe gió tam giác.
const SIDE: readonly Sec[] = [
  [0.21, 0.62, 0.1, 0.03],
  [0.2, 0.56, 0.15, 0.06],
  [0.18, 0.42, 0.16, 0.08],
  [0.2, 0.28, 0.145, 0.06],
  [0.23, 0.19, 0.08, 0.02],
];
// Thân sau dưới yên (sơn bóng): mảnh, vuốt lên về đuôi.
const REAR: readonly Sec[] = [
  [0.06, 0.47, 0.12, 0.06],
  [-0.04, 0.535, 0.15, 0.085],
  [-0.15, 0.58, 0.155, 0.08],
  [-0.3, 0.615, 0.155, 0.06],
  [-0.5, 0.645, 0.145, 0.045],
  [-0.68, 0.678, 0.115, 0.033],
  [-0.79, 0.707, 0.075, 0.028],
  [-0.835, 0.715, 0.03, 0.012],
];
const SEAT: readonly Sec[] = [
  [-0.04, 0.69, 0.05, 0.02],
  [-0.08, 0.71, 0.11, 0.045],
  [-0.2, 0.725, 0.13, 0.055],
  [-0.45, 0.74, 0.132, 0.055],
  [-0.66, 0.755, 0.115, 0.05],
  [-0.76, 0.762, 0.085, 0.04],
  [-0.795, 0.764, 0.04, 0.02],
];
const HEADSET: readonly Sec[] = [
  [0.15, 0.94, 0.07, 0.035],
  [0.17, 0.935, 0.15, 0.065],
  [0.21, 0.925, 0.195, 0.095],
  [0.27, 0.925, 0.2, 0.1],
  [0.32, 0.918, 0.18, 0.083],
  [0.365, 0.905, 0.13, 0.05],
  [0.395, 0.9, 0.06, 0.018],
];
const NECK: readonly Sec[] = [
  [0.27, 0.88, 0.05, 0.04],
  [0.275, 0.84, 0.06, 0.05],
  [0.28, 0.8, 0.04, 0.03],
];
// Chắn bùn trước dạng mỏ chìa ra trước.
const FENDER_F: readonly Sec[] = [
  [0.42, 0.58, 0.045, 0.012],
  [0.49, 0.615, 0.07, 0.026],
  [0.6, 0.625, 0.075, 0.028],
  [0.71, 0.595, 0.07, 0.024],
  [0.8, 0.54, 0.03, 0.008],
];
// Tấm chắn bùn sau dài rủ xuống + giá biển số.
const FLAP: readonly Sec[] = [
  [-0.73, 0.66, 0.05, 0.018],
  [-0.83, 0.56, 0.065, 0.02],
  [-0.9, 0.47, 0.065, 0.018],
  [-0.955, 0.395, 0.03, 0.008],
];
const TAIL: readonly Sec[] = [
  [-0.75, 0.715, 0.045, 0.022],
  [-0.8, 0.716, 0.07, 0.033],
  [-0.845, 0.71, 0.055, 0.026],
  [-0.868, 0.705, 0.018, 0.009],
];
const CHAIN: readonly Sec[] = [
  [-0.05, 0.31, 0.012, 0.025],
  [-0.12, 0.31, 0.022, 0.058],
  [-0.4, 0.29, 0.022, 0.054],
  [-0.62, 0.27, 0.022, 0.048],
  [-0.685, 0.268, 0.014, 0.025],
];

function Body({ color }: { color: string }) {
  return (
    <group>
      <Loft sec={YEM} n={4} axis="y">
        <Paint color={color} />
      </Loft>
      <Loft sec={YEM_IN} n={4} axis="y">
        <Black />
      </Loft>
      <Loft sec={SPINE} n={3}>
        <Black />
      </Loft>
      <Loft sec={SIDE} n={3.5} axis="y">
        <Paint color={color} />
      </Loft>
      {/* khe gió tam giác hai bên ốp sườn (thấy khung tối bên trong) */}
      {[1, -1].map((s) => (
        <group key={s} position={[0.17, 0.43, s * 0.158]} rotation={[0, s > 0 ? 0 : Math.PI, 0]}>
          <mesh>
            <shapeGeometry args={[new THREE.Shape([new THREE.Vector2(-0.06, -0.035), new THREE.Vector2(0.05, -0.045), new THREE.Vector2(0.035, 0.045)])]} />
            <meshStandardMaterial color="#0B0C0E" roughness={0.9} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <Loft sec={REAR} n={3.2} axis="x">
        <Paint color={color} />
      </Loft>
      {/* khung phụ mạ bạc lộ ra dưới thân sau */}
      {[0.1, -0.1].map((z) => (
        <Seg key={z} a={[-0.14, 0.45, z]} b={[-0.44, 0.6, z * 1.1]} r={0.013}>
          <Alu />
        </Seg>
      ))}
      {/* hai vạch trang trí trơn trên thân sau (thay chỗ tem chữ của hãng – không chữ, không số) */}
      {[1, -1].map((s) =>
        [
          [0.0, "#C9CDD3"],
          [-0.022, "#B8924A"],
        ].map(([dy, col]) => (
          <Pipe
            key={`${s}${dy}`}
            pts={[
              [-0.06, 0.585 + (dy as number), s * 0.155],
              [-0.3, 0.632 + (dy as number), s * 0.157],
              [-0.55, 0.668 + (dy as number), s * 0.142],
              [-0.74, 0.695 + (dy as number), s * 0.1],
            ]}
            r={0.006}
          >
            <meshStandardMaterial color={col as string} roughness={0.3} metalness={0.6} />
          </Pipe>
        )),
      )}
    </group>
  );
}

function Seat({ open }: { open?: boolean }) {
  return (
    <group>
      {/* yên một khối, bản lề phía trước: lật lên về phía tay lái */}
      <group position={[-0.04, 0.69, 0]} rotation={[0, 0, open ? -1.05 : 0]}>
        <group position={[0.04, -0.69, 0]}>
          <Loft sec={SEAT} n={4} axis="x">
            <meshStandardMaterial color="#2B2C30" roughness={0.82} />
          </Loft>
        </group>
      </group>
      {/* tay dắt sau nhựa đen nhám ôm đuôi, vuốt lên theo đuôi xe */}
      <Pipe
        pts={[
          [-0.6, 0.775, 0.13],
          [-0.74, 0.8, 0.125],
          [-0.845, 0.818, 0.08],
          [-0.868, 0.82, 0.0],
          [-0.845, 0.818, -0.08],
          [-0.74, 0.8, -0.125],
          [-0.6, 0.775, -0.13],
        ]}
        r={0.016}
      >
        <Black />
      </Pipe>
      {[1, -1].map((s) => (
        <Seg key={s} a={[-0.6, 0.775, s * 0.13]} b={[-0.62, 0.7, s * 0.125]} r={0.013}>
          <Black />
        </Seg>
      ))}
    </group>
  );
}

/** Hộc đồ dưới yên (thấy khi mở yên): lòng hộc đen + bộ dụng cụ. */
function StorageBin() {
  return (
    <group>
      <mesh position={[-0.19, 0.716, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.27, 0.2]} />
        <meshStandardMaterial color="#08090B" roughness={0.95} />
      </mesh>
      <Pipe
        pts={[
          [-0.05, 0.716, 0.1],
          [-0.33, 0.716, 0.105],
          [-0.33, 0.716, -0.105],
          [-0.05, 0.716, -0.1],
        ]}
        r={0.007}
        closed
      >
        <Black />
      </Pipe>
      {/* cờ lê + tua vít trong khay */}
      <group position={[-0.19, 0.72, 0]}>
        <mesh position={[0, 0, 0.03]}>
          <boxGeometry args={[0.14, 0.004, 0.016]} />
          <Alu />
        </mesh>
        <mesh position={[0.075, 0, 0.03]}>
          <cylinderGeometry args={[0.014, 0.014, 0.004, 6]} />
          <Alu />
        </mesh>
        <mesh position={[0.0, 0, -0.03]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.005, 0.005, 0.12, 8]} />
          <Chrome />
        </mesh>
        <mesh position={[-0.07, 0, -0.03]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.011, 0.011, 0.05, 10]} />
          <meshStandardMaterial color="#C0392B" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/** Bình xăng kim loại đen bóng dưới phần yên sau: gờ dập + nắp xăng tròn + phao báo xăng. */
function FuelTank() {
  return (
    <group>
      <Slab
        pts={[
          [-0.36, 0.722, 0.02],
          [-0.72, 0.752, 0.02],
          [-0.72, 0.6, 0.02],
          [-0.35, 0.6, 0.02],
        ]}
        w={0.2}
        bevel={0.022}
      >
        <Gloss />
      </Slab>
      {/* nắp xăng tròn bên phải */}
      <group position={[-0.62, 0.765, -0.05]} rotation={[0, 0, 0.083]}>
        <mesh>
          <cylinderGeometry args={[0.03, 0.03, 0.014, 28]} />
          <meshStandardMaterial color="#E6E2D6" roughness={0.35} metalness={0.6} />
        </mesh>
      </group>
      {/* phao báo xăng có tay gạt */}
      <group position={[-0.49, 0.752, 0.02]} rotation={[0, 0, 0.083]}>
        <mesh>
          <cylinderGeometry args={[0.025, 0.025, 0.016, 24]} />
          <Satin />
        </mesh>
        <mesh position={[0.02, 0.012, 0]}>
          <boxGeometry args={[0.04, 0.008, 0.01]} />
          <Satin />
        </mesh>
      </group>
    </group>
  );
}

/** Động cơ nằm ngang dưới bụng xe: lốc máy, xi-lanh có cánh tản nhiệt chĩa ra trước, nắp máy tròn to bên phải, nắp nhỏ bên trái. */
function EngineBlock() {
  return (
    <group>
      <Slab
        pts={[
          [-0.24, 0.36, 0.04],
          [-0.05, 0.395, 0.04],
          [0.07, 0.36, 0.03],
          [0.08, 0.2, 0.03],
          [-0.02, 0.13, 0.04],
          [-0.2, 0.14, 0.04],
          [-0.26, 0.25, 0.03],
        ]}
        w={0.2}
        bevel={0.02}
      >
        <Engine />
      </Slab>
      {/* xi-lanh + cánh tản nhiệt + nắp đầu máy (2 bu-lông) */}
      <group position={[0.13, 0.31, 0]} rotation={[0, 0, 0.12]}>
        <mesh>
          <boxGeometry args={[0.15, 0.085, 0.095]} />
          <Engine />
        </mesh>
        {Array.from({ length: 7 }, (_, i) => (
          <mesh key={i} position={[-0.055 + i * 0.016, 0, 0]}>
            <boxGeometry args={[0.005, 0.12, 0.13]} />
            <Engine />
          </mesh>
        ))}
        <RoundedBox args={[0.05, 0.1, 0.11]} radius={0.012} position={[0.095, 0, 0]}>
          <EngineDark />
        </RoundedBox>
        {[0.028, -0.028].map((y) => (
          <DiscZ key={y} at={[0.1, y, -0.056]} r={0.008} h={0.008} seg={6}>
            <Chrome />
          </DiscZ>
        ))}
      </group>
      {/* bộ chế hòa khí + cổ hút trên xi-lanh */}
      <RoundedBox args={[0.05, 0.04, 0.045]} radius={0.008} position={[0.06, 0.4, 0.0]}>
        <Alu />
      </RoundedBox>
      <Seg a={[0.04, 0.41, 0]} b={[-0.06, 0.47, 0]} r={0.016}>
        <Rubber />
      </Seg>
      {/* nắp ly hợp tròn to bên phải: vòm + gân tỏa + bu-lông viền */}
      <DiscZ at={[-0.09, 0.262, -0.106]} r={0.094} h={0.03} seg={48}>
        <Engine />
      </DiscZ>
      <DiscZ at={[-0.09, 0.262, -0.124]} r={0.062} h={0.012} seg={40}>
        <EngineDark />
      </DiscZ>
      {Array.from({ length: 6 }, (_, i) => (i / 6) * Math.PI * 2 + 0.3).map((a) => (
        <Bar
          key={a}
          a={polar(0.03, a).map((v, k) => v + (k ? 0.262 : -0.09)) as [number, number]}
          b={polar(0.085, a).map((v, k) => v + (k ? 0.262 : -0.09)) as [number, number]}
          w={0.008}
          d={0.008}
          z={-0.122}
        >
          <Engine />
        </Bar>
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <DiscZ key={i} at={[-0.09 + 0.1 * Math.cos((i / 8) * Math.PI * 2), 0.262 + 0.1 * Math.sin((i / 8) * Math.PI * 2), -0.112]} r={0.0065} h={0.008} seg={6}>
          <Chrome />
        </DiscZ>
      ))}
      {/* nắp châm nhớt + que thăm */}
      <Seg a={[0.02, 0.36, -0.095]} b={[0.02, 0.405, -0.095]} r={0.011}>
        <Black />
      </Seg>
      {/* nắp máy nhỏ bên trái (vô lăng điện): vòm + gân hình sao */}
      <DiscZ at={[-0.05, 0.28, 0.104]} r={0.074} h={0.026} seg={40}>
        <Engine />
      </DiscZ>
      {Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2 + 1.57).map((a) => (
        <Bar key={a} a={[-0.05, 0.28]} b={polar(0.066, a).map((v, k) => v + (k ? 0.28 : -0.05)) as [number, number]} w={0.01} d={0.008} z={0.119}>
          <EngineDark />
        </Bar>
      ))}
    </group>
  );
}

/** Ống xả bên phải: cổ pô đen từ đầu máy vòng dưới gầm, thân pô đen + ốp chống nóng mạ crôm bắt 2 vít, đầu pô đen. */
function Exhaust() {
  const a: V3 = [-0.25, 0.225, -0.155];
  const b: V3 = [-0.78, 0.365, -0.155];
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  return (
    <group>
      <Pipe
        pts={[
          [0.19, 0.27, -0.02],
          [0.18, 0.16, -0.04],
          [0.08, 0.115, -0.09],
          [-0.1, 0.13, -0.135],
          [-0.26, 0.222, -0.155],
        ]}
        r={0.016}
      >
        <Satin />
      </Pipe>
      <Seg a={a} b={b} r={0.044}>
        <Satin />
      </Seg>
      <Seg a={b} b={[b[0] - 0.05 * Math.cos(ang), b[1] - 0.05 * Math.sin(ang), b[2]]} r={0.026}>
        <Black />
      </Seg>
      <group position={[(a[0] + b[0]) / 2 + 0.02, (a[1] + b[1]) / 2 + 0.005, -0.198]} rotation={[0, 0, ang]}>
        <Slab
          pts={[
            [-0.25, 0.0, 0.0],
            [-0.2, 0.042, 0.02],
            [0.17, 0.047, 0.02],
            [0.25, 0.004, 0.01],
            [0.2, -0.036, 0.01],
            [-0.2, -0.04, 0.01],
          ]}
          w={0.018}
          bevel={0.007}
        >
          <meshStandardMaterial color="#E4E7EB" roughness={0.2} metalness={0.7} />
        </Slab>
        {[-0.1, 0.1].map((x) => (
          <DiscZ key={x} at={[x, 0.005, -0.012]} r={0.011} h={0.006} seg={16}>
            <Satin />
          </DiscZ>
        ))}
      </group>
    </group>
  );
}

/** Hộp xích kín bên trái (che xích tải từ máy tới nhông sau) + tăng xích ở trục sau. */
function ChainCase({ silver }: { silver?: boolean }) {
  return (
    <group>
      <Loft sec={CHAIN} n={4} z={0.098} axis="x">
        {silver ? <Alu /> : <Gloss />}
      </Loft>
      {/* nắp tròn thăm xích */}
      <DiscZ at={[-0.38, 0.29, 0.121]} r={0.016} h={0.006}>
        <Black />
      </DiscZ>
      {/* tăng xích: đai ốc + mốc chỉnh sau trục */}
      <DiscZ at={[GM.rear, GM.rR, 0.124]} r={0.017} h={0.008} seg={6}>
        <Chrome />
      </DiscZ>
      <Seg a={[GM.rear - 0.01, GM.rR - 0.02, 0.125]} b={[GM.rear - 0.07, GM.rR - 0.02, 0.125]} r={0.004}>
        <Chrome />
      </Seg>
    </group>
  );
}

function FrontFork() {
  return (
    <group>
      {[0.075, -0.075].map((z) => (
        <group key={z}>
          <Seg a={[steer(0.72), 0.72, z]} b={[steer(0.5), 0.5, z]} r={0.017}>
            <Chrome />
          </Seg>
          <Seg a={[steer(0.56), 0.56, z]} b={[steer(GM.rF - 0.02), GM.rF - 0.02, z]} r={0.022}>
            <Alu />
          </Seg>
          <DiscZ at={[steer(GM.rF), GM.rF, z * 1.15]} r={0.022} h={0.02}>
            <Alu />
          </DiscZ>
        </group>
      ))}
    </group>
  );
}

function Fenders({ color }: { color: string }) {
  return (
    <group>
      {/* chắn bùn trước sơn bóng, mũi chìa ra trước */}
      <Loft sec={FENDER_F} n={2.6}>
        <Paint color={color} />
      </Loft>
      {/* chắn bùn sau dài + giá biển số */}
      <Loft sec={FLAP} n={4}>
        <Black />
      </Loft>
      <Arc c={RW} ri={GM.rR + 0.022} ro={GM.rR + 0.036} a0={40} a1={118} w={0.11}>
        <Black />
      </Arc>
    </group>
  );
}

/** Càng sau (gắp) thép mạ bạc + hai giảm xóc lò xo có ốp đen phía trên. */
function RearSuspension() {
  return (
    <group>
      {[0.075, -0.075].map((z) => (
        <Seg key={z} a={[-0.16, 0.33, z]} b={[GM.rear, GM.rR, z]} r={0.016}>
          <Alu />
        </Seg>
      ))}
      <Seg a={[-0.16, 0.33, 0.085]} b={[-0.16, 0.33, -0.085]} r={0.02}>
        <Alu />
      </Seg>
      {[0.115, -0.115].map((z) => (
        <group key={z}>
          <Seg a={[-0.47, 0.62, z]} b={[-0.56, 0.33, z]} r={0.008}>
            <Chrome />
          </Seg>
          <Seg a={[-0.473, 0.61, z]} b={[-0.49, 0.555, z]} r={0.024}>
            <Satin />
          </Seg>
          <DiscZ at={[-0.56, 0.33, z]} r={0.016} h={0.024}>
            <Alu />
          </DiscZ>
          <Spring a={[-0.49, 0.55, z]} b={[-0.548, 0.37, z]} r={0.023} turns={8} />
        </group>
      ))}
    </group>
  );
}

/** Tay đòn phanh đùm sau (bên phải) + thanh giằng nối bàn đạp phanh. */
function RearBrakeLink() {
  return (
    <group>
      <Bar a={[GM.rear + 0.005, GM.rR + 0.01]} b={[GM.rear + 0.045, GM.rR + 0.06]} w={0.014} d={0.008} z={-0.072}>
        <Satin />
      </Bar>
      <Seg a={[GM.rear + 0.045, GM.rR + 0.06, -0.072]} b={[-0.07, 0.205, -0.105]} r={0.0045}>
        <Black />
      </Seg>
    </group>
  );
}

function Steering({ color }: { color: string }) {
  return (
    <group>
      {/* ốp đầu sơn bóng hình nêm, mũi chúc ra trước (quay theo tay lái) */}
      <Loft sec={HEADSET} n={3.5} axis="x">
        <Paint color={color} />
      </Loft>
      {/* ốp cổ lái nối ốp đầu với yếm */}
      <Loft sec={NECK} n={3}>
        <Black />
      </Loft>
      {[1, -1].map((s) => (
        <group key={s}>
          <Seg a={[0.205, 0.985, s * 0.2]} b={[0.2, 0.985, s * 0.33]} r={0.019}>
            <Rubber />
          </Seg>
          {[0.23, 0.26, 0.29].map((z) => (
            <mesh key={z} position={[0.203, 0.985, s * z]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.0195, 0.002, 4, 18]} />
              <Rubber />
            </mesh>
          ))}
          <DiscZ at={[0.2, 0.985, s * 0.336]} r={0.017} h={0.014}>
            <Satin />
          </DiscZ>
          {/* cụm công tắc ở gốc tay nắm */}
          <RoundedBox args={[0.05, 0.048, 0.034]} radius={0.01} position={[0.208, 0.982, s * 0.192]}>
            <Black />
          </RoundedBox>
        </group>
      ))}
      {/* trái: công tắc pha/cốt, xi nhan, còi */}
      {[1.0, 0.975, 0.962].map((y, i) => (
        <RoundedBox key={y} args={[0.008, 0.009, 0.016]} radius={0.003} position={[0.179, y, 0.192 + (i === 1 ? 0.004 : 0)]}>
          <meshStandardMaterial color={i === 2 ? "#3A3D44" : "#555A62"} roughness={0.5} />
        </RoundedBox>
      ))}
      {/* phải: nút đề */}
      <RoundedBox args={[0.008, 0.012, 0.014]} radius={0.003} position={[0.181, 0.968, -0.192]}>
        <meshStandardMaterial color="#555A62" roughness={0.5} />
      </RoundedBox>
      {/* tay phanh trước mạ bạc – chỉ bên phải (phanh sau đạp bằng chân phải) */}
      <Pipe
        pts={[
          [0.235, 0.99, -0.2],
          [0.262, 0.983, -0.26],
          [0.264, 0.975, -0.325],
        ]}
        r={0.0065}
      >
        <Chrome />
      </Pipe>
      <mesh position={[0.264, 0.975, -0.328]}>
        <sphereGeometry args={[0.009, 12, 8]} />
        <Chrome />
      </mesh>
    </group>
  );
}

function Mirrors() {
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          <Pipe
            pts={[
              [0.25, 1.0, s * 0.17],
              [0.248, 1.06, s * 0.2],
              [0.238, 1.1, s * 0.23],
              [0.228, 1.14, s * 0.27],
            ]}
            r={0.0065}
          >
            <Black />
          </Pipe>
          {/* gương bầu dục */}
          <group position={[0.225, 1.175, s * 0.3]} rotation={[0, s * 0.18, -Math.PI / 2]}>
            <mesh scale={[0.05, 1, 0.075]}>
              <cylinderGeometry args={[1, 1, 0.022, 36]} />
              <Black />
            </mesh>
            <mesh position={[0, -0.0115, 0]} scale={[0.044, 0.068, 1]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[1, 36]} />
              <meshStandardMaterial color="#C9D3DD" roughness={0.05} metalness={0.9} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

// ── Mặt đồng hồ hình khiên: tốc độ kim 0–140, kim xăng, đèn báo số N–1–2–3–4, xi nhan, đèn pha (không chữ hãng) ──
function shieldPath(c: CanvasRenderingContext2D, W: number, H: number) {
  c.beginPath();
  c.moveTo(W * 0.5, H * 0.03);
  c.bezierCurveTo(W * 0.78, H * 0.03, W * 0.97, H * 0.22, W * 0.985, H * 0.42);
  c.bezierCurveTo(W * 0.99, H * 0.6, W * 0.75, H * 0.94, W * 0.5, H * 0.97);
  c.bezierCurveTo(W * 0.25, H * 0.94, W * 0.01, H * 0.6, W * 0.015, H * 0.42);
  c.bezierCurveTo(W * 0.03, H * 0.22, W * 0.22, H * 0.03, W * 0.5, H * 0.03);
  c.closePath();
}

function useGaugeTexture(): THREE.CanvasTexture {
  const tex = useMemo(() => {
    const W = 640;
    const H = 400;
    const cv = document.createElement("canvas");
    cv.width = W;
    cv.height = H;
    const c = cv.getContext("2d")!;
    shieldPath(c, W, H);
    c.fillStyle = "#07090D";
    c.fill();
    c.lineWidth = 10;
    c.strokeStyle = "#5B616B";
    c.stroke();
    const cx = W / 2;
    const cy = H * 0.54;
    // vòng xanh quanh đồng hồ tốc độ
    c.beginPath();
    c.arc(cx, cy, 150, 0, Math.PI * 2);
    c.lineWidth = 14;
    c.strokeStyle = "#1F5FB8";
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, 128, 0, Math.PI * 2);
    c.fillStyle = "#0D1626";
    c.fill();
    // vạch + số 0–140 km/h (cung 240°)
    const A0 = Math.PI * 0.83;
    const span = Math.PI * 1.34;
    c.textAlign = "center";
    c.textBaseline = "middle";
    for (let v = 0; v <= 140; v += 10) {
      const a = A0 + (v / 140) * span;
      const big = v % 20 === 0;
      c.beginPath();
      c.moveTo(cx + Math.cos(a) * (big ? 100 : 108), cy + Math.sin(a) * (big ? 100 : 108));
      c.lineTo(cx + Math.cos(a) * 122, cy + Math.sin(a) * 122);
      c.lineWidth = big ? 6 : 3;
      c.strokeStyle = "#F2F5F9";
      c.stroke();
      if (big) {
        c.fillStyle = "#F2F5F9";
        c.font = "bold 26px Arial, sans-serif";
        c.fillText(String(v), cx + Math.cos(a) * 78, cy + Math.sin(a) * 78);
      }
    }
    // công-tơ-mét số
    c.fillStyle = "#E9EDF2";
    c.fillRect(cx - 52, cy + 22, 104, 30);
    c.fillStyle = "#111";
    c.font = "bold 24px 'Courier New', monospace";
    c.fillText("000000", cx, cy + 38);
    c.fillStyle = "#AFC4DD";
    c.font = "bold 20px Arial, sans-serif";
    c.fillText("km/h", cx, cy + 74);
    // kim tốc độ (đang ở 0)
    c.beginPath();
    c.moveTo(cx, cy);
    c.lineTo(cx + Math.cos(A0) * 112, cy + Math.sin(A0) * 112);
    c.lineWidth = 7;
    c.strokeStyle = "#FF5A1F";
    c.stroke();
    c.beginPath();
    c.arc(cx, cy, 13, 0, Math.PI * 2);
    c.fillStyle = "#1B1D22";
    c.fill();
    // kim xăng E–F góc trên trái
    c.beginPath();
    c.arc(185, 115, 46, Math.PI * 1.05, Math.PI * 1.55);
    c.lineWidth = 8;
    c.strokeStyle = "#E9EDF2";
    c.stroke();
    c.beginPath();
    c.arc(185, 115, 46, Math.PI * 1.05, Math.PI * 1.15);
    c.strokeStyle = "#E23B2E";
    c.stroke();
    c.beginPath();
    c.moveTo(185, 115);
    c.lineTo(185 + Math.cos(Math.PI * 1.45) * 44, 115 + Math.sin(Math.PI * 1.45) * 44);
    c.lineWidth = 5;
    c.strokeStyle = "#FF5A1F";
    c.stroke();
    // đèn báo: pha (xanh dương), số N (xanh lá)
    const dot = (x: number, y: number, col: string, t: string) => {
      c.beginPath();
      c.arc(x, y, 17, 0, Math.PI * 2);
      c.fillStyle = col;
      c.fill();
      c.fillStyle = "#06120A";
      c.font = "bold 20px Arial, sans-serif";
      c.fillText(t, x, y + 1);
    };
    dot(150, 230, "#1BA6C9", "≡");
    dot(160, 290, "#2BB673", "N");
    // đèn báo số 1–4 (vàng) cột bên phải
    ["4", "3", "2", "1"].forEach((t, i) => dot(490, 130 + i * 52, "#F4B41A", t));
    // xi nhan hai bên (mũi tên xanh)
    for (const s of [1, -1]) {
      const x = cx + s * 250;
      c.beginPath();
      c.moveTo(x + s * 22, 160);
      c.lineTo(x - s * 8, 144);
      c.lineTo(x - s * 8, 176);
      c.closePath();
      c.fillStyle = "#29C46B";
      c.fill();
    }
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function Dash() {
  const tex = useGaugeTexture();
  return (
    <group position={[0.17, 1.03, 0]} scale={MIRROR}>
      <group rotation={[0, 0, -1.0]}>
        <mesh position={[-0.004, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.19, 0.115]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.45} roughness={0.12} transparent alphaTest={0.5} />
        </mesh>
      </group>
    </group>
  );
}

/** Mặt ổ khóa: chỉ ký hiệu tắt (O), mở (|), nguồn – không chữ. */
function useLockTexture(): THREE.CanvasTexture {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 200;
    cv.height = 240;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#C9CDD2";
    c.fillRect(0, 0, 200, 240);
    c.fillStyle = "#1A1C20";
    c.strokeStyle = "#1A1C20";
    c.lineWidth = 7;
    c.beginPath();
    c.arc(45, 45, 14, 0, Math.PI * 2);
    c.stroke();
    c.fillRect(96, 26, 8, 34);
    c.beginPath();
    c.arc(158, 50, 16, -Math.PI * 0.3, Math.PI * 1.3);
    c.stroke();
    c.fillRect(154, 26, 8, 22);
    // lỗ khóa + núm nắp che
    c.beginPath();
    c.arc(100, 110, 36, 0, Math.PI * 2);
    c.fillStyle = "#2B2E33";
    c.fill();
    c.fillStyle = "#9EA3AA";
    c.fillRect(82, 106, 36, 8);
    c.beginPath();
    c.arc(100, 182, 34, 0, Math.PI * 2);
    c.fillStyle = "#A9AEB5";
    c.fill();
    c.lineWidth = 4;
    c.stroke();
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** Ổ khóa ở mặt trong ốp cổ lái, bên phải, dưới mặt đồng hồ; chìa đang cắm. */
function IgnitionLock() {
  const tex = useLockTexture();
  return (
    <group position={[0.207, 0.765, -0.07]} rotation={[0, 0, 0.1]}>
      <RoundedBox args={[0.012, 0.062, 0.052]} radius={0.005}>
        <Satin />
      </RoundedBox>
      <mesh position={[-0.0065, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[-1, 1, 1]}>
        <planeGeometry args={[0.044, 0.054]} />
        <meshStandardMaterial map={tex} roughness={0.35} metalness={0.5} />
      </mesh>
      {/* chìa: thân bạc + đầu nhựa đen hình thoi */}
      <group position={[-0.012, 0.012, 0]}>
        <mesh position={[-0.008, 0, 0]}>
          <boxGeometry args={[0.016, 0.004, 0.009]} />
          <Chrome />
        </mesh>
        <mesh position={[-0.024, -0.008, 0]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.022, 0.022, 0.007]} />
          <Black />
        </mesh>
      </group>
    </group>
  );
}

function FrontLights() {
  return (
    <group>
      {/* đèn pha ở mũi ốp đầu: viền đen, chóa phản xạ mạ bạc sau kính trong, bóng halogen vàng */}
      <group position={[0.386, 0.915, 0]} rotation={[0, 0, 0.2]}>
        <RoundedBox args={[0.02, 0.078, 0.2]} radius={0.014}>
          <Gloss />
        </RoundedBox>
        <RoundedBox args={[0.012, 0.066, 0.186]} radius={0.012} position={[0.006, 0, 0]}>
          <meshStandardMaterial color="#B9C1CA" roughness={0.12} metalness={0.95} />
        </RoundedBox>
        <RoundedBox args={[0.006, 0.064, 0.182]} radius={0.005} position={[0.013, 0, 0]}>
          <meshPhysicalMaterial color="#FFFFFF" roughness={0.02} transmission={0.85} thickness={0.004} clearcoat={1} transparent opacity={0.35} />
        </RoundedBox>
        <mesh position={[0.012, 0, 0]}>
          <sphereGeometry args={[0.009, 14, 10]} />
          <Glow color="#FFD27A" k={1.5} />
        </mesh>
      </group>
      {/* xi nhan trước trái/phải ở hai góc ốp đầu: kính trong, bóng cam */}
      {[1, -1].map((s) => (
        <group key={s} position={[0.325, 0.93, s * 0.172]} rotation={[0, s * 0.55, 0.15]}>
          <RoundedBox args={[0.02, 0.026, 0.05]} radius={0.009}>
            <meshPhysicalMaterial color="#F3E7D6" roughness={0.05} clearcoat={1} />
          </RoundedBox>
          <mesh position={[0.006, 0, 0]}>
            <sphereGeometry args={[0.008, 12, 8]} />
            <Glow color="#FF8A1F" k={0.7} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function RearLights() {
  return (
    <group>
      {/* đèn hậu ôm đuôi: kính đỏ, xi nhan cam hai bên trong cụm */}
      <Loft sec={TAIL} n={3} axis="x">
        <meshPhysicalMaterial color="#B0141B" emissive="#D0222A" emissiveIntensity={0.45} roughness={0.08} clearcoat={1} />
      </Loft>
      {[1, -1].map((s) => (
        <mesh key={s} position={[-0.838, 0.712, s * 0.05]}>
          <sphereGeometry args={[0.012, 12, 8]} />
          <Glow color="#FFA43A" k={0.55} />
        </mesh>
      ))}
      {/* tấm phản quang đỏ trên chắn bùn sau */}
      <RoundedBox args={[0.008, 0.025, 0.07]} radius={0.003} position={[-0.79, 0.62, 0]} rotation={[0, 0, -0.78]}>
        <meshStandardMaterial color="#C81E24" roughness={0.25} emissive="#5A0A0C" />
      </RoundedBox>
    </group>
  );
}

/** Biển số: tấm trắng viền đen (không ghi số). */
function Plate() {
  return (
    <group position={[-0.913, 0.497, 0]} rotation={[0, 0, -0.661]}>
      <RoundedBox args={[0.006, 0.14, 0.19]} radius={0.002}>
        <meshStandardMaterial color="#F5F6F7" roughness={0.4} />
      </RoundedBox>
      {[0.064, -0.064].map((y) => (
        <mesh key={y} position={[-0.0035, y, 0]}>
          <boxGeometry args={[0.001, 0.004, 0.18]} />
          <meshStandardMaterial color="#1D1F23" />
        </mesh>
      ))}
    </group>
  );
}

/** Cần số bên trái: cần bập bênh hai đầu (mũi trước bọc cao su, gót sau mạ bạc khía). */
function GearLever() {
  return (
    <group>
      <DiscZ at={[-0.03, 0.27, 0.125]} r={0.012} h={0.02}>
        <Chrome />
      </DiscZ>
      <Seg a={[-0.03, 0.27, 0.13]} b={[0.11, 0.232, 0.145]} r={0.007}>
        <Alu />
      </Seg>
      <Seg a={[0.11, 0.232, 0.135]} b={[0.11, 0.232, 0.19]} r={0.012}>
        <Rubber />
      </Seg>
      <Seg a={[-0.03, 0.27, 0.13]} b={[-0.15, 0.252, 0.145]} r={0.007}>
        <Alu />
      </Seg>
      <RoundedBox args={[0.045, 0.012, 0.04]} radius={0.004} position={[-0.16, 0.258, 0.165]}>
        <Knurl />
      </RoundedBox>
    </group>
  );
}

/** Bàn đạp phanh sau bên phải (mặt khía, trước gác chân phải). */
function BrakePedal() {
  return (
    <group>
      <DiscZ at={[-0.07, 0.205, -0.11]} r={0.012} h={0.02}>
        <Chrome />
      </DiscZ>
      <Seg a={[-0.07, 0.205, -0.115]} b={[0.09, 0.24, -0.16]} r={0.008}>
        <Alu />
      </Seg>
      <RoundedBox args={[0.055, 0.012, 0.045]} radius={0.004} position={[0.105, 0.245, -0.175]}>
        <Knurl />
      </RoundedBox>
    </group>
  );
}

/** Cần đạp khởi động bên phải, đang gập dọc thân (dùng khi bình yếu, đề không nổ). */
function KickStarter() {
  return (
    <group>
      <DiscZ at={[-0.15, 0.3, -0.13]} r={0.013} h={0.02}>
        <Chrome />
      </DiscZ>
      <Pipe
        pts={[
          [-0.15, 0.3, -0.14],
          [-0.2, 0.33, -0.15],
          [-0.29, 0.375, -0.155],
        ]}
        r={0.0085}
      >
        <Alu />
      </Pipe>
      <Seg a={[-0.29, 0.375, -0.15]} b={[-0.29, 0.375, -0.2]} r={0.009}>
        <Alu />
      </Seg>
      <RoundedBox args={[0.05, 0.016, 0.03]} radius={0.005} position={[-0.3, 0.38, -0.195]} rotation={[0, 0, 0.45]}>
        <Knurl />
      </RoundedBox>
    </group>
  );
}

/** Chân chống giữa + chân chống nghiêng bên trái + gác chân trước (thanh ngang) + gác chân sau gập trên giá nhôm. */
function Stands() {
  return (
    <group>
      {[0.085, -0.085].map((z) => (
        <Seg key={z} a={[-0.2, 0.19, z]} b={[-0.42, 0.1, z * 1.15]} r={0.012}>
          <Black />
        </Seg>
      ))}
      <Seg a={[-0.42, 0.1, 0.1]} b={[-0.42, 0.1, -0.1]} r={0.012}>
        <Black />
      </Seg>
      <Seg a={[-0.42, 0.1, 0.1]} b={[-0.46, 0.085, 0.145]} r={0.01}>
        <Black />
      </Seg>
      <Spring a={[-0.2, 0.2, -0.06]} b={[-0.36, 0.15, -0.06]} r={0.006} turns={10} />
      <Seg a={[-0.1, 0.19, 0.14]} b={[-0.4, 0.15, 0.18]} r={0.011}>
        <Black />
      </Seg>
      {/* gác chân trước: thanh ngang + cao su */}
      <Seg a={[-0.07, 0.215, 0.2]} b={[-0.07, 0.215, -0.2]} r={0.012}>
        <Black />
      </Seg>
      {[1, -1].map((s) => (
        <Seg key={s} a={[-0.07, 0.215, s * 0.13]} b={[-0.07, 0.215, s * 0.23]} r={0.017}>
          <Rubber />
        </Seg>
      ))}
      {/* gác chân sau: giá nhôm tam giác + cao su gập */}
      {[1, -1].map((s) => (
        <group key={`p${s}`}>
          <Slab
            pts={[
              [-0.3, 0.5, 0.01],
              [-0.38, 0.47, 0.01],
              [-0.36, 0.39, 0.01],
            ]}
            w={0.012}
            z={s * 0.135}
            bevel={0.004}
          >
            <Alu />
          </Slab>
          <RoundedBox args={[0.025, 0.06, 0.022]} radius={0.008} position={[-0.36, 0.425, s * 0.15]} rotation={[0, 0, -0.5]}>
            <Rubber />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

// ── Danh sách bộ phận + mô hình ghép ────────────────────────────────────────────────────────────────────────
export interface MopedOpts {
  color: string;
  /** Mở yên – thấy hộc đồ + bình xăng. */
  seatOpen?: boolean;
}
export interface MopedPart {
  id: string;
  name: string;
  node: (o: MopedOpts) => ReactNode;
}

export const MOPED_PARTS: readonly MopedPart[] = [
  { id: "than-xe", name: "Thân xe, yếm, ốp sườn", node: ({ color }) => <Body color={color} /> },
  { id: "yen", name: "Yên xe, tay dắt sau", node: ({ seatOpen }) => <Seat open={seatOpen} /> },
  { id: "cop", name: "Hộc đồ dưới yên", node: ({ seatOpen }) => (seatOpen ? <StorageBin /> : null) },
  { id: "binh-xang", name: "Bình xăng", node: () => <FuelTank /> },
  { id: "dong-co", name: "Động cơ", node: () => <EngineBlock /> },
  { id: "ong-xa", name: "Ống xả", node: () => <Exhaust /> },
  { id: "hop-xich", name: "Hộp xích", node: () => <ChainCase /> },
  {
    id: "banh-truoc",
    name: "Bánh trước, phanh đùm",
    node: () => (
      <>
        <SpokeWheel at={FW} R={GM.rF} w={0.07} drum={1} />
        <FrontBrake />
      </>
    ),
  },
  {
    id: "banh-sau",
    name: "Bánh sau, phanh đùm",
    node: () => (
      <>
        <SpokeWheel at={RW} R={GM.rR} w={0.08} drum={-1} />
        <RearBrakeLink />
      </>
    ),
  },
  { id: "phuoc", name: "Giảm xóc trước", node: () => <FrontFork /> },
  { id: "giam-xoc-sau", name: "Càng sau, giảm xóc sau", node: () => <RearSuspension /> },
  { id: "chan-bun", name: "Chắn bùn", node: ({ color }) => <Fenders color={color} /> },
  { id: "tay-lai", name: "Tay lái, tay ga, phanh trước", node: ({ color }) => <Steering color={color} /> },
  { id: "guong", name: "Gương chiếu hậu", node: () => <Mirrors /> },
  { id: "dong-ho", name: "Đồng hồ", node: () => <Dash /> },
  { id: "o-khoa", name: "Ổ khóa", node: () => <IgnitionLock /> },
  { id: "den-pha", name: "Đèn pha, xi nhan trước", node: () => <FrontLights /> },
  { id: "den-hau", name: "Đèn hậu, xi nhan sau", node: () => <RearLights /> },
  { id: "bien-so", name: "Biển số", node: () => <Plate /> },
  { id: "can-so", name: "Cần số", node: () => <GearLever /> },
  { id: "phanh-chan", name: "Bàn đạp phanh sau", node: () => <BrakePedal /> },
  { id: "can-dap", name: "Cần đạp khởi động", node: () => <KickStarter /> },
  { id: "chan-chong", name: "Chân chống, gác chân", node: () => <Stands /> },
];

export const MOPED_COLORS = {
  den: "#141619",
  trang: "#E9EAEC",
  do: "#8E1520",
  xanh: "#1E3F73",
} as const;

export function Moped({ color = MOPED_COLORS.den, seatOpen = false }: { color?: string; seatOpen?: boolean }) {
  return (
    <group scale={MIRROR}>
      {MOPED_PARTS.map((p) => (
        <group key={p.id}>{p.node({ color, seatOpen })}</group>
      ))}
    </group>
  );
}
