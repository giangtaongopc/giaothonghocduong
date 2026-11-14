// Hai kiểu xe đạp học sinh hay đi, dựng theo ảnh mẫu người dùng gửi (Doc/duyet-noi-dung/xe-dap-gd2):
//  * Xe đạp thể thao (kiểu xe địa hình phổ thông): khung nhôm đen mờ sọc màu, bánh 27,5", phuộc nhún, phanh đĩa cơ, bộ đề 3×7.
//  * Xe đạp thông thường (xe đạp nữ khung inox): khung thấp hai ống cong, bánh 24", giỏ, ba-ga, chắn bùn, hộp xích kín, yên lò xo.
// KHÔNG logo / tên hãng / chữ trên khung, lốp, bình nước. Đơn vị mét. X về phía trước, Y lên trên. Đất y = 0.
// Trong mã dựng: +Z = bên trái người lái (phanh đĩa, chân chống, tấm chắn váy), −Z = bên phải (xích, líp, bộ đề, hộp xích, phanh sau
// xe thường); cả xe lật gương ở lớp ngoài nên trong cảnh đúng phía thực tế.
// Lưu ý trái/phải: các bộ phận dựng với +Z = bên TRÁI người ngồi trên xe, rồi lật gương ở lớp ngoài (scale z = −1) – vì trong
// cảnh, người xem đứng phía +Z nhìn xe chạy sang phải là thấy bên PHẢI xe (bên có xích, líp, hộp xích). Chữ trên mặt đồng hồ
// được lật lại riêng để không bị ngược.
import { useMemo, type ReactNode } from "react";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Arc, Black, Chrome, DiscZ, Gloss, Leather, MIRROR, Pipe, Rubber, Satin, Seg, Slab, Spring, type V3 } from "./ebikeScooter";

// ── Vật liệu riêng ──────────────────────────────────────────────────────────────────────────────────────────
const Matte = () => <meshStandardMaterial color="#1F2226" roughness={0.72} metalness={0.25} />;
const Inox = () => <meshStandardMaterial color="#E4E7EB" roughness={0.22} metalness={0.78} envMapIntensity={1.4} />;
const Steel = () => <meshStandardMaterial color="#9AA0A8" roughness={0.3} metalness={0.95} />;
const Bronze = () => <meshStandardMaterial color="#8A7558" roughness={0.35} metalness={0.9} />;
const Brass = () => <meshStandardMaterial color="#B8933E" roughness={0.3} metalness={0.9} />;
const Grey = () => <meshStandardMaterial color="#C9CBCE" roughness={0.75} />;
const Pad = () => <meshStandardMaterial color="#121315" roughness={0.9} />;
const Reflect = ({ color }: { color: string }) => <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.25} roughness={0.25} />;

const v3 = (p: V3) => new THREE.Vector3(...p);
const lerp3 = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/** Ống nối a → b dạng hình học (để gộp nhiều thanh mảnh thành một khối – nan xe, lưới giỏ, khung ba-ga). */
function segGeo(a: THREE.Vector3, b: THREE.Vector3, r: number, seg = 5): THREE.BufferGeometry {
  const d = b.clone().sub(a);
  const g = new THREE.CylinderGeometry(r, r, d.length(), seg, 1, true);
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
  g.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return g.toNonIndexed();
}

/** Nhiều thanh mảnh gộp làm một lưới (ít lệnh vẽ). */
function Rods({ rods, r, children }: { rods: readonly [V3, V3][]; r: number; children: ReactNode }) {
  const geo = useMemo(() => mergeGeometries(rods.map(([a, b]) => segGeo(v3(a), v3(b), r)))!, [rods, r]);
  return <mesh geometry={geo}>{children}</mesh>;
}

// ── Bánh xe căm (nan hoa) dùng chung ────────────────────────────────────────────────────────────────────────
function SpokedWheel({
  at,
  r,
  tube,
  knobby,
  spokes = 32,
  rimDark,
  spokeDark,
  hubR = 0.022,
  reflector = 0.8,
}: {
  at: V3;
  r: number;
  tube: number;
  knobby?: boolean;
  spokes?: number;
  rimDark?: boolean;
  spokeDark?: boolean;
  hubR?: number;
  /** Góc đặt phản quang cam trên nan (radian), null = không có. */
  reflector?: number | null;
}) {
  const rimR = r - 2 * tube + 0.004;
  const spokeGeo = useMemo(() => {
    const gs: THREE.BufferGeometry[] = [];
    for (let i = 0; i < spokes; i++) {
      const a = (i / spokes) * Math.PI * 2;
      const side = i % 2 ? 1 : -1;
      const h = a + side * 0.5; // nan bắt chéo (tiếp tuyến)
      gs.push(
        segGeo(new THREE.Vector3(hubR * Math.cos(h), hubR * Math.sin(h), side * 0.03), new THREE.Vector3(rimR * Math.cos(a), rimR * Math.sin(a), 0), 0.0012, 4),
      );
    }
    return mergeGeometries(gs)!;
  }, [spokes, rimR, hubR]);
  const tread = useMemo(() => {
    if (!knobby) return null;
    const gs: THREE.BufferGeometry[] = [];
    const n = 64;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2;
      for (const z of i % 2 ? [-0.012, 0.012] : [0, -0.024, 0.024]) {
        const g = new THREE.BoxGeometry(0.008, 0.016, 0.009);
        g.translate(0, 0, z);
        g.rotateZ(a);
        g.translate((r - 0.002) * Math.cos(a), (r - 0.002) * Math.sin(a), 0);
        gs.push(g.toNonIndexed());
      }
    }
    return mergeGeometries(gs)!;
  }, [knobby, r]);
  return (
    <group position={at}>
      <mesh scale={[1, 1, knobby ? 1.05 : 1]}>
        <torusGeometry args={[r - tube, tube, 16, 72]} />
        <Rubber />
      </mesh>
      {tread && (
        <mesh geometry={tread}>
          <meshStandardMaterial color="#141517" roughness={1} />
        </mesh>
      )}
      <mesh scale={[1, 1, 1.5]}>
        <torusGeometry args={[rimR, 0.009, 8, 72]} />
        {rimDark ? <Gloss /> : <Inox />}
      </mesh>
      {/* sọc trắng trên mặt vành (xe thể thao) – không chữ */}
      {rimDark &&
        [0.014, -0.014].map((z) => (
          <mesh key={z} position={[0, 0, z]}>
            <torusGeometry args={[rimR + 0.004, 0.0022, 4, 72, 1.6]} />
            <meshStandardMaterial color="#EDEFF2" roughness={0.5} />
          </mesh>
        ))}
      <mesh geometry={spokeGeo}>{spokeDark ? <Satin /> : <Steel />}</mesh>
      <DiscZ at={[0, 0, 0]} r={0.016} h={0.09} seg={16}>
        {spokeDark ? <Gloss /> : <Inox />}
      </DiscZ>
      {[0.03, -0.03].map((z) => (
        <DiscZ key={z} at={[0, 0, z]} r={hubR + 0.006} h={0.004} seg={20}>
          {spokeDark ? <Gloss /> : <Inox />}
        </DiscZ>
      ))}
      {/* van */}
      <mesh position={[(rimR - 0.012) * Math.cos(-1.2), (rimR - 0.012) * Math.sin(-1.2), 0]} rotation={[0, 0, -1.2 - Math.PI / 2]}>
        <cylinderGeometry args={[0.004, 0.004, 0.03, 8]} />
        <Chrome />
      </mesh>
      {/* phản quang cam dạng thanh kẹp hai nan */}
      {reflector !== null && (
        <mesh position={[r * 0.55 * Math.cos(reflector), r * 0.55 * Math.sin(reflector), 0.004]} rotation={[0, 0, reflector]}>
          <boxGeometry args={[0.1, 0.022, 0.008]} />
          <Reflect color="#FF9F1C" />
        </mesh>
      )}
    </group>
  );
}

