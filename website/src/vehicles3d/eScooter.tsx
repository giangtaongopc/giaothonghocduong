// Xe máy điện tay ga (dáng phổ biến ngoài đường: yếm trước cao sơn bóng, ốp đầu đen có đèn pha LED thấu kính, sàn phẳng, thân
// sau phồng ôm dưới yên, động cơ điện trong may-ơ bánh sau, KHÔNG có bàn đạp). Tỉ lệ đo từ ảnh nhìn ngang của một mẫu xe phổ
// thông; KHÔNG gắn logo / tên hãng / biểu tượng, không chép nguyên thiết kế của hãng nào. Đơn vị mét. X về trước, Y lên, đất y = 0.
// Trái/phải: dựng với +Z = bên TRÁI người ngồi trên xe rồi lật gương ở lớp ngoài (giống vehicles3d/ebikeScooter.tsx).
//   Bên trái: phanh đĩa trước, càng sau to bản + phanh đùm sau, chân chống nghiêng. Bên phải: ổ khóa.
//   Tay phải: tay ga + phanh trước; tay trái: phanh sau.
import { useMemo, type ReactNode } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import {
  Alu,
  Arc,
  Black,
  Chrome,
  DiscZ,
  Gloss,
  Glow,
  Leather,
  MIRROR,
  Paint,
  Pipe,
  Rubber,
  Satin,
  Seg,
  Slab,
  Spring,
  taperAt,
  useDashTexture,
  type P,
  type Taper,
  type V3,
} from "./ebikeScooter";

// ── Kích thước chính ────────────────────────────────────────────────────────────────────────────────────────
export const EM = {
  rF: 0.25, // bán kính ngoài bánh trước (vành 14 inch)
  rR: 0.255, // bánh sau lốp to hơn
  front: 0.66,
  rear: -0.64,
  seatH: 0.78,
} as const;
const FW: V3 = [EM.front, EM.rF, 0];
const RW: V3 = [EM.rear, EM.rR, 0];
/** Trục lái nghiêng ~26°: đi qua tâm bánh trước. */
const steer = (y: number): number => EM.front - 0.5 * (y - EM.rF);

/** Thanh dẹt nối hai điểm trong mặt phẳng XY (chấu vành, càng). */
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

// ── Bánh xe 14 inch: lốp gai xiên, vành đúc đen ─────────────────────────────────────────────────────────────
const T = 0.045; // nửa chiều dày lốp

/** Gai lốp: rãnh xiên chạy ở hai vai lốp (gộp một khối). */
function useMotoTread(R: number, w: number): THREE.BufferGeometry {
  return useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    const n = 40;
    const hz = w / 2;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (const s of [1, -1]) {
        const zc = s * hz * 0.5;
        const rr = R - T + T * Math.sqrt(Math.max(0, 1 - (zc / hz) ** 2)) - 0.0028;
        const g = new THREE.BoxGeometry(0.004, 0.032, 0.004);
        g.rotateX(s * 0.5);
        g.translate(0, 0, zc);
        g.rotateZ(a + s * 0.04);
        g.translate(rr * Math.cos(a), rr * Math.sin(a), 0);
        gs.push(g.toNonIndexed());
      }
    }
    return mergeGeometries(gs)!;
  }, [R, w]);
}

/** Đĩa phanh: vòng thép có lỗ khoan + lỗ hình hạt (không logo). */
function useRotor(): THREE.ExtrudeGeometry {
  return useMemo(() => {
    const s = new THREE.Shape();
    s.absarc(0, 0, 0.105, 0, Math.PI * 2, false);
    const hole = (x: number, y: number, r: number) => {
      const h = new THREE.Path();
      h.absarc(x, y, r, 0, Math.PI * 2, true);
      s.holes.push(h);
    };
    hole(0, 0, 0.056);
    for (let i = 0; i < 30; i++) hole(...polar(0.093, (i / 30) * Math.PI * 2), 0.0042);
    for (let i = 0; i < 10; i++) hole(...polar(0.073, (i / 10) * Math.PI * 2 + 0.2), 0.0085);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false, curveSegments: 18 });
    g.translate(0, 0, -0.002);
    return g;
  }, []);
}

