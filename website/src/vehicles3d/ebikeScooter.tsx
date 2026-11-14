// Xe đạp điện kiểu tay ga (dáng phổ biến của học sinh: yếm trước cao có đèn LED chữ nhật, sàn để chân phẳng, yên hai tầng,
// chắn bùn lớn, CÓ BÀN ĐẠP). Tỉ lệ đo từ ảnh nhìn ngang của một mẫu xe phổ thông, KHÔNG gắn logo / tên hãng, không chép
// nguyên thiết kế của hãng nào. Đơn vị mét. X về phía trước, Y lên trên. Đất y = 0.
// Lưu ý trái/phải: các bộ phận dựng với +Z = bên TRÁI người ngồi trên xe, rồi lật gương ở lớp ngoài (scale z = −1) – vì trong
// cảnh, người xem đứng phía +Z nhìn xe chạy sang phải là thấy bên PHẢI xe (bên có xích, líp, hộp xích). Chữ trên mặt đồng hồ
// được lật lại riêng để không bị ngược.
// Bộ phận tách riêng (EBIKE_SCOOTER_PARTS) để sau dùng cho trang bóc tách; <EBikeScooter/> ghép đủ để dùng ở mọi nơi khác.
import { useEffect, useMemo, type ReactNode } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

export type V3 = [number, number, number];
/** Lật gương trái ↔ phải (xem ghi chú đầu tệp). */
export const MIRROR: V3 = [1, 1, -1];
/** Điểm mặt cắt: [x, y, bán kính bo góc tại điểm đó]. */
export type P = [number, number, number?];

// ── Kích thước chính ────────────────────────────────────────────────────────────────────────────────────────
export const EB = {
  r: 0.205, // bán kính lốp ngoài: vành 10 inch + lốp dày
  front: 0.61, // tâm bánh trước
  rear: -0.61, // tâm bánh sau
  length: 1.72,
  seatH: 0.75,
  barH: 1.0,
} as const;
const FW: V3 = [EB.front, EB.r, 0];
const RW: V3 = [EB.rear, EB.r, 0];
/** Trục lái: đi qua tâm bánh trước, nghiêng về sau ~18°. */
const steer = (y: number): number => EB.front - 0.333 * (y - EB.r);

// ── Vật liệu ────────────────────────────────────────────────────────────────────────────────────────────────
export const Paint = ({ color }: { color: string }) => (
  <meshPhysicalMaterial color={color} roughness={0.32} metalness={0.05} clearcoat={1} clearcoatRoughness={0.08} />
);
export const Pearl = () => <meshPhysicalMaterial color="#F1F3F5" roughness={0.28} metalness={0.25} clearcoat={1} clearcoatRoughness={0.06} />;
export const Black = () => <meshStandardMaterial color="#1D1F23" roughness={0.62} />;
export const Satin = () => <meshStandardMaterial color="#2A2D33" roughness={0.45} metalness={0.3} />;
export const Chrome = () => <meshStandardMaterial color="#DADDE2" roughness={0.16} metalness={1} />;
export const Alu = () => <meshStandardMaterial color="#C3C8CF" roughness={0.38} metalness={0.85} />;
export const Gloss = () => <meshPhysicalMaterial color="#141518" roughness={0.2} clearcoat={1} clearcoatRoughness={0.1} />;
export const Rubber = () => <meshStandardMaterial color="#17181B" roughness={0.92} />;
export const Leather = () => <meshStandardMaterial color="#1B1C1F" roughness={0.75} />;
export const Glow = ({ color, k = 0.8 }: { color: string; k?: number }) => (
  <meshStandardMaterial color={color} emissive={color} emissiveIntensity={k} roughness={0.2} />
);

// ── Hình học ────────────────────────────────────────────────────────────────────────────────────────────────
/** Đa giác bo góc: mỗi đỉnh có bán kính bo riêng (mặc định 0). */
function roundedShape(pts: readonly P[]): THREE.Shape {
  const s = new THREE.Shape();
  const n = pts.length;
  const V = pts.map(([x, y]) => new THREE.Vector2(x, y));
  for (let i = 0; i < n; i++) {
    const p = V[i];
    const r = pts[i][2] ?? 0;
    const a = V[(i - 1 + n) % n];
    const b = V[(i + 1) % n];
    const da = a.clone().sub(p);
    const db = b.clone().sub(p);
    const k = Math.min(r, da.length() * 0.45, db.length() * 0.45);
    const p0 = p.clone().add(da.normalize().multiplyScalar(k));
    const p1 = p.clone().add(db.normalize().multiplyScalar(k));
    if (i === 0) s.moveTo(p0.x, p0.y);
    else s.lineTo(p0.x, p0.y);
    if (k > 0) s.quadraticCurveTo(p.x, p.y, p1.x, p1.y);
  }
  s.closePath();
  return s;
}

/** Khối ép đùn từ mặt cắt dọc (x, y) theo Z, đối xứng quanh z, bo cạnh. */
/** Thu hẹp bề rộng theo trục: tại `from` giữ nguyên, tới `to` nhân bề rộng với `k`. */
export type Taper = { axis: "x" | "y"; from: number; to: number; k: number };
export const taperAt = (tp: Taper, v: number) => 1 + (tp.k - 1) * Math.min(1, Math.max(0, (v - tp.from) / (tp.to - tp.from)));

export function Slab({
  pts,
  w,
  bevel = 0.02,
  z = 0,
  taper,
  children,
}: {
  pts: readonly P[];
  w: number;
  bevel?: number;
  z?: number;
  taper?: Taper;
  children: ReactNode;
}) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(roundedShape(pts), {
      depth: Math.max(0.002, w - 2 * bevel),
      bevelEnabled: bevel > 0,
      bevelThickness: bevel,
      bevelSize: bevel * 0.9,
      bevelSegments: 5,
      curveSegments: 10,
    });
    g.translate(0, 0, -(w - 2 * bevel) / 2);
    if (taper) {
      const p = g.attributes.position;
      for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * taperAt(taper, taper.axis === "x" ? p.getX(i) : p.getY(i)));
    }
    g.translate(0, 0, z);
    g.computeVertexNormals();
    return g;
  }, [pts, w, bevel, z, taper]);
  return <mesh geometry={geo}>{children}</mesh>;
}