/** Bàn đạp nhựa đen có phản quang cam hai đầu. */
function Pedal({ at, s }: { at: V3; s: 1 | -1 }) {
  return (
    <group position={at}>
      <Seg a={[0, 0, 0]} b={[0, 0, s * 0.03]} r={0.006}>
        <Steel />
      </Seg>
      <RoundedBox args={[0.085, 0.024, 0.09]} radius={0.006} position={[0, 0, s * 0.075]}>
        <Black />
      </RoundedBox>
      {[0.044, -0.044].map((x) => (
        <mesh key={x} position={[x, 0, s * 0.075]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[0.06, 0.012]} />
          <meshStandardMaterial color="#F2A23A" emissive="#7A4300" roughness={0.3} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}

/** Xích: vòng kín đi qua đỉnh và đáy đĩa trước, líp sau (và puli bộ đề nếu có). */
function Chain({ pts }: { pts: V3[] }) {
  return (
    <Pipe pts={pts} r={0.0035} closed>
      <Bronze />
    </Pipe>
  );
}

// ══ XE ĐẠP THỂ THAO ═════════════════════════════════════════════════════════════════════════════════════════
export const SPORT = {
  r: 0.345, // bánh 27,5" lốp 2,1"
  front: 0.545,
  rear: -0.54,
  bb: [-0.12, 0.3, 0] as V3,
} as const;
const S_FW: V3 = [SPORT.front, SPORT.r, 0];
const S_RW: V3 = [SPORT.rear, SPORT.r, 0];
/** Trục lái (đi qua ống cổ); ống phuộc song song, lệch trước 4,5 cm tới trục bánh. */
const sSteer = (y: number) => 0.495 - 0.383 * (y - SPORT.r);
const sLeg = (y: number) => SPORT.front - 0.383 * (y - SPORT.r);
const S_HT_TOP: V3 = [sSteer(0.885), 0.885, 0];
const S_HT_BOT: V3 = [sSteer(0.76), 0.76, 0];
const S_ST_TOP: V3 = [-0.245, 0.715, 0];
const S_BAR: V3 = [0.36, 0.95, 0];

export const SPORT_COLORS = { xanh: "#2D8FD8", do: "#D8312B" } as const;

/** Vòng sọc màu quấn quanh ống khung (hoạ tiết, không chữ). */
function Bands({ a, b, r, from, to, color, n = 3 }: { a: V3; b: V3; r: number; from: number; to: number; color: string; n?: number }) {
  return (
    <>
      {Array.from({ length: n }, (_, i) => {
        const t0 = from + ((to - from) * i) / n;
        const t1 = t0 + ((to - from) / n) * (i === n - 1 ? 1 : 0.7);
        return (
          <Seg key={i} a={lerp3(a, b, t0)} b={lerp3(a, b, t0 + (t1 - t0) * 0.6)} r={r + 0.0012}>
            <meshStandardMaterial color={i === n - 1 ? "#EDEFF2" : color} roughness={0.55} />
          </Seg>
        );
      })}
    </>
  );
}

function SportFrame({ accent }: { accent: string }) {
  const BB = SPORT.bb;
  const ttFront: V3 = lerp3(S_HT_TOP, S_HT_BOT, 0.25);
  const ttBack: V3 = lerp3(BB, S_ST_TOP, 0.82);
  const dtFront: V3 = lerp3(S_HT_TOP, S_HT_BOT, 0.85);
  return (
    <group>
      {/* ống cổ to, côn dưới */}
      <mesh position={lerp3(S_HT_TOP, S_HT_BOT, 0.5)} rotation={[0, 0, Math.atan2(0.383, 1)]}>
        <cylinderGeometry args={[0.021, 0.025, 0.13, 20]} />
        <Matte />
      </mesh>
      {/* ống trên dốc về sau, ống dưới to bản dẹt, ống yên */}
      <Seg a={ttFront} b={ttBack} r={0.018}>
        <Matte />
      </Seg>
      <Seg a={dtFront} b={BB} r={0.025}>
        <Matte />
      </Seg>
      <Seg a={BB} b={S_ST_TOP} r={0.017}>
        <Matte />
      </Seg>
      {/* gân hông dưới cổ */}
      <Slab
        pts={[
          [dtFront[0] + 0.01, dtFront[1] + 0.03, 0.0],
          [dtFront[0] - 0.12, dtFront[1] - 0.14, 0.0],
          [dtFront[0] - 0.09, dtFront[1] - 0.17, 0.0],
          [dtFront[0] + 0.015, dtFront[1] - 0.03, 0.0],
        ]}
        w={0.03}
        bevel={0.008}
      >
        <Matte />
      </Slab>
      {/* tam giác sau: chạc dưới, chạc trên */}
      {[1, -1].map((s) => (
        <group key={s}>
          <Seg a={[BB[0] - 0.03, BB[1], s * 0.025]} b={[S_RW[0], S_RW[1], s * 0.065]} r={0.011}>
            <Matte />
          </Seg>
          <Seg a={[ttBack[0] - 0.01, ttBack[1] - 0.02, s * 0.018]} b={[S_RW[0] + 0.01, S_RW[1] + 0.01, s * 0.065]} r={0.009}>
            <Matte />
          </Seg>
        </group>
      ))}
      {/* trục giữa */}
      <DiscZ at={BB} r={0.022} h={0.075}>
        <Matte />
      </DiscZ>
      {/* sọc màu trên ống dưới và ống trên */}
      <Bands a={dtFront} b={BB} r={0.025} from={0.18} to={0.42} color={accent} n={3} />
      <Bands a={ttFront} b={ttBack} r={0.018} from={0.08} to={0.3} color={accent} />

      {/* dây phanh/đề đi trong khung: lỗ vào gần cổ */}
      <Pipe
        pts={[
          [S_BAR[0] + 0.02, S_BAR[1] - 0.01, 0.12],
          [S_HT_TOP[0] + 0.08, 0.88, 0.07],
          [dtFront[0] - 0.02, dtFront[1] - 0.02, 0.026],
        ]}
        r={0.0035}
      >
        <Black />
      </Pipe>
    </group>
  );
}

function SportFork() {
  const crownY = 0.73;
  return (
    <group>
      {/* cổ phuộc lên tới pô tăng */}
      <Seg a={[sSteer(crownY), crownY, 0]} b={[sSteer(0.9), 0.9, 0]} r={0.015}>
        <Matte />
      </Seg>
      {/* cầu phuộc hình vòm */}
      <Slab
        pts={[
          [sLeg(crownY) - 0.04, crownY + 0.02, 0.01],
          [sLeg(crownY) + 0.035, crownY + 0.02, 0.01],
          [sLeg(crownY) + 0.035, crownY - 0.02, 0.01],
          [sLeg(crownY) - 0.04, crownY - 0.02, 0.01],
        ]}
        w={0.16}
        bevel={0.012}
      >
        <Gloss />
      </Slab>
      {[0.065, -0.065].map((z) => (
        <group key={z}>
          {/* ống trên crôm + ống dưới đen to có tai phanh */}
          <Seg a={[sLeg(crownY), crownY, z]} b={[sLeg(0.55), 0.55, z]} r={0.0145}>
            <Chrome />
          </Seg>
          <Seg a={[sLeg(0.58), 0.58, z]} b={[SPORT.front, SPORT.r - 0.005, z]} r={0.02}>
            <Matte />
          </Seg>
          {/* mảng màu trên ống dưới */}
          <Seg a={[sLeg(0.53), 0.53, z]} b={[sLeg(0.43), 0.43, z]} r={0.0205}>
            <meshStandardMaterial color="#2D8FD8" roughness={0.55} />
          </Seg>
        </group>
      ))}
      {/* núm khóa phuộc màu xanh trên đỉnh ống phải */}
      <DiscZ at={[sLeg(crownY), crownY + 0.035, -0.065]} r={0.014} h={0.016}>
        <meshStandardMaterial color="#2747C8" roughness={0.4} />
      </DiscZ>
      <mesh position={[sLeg(crownY), crownY + 0.035, -0.065]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 0.016, 18]} />
        <meshStandardMaterial color="#2747C8" roughness={0.4} />
      </mesh>
    </group>
  );
}

function SportCockpit() {
  const stemTop: V3 = [sSteer(0.905), 0.905, 0];
  return (
    <group>
      {/* pô tăng ngắn */}
      <Seg a={stemTop} b={S_BAR} r={0.016}>
        <Matte />
      </Seg>
      <DiscZ at={S_BAR} r={0.021} h={0.05}>
        <Matte />
      </DiscZ>
      {/* ghi đông thẳng ngang */}
      <Pipe
        pts={[
          [S_BAR[0] - 0.03, S_BAR[1] + 0.012, -0.31],
          [S_BAR[0] - 0.005, S_BAR[1] + 0.004, -0.15],
          [S_BAR[0], S_BAR[1], 0],
          [S_BAR[0] - 0.005, S_BAR[1] + 0.004, 0.15],
          [S_BAR[0] - 0.03, S_BAR[1] + 0.012, 0.31],
        ]}
        r={0.011}
      >
        <Matte />
      </Pipe>
      {[1, -1].map((s) => (
        <group key={s}>
          {/* tay nắm cao su gân */}
          <Seg a={[S_BAR[0] - 0.022, S_BAR[1] + 0.01, s * 0.22]} b={[S_BAR[0] - 0.031, S_BAR[1] + 0.012, s * 0.32]} r={0.017}>
            <Rubber />
          </Seg>
          {/* tay phanh liền tay đề: cụm thân + cần phanh dài + cần bấm đề */}
          <RoundedBox args={[0.05, 0.035, 0.04]} radius={0.01} position={[S_BAR[0] - 0.005, S_BAR[1] + 0.01, s * 0.19]}>
            <Black />
          </RoundedBox>
          <Pipe
            pts={[
              [S_BAR[0] + 0.02, S_BAR[1] + 0.005, s * 0.2],
              [S_BAR[0] + 0.05, S_BAR[1] - 0.005, s * 0.25],
              [S_BAR[0] + 0.045, S_BAR[1] - 0.012, s * 0.3],
            ]}
            r={0.005}
          >
            <Black />
          </Pipe>
          <Seg a={[S_BAR[0] - 0.01, S_BAR[1] - 0.012, s * 0.2]} b={[S_BAR[0] - 0.03, S_BAR[1] - 0.03, s * 0.215]} r={0.006}>
            <Black />
          </Seg>
        </group>
      ))}
    </group>
  );
}

function SportBell() {
  return (
    <group position={[S_BAR[0], S_BAR[1] + 0.022, -0.12]}>
      <mesh>
        <sphereGeometry args={[0.02, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Gloss />
      </mesh>
      <RoundedBox args={[0.022, 0.006, 0.01]} radius={0.002} position={[-0.02, -0.005, 0]}>
        <Black />
      </RoundedBox>
    </group>
  );
}

function SportFrontReflector() {
  return (
    <group position={[S_BAR[0] + 0.025, S_BAR[1] - 0.012, 0.06]}>
      <RoundedBox args={[0.008, 0.035, 0.06]} radius={0.003}>
        <meshPhysicalMaterial color="#F4F6F8" roughness={0.1} clearcoat={1} emissive="#FFFFFF" emissiveIntensity={0.1} />
      </RoundedBox>
    </group>
  );
}

function SportSeat() {
  const top: V3 = [-0.305, 0.905, 0];
  return (
    <group>
      <Seg a={[S_ST_TOP[0] + 0.004, S_ST_TOP[1] - 0.05, 0]} b={top} r={0.0135}>
        <Matte />
      </Seg>
      {/* khóa cọc yên */}
      <DiscZ at={[S_ST_TOP[0], S_ST_TOP[1], 0]} r={0.02} h={0.02} seg={16}>
        <Black />
      </DiscZ>
      {/* yên thể thao hẹp có rãnh giữa */}
      <Slab
        pts={[
          [-0.46, 0.925, 0.0],
          [-0.455, 0.95, 0.02],
          [-0.33, 0.958, 0.03],
          [-0.2, 0.948, 0.03],
          [-0.17, 0.935, 0.0],
          [-0.3, 0.922, 0.0],
        ]}
        w={0.14}
        bevel={0.022}
        taper={{ axis: "x", from: -0.33, to: -0.17, k: 0.32 }}
      >
        <Leather />
      </Slab>
      <mesh position={[-0.34, 0.9805, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.12, 0.012]} />
        <meshStandardMaterial color="#0A0A0B" roughness={1} />
      </mesh>
    </group>
  );
}

function SportRearReflector() {
  return (
    <RoundedBox args={[0.01, 0.045, 0.028]} radius={0.004} position={[-0.29, 0.82, 0]}>
      <Reflect color="#D8202A" />
    </RoundedBox>
  );
}

function SportFenders() {
  return (
    <group>
      {/* chắn bùn trước nhựa đen bắt sau cầu phuộc */}
      <Arc c={S_FW} ri={SPORT.r + 0.02} ro={SPORT.r + 0.03} a0={60} a1={140} w={0.06}>
        <Gloss />
      </Arc>
      {/* chắn bùn sau dạng thanh gắn cọc yên */}
      <Slab
        pts={[
          [-0.3, 0.8, 0.0],
          [-0.42, 0.75, 0.04],
          [-0.62, 0.71, 0.05],
          [-0.82, 0.63, 0.02],
          [-0.82, 0.615, 0.0],
          [-0.62, 0.69, 0.04],
          [-0.42, 0.73, 0.04],
          [-0.3, 0.775, 0.0],
        ]}
        w={0.06}
        bevel={0.008}
      >
        <Gloss />
      </Slab>
    </group>
  );
}

/** Phanh đĩa cơ: đĩa thép lỗ thông gió + cùm phanh kéo dây (bên trái xe). */
function DiscBrake({ hub, caliper, rot = 0 }: { hub: V3; caliper: V3; rot?: number }) {
  const rotor = useMemo(() => {
    const s = new THREE.Shape();
    const R = 0.08;
    const n = 48;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      const rr = R + 0.004 * Math.sin(a * 12);
      if (i === 0) s.moveTo(rr * Math.cos(a), rr * Math.sin(a));
      else s.lineTo(rr * Math.cos(a), rr * Math.sin(a));
    }
    for (let k = 0; k < 2; k++) {
      const rr = k ? 0.07 : 0.058;
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2 + k * 0.2;
        const h = new THREE.Path();
        h.absarc(rr * Math.cos(a), rr * Math.sin(a), 0.0035, 0, Math.PI * 2, true);
        s.holes.push(h);
      }
    }
    const inner = new THREE.Path();
    inner.absarc(0, 0, 0.04, 0, Math.PI * 2, true);
    s.holes.push(inner);
    return new THREE.ExtrudeGeometry(s, { depth: 0.0018, bevelEnabled: false, curveSegments: 6 });
  }, []);
  return (
    <group>
      <mesh geometry={rotor} position={[hub[0], hub[1], hub[2] + 0.055]}>
        <meshStandardMaterial color="#B9BEC5" roughness={0.3} metalness={0.95} side={THREE.DoubleSide} />
      </mesh>
      {/* 6 tay nối vào đùm */}
      {Array.from({ length: 6 }, (_, i) => {
        const a = (i / 6) * Math.PI * 2;
        return (
          <Seg
            key={i}
            a={[hub[0] + 0.018 * Math.cos(a), hub[1] + 0.018 * Math.sin(a), hub[2] + 0.056]}
            b={[hub[0] + 0.042 * Math.cos(a + 0.35), hub[1] + 0.042 * Math.sin(a + 0.35), hub[2] + 0.056]}
            r={0.004}
          >
            <meshStandardMaterial color="#B9BEC5" roughness={0.3} metalness={0.95} />
          </Seg>
        );
      })}
      {/* cùm phanh + tay đòn kéo dây */}
      <group position={caliper} rotation={[0, 0, rot]}>
        <RoundedBox args={[0.05, 0.035, 0.03]} radius={0.008}>
          <Gloss />
        </RoundedBox>
        <Seg a={[0.015, 0.012, 0.018]} b={[0.045, 0.03, 0.02]} r={0.005}>
          <Gloss />
        </Seg>
        <mesh position={[0.0, 0.0, 0.017]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.006, 0.006, 0.004, 10]} />
          <meshStandardMaterial color="#C8202A" />
        </mesh>
      </group>
    </group>
  );
}

function SportDrive() {
  const BB = SPORT.bb;
  const z = -0.068;
  const rings = [0.105, 0.083, 0.062];
  const cogs = [0.06, 0.054, 0.048, 0.042, 0.036, 0.031, 0.026];
  const crank = 0.17;
  const ca = -0.5; // góc đùi phải
  const rd: V3 = [S_RW[0] + 0.01, S_RW[1] - 0.1, z - 0.012]; // puli dưới bộ đề sau
  return (
    <group>
      {/* giò đĩa 3 tầng + vòng nhựa che xích 5 múi */}
      {rings.map((r, i) => (
        <mesh key={r} position={[BB[0], BB[1], z + i * 0.006]}>
          <torusGeometry args={[r, 0.004, 6, 48]} />
          <Satin />
        </mesh>
      ))}
      <mesh position={[BB[0], BB[1], z - 0.007]}>
        <torusGeometry args={[0.117, 0.006, 8, 48]} />
        <Gloss />
      </mesh>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + 0.2;
        return (
          <Seg key={i} a={[BB[0], BB[1], z - 0.004]} b={[BB[0] + 0.105 * Math.cos(a), BB[1] + 0.105 * Math.sin(a), z - 0.004]} r={0.008}>
            <Gloss />
          </Seg>
        );
      })}
      {/* đùi hai bên + bàn đạp */}
      {([-1, 1] as const).map((s) => {
        const a = s < 0 ? ca : ca + Math.PI;
        const end: V3 = [BB[0] + crank * Math.cos(a), BB[1] + crank * Math.sin(a), s * 0.085];
        return (
          <group key={s}>
            <Seg a={[BB[0], BB[1], s * 0.08]} b={end} r={0.011}>
              <Gloss />
            </Seg>
            <Pedal at={end} s={s} />
          </group>
        );
      })}
      {/* líp 7 tầng + đĩa nhựa trong chắn nan */}
      {cogs.map((r, i) => (
        <DiscZ key={r} at={[S_RW[0], S_RW[1], z + 0.012 - i * 0.004]} r={r} h={0.0025} seg={28}>
          <Bronze />
        </DiscZ>
      ))}
      <DiscZ at={[S_RW[0], S_RW[1], z + 0.02]} r={0.075} h={0.002} seg={32}>
        <meshPhysicalMaterial color="#E8F0F6" transparent opacity={0.35} roughness={0.1} />
      </DiscZ>
      {/* bộ đề sau: thân bình hành + lồng 2 puli */}
      <Seg a={[S_RW[0], S_RW[1] - 0.01, z - 0.006]} b={[S_RW[0] + 0.005, S_RW[1] - 0.05, z - 0.016]} r={0.011}>
        <Gloss />
      </Seg>
      <RoundedBox args={[0.035, 0.09, 0.012]} radius={0.005} position={[S_RW[0] + 0.008, S_RW[1] - 0.075, z - 0.012]} rotation={[0, 0, -0.15]}>
        <Gloss />
      </RoundedBox>
      {[S_RW[1] - 0.045, rd[1]].map((y) => (
        <DiscZ key={y} at={[S_RW[0] + 0.006, y, z - 0.006]} r={0.014} h={0.006} seg={14}>
          <meshStandardMaterial color="#C8202A" roughness={0.5} />
        </DiscZ>
      ))}
      {/* bộ đề trước kẹp ống yên */}
      <RoundedBox args={[0.05, 0.03, 0.02]} radius={0.006} position={[BB[0] - 0.035, BB[1] + 0.13, z + 0.004]} rotation={[0, 0, 0.3]}>
        <Gloss />
      </RoundedBox>
      {/* xích */}
      <Chain
        pts={[
          [BB[0], BB[1] + rings[0], z],
          [S_RW[0] + 0.02, S_RW[1] + cogs[3], z + 0.004],
          [S_RW[0] - cogs[3], S_RW[1], z + 0.004],
          [S_RW[0] + 0.006, S_RW[1] - 0.045 - 0.014, z - 0.006],
          [rd[0] - 0.012, rd[1], z - 0.006],
          [rd[0] + 0.02, rd[1] - 0.012, z - 0.004],
          [BB[0] - 0.02, BB[1] - rings[0], z],
          [BB[0] + rings[0], BB[1], z],
        ]}
      />
    </group>
  );
}