function MotoWheel({ at, R, w, motor }: { at: V3; R: number; w: number; motor?: boolean }) {
  const RIM = R - 2 * T + 0.012;
  const tread = useMotoTread(R, w);
  return (
    <group position={at}>
      <mesh scale={[1, 1, w / (2 * T)]}>
        <torusGeometry args={[R - T, T, 24, 80]} />
        <Rubber />
      </mesh>
      <mesh geometry={tread}>
        <meshStandardMaterial color="#0C0D0F" roughness={1} />
      </mesh>
      {/* vành đúc sơn đen bóng */}
      <mesh scale={[1, 1, 2.4]}>
        <torusGeometry args={[RIM, 0.012, 10, 80]} />
        <Gloss />
      </mesh>
      {motor ? (
        <>
          {/* vỏ động cơ trong may-ơ (BLDC) chiếm gần hết lòng vành, 4 chấu dập + 10 vít viền */}
          <DiscZ at={[0, 0, 0]} r={RIM - 0.006} h={0.13} seg={56}>
            <Gloss />
          </DiscZ>
          {[1, -1].map((s) => (
            <group key={s}>
              {[0, 1, 2, 3].map((i) => (
                <Bar key={i} a={polar(0.03, (i * Math.PI) / 2 + 0.4)} b={polar(RIM - 0.035, (i * Math.PI) / 2 + 0.4)} w={0.05} d={0.01} z={s * 0.066}>
                  <Satin />
                </Bar>
              ))}
              <mesh position={[0, 0, s * 0.066]}>
                <torusGeometry args={[RIM - 0.028, 0.004, 6, 60]} />
                <Satin />
              </mesh>
              {Array.from({ length: 10 }, (_, i) => (
                <DiscZ key={i} at={[...polar(RIM - 0.028, (i / 10) * Math.PI * 2), s * 0.069]} r={0.0055} h={0.005} seg={10}>
                  <Chrome />
                </DiscZ>
              ))}
            </group>
          ))}
          {/* phanh đùm (tang trống) bên trái + tay đòn + lò xo hồi */}
          <DiscZ at={[0, 0, 0.078]} r={0.075} h={0.018}>
            <Satin />
          </DiscZ>
          <Bar a={[0.01, -0.04]} b={[0.035, -0.105]} w={0.014} d={0.008} z={0.09}>
            <Satin />
          </Bar>
          <Spring a={[0.035, -0.105, 0.092]} b={[0.16, -0.12, 0.092]} r={0.007} turns={8} />
          <Seg a={[0.16, -0.12, 0.092]} b={[0.42, -0.1, 0.1]} r={0.0035}>
            <Black />
          </Seg>
        </>
      ) : (
        <>
          {/* 5 chấu kép */}
          {Array.from({ length: 5 }, (_, i) => (i / 5) * Math.PI * 2 + 0.5).map((a) =>
            [1, -1].map((s) => (
              <Bar key={`${a}${s}`} a={polar(0.04, a + s * 0.07)} b={polar(RIM - 0.006, a + s * 0.15)} w={0.019} d={0.024}>
                <Gloss />
              </Bar>
            )),
          )}
          <DiscZ at={[0, 0, 0]} r={0.042} h={0.11}>
            <Gloss />
          </DiscZ>
        </>
      )}
      {/* trục + ốc trục */}
      <DiscZ at={[0, 0, 0]} r={0.011} h={0.2}>
        <Chrome />
      </DiscZ>
      {[0.1, -0.1].map((z) => (
        <DiscZ key={z} at={[0, 0, z]} r={0.017} h={0.012} seg={6}>
          <Chrome />
        </DiscZ>
      ))}
    </group>
  );
}

/** Phanh đĩa trước bên trái: đĩa + moay-ơ đĩa + cùm phanh sau phuộc + ống dầu lên tay phải. */
function FrontDisc() {
  const rotor = useRotor();
  const cal = polar(0.088, (165 * Math.PI) / 180);
  return (
    <group position={FW}>
      <mesh geometry={rotor} position={[0, 0, 0.058]}>
        <meshStandardMaterial color="#C9CDD3" roughness={0.3} metalness={0.9} />
      </mesh>
      <DiscZ at={[0, 0, 0.058]} r={0.058} h={0.006}>
        <Satin />
      </DiscZ>
      {Array.from({ length: 5 }, (_, i) => (
        <DiscZ key={i} at={[...polar(0.045, (i / 5) * Math.PI * 2), 0.063]} r={0.006} h={0.006} seg={6}>
          <Chrome />
        </DiscZ>
      ))}
      {/* cùm phanh: kẹp hai mặt đĩa */}
      <group position={[cal[0], cal[1], 0.058]} rotation={[0, 0, (165 * Math.PI) / 180 - Math.PI / 2]}>
        <RoundedBox args={[0.06, 0.035, 0.05]} radius={0.01}>
          <Black />
        </RoundedBox>
        <DiscZ at={[0, 0, 0.026]} r={0.013} h={0.008}>
          <Satin />
        </DiscZ>
      </group>
      {/* giá cùm bắt vào chân phuộc */}
      <Bar a={[cal[0] + 0.02, cal[1] + 0.01]} b={[-0.005, 0.02]} w={0.018} d={0.01} z={0.085}>
        <Alu />
      </Bar>
    </group>
  );
}