/** Dải cung tròn (chắn bùn): tâm c, bán kính trong ri → ngoài ro, từ góc a0 tới a1 (độ, tính từ +X ngược kim đồng hồ). */
export function Arc({ c, ri, ro, a0, a1, w, children }: { c: V3; ri: number; ro: number; a0: number; a1: number; w: number; children: ReactNode }) {
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    const A0 = (a0 * Math.PI) / 180;
    const A1 = (a1 * Math.PI) / 180;
    s.absarc(0, 0, ro, A0, A1, false);
    s.absarc(0, 0, ri, A1, A0, true);
    s.closePath();
    const b = 0.008;
    const g = new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 3, curveSegments: 40 });
    g.translate(0, 0, -(w - 2 * b) / 2);
    g.computeVertexNormals();
    return g;
  }, [ri, ro, a0, a1, w]);
  return (
    <mesh geometry={geo} position={c}>
      {children}
    </mesh>
  );
}

const vec = (p: V3) => new THREE.Vector3(...p);
export function Seg({ a, b, r, children }: { a: V3; b: V3; r: number; children: ReactNode }) {
  const { pos, quat, len } = useMemo(() => {
    const A = vec(a);
    const d = vec(b).sub(A);
    return {
      pos: A.clone().add(d.clone().multiplyScalar(0.5)),
      quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()),
      len: d.length(),
    };
  }, [a, b]);
  return (
    <mesh position={pos} quaternion={quat}>
      <cylinderGeometry args={[r, r, len, 14]} />
      {children}
    </mesh>
  );
}
export function Pipe({ pts, r, closed = false, children }: { pts: V3[]; r: number; closed?: boolean; children: ReactNode }) {
  const geo = useMemo(() => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(vec), closed), pts.length * 14, r, 10, closed), [pts, r, closed]);
  return <mesh geometry={geo}>{children}</mesh>;
}
/** Trụ tròn trục Z. */
export function DiscZ({ at, r, h, seg = 32, children }: { at: V3; r: number; h: number; seg?: number; children: ReactNode }) {
  return (
    <mesh position={at} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[r, r, h, seg]} />
      {children}
    </mesh>
  );
}
/** Lò xo giảm xóc: xoắn ốc từ a tới b. */
export function Spring({ a, b, r, turns = 7, black = false }: { a: V3; b: V3; r: number; turns?: number; black?: boolean }) {
  const geo = useMemo(() => {
    const A = vec(a);
    const d = vec(b).sub(A);
    const L = d.length();
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= turns * 16; i++) {
      const t = i / (turns * 16);
      const ang = t * turns * Math.PI * 2;
      pts.push(new THREE.Vector3(r * Math.cos(ang), t * L, r * Math.sin(ang)));
    }
    const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), turns * 16, 0.0055, 6, false);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate(A.x, A.y, A.z);
    return g;
  }, [a, b, r, turns]);
  return <mesh geometry={geo}>{black ? <Gloss /> : <Chrome />}</mesh>;
}

// ── Bánh xe: vành 10 inch, lốp dày gai xương cá; trước: 5 chấu cánh quạt + phanh tang trống; sau: môtơ trong may-ơ ──
const TUBE = 0.04; // nửa chiều dày lốp
const RIM = EB.r - 2 * TUBE + 0.006; // bán kính vành

/** Gai lốp xương cá: các vạch chữ V quanh mặt lốp (gộp một khối). */
function useTread(): THREE.BufferGeometry {
  return useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    const n = 44;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (const s of [1, -1]) {
        const g = new THREE.BoxGeometry(0.004, 0.026, 0.005);
        g.rotateX(s * 1.0);
        g.translate(0, 0, s * 0.014);
        g.rotateZ(a);
        g.translate((EB.r - 0.0035) * Math.cos(a), (EB.r - 0.0035) * Math.sin(a), 0);
        gs.push(g.toNonIndexed());
      }
    }
    return mergeGeometries(gs)!;
  }, []);
}

/** Chấu cánh quạt: dải cong từ may-ơ ra vành, gốc hẹp ngọn rộng. */
function useFanSpoke(): THREE.ExtrudeGeometry {
  return useMemo(() => {
    const r0 = 0.05;
    const r1 = RIM - 0.008;
    const s = new THREE.Shape();
    const pt = (r: number, a: number) => new THREE.Vector2(r * Math.cos(a), r * Math.sin(a));
    const a0 = pt(r0, -0.22);
    s.moveTo(a0.x, a0.y);
    const m1 = pt((r0 + r1) / 2, 0.1);
    const e1 = pt(r1, 0.2);
    s.quadraticCurveTo(m1.x, m1.y, e1.x, e1.y);
    const e2 = pt(r1, 0.62);
    s.quadraticCurveTo(pt(r1 + 0.01, 0.41).x, pt(r1 + 0.01, 0.41).y, e2.x, e2.y);
    const m2 = pt((r0 + r1) / 2, 0.42);
    const b0 = pt(r0, 0.22);
    s.quadraticCurveTo(m2.x, m2.y, b0.x, b0.y);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.022, bevelEnabled: true, bevelThickness: 0.004, bevelSize: 0.003, bevelSegments: 2, curveSegments: 8 });
    g.translate(0, 0, -0.011);
    return g;
  }, []);
}