function SportBottle() {
  const BB = SPORT.bb;
  const dtFront: V3 = lerp3(S_HT_TOP, S_HT_BOT, 0.85);
  const a = lerp3(dtFront, BB, 0.32);
  const b = lerp3(dtFront, BB, 0.72);
  const dir = v3(b).sub(v3(a)).normalize();
  const up = new THREE.Vector3(dir.y, -dir.x, 0); // pháp tuyến hướng lên trên ống
  const off = (p: V3, k: number): V3 => [p[0] + up.x * k, p[1] + up.y * k, p[2]];
  const ang = Math.atan2(dir.y, dir.x) - Math.PI / 2;
  const mid = lerp3(off(a, 0.06), off(b, 0.06), 0.5);
  return (
    <group>
      {/* giá bình nhựa đen ôm bình */}
      {[0.2, 0.8].map((t) => (
        <mesh key={t} position={lerp3(off(a, 0.06), off(b, 0.06), t)} rotation={[0, 0, ang]}>
          <torusGeometry args={[0.037, 0.004, 6, 20]} />
          <Black />
        </mesh>
      ))}
      <Seg a={off(a, 0.025)} b={off(b, 0.025)} r={0.005}>
        <Black />
      </Seg>
      {/* bình nước nhựa trắng + nắp trong */}
      <mesh position={mid} rotation={[0, 0, ang + Math.PI]}>
        <cylinderGeometry args={[0.034, 0.034, 0.2, 20]} />
        <meshStandardMaterial color="#F2F3F5" roughness={0.45} />
      </mesh>
      <mesh position={lerp3(off(a, 0.06), off(b, 0.06), -0.02)} rotation={[0, 0, ang + Math.PI]}>
        <cylinderGeometry args={[0.022, 0.03, 0.04, 16]} />
        <meshPhysicalMaterial color="#D6DCE2" transparent opacity={0.6} roughness={0.1} />
      </mesh>
    </group>
  );
}