// ── Thân xe ─────────────────────────────────────────────────────────────────────────────────────────────────
// Yếm trước (màu sơn): mặt trước gần đứng, cong xuống sau bánh trước tới sàn.
const COWL: P[] = [
  [0.3, 0.885, 0.02],
  [0.36, 0.905, 0.04],
  [0.44, 0.8, 0.08],
  [0.495, 0.655, 0.05],
  [0.49, 0.5, 0.04],
  [0.43, 0.405, 0.05],
  [0.37, 0.27, 0.05],
  [0.32, 0.19, 0.03],
  [0.29, 0.22, 0.0],
  [0.3, 0.6, 0.0],
];
const COWL_TAPER: Taper = { axis: "y", from: 0.62, to: 0.91, k: 0.5 };
// Ốp che chân phía trong (đen), mặt sau xiên.
const SHIELD: P[] = [
  [0.19, 0.88, 0.02],
  [0.32, 0.9, 0.0],
  [0.33, 0.3, 0.0],
  [0.27, 0.3, 0.02],
];
const SHIELD_TAPER: Taper = { axis: "y", from: 0.6, to: 0.9, k: 0.6 };
const FLOOR: P[] = [
  [0.3, 0.31, 0.0],
  [0.31, 0.235, 0.0],
  [-0.19, 0.235, 0.0],
  [-0.19, 0.31, 0.0],
];
// Viền sơn dưới sàn nối yếm với thân sau.
const BAND: P[] = [
  [0.33, 0.25, 0.0],
  [0.31, 0.18, 0.03],
  [-0.12, 0.175, 0.03],
  [-0.21, 0.25, 0.0],
];
// Khối đen trước yên, từ sàn lên.
const TUNNEL: P[] = [
  [-0.02, 0.66, 0.0],
  [-0.16, 0.62, 0.0],
  [-0.19, 0.31, 0.0],
  [-0.07, 0.31, 0.05],
  [-0.03, 0.42, 0.03],
];
// Thân sau phồng (màu sơn) ôm dưới yên, vuốt nhọn về đuôi.
const REAR_BODY: P[] = [
  [-0.03, 0.67, 0.02],
  [-0.5, 0.74, 0.0],
  [-0.8, 0.835, 0.03],
  [-0.925, 0.775, 0.03],
  [-0.9, 0.7, 0.03],
  [-0.8, 0.68, 0.03],
  [-0.6, 0.645, 0.08],
  [-0.32, 0.53, 0.08],
  [-0.21, 0.33, 0.06],
  [-0.2, 0.24, 0.02],
  [-0.165, 0.24, 0.0],
  [-0.17, 0.45, 0.06],
  [-0.12, 0.6, 0.05],
];
const REAR_TAPER: Taper = { axis: "x", from: -0.55, to: -0.93, k: 0.55 };
// Ốp đen phía trong thân sau (thấy giữa thân và bánh sau).
const INNER: P[] = [
  [-0.3, 0.53, 0.0],
  [-0.6, 0.645, 0.0],
  [-0.9, 0.7, 0.0],
  [-0.9, 0.62, 0.03],
  [-0.64, 0.565, 0.05],
  [-0.42, 0.46, 0.05],
  [-0.26, 0.3, 0.04],
  [-0.2, 0.26, 0.0],
];
const SEAT: P[] = [
  [-0.03, 0.665, 0.0],
  [0.0, 0.725, 0.04],
  [-0.07, 0.785, 0.05],
  [-0.26, 0.78, 0.12],
  [-0.5, 0.85, 0.12],
  [-0.755, 0.885, 0.04],
  [-0.78, 0.85, 0.02],
  [-0.5, 0.74, 0.0],
];
const SEAT_TAPER: Taper = { axis: "x", from: -0.3, to: 0.0, k: 0.62 };
// Tấm chắn bùn sau dài + giá biển số (đen).
const FLAP: P[] = [
  [-0.86, 0.68, 0.0],
  [-0.93, 0.67, 0.02],
  [-1.04, 0.42, 0.02],
  [-1.0, 0.4, 0.02],
  [-0.9, 0.5, 0.04],
  [-0.84, 0.6, 0.0],
];
const HEADSET: P[] = [
  [0.15, 0.995, 0.02],
  [0.22, 1.04, 0.03],
  [0.36, 1.035, 0.04],
  [0.425, 0.975, 0.03],
  [0.41, 0.91, 0.03],
  [0.31, 0.875, 0.03],
  [0.2, 0.9, 0.03],
];
const HEADSET_TAPER: Taper = { axis: "x", from: 0.3, to: 0.44, k: 0.5 };