function Wheel({ at, motor }: { at: V3; motor?: boolean }) {
  const R = EB.r;
  const tread = useTread();
  const fan = useFanSpoke();
  const spokes = useMemo(() => Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2 + 0.3), []);
  return (
    <group position={at}>
      <mesh scale={[1, 1, 1.15]}>
        <torusGeometry args={[R - TUBE, TUBE, 22, 72]} />
        <Rubber />
      </mesh>
      <mesh geometry={tread}>
        <meshStandardMaterial color="#111214" roughness={1} />
      </mesh>
      {/* vân hông lốp */}
      {[0.041, -0.041].map((z) => (
        <mesh key={z} position={[0, 0, z]}>
          <torusGeometry args={[R - TUBE - 0.006, 0.0025, 4, 72]} />
          <meshStandardMaterial color="#2C2E33" roughness={1} />
        </mesh>
      ))}
      {/* vành thép sơn đen bóng */}
      <mesh scale={[1, 1, 1.6]}>
        <torusGeometry args={[RIM, 0.01, 10, 72]} />
        <Gloss />
      </mesh>
      {motor ? (
        <>
          {/* vỏ môtơ trong may-ơ chiếm gần hết lòng vành */}
          <DiscZ at={[0, 0, 0]} r={RIM - 0.006} h={0.1} seg={48}>
            <Gloss />
          </DiscZ>
          {/* đường viền cong trang trí trên mặt môtơ (không chữ) */}
          {[0, Math.PI].map((rot) => (
            <group key={rot} position={[0, 0, 0.051]} rotation={[0, 0, rot]}>
              <mesh>
                <torusGeometry args={[0.07, 0.0035, 6, 40, 2.2]} />
                <meshStandardMaterial color="#E6E8EB" roughness={0.3} metalness={0.6} />
              </mesh>
              <Seg a={[0.07, 0, 0]} b={[0.1, -0.025, 0]} r={0.0035}>
                <meshStandardMaterial color="#E6E8EB" roughness={0.3} metalness={0.6} />
              </Seg>
            </group>
          ))}
          <DiscZ at={[0, 0, 0.052]} r={0.025} h={0.004}>
            <Alu />
          </DiscZ>
          {/* phanh cơ (tang trống) bên phải */}
          <DiscZ at={[0, 0, -0.058]} r={0.07} h={0.018}>
            <Satin />
          </DiscZ>
        </>
      ) : (
        <>
          {spokes.map((a) => (
            <mesh key={a} geometry={fan} rotation={[0, 0, a]}>
              <Gloss />
            </mesh>
          ))}
          <DiscZ at={[0, 0, 0]} r={0.05} h={0.075}>
            <Gloss />
          </DiscZ>
          {/* phanh tang trống bên phải + tay đòn phanh */}
          <DiscZ at={[0, 0, -0.05]} r={0.072} h={0.028}>
            <Satin />
          </DiscZ>
          <Seg a={[-0.03, -0.04, -0.068]} b={[-0.075, -0.1, -0.068]} r={0.007}>
            <Satin />
          </Seg>
        </>
      )}
      {/* trục + ốc trục */}
      <DiscZ at={[0, 0, 0]} r={0.011} h={0.17}>
        <Chrome />
      </DiscZ>
      {[0.085, -0.085].map((z) => (
        <DiscZ key={z} at={[0, 0, z]} r={0.017} h={0.012} seg={6}>
          <Chrome />
        </DiscZ>
      ))}
    </group>
  );
}

// ── Các bộ phận ─────────────────────────────────────────────────────────────────────────────────────────────
// Yếm trước (màu sơn) – mặt trước gần thẳng đứng, đỉnh bo tròn, thu hẹp dần lên trên.
const COWL: P[] = [
  [0.3, 0.805, 0.03],
  [0.47, 0.83, 0.06],
  [0.565, 0.76, 0.05],
  [0.57, 0.53, 0.05],
  [0.5, 0.47, 0.03],
  [0.41, 0.47, 0.02],
  [0.355, 0.56, 0.03],
  [0.315, 0.72, 0.02],
];
const COWL_TAPER: Taper = { axis: "y", from: 0.56, to: 0.83, k: 0.8 };
// Mảng ốp hai bên yếm (ngọc trai) – cao gần tới đỉnh, ôm cạnh sau.
const COWL_SIDE: P[] = [
  [0.318, 0.79, 0.02],
  [0.42, 0.8, 0.03],
  [0.47, 0.6, 0.04],
  [0.43, 0.48, 0.02],
  [0.41, 0.475, 0.0],
  [0.355, 0.56, 0.02],
];
// Ốp che chân phía sau yếm (nhựa đen) xuống tới sàn.
const LEG_SHIELD: P[] = [
  [0.265, 0.8, 0.02],
  [0.34, 0.8, 0.0],
  [0.41, 0.47, 0.0],
  [0.41, 0.33, 0.02],
  [0.34, 0.33, 0.02],
];
// Sàn để chân + gầm (nhựa đen).
const FLOOR: P[] = [
  [0.41, 0.34, 0.02],
  [0.41, 0.21, 0.05],
  [0.35, 0.15, 0.04],
  [-0.08, 0.15, 0.05],
  [-0.22, 0.24, 0.05],
  [-0.3, 0.33, 0.03],
  [-0.06, 0.36, 0.0],
  [0.0, 0.335, 0.0],
];
// Thân giữa (đen) từ sàn lên dưới yên.
const TUNNEL: P[] = [
  [0.01, 0.335, 0.0],
  [-0.06, 0.665, 0.0],
  [-0.2, 0.665, 0.0],
  [-0.2, 0.34, 0.0],
];
// Ốp thân sau (ngọc trai) – mảng lớn dưới yên, bên trong là hộc đựng đồ.
const SIDE_BODY: P[] = [
  [-0.055, 0.665, 0.02],
  [-0.47, 0.665, 0.04],
  [-0.47, 0.6, 0.05],
  [-0.37, 0.45, 0.07],
  [-0.3, 0.41, 0.03],
  [-0.04, 0.335, 0.03],
  [-0.01, 0.36, 0.02],
];
// Yên người lái (thon dần về trước) và yên sau vuông (tách rời).
const SEAT: P[] = [
  [-0.03, 0.665, 0.0],
  [-0.015, 0.715, 0.035],
  [-0.08, 0.75, 0.04],
  [-0.43, 0.752, 0.04],
  [-0.47, 0.72, 0.02],
  [-0.47, 0.665, 0.0],
];
const SEAT_TAPER: Taper = { axis: "x", from: -0.4, to: -0.02, k: 0.7 };
const PILLION: P[] = [
  [-0.53, 0.68, 0.0],
  [-0.53, 0.735, 0.03],
  [-0.79, 0.738, 0.035],
  [-0.8, 0.69, 0.02],
  [-0.79, 0.68, 0.0],
];
// Đuôi xe dạng khay (ngọc trai) dưới yên sau.
const TAIL: P[] = [
  [-0.47, 0.684, 0.0],
  [-0.845, 0.684, 0.035],
  [-0.875, 0.645, 0.03],
  [-0.83, 0.612, 0.02],
  [-0.5, 0.612, 0.02],
];