function SportKickstand() {
  return (
    <group>
      <Seg a={[-0.43, 0.32, 0.06]} b={[-0.72, 0.29, 0.07]} r={0.009}>
        <Black />
      </Seg>
      <RoundedBox args={[0.04, 0.03, 0.02]} radius={0.006} position={[-0.43, 0.32, 0.055]}>
        <Black />
      </RoundedBox>
    </group>
  );
}

export interface BikeOpts {
  accent: string;
}
export interface BikePart {
  id: string;
  name: string;
  node: (o: BikeOpts) => ReactNode;
}

export const SPORT_PARTS: readonly BikePart[] = [
  { id: "khung", name: "Khung xe", node: ({ accent }) => <SportFrame accent={accent} /> },
  { id: "phuoc", name: "Phuộc nhún", node: () => <SportFork /> },
  { id: "ghi-dong", name: "Ghi đông, tay phanh – tay đề", node: () => <SportCockpit /> },
  { id: "chuong", name: "Chuông", node: () => <SportBell /> },
  { id: "phan-quang-truoc", name: "Phản quang trước", node: () => <SportFrontReflector /> },
  { id: "yen", name: "Yên, cọc yên", node: () => <SportSeat /> },
  { id: "phan-quang-sau", name: "Phản quang sau", node: () => <SportRearReflector /> },
  { id: "chan-bun", name: "Chắn bùn", node: () => <SportFenders /> },
  { id: "banh-truoc", name: "Bánh trước", node: () => <SpokedWheel at={S_FW} r={SPORT.r} tube={0.027} knobby rimDark spokeDark reflector={2.4} /> },
  { id: "banh-sau", name: "Bánh sau", node: () => <SpokedWheel at={S_RW} r={SPORT.r} tube={0.027} knobby rimDark spokeDark reflector={0.7} /> },
  {
    id: "phanh",
    name: "Phanh đĩa trước, sau",
    node: () => (
      <>
        <DiscBrake hub={S_FW} caliper={[sLeg(0.42) - 0.035, 0.42, 0.072]} rot={-1.1} />
        <DiscBrake hub={S_RW} caliper={[S_RW[0] + 0.045, S_RW[1] + 0.075, 0.072]} rot={0.5} />
      </>
    ),
  },
  { id: "bo-de", name: "Giò đĩa, xích, líp, bộ đề", node: () => <SportDrive /> },
  { id: "binh-nuoc", name: "Bình nước", node: () => <SportBottle /> },
  { id: "chan-chong", name: "Chân chống", node: () => <SportKickstand /> },
];