/** Mặt sau ốp che chân: điểm tại độ cao y (lệch ra khỏi mặt) + góc quay để gắn ổ khóa, hộc nhỏ. */
const SH_D = new THREE.Vector2(0.08, -0.58).normalize();
const SH_N = new THREE.Vector2(-SH_D.y, SH_D.x).multiplyScalar(-1); // pháp tuyến hướng ra sau
const shieldAt = (y: number, out = 0.02): [number, number] => {
  const x = 0.19 + ((0.88 - y) / 0.58) * 0.08;
  return [x + SH_N.x * out, y + SH_N.y * out];
};
const SH_ROT = Math.atan2(SH_N.y, SH_N.x) - Math.PI / 2;

function Body({ color }: { color: string }) {
  const key = shieldAt(0.8, 0.022);
  const box = shieldAt(0.55, 0.012);
  return (
    <group>
      <Slab pts={COWL} w={0.4} bevel={0.035} taper={COWL_TAPER}>
        <Paint color={color} />
      </Slab>
      <Slab pts={SHIELD} w={0.38} bevel={0.02} taper={SHIELD_TAPER}>
        <Black />
      </Slab>
      <Slab pts={FLOOR} w={0.34} bevel={0.02}>
        <Black />
      </Slab>
      <Slab pts={BAND} w={0.36} bevel={0.025}>
        <Paint color={color} />
      </Slab>
      <Slab pts={TUNNEL} w={0.26} bevel={0.02}>
        <Black />
      </Slab>
      <Slab pts={REAR_BODY} w={0.36} bevel={0.03} taper={REAR_TAPER}>
        <Paint color={color} />
      </Slab>
      <Slab pts={INNER} w={0.24} bevel={0.02}>
        <Black />
      </Slab>
      {/* gân dập nổi chạy dọc giữa mặt yếm (thay chỗ biểu tượng của hãng – để trơn) */}
      <Pipe
        pts={[
          [0.475, 0.83, 0],
          [0.512, 0.72, 0],
          [0.52, 0.6, 0],
        ]}
        r={0.006}
      >
        <Paint color={color} />
      </Pipe>
      {/* gân chống trượt trên sàn */}
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[0.26 - i * 0.06, 0.33, 0]}>
          <boxGeometry args={[0.03, 0.005, 0.26]} />
          <meshStandardMaterial color="#2B2E33" roughness={0.85} />
        </mesh>
      ))}
      {/* gác chân sau mạ bạc gắn hai bên thân */}
      {[1, -1].map((s) => (
        <RoundedBox key={s} args={[0.045, 0.13, 0.025]} radius={0.01} position={[-0.39, 0.42, s * 0.2]} rotation={[0, 0, -0.38]}>
          <Alu />
        </RoundedBox>
      ))}
      {/* ổ khóa + chìa: mặt sau ốp che chân, bên phải */}
      <group position={[key[0], key[1], -0.07]} rotation={[0, 0, SH_ROT]}>
        <mesh>
          <cylinderGeometry args={[0.022, 0.024, 0.012, 28]} />
          <Chrome />
        </mesh>
        <mesh position={[0, 0.007, 0]}>
          <cylinderGeometry args={[0.014, 0.014, 0.004, 24]} />
          <Black />
        </mesh>
        <group position={[0, 0.02, 0]}>
          <RoundedBox args={[0.012, 0.03, 0.022]} radius={0.004} position={[0, 0.006, 0]}>
            <Black />
          </RoundedBox>
          <mesh position={[0.024, -0.004, 0]}>
            <boxGeometry args={[0.028, 0.004, 0.009]} />
            <Chrome />
          </mesh>
        </group>
      </group>
      {/* hộc nhỏ phía dưới ốp che chân, bên trái */}
      <group position={[box[0], box[1], 0.07]} rotation={[0, 0, SH_ROT]}>
        <RoundedBox args={[0.1, 0.008, 0.09]} radius={0.003}>
          <meshStandardMaterial color="#111215" roughness={0.9} />
        </RoundedBox>
      </group>
    </group>
  );
}

/** Đường chỉ khâu trên mặt yên: vòng kín theo độ thon của yên. */
function Stitch({ pts, hw, taper }: { pts: [number, number][]; hw: number; taper?: Taper }) {
  const loop = useMemo(() => {
    const k = (x: number) => (taper ? taperAt(taper, x) : 1);
    const out: V3[] = [];
    for (const [x, y] of pts) out.push([x, y, hw * k(x)]);
    for (const [x, y] of [...pts].reverse()) out.push([x, y, -hw * k(x)]);
    return out;
  }, [pts, hw, taper]);
  return (
    <Pipe pts={loop} r={0.0018} closed>
      <meshStandardMaterial color="#D9D6CF" roughness={0.8} />
    </Pipe>
  );
}
const STITCH: [number, number][] = [
  [-0.07, 0.814],
  [-0.2, 0.808],
  [-0.3, 0.82],
  [-0.45, 0.865],
  [-0.6, 0.895],
  [-0.72, 0.908],
];