/** Mặt sau ốp che chân: điểm trên bề mặt tại độ cao y + hướng pháp tuyến (để gắn ổ khóa, móc treo). */
const SHIELD_N = new THREE.Vector2(-0.47, -0.075).normalize();
const shieldAt = (y: number): V3 => {
  const x = 0.34 + ((y - 0.33) / 0.47) * -0.075;
  return [x + SHIELD_N.x * 0.019, y + SHIELD_N.y * 0.019, 0];
};
const SHIELD_ROT = Math.PI / 2 + Math.atan2(-SHIELD_N.y, -SHIELD_N.x);

function darker(c: string, k: number): string {
  return "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
}

function Body({ color }: { color: string }) {
  const ign = shieldAt(0.7);
  const hook = shieldAt(0.66);
  return (
    <group>
      <Slab pts={COWL} w={0.26} bevel={0.035} taper={COWL_TAPER}>
        <Paint color={color} />
      </Slab>
      <Slab pts={COWL_SIDE} w={0.272} bevel={0.012} taper={COWL_TAPER}>
        <Pearl />
      </Slab>
      <Slab pts={LEG_SHIELD} w={0.25} bevel={0.02}>
        <Black />
      </Slab>
      <Slab pts={FLOOR} w={0.3} bevel={0.025}>
        <Black />
      </Slab>
      <Slab pts={TUNNEL} w={0.22} bevel={0.02}>
        <Black />
      </Slab>
      <Slab pts={SIDE_BODY} w={0.34} bevel={0.035}>
        <Pearl />
      </Slab>
      <Slab pts={TAIL} w={0.2} bevel={0.03}>
        <Pearl />
      </Slab>
      {/* cằm phình dưới đèn + hai gân chạy từ cạnh đèn xuống */}
      <Slab
        pts={[
          [0.55, 0.598, 0.0],
          [0.6, 0.596, 0.02],
          [0.597, 0.535, 0.03],
          [0.55, 0.515, 0.0],
        ]}
        w={0.17}
        bevel={0.018}
      >
        <Paint color={color} />
      </Slab>
      {[1, -1].map((s) => (
        <Pipe
          key={s}
          pts={[
            [0.602, 0.72, s * 0.085],
            [0.602, 0.64, s * 0.098],
            [0.598, 0.56, s * 0.095],
            [0.585, 0.5, s * 0.085],
          ]}
          r={0.005}
        >
          <Paint color={darker(color, 0.93)} />
        </Pipe>
      ))}
      {/* gân chống trượt trên sàn */}
      {Array.from({ length: 6 }, (_, i) => (
        <mesh key={i} position={[0.3 - i * 0.055, 0.349, 0]}>
          <boxGeometry args={[0.028, 0.006, 0.22]} />
          <meshStandardMaterial color="#2B2E33" roughness={0.8} />
        </mesh>
      ))}
      {/* chỉ màu trang trí (không phải logo): thân sau xanh lá + vàng nâu; góc yếm cam + vàng nâu kiểu bậc thang */}
      {[0.172, -0.172].map((z) => (
        <group key={z}>
          <Pipe
            pts={[
              [-0.08, 0.52, z],
              [-0.2, 0.43, z],
              [-0.3, 0.44, z * 0.99],
              [-0.36, 0.5, z * 0.97],
            ]}
            r={0.0045}
          >
            <meshStandardMaterial color="#3FB56A" roughness={0.4} />
          </Pipe>
          <Pipe
            pts={[
              [-0.07, 0.545, z],
              [-0.2, 0.455, z],
              [-0.3, 0.465, z * 0.99],
              [-0.35, 0.52, z * 0.97],
            ]}
            r={0.0035}
          >
            <meshStandardMaterial color="#C9A15A" roughness={0.4} />
          </Pipe>
        </group>
      ))}
      {[0.138, -0.138].map((z) => (
        <group key={z}>
          <Pipe
            pts={[
              [0.355, 0.56, z],
              [0.38, 0.51, z],
              [0.45, 0.495, z],
            ]}
            r={0.004}
          >
            <meshStandardMaterial color="#F08A3C" roughness={0.4} />
          </Pipe>
          <Pipe
            pts={[
              [0.365, 0.575, z],
              [0.39, 0.527, z],
              [0.45, 0.513, z],
            ]}
            r={0.0035}
          >
            <meshStandardMaterial color="#C9A15A" roughness={0.4} />
          </Pipe>
        </group>
      ))}
      {/* ổ khóa cơ + chìa (mặt sau ốp che chân, lệch phải) */}
      <group position={[ign[0], ign[1], -0.05]} rotation={[0, 0, SHIELD_ROT]}>
        <mesh>
          <cylinderGeometry args={[0.024, 0.026, 0.012, 28]} />
          <Chrome />
        </mesh>
        <mesh position={[0, 0.007, 0]}>
          <cylinderGeometry args={[0.016, 0.016, 0.004, 24]} />
          <Black />
        </mesh>
        {/* chìa khóa: đầu nhựa đen + lưỡi thép */}
        <group position={[0, 0.02, 0]}>
          <RoundedBox args={[0.012, 0.03, 0.022]} radius={0.004} position={[0, 0.006, 0]}>
            <Black />
          </RoundedBox>
          <mesh position={[0.026, -0.004, 0]}>
            <boxGeometry args={[0.03, 0.004, 0.009]} />
            <Chrome />
          </mesh>
        </group>
      </group>
      {/* móc treo đồ (lệch trái) */}
      <group position={[hook[0], hook[1], 0.06]} rotation={[0, 0, SHIELD_ROT]}>
        <RoundedBox args={[0.035, 0.02, 0.022]} radius={0.006} position={[0, 0.008, 0]}>
          <Black />
        </RoundedBox>
        <RoundedBox args={[0.02, 0.03, 0.02]} radius={0.006} position={[0.018, 0.022, 0]}>
          <Black />
        </RoundedBox>
      </group>
    </group>
  );
}

/** Đường chỉ khâu trên mặt yên: vòng kín bo góc, bề rộng theo độ thon của yên. */
function Stitch({ x0, x1, hw, y, taper }: { x0: number; x1: number; hw: number; y: number; taper?: Taper }) {
  const pts = useMemo(() => {
    const out: V3[] = [];
    const k = (x: number) => (taper ? taperAt(taper, x) : 1);
    const n = 10;
    for (let i = 0; i <= n; i++) out.push([x0 + ((x1 - x0) * i) / n, y, hw * k(x0 + ((x1 - x0) * i) / n)]);
    for (let i = 0; i <= n; i++) out.push([x1 - ((x1 - x0) * i) / n, y, -hw * k(x1 - ((x1 - x0) * i) / n)]);
    return out;
  }, [x0, x1, hw, y, taper]);
  return (
    <Pipe pts={pts} r={0.0018} closed>
      <meshStandardMaterial color="#D9D6CF" roughness={0.8} />
    </Pipe>
  );
}