export function SportBike({ accent = SPORT_COLORS.xanh }: { accent?: string }) {
  return (
    <group scale={MIRROR}>
      {SPORT_PARTS.map((p) => (
        <group key={p.id}>{p.node({ accent })}</group>
      ))}
    </group>
  );
}

// ══ XE ĐẠP THÔNG THƯỜNG (xe đạp nữ khung inox) ══════════════════════════════════════════════════════════════
export const CITY = {
  r: 0.305, // bánh 24" (24 × 1 3/8)
  front: 0.53,
  rear: -0.52,
  bb: [-0.07, 0.27, 0] as V3,
} as const;
const C_FW: V3 = [CITY.front, CITY.r, 0];
const C_RW: V3 = [CITY.rear, CITY.r, 0];
const cSteer = (y: number) => 0.445 - 0.364 * (y - 0.66);
const C_HT_TOP: V3 = [cSteer(0.88), 0.88, 0];
const C_HT_BOT: V3 = [cSteer(0.7), 0.7, 0];
const C_ST_TOP: V3 = [-0.25, 0.75, 0];

function CityFrame({ accent }: { accent: string }) {
  const BB = CITY.bb;
  return (
    <group>
      <Seg a={C_HT_TOP} b={C_HT_BOT} r={0.019}>
        <Inox />
      </Seg>
      {/* khung nữ: hai ống cong song song từ cổ xuống trục giữa */}
      <Pipe pts={[lerp3(C_HT_TOP, C_HT_BOT, 0.3), [0.2, 0.62, 0], [0.02, 0.5, 0], [-0.13, 0.52, 0], lerp3(BB, C_ST_TOP, 0.62)]} r={0.0155}>
        <Inox />
      </Pipe>
      <Pipe pts={[lerp3(C_HT_TOP, C_HT_BOT, 0.9), [0.25, 0.55, 0], [0.08, 0.4, 0], [BB[0] + 0.02, BB[1] + 0.02, 0]]} r={0.017}>
        <Inox />
      </Pipe>
      <Seg a={BB} b={C_ST_TOP} r={0.0165}>
        <Inox />
      </Seg>
      {[1, -1].map((s) => (
        <group key={s}>
          <Seg a={[BB[0], BB[1], s * 0.022]} b={[C_RW[0], C_RW[1], s * 0.055]} r={0.01}>
            <Inox />
          </Seg>
          <Seg a={[C_ST_TOP[0] + 0.01, C_ST_TOP[1] - 0.04, s * 0.016]} b={[C_RW[0] + 0.01, C_RW[1] + 0.01, s * 0.055]} r={0.009}>
            <Inox />
          </Seg>
        </group>
      ))}
      <DiscZ at={BB} r={0.02} h={0.07}>
        <Inox />
      </DiscZ>
      {/* hoạ tiết dán đỏ + đen trên ống dưới (không chữ) */}
      {[0.0, 0.025].map((d, i) => (
        <Pipe
          key={d}
          pts={[
            [0.36 - d, 0.63 - d * 0.6, 0.016],
            [0.25 - d, 0.53 - d * 0.6, 0.017],
            [0.14 - d, 0.44 - d * 0.6, 0.017],
          ]}
          r={0.003}
        >
          <meshStandardMaterial color={i ? "#1A1A1A" : accent} roughness={0.5} />
        </Pipe>
      ))}
    </group>
  );
}

function CityFork() {
  const crownY = 0.68;
  return (
    <group>
      <Seg a={[cSteer(crownY), crownY, 0]} b={[cSteer(0.9), 0.9, 0]} r={0.013}>
        <Inox />
      </Seg>
      <DiscZ at={[cSteer(crownY), crownY, 0]} r={0.018} h={0.12} seg={16}>
        <Inox />
      </DiscZ>
      {[0.05, -0.05].map((z) => (
        <Pipe
          key={z}
          pts={[
            [cSteer(crownY), crownY, z],
            [cSteer(0.5) + 0.01, 0.5, z],
            [CITY.front - 0.015, 0.36, z],
            [CITY.front, CITY.r, z],
          ]}
          r={0.0125}
        >
          <Inox />
        </Pipe>
      ))}
      {/* sọc đỏ đen trên phuộc */}
      {[0.051, -0.051].map((z) => (
        <Seg key={z} a={[cSteer(0.62), 0.62, z]} b={[cSteer(0.59), 0.59, z]} r={0.0132}>
          <meshStandardMaterial color="#C8202A" roughness={0.5} />
        </Seg>
      ))}
    </group>
  );
}

function CityCockpit() {
  const stemTop: V3 = [cSteer(1.0), 1.0, 0];
  // ghi đông cong vểnh về phía người lái
  const bar = (s: number): V3[] => [
    [stemTop[0] + 0.03, stemTop[1], 0],
    [stemTop[0] + 0.04, stemTop[1] + 0.005, s * 0.1],
    [stemTop[0] - 0.02, stemTop[1] + 0.02, s * 0.2],
    [stemTop[0] - 0.12, stemTop[1] + 0.035, s * 0.25],
    [stemTop[0] - 0.2, stemTop[1] + 0.04, s * 0.27],
  ];
  return (
    <group>
      <Seg a={[cSteer(0.86), 0.86, 0]} b={stemTop} r={0.012}>
        <Inox />
      </Seg>
      <Seg a={stemTop} b={[stemTop[0] + 0.035, stemTop[1], 0]} r={0.013}>
        <Inox />
      </Seg>
      {[1, -1].map((s) => {
        const p = bar(s);
        return (
          <group key={s}>
            <Pipe pts={p} r={0.0105}>
              <Inox />
            </Pipe>
            {/* tay nắm xám */}
            <Seg a={lerp3(p[3], p[4], 0.1)} b={[p[4][0] - 0.03, p[4][1] + 0.002, p[4][2] + s * 0.005]} r={0.016}>
              <Grey />
            </Seg>
            {/* tay phanh: cùm xám + cần inox, đầu tròn */}
            <RoundedBox args={[0.03, 0.03, 0.03]} radius={0.008} position={lerp3(p[2], p[3], 0.75)}>
              <meshStandardMaterial color="#AEB3B8" roughness={0.5} />
            </RoundedBox>
            <Pipe
              pts={[lerp3(p[2], p[3], 0.75), [p[3][0] + 0.05, p[3][1] - 0.02, p[3][2] + s * 0.01], [p[4][0] + 0.03, p[4][1] - 0.035, p[4][2] - s * 0.01]]}
              r={0.0045}
            >
              <Inox />
            </Pipe>
            {/* dây phanh xám */}
            <Pipe
              pts={[
                lerp3(p[2], p[3], 0.75),
                [stemTop[0] + 0.08, stemTop[1] - 0.04, s * 0.12],
                [stemTop[0] + 0.05, 0.82, s * 0.04],
                [C_HT_BOT[0] + 0.03, 0.7, s * 0.03],
              ]}
              r={0.003}
            >
              <meshStandardMaterial color="#8E9399" roughness={0.6} />
            </Pipe>
          </group>
        );
      })}
    </group>
  );
}