function Seat({ open }: { open?: boolean }) {
  return (
    <group>
      {/* yên một khối có bản lề phía trước: mở lên để lộ cốp */}
      <group position={[-0.02, 0.69, 0]} rotation={[0, 0, open ? -1.05 : 0]}>
        <group position={[0.02, -0.69, 0]}>
          <Slab pts={SEAT} w={0.3} bevel={0.035} taper={SEAT_TAPER}>
            <Leather />
          </Slab>
          <Stitch pts={STITCH} hw={0.112} taper={SEAT_TAPER} />
          {open && (
            <group position={[-0.39, 0.705, 0]} rotation={[0, 0, -0.215]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <planeGeometry args={[0.72, 0.26]} />
                <meshStandardMaterial color="#2A2C31" roughness={0.7} side={THREE.DoubleSide} />
              </mesh>
            </group>
          )}
        </group>
      </group>
      {/* tay dắt sau mạ bạc ôm hai bên đuôi */}
      <Pipe
        pts={[
          [-0.6, 0.79, 0.175],
          [-0.78, 0.86, 0.16],
          [-0.95, 0.915, 0.12],
          [-0.995, 0.925, 0.04],
          [-0.995, 0.925, -0.04],
          [-0.95, 0.915, -0.12],
          [-0.78, 0.86, -0.16],
          [-0.6, 0.79, -0.175],
        ]}
        r={0.016}
      >
        <Alu />
      </Pipe>
    </group>
  );
}

/** Cốp dưới yên (thấy khi mở yên): lòng cốp đen + mũ bảo hiểm; pin nằm ở đầu cốp (bộ phận riêng). */
function Trunk() {
  // lòng cốp bám theo mặt trên thân xe: đoạn trước thoải, đoạn sau dốc lên đuôi
  const liner = (x: number, y: number, a: number, len: number) => (
    <group position={[x, y, 0]} rotation={[0, 0, a]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[len, 0.27]} />
        <meshStandardMaterial color="#0E0F11" roughness={0.9} />
      </mesh>
    </group>
  );
  return (
    <group>
      {liner(-0.36, 0.748, -0.148, 0.29)}
      {liner(-0.64, 0.815, -0.307, 0.3)}
      {/* viền miệng cốp */}
      <Pipe
        pts={[
          [-0.05, 0.73, 0.14],
          [-0.5, 0.8, 0.135],
          [-0.77, 0.88, 0.11],
          [-0.77, 0.88, -0.11],
          [-0.5, 0.8, -0.135],
          [-0.05, 0.73, -0.14],
        ]}
        r={0.006}
        closed
      >
        <Black />
      </Pipe>
      {/* mũ bảo hiểm nửa đầu đặt úp trong cốp */}
      <group position={[-0.56, 0.77, 0]} rotation={[0, 0, -0.25]}>
        <mesh scale={[1, 0.82, 0.92]}>
          <sphereGeometry args={[0.12, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#F2F2F0" roughness={0.45} />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} scale={[1, 0.92, 1]}>
          <torusGeometry args={[0.12, 0.008, 8, 40]} />
          <Black />
        </mesh>
      </group>
    </group>
  );
}

/** Pin lithium đặt ở đầu cốp dưới yên. */
function Battery() {
  return (
    <group position={[-0.16, 0.642, 0]}>
      <RoundedBox args={[0.2, 0.17, 0.2]} radius={0.015}>
        <meshPhysicalMaterial color="#3A3F48" roughness={0.4} clearcoat={0.5} />
      </RoundedBox>
      <RoundedBox args={[0.08, 0.02, 0.03]} radius={0.008} position={[0, 0.093, 0]}>
        <Black />
      </RoundedBox>
      <mesh position={[0.101, 0.02, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[0.14, 0.05]} />
        <meshStandardMaterial color="#2FA3D6" roughness={0.5} />
      </mesh>
    </group>
  );
}

/** Bộ điều khiển động cơ – hộp nhôm cánh tản nhiệt, khuất trong thân sau. */
function Controller() {
  return (
    <group position={[-0.38, 0.52, 0]}>
      <RoundedBox args={[0.13, 0.055, 0.1]} radius={0.01}>
        <Alu />
      </RoundedBox>
      {[-0.032, 0, 0.032].map((z) => (
        <mesh key={z} position={[0, 0.033, z]}>
          <boxGeometry args={[0.12, 0.012, 0.006]} />
          <Alu />
        </mesh>
      ))}
    </group>
  );
}

function FrontFork() {
  return (
    <group>
      {[0.09, -0.09].map((z) => (
        <group key={z}>
          <Seg a={[steer(0.56), 0.56, z]} b={[steer(0.42), 0.42, z]} r={0.016}>
            <Chrome />
          </Seg>
          <Seg a={[steer(0.45), 0.45, z]} b={[steer(EM.rF - 0.01), EM.rF - 0.01, z]} r={0.023}>
            <Alu />
          </Seg>
          <DiscZ at={[steer(EM.rF), EM.rF, z * 1.12]} r={0.024} h={0.02}>
            <Alu />
          </DiscZ>
        </group>
      ))}
      {/* ống dầu phanh trước: từ cùm phanh (bên trái) lên trong yếm */}
      <Pipe
        pts={[
          [EM.front - 0.08, EM.rF + 0.04, 0.075],
          [0.585, 0.36, 0.11],
          [0.55, 0.47, 0.11],
          [0.5, 0.54, 0.09],
        ]}
        r={0.005}
      >
        <Black />
      </Pipe>
    </group>
  );
}

function Fenders() {
  return (
    <group>
      {/* chắn bùn trước đen bóng ôm sát bánh */}
      <Arc c={FW} ri={EM.rF + 0.018} ro={EM.rF + 0.042} a0={38} a1={150} w={0.14}>
        <Gloss />
      </Arc>
      {/* chắn bùn sau dài + giá biển số */}
      <Slab pts={FLAP} w={0.14} bevel={0.015}>
        <Black />
      </Slab>
      <Arc c={RW} ri={EM.rR + 0.02} ro={EM.rR + 0.035} a0={35} a1={110} w={0.12}>
        <Black />
      </Arc>
    </group>
  );
}

function Steering() {
  return (
    <group>
      {/* ốp đầu đen bóng ôm tay lái (quay theo tay lái) */}
      <Slab pts={HEADSET} w={0.4} bevel={0.03} taper={HEADSET_TAPER}>
        <Gloss />
      </Slab>
      {[1, -1].map((s) => (
        <group key={s}>
          <Seg a={[0.205, 0.985, s * 0.19]} b={[0.2, 0.985, s * 0.32]} r={0.019}>
            <Rubber />
          </Seg>
          {/* gân tay nắm */}
          {[0.22, 0.25, 0.28].map((z) => (
            <mesh key={z} position={[0.203, 0.985, s * z]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.0195, 0.002, 4, 18]} />
              <Rubber />
            </mesh>
          ))}
          <DiscZ at={[0.2, 0.985, s * 0.326]} r={0.017} h={0.014}>
            <Satin />
          </DiscZ>
          {/* tay phanh mạ bạc */}
          <Pipe
            pts={[
              [0.235, 0.99, s * 0.19],
              [0.26, 0.983, s * 0.25],
              [0.262, 0.975, s * 0.31],
            ]}
            r={0.0065}
          >
            <Chrome />
          </Pipe>
          <mesh position={[0.262, 0.975, s * 0.313]}>
            <sphereGeometry args={[0.009, 12, 8]} />
            <Chrome />
          </mesh>
        </group>
      ))}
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
              [0.27, 1.05, s * 0.17],
              [0.262, 1.13, s * 0.24],
              [0.25, 1.2, s * 0.29],
            ]}
            r={0.007}
          >
            <Black />
          </Pipe>
          <group position={[0.245, 1.235, s * 0.33]} rotation={[0, s * 0.15, 0]}>
            <RoundedBox args={[0.028, 0.082, 0.135]} radius={0.012}>
              <Black />
            </RoundedBox>
            <mesh position={[-0.0145, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
              <planeGeometry args={[0.115, 0.064]} />
              <meshStandardMaterial color="#C9D3DD" roughness={0.05} metalness={0.9} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

function Dash() {
  const tex = useDashTexture();
  return (
    <group position={[0.178, 1.04, 0]} scale={MIRROR}>
      <group rotation={[0, 0, -1.0]}>
        <RoundedBox args={[0.012, 0.08, 0.13]} radius={0.006}>
          <Gloss />
        </RoundedBox>
        <mesh position={[-0.0065, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.116, 0.07]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.55} roughness={0.12} />
        </mesh>
      </group>
    </group>
  );
}

function FrontLights() {
  return (
    <group>
      {/* đèn pha LED thấu kính trong ốp đầu: viền crôm, đèn định vị LED, 3 thấu kính */}
      <group position={[0.445, 0.952, 0]} rotation={[0, 0, 0.22]} scale={[1, 1.15, 1.15]}>
        <mesh scale={[0.022, 0.058, 0.082]}>
          <sphereGeometry args={[1, 28, 18]} />
          <meshPhysicalMaterial color="#202329" roughness={0.05} clearcoat={1} />
        </mesh>
        <RoundedBox args={[0.012, 0.05, 0.098]} radius={0.005} position={[0.012, 0, 0]}>
          <Chrome />
        </RoundedBox>
        <RoundedBox args={[0.012, 0.043, 0.09]} radius={0.005} position={[0.0145, 0, 0]}>
          <Glow color="#F4F8FF" k={1.1} />
        </RoundedBox>
        <RoundedBox args={[0.012, 0.034, 0.08]} radius={0.004} position={[0.017, 0, 0]}>
          <meshPhysicalMaterial color="#2A3038" roughness={0.1} metalness={0.6} clearcoat={1} />
        </RoundedBox>
        {[-0.025, 0, 0.025].map((z) => (
          <mesh key={z} position={[0.023, 0, z]} scale={[0.5, 1, 1]}>
            <sphereGeometry args={[0.011, 18, 12]} />
            <meshPhysicalMaterial color="#DDE6F0" roughness={0.02} clearcoat={1} emissive="#BFD4FF" emissiveIntensity={0.3} />
          </mesh>
        ))}
      </group>
      {/* dải LED xi nhan / định vị chéo trên hai góc yếm */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Pipe
            pts={[
              [0.512, 0.69, s * 0.07],
              [0.503, 0.715, s * 0.12],
              [0.488, 0.745, s * 0.16],
              [0.455, 0.77, s * 0.175],
            ]}
            r={0.006}
          >
            <Glow color="#F4F8FF" k={0.9} />
          </Pipe>
          <Pipe
            pts={[
              [0.515, 0.68, s * 0.075],
              [0.506, 0.705, s * 0.125],
              [0.491, 0.735, s * 0.165],
              [0.458, 0.76, s * 0.18],
            ]}
            r={0.004}
          >
            <Chrome />
          </Pipe>
        </group>
      ))}
    </group>
  );
}

function RearLights() {
  return (
    <group>
      {/* đèn hậu LED ôm đuôi, kính đỏ */}
      <Slab
        pts={[
          [-0.79, 0.85, 0.0],
          [-0.905, 0.8, 0.02],
          [-0.935, 0.77, 0.02],
          [-0.92, 0.755, 0.0],
          [-0.8, 0.815, 0.0],
        ]}
        w={0.375}
        bevel={0.012}
        taper={REAR_TAPER}
      >
        <meshPhysicalMaterial color="#B0141B" emissive="#D0222A" emissiveIntensity={0.45} roughness={0.08} clearcoat={1} transmission={0.1} />
      </Slab>
      {/* xi nhan sau trong cụm đèn hậu */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[-0.935, 0.772, s * 0.07]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.04, 0.012]} />
          <Glow color="#FFB347" k={0.5} />
        </mesh>
      ))}
      {/* tấm phản quang đỏ: hai bên giá biển số + phía sau */}
      {[1, -1].map((s) => (
        <RoundedBox key={s} args={[0.07, 0.02, 0.006]} radius={0.003} position={[-0.95, 0.575, s * 0.073]} rotation={[0, 0, -1.15]}>
          <meshStandardMaterial color="#C81E24" roughness={0.25} emissive="#5A0A0C" />
        </RoundedBox>
      ))}
      <RoundedBox args={[0.008, 0.025, 0.08]} radius={0.003} position={[-0.945, 0.64, 0]} rotation={[0, 0, -0.41]}>
        <meshStandardMaterial color="#C81E24" roughness={0.25} emissive="#5A0A0C" />
      </RoundedBox>
    </group>
  );
}