function Seats({ open }: { open?: boolean }) {
  return (
    <group>
      {/* yên trước có bản lề phía trước: mở lên để lộ hộc đựng đồ */}
      <group position={[-0.02, 0.69, 0]} rotation={[0, 0, open ? -1.15 : 0]}>
        <group position={[0.02, -0.69, 0]}>
          <Slab pts={SEAT} w={0.29} bevel={0.035} taper={SEAT_TAPER}>
            <Leather />
          </Slab>
          <Stitch x0={-0.43} x1={-0.07} hw={0.1} y={0.7535} taper={SEAT_TAPER} />
          {open && (
            // mặt dưới yên: tấm nhựa đen
            <mesh position={[-0.25, 0.664, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <planeGeometry args={[0.4, 0.22]} />
              <meshStandardMaterial color="#2A2C31" roughness={0.7} side={THREE.DoubleSide} />
            </mesh>
          )}
        </group>
      </group>
      <Slab pts={PILLION} w={0.25} bevel={0.03}>
        <Leather />
      </Slab>
      <Stitch x0={-0.765} x1={-0.56} hw={0.082} y={0.7395} />
      {/* tay dắt chữ U lật, ống đen bóng, chân cắm vào thân (nắp tròn đen) */}
      <Pipe
        pts={[
          [-0.475, 0.66, 0.1],
          [-0.485, 0.75, 0.1],
          [-0.5, 0.785, 0.07],
          [-0.505, 0.79, 0.0],
          [-0.5, 0.785, -0.07],
          [-0.485, 0.75, -0.1],
          [-0.475, 0.66, -0.1],
        ]}
        r={0.012}
      >
        <Gloss />
      </Pipe>
      {[0.1, -0.1].map((z) => (
        <DiscZ key={z} at={[-0.475, 0.667, z]} r={0.02} h={0.01}>
          <Black />
        </DiscZ>
      ))}
    </group>
  );
}

/** Hộc đựng đồ dưới yên (thấy khi mở yên): lòng hộc đen + mũ bảo hiểm nửa đầu. */
function SeatBin() {
  return (
    <group>
      <mesh position={[-0.255, 0.698, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.38, 0.27]} />
        <meshStandardMaterial color="#0E0F11" roughness={0.9} />
      </mesh>
      {/* viền miệng hộc */}
      <Pipe
        pts={[
          [-0.065, 0.7, 0.135],
          [-0.445, 0.7, 0.135],
          [-0.445, 0.7, -0.135],
          [-0.065, 0.7, -0.135],
        ]}
        r={0.006}
        closed
      >
        <Black />
      </Pipe>
      {/* mũ bảo hiểm nửa đầu đặt úp trong hộc (phần dưới khuất trong thân xe) */}
      <group position={[-0.26, 0.645, 0]}>
        <mesh scale={[1, 0.82, 0.92]}>
          <sphereGeometry args={[0.125, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#2E5E47" roughness={0.6} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1, 0.92, 1]}>
          <torusGeometry args={[0.125, 0.008, 8, 40]} />
          <Black />
        </mesh>
      </group>
    </group>
  );
}

function FrontFork() {
  const top = 0.5;
  return (
    <group>
      {[0.075, -0.075].map((z) => (
        <group key={z}>
          <Seg a={[steer(top), top, z]} b={[steer(0.36), 0.36, z]} r={0.017}>
            <Chrome />
          </Seg>
          <Seg a={[steer(0.38), 0.38, z]} b={[EB.front + 0.005, EB.r - 0.01, z]} r={0.024}>
            <Black />
          </Seg>
        </group>
      ))}
      {/* dây phanh trước (cơ) xuống tay đòn phanh tang trống bên phải */}
      <Pipe
        pts={[
          [0.42, 0.5, -0.11],
          [0.5, 0.42, -0.11],
          [0.56, 0.3, -0.1],
          [EB.front - 0.07, EB.r - 0.1, -0.075],
        ]}
        r={0.004}
      >
        <Black />
      </Pipe>
      <Spring a={[EB.front - 0.06, EB.r - 0.085, -0.075]} b={[EB.front - 0.075, EB.r - 0.11, -0.075]} r={0.006} turns={4} />
    </group>
  );
}

function Fenders({ color }: { color: string }) {
  const bolt = (c: V3, r: number, a: number, z: number): V3 => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] + r * Math.sin((a * Math.PI) / 180), z];
  return (
    <group>
      <Arc c={FW} ri={EB.r + 0.02} ro={EB.r + 0.045} a0={16} a1={182} w={0.15}>
        <Paint color={color} />
      </Arc>
      {[1, -1].map((s) => (
        <DiscZ key={s} at={bolt(FW, EB.r + 0.03, 120, s * 0.077)} r={0.009} h={0.006}>
          <Satin />
        </DiscZ>
      ))}
      {/* chắn bùn sau bao trọn nửa bánh, gân dập nổi dọc giữa */}
      <Arc c={RW} ri={EB.r + 0.025} ro={EB.r + 0.047} a0={30} a1={172} w={0.16}>
        <Paint color={color} />
      </Arc>
      <Arc c={RW} ri={EB.r + 0.04} ro={EB.r + 0.054} a0={40} a1={168} w={0.035}>
        <Paint color={color} />
      </Arc>
    </group>
  );
}

function Steering() {
  const baseY = 0.8;
  const topY = 0.955;
  const col: V3 = [steer(topY), topY, 0];
  const bar: V3[] = [
    [0.21, 1.005, -0.33],
    [0.225, 1.005, -0.24],
    [0.3, 0.99, -0.13],
    [col[0] - 0.01, col[1] + 0.005, 0],
    [0.3, 0.99, 0.13],
    [0.225, 1.005, 0.24],
    [0.21, 1.005, 0.33],
  ];
  return (
    <group>
      {/* cổ lái: khối đen thon từ đỉnh yếm lên đồng hồ */}
      <Slab
        pts={[
          [steer(baseY) - 0.11, baseY, 0.01],
          [steer(baseY) + 0.02, baseY, 0.01],
          [col[0] + 0.035, topY, 0.015],
          [col[0] - 0.04, topY, 0.015],
        ]}
        w={0.075}
        bevel={0.015}
      >
        <Black />
      </Slab>
      <Pipe pts={bar} r={0.011}>
        <Gloss />
      </Pipe>
      {[1, -1].map((s) => (
        <group key={s}>
          {/* tay nắm cao su */}
          <Seg a={[0.218, 1.005, s * 0.255]} b={[0.208, 1.005, s * 0.345]} r={0.018}>
            <Rubber />
          </Seg>
          {/* cụm công tắc */}
          <RoundedBox args={[0.045, 0.04, 0.035]} radius={0.01} position={[0.225, 1.005, s * 0.232]}>
            <Black />
          </RoundedBox>
          {/* tay phanh */}
          <Seg a={[0.24, 1.0, s * 0.245]} b={[0.262, 0.99, s * 0.35]} r={0.006}>
            <Satin />
          </Seg>
          {/* dây phanh, dây điện chạy cong về cổ lái */}
          <Pipe
            pts={[
              [0.235, 0.995, s * 0.235],
              [0.28, 0.95, s * 0.2],
              [0.33, 0.93, s * 0.1],
              [col[0] + 0.03, 0.9, s * 0.02],
            ]}
            r={0.004}
          >
            <Black />
          </Pipe>
        </group>
      ))}
    </group>
  );
}

/** Gương chiếu hậu hai bên: chân + mặt gương bầu dục. */
function Mirrors() {
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          {/* gương chiếu hậu: chân + mặt gương bầu dục */}
          <Pipe
            pts={[
              [0.25, 1.0, s * 0.2],
              [0.255, 1.06, s * 0.235],
              [0.245, 1.12, s * 0.29],
            ]}
            r={0.006}
          >
            <Black />
          </Pipe>
          <group position={[0.24, 1.15, s * 0.31]}>
            <mesh rotation={[0, 0, Math.PI / 2]} scale={[1, 1, 0.78]}>
              <cylinderGeometry args={[0.058, 0.058, 0.022, 28]} />
              <Black />
            </mesh>
            <mesh position={[-0.0115, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[1, 0.78, 1]}>
              <circleGeometry args={[0.052, 28]} />
              <meshStandardMaterial color="#C9D3DD" roughness={0.05} metalness={0.9} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

/** Pin (ắc quy) đặt dưới sàn để chân – nằm khuất trong thân, chỉ thấy khi bóc tách. */
function Battery() {
  return (
    <group>
      <RoundedBox args={[0.34, 0.1, 0.2]} radius={0.015} position={[0.17, 0.235, 0]}>
        <meshPhysicalMaterial color="#24427A" roughness={0.35} clearcoat={0.6} />
      </RoundedBox>
      <RoundedBox args={[0.06, 0.03, 0.08]} radius={0.008} position={[0.03, 0.29, 0]}>
        <Black />
      </RoundedBox>
    </group>
  );
}

/** Bộ điều khiển điện – hộp nhôm có cánh tản nhiệt, nằm khuất dưới yên. */
function Controller() {
  return (
    <group position={[-0.17, 0.48, 0]}>
      <RoundedBox args={[0.13, 0.06, 0.09]} radius={0.01}>
        <Alu />
      </RoundedBox>
      {[-0.03, 0, 0.03].map((z) => (
        <mesh key={z} position={[0, 0.036, z]}>
          <boxGeometry args={[0.12, 0.012, 0.006]} />
          <Alu />
        </mesh>
      ))}
    </group>
  );
}

/** Mặt đồng hồ LCD vẽ bằng canvas: READY, tốc độ 00 km/h, mức pin, quãng đường, % pin (không logo). */
export function useDashTexture(): THREE.CanvasTexture {
  const tex = useMemo(() => {
    const cv = document.createElement("canvas");
    cv.width = 600;
    cv.height = 400;
    const c = cv.getContext("2d")!;
    c.fillStyle = "#07090C";
    c.fillRect(0, 0, 600, 400);
    // ánh phản chiếu kính
    const g = c.createLinearGradient(0, 0, 600, 400);
    g.addColorStop(0, "rgba(255,255,255,0.10)");
    g.addColorStop(0.5, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 600, 400);
    c.strokeStyle = "#2E9BD6";
    c.lineWidth = 5;
    c.beginPath();
    c.moveTo(60, 92);
    c.lineTo(230, 92);
    c.moveTo(370, 92);
    c.lineTo(540, 92);
    c.stroke();
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = "#2FD06B";
    c.font = "bold 36px Arial, sans-serif";
    c.fillText("READY", 300, 92);
    c.fillStyle = "#E8F6FF";
    c.font = "bold 150px 'Courier New', monospace";
    c.fillText("00", 300, 200);
    c.font = "bold 30px Arial, sans-serif";
    c.fillText("KM/H", 440, 248);
    c.fillStyle = "#5B6B7A";
    c.fillText("SPORT", 130, 205);
    c.fillStyle = "#E8F6FF";
    c.font = "bold 30px Arial, sans-serif";
    c.fillText("TRIP", 230, 300);
    c.font = "bold 56px 'Courier New', monospace";
    c.fillText("0", 270, 350);
    c.fillText("5", 400, 350);
    c.font = "bold 22px Arial, sans-serif";
    c.fillText("SOC", 470, 330);
    c.fillText("%", 470, 362);
    // biểu tượng pin
    c.strokeStyle = "#E8F6FF";
    c.lineWidth = 5;
    c.strokeRect(495, 150, 52, 104);
    c.fillStyle = "#E8F6FF";
    c.fillRect(510, 140, 22, 10);
    c.fillStyle = "#F2D21B";
    c.fillRect(504, 196, 34, 14);
    c.fillRect(504, 216, 34, 14);
    c.fillStyle = "#D8312B";
    c.fillRect(504, 236, 34, 12);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, []);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

function Dash() {
  const tex = useDashTexture();
  const topY = 0.955;
  const x = steer(topY);
  return (
    // lật lại theo Z: cả xe lật gương ở lớp ngoài, đồng hồ lật thêm một lần để chữ đọc xuôi
    <group position={[x, topY, 0]} scale={MIRROR}>
      {/* hai trụ crôm ngắn */}
      {[0.035, -0.035].map((z) => (
        <Seg key={z} a={[0, 0, z]} b={[0, 0.025, z]} r={0.006}>
          <Chrome />
        </Seg>
      ))}
      {/* màn hình chữ nhật bo góc lớn, kính đen bóng, nghiêng về phía người lái */}
      <group position={[0, 0.07, 0]} rotation={[0, 0, -0.5]}>
        <RoundedBox args={[0.016, 0.092, 0.138]} radius={0.007}>
          <Gloss />
        </RoundedBox>
        <mesh position={[-0.0083, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.124, 0.08]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.55} roughness={0.12} />
        </mesh>
      </group>
    </group>
  );
}

function FrontLights({ color }: { color: string }) {
  return (
    <group>
      <group position={[0.6, 0.655, 0]}>
        {/* viền hốc đèn (sơn sẫm hơn) */}
        <RoundedBox args={[0.012, 0.128, 0.215]} radius={0.006} position={[-0.004, 0, 0]}>
          <Paint color={darker(color, 0.82)} />
        </RoundedBox>
        {/* đèn định vị LED bao quanh */}
        <RoundedBox args={[0.02, 0.105, 0.19]} radius={0.009}>
          <Glow color="#F4F8FF" k={1.1} />
        </RoundedBox>
        <RoundedBox args={[0.022, 0.075, 0.155]} radius={0.007} position={[0.002, 0, 0]}>
          <meshPhysicalMaterial color="#1A1E24" roughness={0.1} clearcoat={1} />
        </RoundedBox>
        {/* đèn pha LED: thấu kính tròn có viền phản quang */}
        <mesh position={[0.013, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.03, 0.03, 0.004, 28]} />
          <meshStandardMaterial color="#8E98A4" roughness={0.15} metalness={0.9} />
        </mesh>
        <mesh position={[0.013, 0, 0]} scale={[0.55, 1, 1]}>
          <sphereGeometry args={[0.021, 24, 16]} />
          <meshPhysicalMaterial color="#DDE6F0" roughness={0.02} metalness={0.1} clearcoat={1} emissive="#BFD4FF" emissiveIntensity={0.25} />
        </mesh>
      </group>
      {/* xi nhan trước hình giọt nước, vỏ trong, bóng LED cam bên trong */}
      {[1, -1].map((s) => (
        <group key={s} position={[0.47, 0.738, 0]}>
          <Seg a={[0, 0, s * 0.11]} b={[0, 0, s * 0.15]} r={0.008}>
            <Black />
          </Seg>
          <mesh position={[0, 0, s * 0.158]}>
            <sphereGeometry args={[0.015, 16, 12]} />
            <meshPhysicalMaterial color="#F3F4F5" roughness={0.08} transmission={0.3} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0, s * 0.175]} rotation={[(s * Math.PI) / 2, 0, 0]} scale={[1.25, 1, 0.75]}>
            <coneGeometry args={[0.016, 0.034, 16]} />
            <meshPhysicalMaterial color="#F3F4F5" roughness={0.08} transmission={0.3} clearcoat={1} />
          </mesh>
          <mesh position={[0, 0, s * 0.165]}>
            <sphereGeometry args={[0.008, 10, 8]} />
            <Glow color="#FFA43A" k={0.5} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function RearLights() {
  return (
    <group>
      {/* cụm đèn hậu LED dài dưới khay đuôi */}
      <RoundedBox args={[0.04, 0.045, 0.15]} radius={0.018} position={[-0.86, 0.595, 0]}>
        <meshPhysicalMaterial color="#C8151C" emissive="#E0262B" emissiveIntensity={0.5} roughness={0.1} clearcoat={1} />
      </RoundedBox>
      {[-0.03, 0, 0.03].map((z) => (
        <mesh key={z} position={[-0.881, 0.595, z]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.022, 0.026]} />
          <Glow color="#FF4A4F" k={1} />
        </mesh>
      ))}
      {/* tấm phản quang đỏ chữ nhật */}
      <RoundedBox args={[0.012, 0.028, 0.07]} radius={0.004} position={[-0.865, 0.552, 0]}>
        <meshStandardMaterial color="#C81E24" roughness={0.25} emissive="#5A0A0C" />
      </RoundedBox>
      {/* xi nhan sau: tròn, kính trong, viền crôm, chân ngang */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Seg a={[-0.855, 0.555, s * 0.035]} b={[-0.855, 0.555, s * 0.1]} r={0.008}>
            <Black />
          </Seg>
          <group position={[-0.86, 0.555, s * 0.118]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[0.02, 0.02, 0.03, 20]} />
              <Chrome />
            </mesh>
            <mesh position={[0, 0.016, 0]}>
              <cylinderGeometry args={[0.017, 0.017, 0.004, 20]} />
              <meshPhysicalMaterial color="#F6F6F6" roughness={0.05} clearcoat={1} emissive="#FFF4D6" emissiveIntensity={0.15} />
            </mesh>
          </group>
        </group>
      ))}
      {/* giá biển số kiểu khung: thanh ngang + hai quai thu vào + thanh dưới */}
      <Seg a={[-0.87, 0.53, 0.085]} b={[-0.87, 0.53, -0.085]} r={0.008}>
        <Black />
      </Seg>
      {[1, -1].map((s) => (
        <Seg key={s} a={[-0.87, 0.53, s * 0.04]} b={[-0.875, 0.43, s * 0.022]} r={0.008}>
          <Black />
        </Seg>
      ))}
      <Seg a={[-0.875, 0.43, 0.03]} b={[-0.875, 0.43, -0.03]} r={0.008}>
        <Black />
      </Seg>
    </group>
  );
}

function RearDrive() {
  return (
    <group>
      {/* càng sau (bên trái) + hộp che xích to bản có khe (bên phải) */}
      <Slab
        pts={[
          [-0.22, 0.31, 0.03],
          [-0.62, 0.23, 0.03],
          [-0.62, 0.15, 0.03],
          [-0.24, 0.24, 0.03],
        ]}
        w={0.03}
        z={0.095}
        bevel={0.008}
      >
        <Black />
      </Slab>
      <Slab
        pts={[
          [-0.04, 0.33, 0.05],
          [-0.64, 0.25, 0.06],
          [-0.64, 0.13, 0.06],
          [-0.06, 0.2, 0.05],
        ]}
        w={0.05}
        z={-0.1}
        bevel={0.012}
      >
        <Black />
      </Slab>
      {[0, 1].map((i) => (
        <mesh key={i} position={[-0.28 - i * 0.07, 0.25 - i * 0.008, -0.127]} rotation={[0, 0, 0.13]}>
          <boxGeometry args={[0.045, 0.012, 0.004]} />
          <meshStandardMaterial color="#0B0C0E" roughness={0.9} />
        </mesh>
      ))}
      {/* giảm xóc sau: ty crôm + lò xo đen */}
      <Seg a={[-0.38, 0.45, 0.11]} b={[-0.5, 0.24, 0.11]} r={0.009}>
        <Chrome />
      </Seg>
      <Spring a={[-0.39, 0.43, 0.11]} b={[-0.47, 0.29, 0.11]} r={0.022} black />
      {/* gác chân sau gập (nhôm), gắn trên càng */}
      {[1, -1].map((s) => (
        <RoundedBox key={s} args={[0.11, 0.025, 0.035]} radius={0.008} position={[-0.52, 0.33, s * 0.15]} rotation={[0, s * -0.3, 0.45]}>
          <Alu />
        </RoundedBox>
      ))}
      {/* chân chống giữa chữ A (đang gập) */}
      {[0.09, -0.09].map((z) => (
        <Seg key={z} a={[-0.16, 0.19, z]} b={[-0.36, 0.1, z * 1.15]} r={0.012}>
          <Black />
        </Seg>
      ))}
      <Seg a={[-0.36, 0.1, 0.105]} b={[-0.36, 0.1, -0.105]} r={0.012}>
        <Black />
      </Seg>
      <Seg a={[-0.36, 0.1, 0.105]} b={[-0.4, 0.085, 0.14]} r={0.01}>
        <Black />
      </Seg>
    </group>
  );
}

/** Bàn đạp: dấu hiệu của XE ĐẠP điện – đạp chạy được. Trục giữa sau sàn, hai đùi lệch 180°. */
function Pedals({ angle = 0.6 }: { angle?: number }) {
  const C: V3 = [-0.09, 0.26, 0];
  const L = 0.13;
  return (
    <group>
      <DiscZ at={C} r={0.045} h={0.33}>
        <Black />
      </DiscZ>
      {[1, -1].map((s) => {
        const a = s > 0 ? angle : angle + Math.PI;
        const end: V3 = [C[0] + L * Math.cos(a), C[1] + L * Math.sin(a), s * 0.185];
        return (
          <group key={s}>
            <Seg a={[C[0], C[1], s * 0.175]} b={end} r={0.011}>
              <Black />
            </Seg>
            <group position={[end[0], end[1], s * 0.225]}>
              <RoundedBox args={[0.085, 0.022, 0.08]} radius={0.006}>
                <Black />
              </RoundedBox>
              {/* phản quang bàn đạp */}
              {[0.043, -0.043].map((x) => (
                <mesh key={x} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <planeGeometry args={[0.06, 0.014]} />
                  <meshStandardMaterial color="#F2A23A" emissive="#7A4300" roughness={0.3} side={THREE.DoubleSide} />
                </mesh>
              ))}
            </group>
          </group>
        );
      })}
    </group>
  );
}

// ── Danh sách bộ phận (để bóc tách sau) + mô hình ghép ──────────────────────────────────────────────────────
export interface EBikeOpts {
  color: string;
  /** Mở yên – thấy hộc đựng đồ với mũ bảo hiểm bên trong. */
  seatOpen?: boolean;
}
export interface EBikePart {
  id: string;
  name: string;
  node: (o: EBikeOpts) => ReactNode;
}

export const EBIKE_SCOOTER_PARTS: readonly EBikePart[] = [
  { id: "than-xe", name: "Thân xe, sàn để chân, ổ khóa, móc treo đồ", node: ({ color }) => <Body color={color} /> },
  { id: "yen", name: "Yên xe, tay dắt", node: ({ seatOpen }) => <Seats open={seatOpen} /> },
  { id: "hoc-yen", name: "Hộc đựng đồ dưới yên", node: ({ seatOpen }) => (seatOpen ? <SeatBin /> : null) },
  { id: "banh-truoc", name: "Bánh trước (phanh tang trống)", node: () => <Wheel at={FW} /> },
  { id: "banh-sau", name: "Bánh sau (động cơ trong may-ơ, phanh cơ)", node: () => <Wheel at={RW} motor /> },
  { id: "phuoc", name: "Giảm xóc trước", node: () => <FrontFork /> },
  { id: "chan-bun", name: "Chắn bùn", node: ({ color }) => <Fenders color={color} /> },
  { id: "tay-lai", name: "Tay lái, tay phanh", node: () => <Steering /> },
  { id: "guong", name: "Gương chiếu hậu", node: () => <Mirrors /> },
  { id: "ac-quy", name: "Pin (ắc quy) dưới sàn", node: () => <Battery /> },
  { id: "bo-dieu-khien", name: "Bộ điều khiển điện", node: () => <Controller /> },
  { id: "dong-ho", name: "Đồng hồ", node: () => <Dash /> },
  { id: "den-truoc", name: "Đèn chiếu sáng, xi nhan trước", node: ({ color }) => <FrontLights color={color} /> },
  { id: "den-sau", name: "Đèn hậu, xi nhan sau, phản quang", node: () => <RearLights /> },
  { id: "truyen-dong", name: "Càng sau, giảm xóc sau, chân chống", node: () => <RearDrive /> },
  { id: "ban-dap", name: "Bàn đạp", node: () => <Pedals /> },
];

export const EBIKE_COLORS = {
  tim: "#C7A6D3",
  xanh: "#7FB8D9",
  hong: "#EDA6B8",
  den: "#3A3D44",
  trang: "#F1F2F4",
} as const;

export function EBikeScooter({ color = EBIKE_COLORS.tim, seatOpen = false }: { color?: string; seatOpen?: boolean }) {
  return (
    <group scale={MIRROR}>
      {EBIKE_SCOOTER_PARTS.map((p) => (
        <group key={p.id}>{p.node({ color, seatOpen })}</group>
      ))}
    </group>
  );
}