function CityBell() {
  // chuông bấm tay bên phải
  const stemTop: V3 = [cSteer(1.0), 1.0, 0];
  return (
    <group position={[stemTop[0] - 0.01, stemTop[1] + 0.045, -0.16]}>
      <mesh>
        <sphereGeometry args={[0.024, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Inox />
      </mesh>
      <DiscZ at={[0, -0.006, 0]} r={0.025} h={0.006}>
        <meshStandardMaterial color="#AEB3B8" roughness={0.5} />
      </DiscZ>
      <RoundedBox args={[0.02, 0.006, 0.01]} radius={0.002} position={[-0.026, -0.006, 0]}>
        <meshStandardMaterial color="#AEB3B8" roughness={0.5} />
      </RoundedBox>
    </group>
  );
}

/** Giỏ lưới phía trước (lưới thép bạc + vành trên dày). */
function CityBasket() {
  const rods = useMemo(() => {
    const x0 = 0.58,
      x1 = 0.8,
      y0 = 0.76,
      y1 = 0.95,
      zh = 0.15;
    const out: [V3, V3][] = [];
    // thanh đứng quanh 4 mặt
    for (let i = 0; i <= 10; i++) {
      const x = x0 + ((x1 - x0) * i) / 10;
      out.push(
        [
          [x, y0, zh],
          [x + 0.005 * (i / 10), y1, zh + 0.01],
        ],
        [
          [x, y0, -zh],
          [x + 0.005 * (i / 10), y1, -zh - 0.01],
        ],
      );
    }
    for (let i = 0; i <= 12; i++) {
      const z = -zh + (2 * zh * i) / 12;
      out.push(
        [
          [x1, y0, z],
          [x1 + 0.005, y1, z * 1.06],
        ],
        [
          [x0, y0, z],
          [x0, y1, z * 1.06],
        ],
      );
    }
    // thanh ngang
    for (let k = 0; k <= 6; k++) {
      const y = y0 + ((y1 - y0) * k) / 6;
      const zz = zh * (1 + 0.06 * (k / 6));
      out.push(
        [
          [x0, y, zz],
          [x1, y, zz],
        ],
        [
          [x0, y, -zz],
          [x1, y, -zz],
        ],
        [
          [x0, y, -zz],
          [x0, y, zz],
        ],
        [
          [x1, y, -zz],
          [x1, y, zz],
        ],
      );
    }
    // đáy
    for (let i = 0; i <= 6; i++) {
      const x = x0 + ((x1 - x0) * i) / 6;
      out.push([
        [x, y0, -zh],
        [x, y0, zh],
      ]);
    }
    return out;
  }, []);
  return (
    <group>
      <Rods rods={rods} r={0.0025}>
        <meshStandardMaterial color="#C3C7CC" roughness={0.35} metalness={0.8} />
      </Rods>
      {/* vành trên dày */}
      <Pipe
        pts={[
          [0.58, 0.95, 0.159],
          [0.805, 0.95, 0.159],
          [0.805, 0.95, -0.159],
          [0.58, 0.95, -0.159],
        ]}
        r={0.006}
        closed
      >
        <meshStandardMaterial color="#C3C7CC" roughness={0.35} metalness={0.8} />
      </Pipe>
      {/* 2 thanh chống xuống trục bánh trước + giá bắt cổ */}
      {[0.06, -0.06].map((z) => (
        <Seg key={z} a={[0.7, 0.76, z]} b={[CITY.front + 0.005, CITY.r + 0.01, z * 1.1]} r={0.004}>
          <Inox />
        </Seg>
      ))}
      <Seg a={[cSteer(0.92) + 0.02, 0.92, 0]} b={[0.58, 0.92, 0]} r={0.006}>
        <Inox />
      </Seg>
    </group>
  );
}

function CitySeat() {
  const top: V3 = [-0.29, 0.92, 0];
  return (
    <group>
      <Seg a={[C_ST_TOP[0] + 0.004, C_ST_TOP[1] - 0.05, 0]} b={top} r={0.0125}>
        <Inox />
      </Seg>
      <DiscZ at={[C_ST_TOP[0], C_ST_TOP[1], 0]} r={0.019} h={0.02} seg={14}>
        <Inox />
      </DiscZ>
      {/* yên lò xo: đệm da rộng sau thon trước */}
      <Slab
        pts={[
          [-0.44, 0.94, 0.0],
          [-0.44, 0.985, 0.03],
          [-0.3, 0.995, 0.04],
          [-0.17, 0.985, 0.03],
          [-0.15, 0.965, 0.0],
          [-0.3, 0.94, 0.0],
        ]}
        w={0.22}
        bevel={0.028}
        taper={{ axis: "x", from: -0.36, to: -0.15, k: 0.45 }}
      >
        <meshPhysicalMaterial color="#1C1D20" roughness={0.45} clearcoat={0.5} />
      </Slab>
      {/* khung dây + 2 lò xo xoắn phía sau */}
      {[0.06, -0.06].map((z) => (
        <group key={z}>
          <Spring a={[-0.39, 0.89, z]} b={[-0.39, 0.94, z]} r={0.016} turns={5} />
          <Seg a={[-0.39, 0.895, z]} b={[top[0] + 0.01, top[1] - 0.01, z * 0.4]} r={0.004}>
            <Inox />
          </Seg>
          <Seg a={[-0.2, 0.94, z * 0.5]} b={[top[0] + 0.01, top[1] - 0.01, z * 0.3]} r={0.004}>
            <Inox />
          </Seg>
        </group>
      ))}
    </group>
  );
}

function CityRack() {
  const rods = useMemo(() => {
    const y = 0.76;
    const out: [V3, V3][] = [];
    for (const z of [0.07, -0.07, 0.035, -0.035])
      out.push([
        [-0.3, y, z],
        [-0.74, y, z],
      ]);
    for (const x of [-0.3, -0.45, -0.6, -0.74])
      out.push([
        [x, y, -0.07],
        [x, y, 0.07],
      ]);
    // lan can dọc hai bên
    for (const z of [0.075, -0.075])
      out.push(
        [
          [-0.42, y + 0.035, z],
          [-0.74, y + 0.035, z],
        ],
        [
          [-0.42, y, z],
          [-0.42, y + 0.035, z],
        ],
        [
          [-0.74, y, z],
          [-0.74, y + 0.035, z],
        ],
      );
    // thanh chống xuống trục sau + gắn cọc yên
    for (const s of [1, -1])
      out.push(
        [
          [-0.66, y, s * 0.07],
          [C_RW[0] + 0.005, C_RW[1] + 0.01, s * 0.06],
        ],
        [
          [-0.4, y, s * 0.07],
          [C_RW[0] + 0.02, C_RW[1] + 0.02, s * 0.06],
        ],
      );
    out.push([
      [-0.3, y, 0],
      [C_ST_TOP[0] - 0.005, C_ST_TOP[1] - 0.03, 0],
    ]);
    return out;
  }, []);
  return (
    <Rods rods={rods} r={0.0055}>
      <Inox />
    </Rods>
  );
}

function CityFenders() {
  return (
    <group>
      <Arc c={C_FW} ri={CITY.r + 0.012} ro={CITY.r + 0.02} a0={42} a1={196} w={0.05}>
        <Inox />
      </Arc>
      <Arc c={C_RW} ri={CITY.r + 0.012} ro={CITY.r + 0.02} a0={20} a1={178} w={0.055}>
        <Inox />
      </Arc>
      {/* thanh giằng chắn bùn xuống trục */}
      {[0.03, -0.03].map((z) => (
        <group key={z}>
          <Seg a={[C_FW[0] + 0.24, C_FW[1] + 0.22, z]} b={[C_FW[0], C_FW[1], z * 1.6]} r={0.003}>
            <Inox />
          </Seg>
          <Seg a={[C_RW[0] - 0.31, C_RW[1] + 0.03, z]} b={[C_RW[0], C_RW[1], z * 1.6]} r={0.003}>
            <Inox />
          </Seg>
        </group>
      ))}
    </group>
  );
}

/** Tấm chắn váy inox hình quạt che nửa trên phía trước bánh sau, bên trái. */
function CitySkirtGuard() {
  return (
    <group position={[0, 0, 0.065]}>
      {[0.42, 0.55, 0.68, 0.81, 0.94].map((k) => (
        <Arc key={k} c={[C_RW[0], C_RW[1], 0]} ri={CITY.r * k} ro={CITY.r * k + 0.012} a0={40} a1={120} w={0.004}>
          <Inox />
        </Arc>
      ))}
      <Seg
        a={[C_RW[0] + CITY.r * 0.42 * Math.cos(0.7), C_RW[1] + CITY.r * 0.42 * Math.sin(0.7), 0]}
        b={[C_RW[0] + CITY.r * 0.95 * Math.cos(0.7), C_RW[1] + CITY.r * 0.95 * Math.sin(0.7), 0]}
        r={0.006}
      >
        <Inox />
      </Seg>
      <Seg
        a={[C_RW[0] + CITY.r * 0.42 * Math.cos(2.09), C_RW[1] + CITY.r * 0.42 * Math.sin(2.09), 0]}
        b={[C_RW[0] + CITY.r * 0.95 * Math.cos(2.09), C_RW[1] + CITY.r * 0.95 * Math.sin(2.09), 0]}
        r={0.006}
      >
        <Inox />
      </Seg>
    </group>
  );
}

function CityDrive() {
  const BB = CITY.bb;
  const z = -0.06;
  const ring = 0.1;
  const cog = 0.04;
  const ca = -0.35;
  return (
    <group>
      <mesh position={[BB[0], BB[1], z]}>
        <torusGeometry args={[ring, 0.006, 6, 48]} />
        <Inox />
      </mesh>
      <DiscZ at={[C_RW[0], C_RW[1], z]} r={cog} h={0.004} seg={24}>
        <Bronze />
      </DiscZ>
      <Chain
        pts={[
          [BB[0], BB[1] + ring, z],
          [C_RW[0], C_RW[1] + cog, z],
          [C_RW[0] - cog, C_RW[1], z],
          [C_RW[0], C_RW[1] - cog, z],
          [BB[0], BB[1] - ring, z],
          [BB[0] + ring, BB[1], z],
        ]}
      />
      {([-1, 1] as const).map((s) => {
        const a = s < 0 ? ca : ca + Math.PI;
        const end: V3 = [BB[0] + 0.165 * Math.cos(a), BB[1] + 0.165 * Math.sin(a), s * 0.085];
        return (
          <group key={s}>
            <Seg a={[BB[0], BB[1], s * 0.075]} b={end} r={0.01}>
              <Inox />
            </Seg>
            <Pedal at={end} s={s} />
          </group>
        );
      })}
    </group>
  );
}

/** Hộp che xích kín inox có gân dập, từ giò đĩa tới trục sau (bên phải). */
function CityChainCase() {
  const BB = CITY.bb;
  return (
    <group>
      <Slab
        pts={[
          [BB[0] + 0.12, BB[1] + 0.02, 0.1],
          [BB[0] + 0.05, BB[1] + 0.125, 0.06],
          [C_RW[0] + 0.02, C_RW[1] + 0.07, 0.05],
          [C_RW[0] - 0.06, C_RW[1] + 0.02, 0.04],
          [C_RW[0] - 0.02, C_RW[1] - 0.06, 0.04],
          [BB[0] + 0.02, BB[1] - 0.125, 0.07],
          [BB[0] + 0.12, BB[1] - 0.06, 0.06],
        ]}
        w={0.024}
        z={-0.083}
        bevel={0.006}
      >
        <Inox />
      </Slab>
      {/* gân dập dọc thân + nắp tròn ở giò đĩa */}
      <Seg a={[BB[0] - 0.06, BB[1] + 0.02, -0.0975]} b={[C_RW[0] + 0.04, C_RW[1] + 0.03, -0.0975]} r={0.004}>
        <Inox />
      </Seg>
      <DiscZ at={[BB[0], BB[1], -0.099]} r={0.045} h={0.006}>
        <Inox />
      </DiscZ>
    </group>
  );
}

function CityBrakes() {
  // Phanh trước: phanh kẹp vành bắt trước cầu phuộc – 2 càng inox ôm lốp, má phanh đen ép vào hai bên vành phía trên bánh.
  // Phanh sau: phanh đùm (xem CityBandBrake).
  const rim = CITY.r - 2 * 0.018 + 0.004;
  const fa = (68 * Math.PI) / 180; // vị trí má phanh trước trên vành
  const fp: V3 = [C_FW[0] + rim * Math.cos(fa), C_FW[1] + rim * Math.sin(fa), 0];
  const pivot: V3 = [cSteer(0.66) + 0.035, 0.665, 0];
  return (
    <group>
      {/* bu-lông bắt phanh + lò xo hồi */}
      <DiscZ at={pivot} r={0.009} h={0.03} seg={12}>
        <Inox />
      </DiscZ>
      <mesh position={[pivot[0] + 0.012, pivot[1] + 0.008, 0]} rotation={[0, 0, 0.3]}>
        <torusGeometry args={[0.016, 0.0025, 6, 16, Math.PI]} />
        <Inox />
      </mesh>
      {[0.034, -0.034].map((z) => (
        <group key={z}>
          {/* càng phanh: từ bu-lông vòng qua lốp xuống má phanh */}
          <Pipe
            pts={[
              [pivot[0], pivot[1], z * 0.4],
              [pivot[0] + 0.03, pivot[1] - 0.01, z * 1.15],
              [fp[0] - 0.005, fp[1] + 0.03, z * 1.15],
              [fp[0], fp[1], z],
            ]}
            r={0.005}
          >
            <Inox />
          </Pipe>
          <RoundedBox args={[0.045, 0.016, 0.012]} radius={0.004} position={[fp[0], fp[1], z]} rotation={[0, 0, fa - Math.PI / 2]}>
            <Pad />
          </RoundedBox>
        </group>
      ))}
      {/* dây phanh trước từ tay phanh trái xuống càng phanh */}
      <Pipe
        pts={[
          [C_HT_TOP[0] + 0.05, 0.9, 0.04],
          [pivot[0] + 0.06, pivot[1] + 0.07, 0.035],
          [pivot[0] + 0.035, pivot[1] + 0.012, 0.03],
        ]}
        r={0.003}
      >
        <meshStandardMaterial color="#8E9399" roughness={0.6} />
      </Pipe>
      {/* phanh sau: phanh đùm bên trái trục sau, dây từ tay phanh phải */}
      <CityBandBrake />
    </group>
  );
}

/** Hộp phanh đùm: vỏ tròn ôm trục + tai kéo dài về trước bắt vào chạc dưới. Toạ độ tương đối tâm trục, mặt cắt theo XY. */
function useBrakeHousing(): THREE.ExtrudeGeometry {
  return useMemo(() => {
    const s = new THREE.Shape();
    const R = 0.052;
    const a0 = (22 * Math.PI) / 180;
    s.moveTo(R * Math.cos(a0), R * Math.sin(a0));
    s.absarc(0, 0, R, a0, Math.PI * 2 - a0, false);
    s.lineTo(0.088, -0.022);
    s.quadraticCurveTo(0.1, -0.012, 0.088, -0.0);
    s.closePath();
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.012, 0, Math.PI * 2, true);
    s.holes.push(hole);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.003, bevelSize: 0.003, bevelSegments: 3, curveSegments: 28 });
    g.computeVertexNormals();
    return g;
  }, []);
}