/** Biển số: tấm trắng viền đen gắn trên giá biển số (không ghi số). */
function Plate() {
  return (
    <group position={[-1.006, 0.52, 0]} rotation={[0, 0, -0.41]}>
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

/** Càng sau (to bản bên trái, nhỏ bên phải) + hai giảm xóc lò xo. */
function RearSuspension() {
  return (
    <group>
      <Slab
        pts={[
          [-0.16, 0.36, 0.04],
          [-0.45, 0.37, 0.06],
          [-0.66, 0.31, 0.05],
          [-0.7, 0.25, 0.04],
          [-0.62, 0.2, 0.03],
          [-0.42, 0.21, 0.06],
          [-0.18, 0.26, 0.04],
        ]}
        w={0.055}
        z={0.13}
        bevel={0.014}
      >
        <Gloss />
      </Slab>
      <Slab
        pts={[
          [-0.2, 0.33, 0.02],
          [-0.66, 0.285, 0.02],
          [-0.66, 0.225, 0.02],
          [-0.22, 0.27, 0.02],
        ]}
        w={0.025}
        z={-0.105}
        bevel={0.008}
      >
        <Black />
      </Slab>
      {[0.155, -0.13].map((z) => (
        <group key={z}>
          <Seg a={[-0.555, 0.61, z]} b={[-0.655, 0.29, z]} r={0.009}>
            <Chrome />
          </Seg>
          <DiscZ at={[-0.555, 0.615, z]} r={0.018} h={0.025}>
            <Black />
          </DiscZ>
          <DiscZ at={[-0.655, 0.29, z]} r={0.017} h={0.025}>
            <Alu />
          </DiscZ>
          <Seg a={[-0.585, 0.5, z]} b={[-0.645, 0.31, z]} r={0.017}>
            <Satin />
          </Seg>
          <Spring a={[-0.56, 0.59, z]} b={[-0.625, 0.375, z]} r={0.025} turns={9} />
        </group>
      ))}
    </group>
  );
}

/** Chân chống giữa chữ A + chân chống nghiêng bên trái (đang gập). */
function Stands() {
  return (
    <group>
      {[0.09, -0.09].map((z) => (
        <Seg key={z} a={[-0.2, 0.2, z]} b={[-0.42, 0.11, z * 1.15]} r={0.012}>
          <Black />
        </Seg>
      ))}
      <Seg a={[-0.42, 0.11, 0.105]} b={[-0.42, 0.11, -0.105]} r={0.012}>
        <Black />
      </Seg>
      <Seg a={[-0.42, 0.11, 0.105]} b={[-0.46, 0.095, 0.15]} r={0.01}>
        <Black />
      </Seg>
      <Seg a={[-0.12, 0.2, 0.15]} b={[-0.42, 0.14, 0.19]} r={0.011}>
        <Black />
      </Seg>
      <RoundedBox args={[0.04, 0.012, 0.03]} radius={0.004} position={[-0.43, 0.135, 0.19]}>
        <Black />
      </RoundedBox>
    </group>
  );
}

// ── Danh sách bộ phận + mô hình ghép ────────────────────────────────────────────────────────────────────────
export interface EScooterOpts {
  color: string;
  /** Mở yên – thấy cốp với pin, mũ bảo hiểm. */
  seatOpen?: boolean;
}
export interface EScooterPart {
  id: string;
  name: string;
  node: (o: EScooterOpts) => ReactNode;
}

export const E_SCOOTER_PARTS: readonly EScooterPart[] = [
  { id: "than-xe", name: "Thân xe, yếm, sàn để chân, ổ khóa", node: ({ color }) => <Body color={color} /> },
  { id: "yen", name: "Yên xe, tay dắt sau", node: ({ seatOpen }) => <Seat open={seatOpen} /> },
  { id: "cop", name: "Cốp dưới yên", node: ({ seatOpen }) => (seatOpen ? <Trunk /> : null) },
  { id: "ac-quy", name: "Pin", node: () => <Battery /> },
  { id: "bo-dieu-khien", name: "Bộ điều khiển động cơ", node: () => <Controller /> },
  {
    id: "banh-truoc",
    name: "Bánh trước, phanh đĩa",
    node: () => (
      <>
        <MotoWheel at={FW} R={EM.rF} w={0.09} />
        <FrontDisc />
      </>
    ),
  },
  { id: "banh-sau", name: "Bánh sau – động cơ trong may-ơ, phanh đùm", node: () => <MotoWheel at={RW} R={EM.rR} w={0.1} motor /> },
  { id: "phuoc", name: "Giảm xóc trước", node: () => <FrontFork /> },
  { id: "giam-xoc-sau", name: "Càng sau, giảm xóc sau", node: () => <RearSuspension /> },
  { id: "chan-bun", name: "Chắn bùn", node: () => <Fenders /> },
  { id: "tay-lai", name: "Tay lái, tay phanh", node: () => <Steering /> },
  { id: "guong", name: "Gương chiếu hậu", node: () => <Mirrors /> },
  { id: "dong-ho", name: "Đồng hồ", node: () => <Dash /> },
  { id: "den-truoc", name: "Đèn pha LED, xi nhan trước", node: () => <FrontLights /> },
  { id: "den-sau", name: "Đèn hậu, phản quang", node: () => <RearLights /> },
  { id: "bien-so", name: "Biển số", node: () => <Plate /> },
  { id: "chan-chong", name: "Chân chống", node: () => <Stands /> },
];

export const ESCOOTER_COLORS = {
  do: "#9A1621",
  den: "#25282E",
  trang: "#ECEDEF",
  xanh: "#1F4E7A",
} as const;

export function EScooter({ color = ESCOOTER_COLORS.do, seatOpen = false }: { color?: string; seatOpen?: boolean }) {
  return (
    <group scale={MIRROR}>
      {E_SCOOTER_PARTS.map((p) => (
        <group key={p.id}>{p.node({ color, seatOpen })}</group>
      ))}
    </group>
  );
}