/**
 * Phanh sau xe đạp thông thường = PHANH ĐÙM ở trục bánh sau, phía bên trái (bên phải trục đã có líp, hộp xích):
 * vỏ nhôm tròn có gờ tròn đồng tâm, tai bắt vào chạc dưới bằng đai kẹp; cần gạt màu đồng; dây phanh từ tay phanh PHẢI
 * đi dọc ống dưới, chạc dưới tới giá đồng (vít chỉnh), lõi dây luồn qua lò xo móc vào đầu cần gạt.
 */
function CityBandBrake() {
  const housing = useBrakeHousing();
  const hub = C_RW;
  const z = 0.07; // mặt trong vỏ phanh, ngoài chạc dưới (±0.055)
  const lever: V3 = [hub[0] + 0.07, hub[1] - 0.072, z + 0.02];
  const anchor: V3 = [hub[0] + 0.15, hub[1] - 0.045, z + 0.018];
  const alu = <meshStandardMaterial color="#C9CDD2" roughness={0.45} metalness={0.7} />;
  return (
    <group>
      <mesh geometry={housing} position={[hub[0], hub[1], z]}>
        {alu}
      </mesh>
      {/* gờ tròn đồng tâm trên mặt ngoài */}
      {[0.038, 0.026].map((r) => (
        <mesh key={r} position={[hub[0], hub[1], z + 0.0155]}>
          <torusGeometry args={[r, 0.0022, 6, 36]} />
          {alu}
        </mesh>
      ))}
      {/* đai kẹp tai phanh vào chạc dưới */}
      <RoundedBox args={[0.014, 0.034, 0.03]} radius={0.003} position={[hub[0] + 0.093, hub[1] - 0.006, z - 0.004]}>
        <meshStandardMaterial color="#D5DADF" roughness={0.3} metalness={0.9} />
      </RoundedBox>
      {/* cần gạt màu đồng: chốt ở mép dưới vỏ, đầu cần chĩa xuống phía trước */}
      <DiscZ at={[hub[0] + 0.035, hub[1] - 0.04, z + 0.019]} r={0.006} h={0.008} seg={6}>
        <Brass />
      </DiscZ>
      <Seg a={[hub[0] + 0.035, hub[1] - 0.04, z + 0.02]} b={lever} r={0.005}>
        <Brass />
      </Seg>
      {/* giá đồng giữ vỏ dây + vít chỉnh, bắt dưới chạc dưới */}
      <RoundedBox args={[0.03, 0.022, 0.006]} radius={0.002} position={anchor}>
        <Brass />
      </RoundedBox>
      <Seg a={[anchor[0] + 0.012, anchor[1] + 0.004, anchor[2]]} b={[anchor[0] + 0.032, anchor[1] + 0.006, anchor[2]]} r={0.004}>
        <Chrome />
      </Seg>
      {/* lõi dây luồn qua lò xo tới đầu cần gạt */}
      <Seg a={anchor} b={lever} r={0.0012}>
        <Steel />
      </Seg>
      <Spring a={[anchor[0] - 0.012, anchor[1] - 0.004, anchor[2]]} b={[lever[0] + 0.008, lever[1] + 0.006, lever[2]]} r={0.006} turns={9} />
      {/* vỏ dây phanh sau: từ tay phanh phải, dọc ống dưới bên phải, vòng dưới trục giữa sang trái, dọc chạc dưới tới giá đồng */}
      <Pipe
        pts={[
          [C_HT_BOT[0] - 0.01, 0.72, -0.03],
          [0.2, 0.47, -0.026],
          [CITY.bb[0] + 0.06, CITY.bb[1] - 0.02, -0.015],
          [CITY.bb[0] - 0.04, CITY.bb[1] - 0.03, 0.03],
          [(CITY.bb[0] + anchor[0]) / 2, (CITY.bb[1] + anchor[1]) / 2 - 0.02, 0.05],
          [anchor[0] + 0.035, anchor[1] + 0.006, anchor[2]],
        ]}
        r={0.003}
      >
        <meshStandardMaterial color="#8E9399" roughness={0.6} />
      </Pipe>
    </group>
  );
}

function CityRearReflector() {
  // phản quang đỏ trong vỏ inox ở đuôi chắn bùn sau
  const a = (160 * Math.PI) / 180;
  const p: V3 = [C_RW[0] + (CITY.r + 0.03) * Math.cos(a), C_RW[1] + (CITY.r + 0.03) * Math.sin(a), 0];
  return (
    <group position={p}>
      <RoundedBox args={[0.03, 0.035, 0.04]} radius={0.01}>
        <Inox />
      </RoundedBox>
      <mesh position={[-0.0155, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[0.03, 0.025]} />
        <Reflect color="#D8202A" />
      </mesh>
    </group>
  );
}

function CityKickstand() {
  // chân chống inox bên trái, đang hạ xuống đất
  return (
    <group>
      <RoundedBox args={[0.045, 0.03, 0.02]} radius={0.006} position={[C_RW[0] + 0.07, C_RW[1] - 0.005, 0.06]}>
        <Inox />
      </RoundedBox>
      <Seg a={[C_RW[0] + 0.07, C_RW[1] - 0.01, 0.065]} b={[C_RW[0] + 0.12, 0.012, 0.16]} r={0.008}>
        <Inox />
      </Seg>
      <RoundedBox args={[0.05, 0.008, 0.025]} radius={0.003} position={[C_RW[0] + 0.12, 0.006, 0.165]}>
        <Inox />
      </RoundedBox>
    </group>
  );
}

export const CITY_PARTS: readonly BikePart[] = [
  { id: "khung", name: "Khung xe (khung nữ)", node: ({ accent }) => <CityFrame accent={accent} /> },
  { id: "phuoc", name: "Phuộc cứng", node: () => <CityFork /> },
  { id: "ghi-dong", name: "Ghi đông, tay phanh", node: () => <CityCockpit /> },
  { id: "chuong", name: "Chuông", node: () => <CityBell /> },
  { id: "gio", name: "Giỏ xe", node: () => <CityBasket /> },
  { id: "yen", name: "Yên lò xo, cọc yên", node: () => <CitySeat /> },
  { id: "ba-ga", name: "Ba-ga", node: () => <CityRack /> },
  { id: "chan-bun", name: "Chắn bùn", node: () => <CityFenders /> },
  { id: "chan-vay", name: "Tấm chắn váy", node: () => <CitySkirtGuard /> },
  { id: "banh-truoc", name: "Bánh trước", node: () => <SpokedWheel at={C_FW} r={CITY.r} tube={0.018} spokes={36} reflector={2.3} /> },
  { id: "banh-sau", name: "Bánh sau", node: () => <SpokedWheel at={C_RW} r={CITY.r} tube={0.018} spokes={36} reflector={0.9} /> },
  { id: "phanh", name: "Phanh trước, sau", node: () => <CityBrakes /> },
  { id: "dui-dia", name: "Đùi đĩa, xích, bàn đạp", node: () => <CityDrive /> },
  { id: "hop-xich", name: "Hộp che xích", node: () => <CityChainCase /> },
  { id: "phan-quang-sau", name: "Phản quang sau", node: () => <CityRearReflector /> },
  { id: "chan-chong", name: "Chân chống", node: () => <CityKickstand /> },
];

export function CityBike({ accent = "#C8202A" }: { accent?: string }) {
  return (
    <group scale={MIRROR}>
      {CITY_PARTS.map((p) => (
        <group key={p.id}>{p.node({ accent })}</group>
      ))}
    </group>
  );
}
