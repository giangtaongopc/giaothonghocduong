// Xe gắn máy kiểu xe số phổ thông (dáng "cub" kiểu mới: yếm ôm cổ lái, lối bước qua chữ U, máy nằm ngang dưới bụng, vành nan hoa
// 17 inch, phanh đùm hai bánh, hộp xích kín). Tỉ lệ đo từ ảnh nhìn ngang của một mẫu xe phổ thông; KHÔNG gắn logo / tên hãng /
// tem tên dòng xe / con số dung tích, không chép nguyên thiết kế của hãng nào. Đơn vị mét. X về trước, Y lên, đất y = 0.
// Trái/phải: dựng với +Z = bên TRÁI người ngồi trên xe rồi lật gương ở lớp ngoài (giống vehicles3d/eScooter.tsx).
//   Bên trái: cần số, hộp xích, nắp máy nhỏ, phanh đùm trước, chân chống nghiêng; tay trái: công tắc đèn / xi nhan / còi (không có tay phanh).
//   Bên phải: ống xả, nắp máy tròn to, cần đạp khởi động, bàn đạp phanh sau + phanh đùm sau, ổ khóa; tay phải: tay ga, phanh trước, nút đề.
import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries, mergeVertices } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Alu, Arc, Black, Chrome, DiscZ, Gloss, MIRROR, Paint, Pipe, Rubber, Satin, Seg, Slab, Spring, type V3 } from "./ebikeScooter";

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

// ── Tấm vỏ dựng theo đường viền ảnh nhìn ngang ──────────────────────────────────────────────────────────────
// Đường viền dò trên ảnh sản phẩm nhìn ngang bên trái của một mẫu xe số 110 cm³ phổ thông (2048×1366 điểm ảnh), phóng sao cho
// khoảng cách hai trục bánh = 1,224 m theo bảng thông số của hãng → 853,8 điểm ảnh/m; tâm bánh trước ở điểm ảnh (452, 936).
// Bề ngang (trục Z) ước từ ảnh nhìn thẳng trước/sau cùng bộ ảnh – là số ƯỚC, không phải số đo của hãng.
const PXM = 853.8;
const px = (u: number, v: number): [number, number] => [0.612 - (u - 452) / PXM, 0.279 + (936 - v) / PXM];
type Outline = readonly (readonly [number, number])[];
/** Nửa bề ngang tại (x, y). */
type HalfW = (x: number, y: number) => number;
/** Nội suy tuyến tính theo bảng [khóa, giá trị] tăng dần. */
const lerpTab = (tab: readonly (readonly [number, number])[], t: number): number => {
  if (t <= tab[0][0]) return tab[0][1];
  for (let i = 1; i < tab.length; i++)
    if (t <= tab[i][0]) {
      const [a, va] = tab[i - 1];
      const [b, vb] = tab[i];
      return va + ((vb - va) * (t - a)) / (b - a);
    }
  return tab[tab.length - 1][1];
};

/**
 * Tấm vỏ: đường viền nhìn ngang (điểm ảnh, làm mượt kiểu Catmull-Rom) đùn theo Z có vát mép, rồi kéo giãn từng đỉnh cho vừa
 * bề ngang. `inner` = mặt trong (tấm hai mảnh trái/phải ôm bánh xe); không có `inner` = khối liền đối xứng qua mặt giữa.
 * `crown` = độ phồng giữa mặt bên (m) cho mặt nhựa cong như thật.
 */
function useShell(outline: Outline, half: HalfW, inner?: HalfW, crown = 0, bevel = 0.012): THREE.BufferGeometry {
  return useMemo(() => {
    const pts = outline.map(([u, v]) => new THREE.Vector2(...px(u, v)));
    const n = pts.length;
    const curve = new THREE.SplineCurve([pts[n - 1], ...pts, pts[0], pts[1]]);
    const sm: THREE.Vector2[] = [];
    const K = 8;
    for (let i = 0; i < n * K; i++) sm.push(curve.getPoint((K + i) / ((n + 2) * K)));
    const shape = new THREE.Shape(sm);
    const bt = 0.18;
    const g0 = new THREE.ExtrudeGeometry(shape, {
      depth: 1,
      steps: 1,
      bevelEnabled: true,
      bevelThickness: bt,
      bevelSize: bevel,
      bevelOffset: -bevel,
      bevelSegments: 3,
      curveSegments: 1,
    });
    g0.deleteAttribute("uv");
    g0.deleteAttribute("normal");
    const g = mergeVertices(g0, 1e-6);
    g0.dispose();
    // khoảng cách tới đường viền (cho độ phồng): xấp xỉ bằng khoảng cách tới đỉnh gần nhất
    const box = new THREE.Box2().setFromPoints(sm);
    const span = Math.min(box.max.x - box.min.x, box.max.y - box.min.y) / 2;
    const p = g.getAttribute("position") as THREE.BufferAttribute;
    const q = new THREE.Vector2();
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i);
      const y = p.getY(i);
      const t = (p.getZ(i) + bt) / (1 + 2 * bt); // 0..1 từ mặt này sang mặt kia
      const w = half(x, y);
      const w0 = inner ? inner(x, y) : -w;
      let d = Infinity;
      q.set(x, y);
      for (const s of sm) d = Math.min(d, s.distanceToSquared(q));
      const k = Math.min(1, Math.sqrt(d) / Math.max(0.03, span * 0.6));
      const bulge = crown * k * (2 - k);
      // mặt ngoài phồng ra, mặt trong (khối liền: cả hai mặt) phồng đối xứng
      const zOut = w + bulge;
      const zIn = inner ? w0 : w0 - bulge;
      p.setZ(i, zIn + t * (zOut - zIn));
    }
    g.computeVertexNormals();
    return g;
  }, [outline, half, inner, crown, bevel]);
}

/** Tấm vỏ một màu; `pair` = tấm hai mảnh (vẽ thêm mảnh đối xứng bên kia). */
function Shell({
  outline,
  half,
  inner,
  crown,
  bevel,
  children,
}: {
  outline: Outline;
  half: HalfW;
  inner?: HalfW;
  crown?: number;
  bevel?: number;
  children: ReactNode;
}) {
  const geo = useShell(outline, half, inner, crown, bevel);
  return (
    <>
      <mesh geometry={geo}>{children}</mesh>
      {inner && (
        <mesh geometry={geo} scale={[1, 1, -1]}>
          {children}
        </mesh>
      )}
    </>
  );
}

/** Màu phụ đi kèm màu chính (bản trắng: ốp sau xám; bản xanh: xanh đậm…); màu lạ thì lấy màu chính tối đi. */
export function accentOf(color: string): string {
  const k = Object.values(MOPED_COLORS).indexOf(color as (typeof MOPED_COLORS)[keyof typeof MOPED_COLORS]);
  if (k >= 0) return Object.values(MOPED_ACCENTS)[k];
  return "#" + new THREE.Color(color).multiplyScalar(0.55).getHexString();
}

// Yếm hai bên (màu chính): từ mỏ nhọn dưới đầu đèn, ôm cổ lái, vuốt xéo ra sau thành mũi nhọn trên sườn, phần dưới chia hai mảnh ôm bánh trước.
const O_SIDE: Outline = [
  [548, 568],
  [568, 530],
  [607, 500],
  [652, 470],
  [700, 437],
  [712, 470],
  [712, 560],
  [800, 557],
  [870, 625],
  [930, 690],
  [992, 750],
  [962, 782],
  [905, 815],
  [858, 852],
  [838, 905],
  [822, 970],
  [798, 1010],
  [752, 1018],
  [736, 990],
  [712, 895],
  [686, 828],
  [655, 762],
  [622, 708],
  [604, 655],
  [596, 606],
  [572, 590],
];
/** Mép trước yếm (x theo y) – để vuốt thon mặt trước nhìn từ trên xuống. */
const SIDE_FRONT = [
  [0.18, 0.25],
  [0.33, 0.31],
  [0.48, 0.375],
  [0.61, 0.435],
  [0.71, 0.472],
  [0.79, 0.43],
  [0.86, 0.32],
  [0.95, 0.24],
] as const;
const W_SIDE: HalfW = (x, y) => {
  const w =
    lerpTab(
      [
        [0.18, 0.11],
        [0.32, 0.135],
        [0.45, 0.16],
        [0.58, 0.185],
        [0.75, 0.195],
        [0.86, 0.16],
        [0.95, 0.13],
      ],
      y,
    ) -
    0.03 * Math.max(0, (0.1 - x) / 0.12);
  const d = lerpTab(SIDE_FRONT, y) - x;
  return w * (0.5 + 0.5 * Math.min(1, Math.max(0, d) / 0.13));
};
const W_SIDE_IN: HalfW = (_x, y) =>
  lerpTab(
    [
      [0.6, 0.075],
      [0.75, 0.0],
    ],
    y,
  );
// Mặt nạ trước (màu phụ): khối giữa hình chữ V từ dưới đầu đèn xuống mỏ yếm.
const O_MASK: Outline = [
  [546, 572],
  [575, 524],
  [625, 482],
  [680, 444],
  [735, 410],
  [775, 400],
  [782, 430],
  [742, 470],
  [700, 505],
  [648, 548],
  [602, 590],
  [566, 596],
];
const W_MASK: HalfW = (x, y) => {
  const w = lerpTab(
    [
      [0.6, 0.035],
      [0.72, 0.07],
      [0.85, 0.095],
      [1, 0.11],
    ],
    y,
  );
  const d = lerpTab(SIDE_FRONT, y) - x;
  return w * (0.55 + 0.45 * Math.min(1, Math.max(0, d) / 0.1));
};
// Thân giữa đen nhám: ốp cổ lái + sống xe (lối bước chân chữ U) + thân dưới yên, nằm khuất sau yếm và ốp sau.
const O_SPINE: Outline = [
  [690, 398],
  [790, 386],
  [802, 528],
  [872, 584],
  [940, 638],
  [990, 676],
  [1018, 630],
  [1040, 600],
  [1300, 590],
  [1540, 560],
  [1560, 615],
  [1400, 700],
  [1290, 790],
  [1160, 838],
  [1000, 852],
  [900, 830],
  [800, 700],
  [730, 600],
  [700, 520],
];
const W_SPINE: HalfW = (x, y) => (y > 0.62 && x > 0.05 ? 0.095 : 0.125);
// Ốp thân sau (màu phụ): mũi nhọn sau yếm, vuốt lên tới đuôi, ôm dưới yên.
const O_REAR: Outline = [
  [1073, 723],
  [1123, 697],
  [1203, 653],
  [1277, 607],
  [1350, 580],
  [1477, 553],
  [1590, 503],
  [1657, 494],
  [1732, 492],
  [1729, 508],
  [1659, 588],
  [1617, 598],
  [1590, 630],
  [1530, 650],
  [1417, 680],
  [1297, 717],
  [1183, 737],
  [1103, 739],
];
const W_REAR: HalfW = (x) =>
  lerpTab(
    [
      [-0.88, 0.115],
      [-0.7, 0.16],
      [-0.35, 0.168],
      [-0.1, 0.15],
      [0.02, 0.11],
    ],
    x,
  );
// Hai dải tem trên ốp sau, chạy song song mép dưới.
const STRIPES: readonly (readonly [Outline, string])[] = [
  [
    [
      [1160, 716],
      [1300, 694],
      [1420, 657],
      [1560, 619],
      [1562, 627],
      [1422, 666],
      [1302, 703],
      [1162, 724],
    ],
    "#D5D8DD",
  ],
  [
    [
      [1175, 702],
      [1305, 680],
      [1425, 643],
      [1555, 606],
      [1557, 612],
      [1427, 649],
      [1307, 686],
      [1177, 708],
    ],
    "#C9A04E",
  ],
];
// Ốp đầu (màu chính) ôm tay lái; đèn pha ở mặt trước chúc xuống.
const O_HEAD: Outline = [
  [686, 306],
  [742, 282],
  [790, 277],
  [826, 285],
  [844, 297],
  [856, 324],
  [853, 356],
  [838, 377],
  [790, 389],
  [730, 401],
  [682, 401],
  [656, 389],
  [657, 360],
  [669, 330],
];
const W_HEAD: HalfW = (x, y) =>
  lerpTab(
    [
      [0.12, 0.15],
      [0.2, 0.19],
      [0.28, 0.18],
      [0.33, 0.15],
      [0.37, 0.1],
    ],
    x,
  ) *
  lerpTab(
    [
      [0.95, 1],
      [1.06, 0.72],
    ],
    y,
  );
// Kính đèn pha (nhìn ngang).
const O_LAMP: Outline = [
  [676, 318],
  [746, 300],
  [757, 306],
  [741, 331],
  [727, 371],
  [700, 389],
  [667, 381],
  [661, 350],
];
/** Viền đèn: đường viền đèn nới rộng 6% quanh tâm. */
const O_LAMP_RIM: Outline = O_LAMP.map(([u, v]) => [712 + (u - 712) * 1.06, 352 + (v - 352) * 1.06] as const);
const W_LAMP: HalfW = (x, y) =>
  lerpTab(
    [
      [0.28, 0.115],
      [0.37, 0.09],
    ],
    x,
  ) *
  lerpTab(
    [
      [0.93, 1],
      [1.04, 0.78],
    ],
    y,
  );
// Chắn bùn trước (màu phụ) mũi chìa ra trước.
const O_FENDER: Outline = [
  [318, 689],
  [360, 652],
  [450, 621],
  [530, 598],
  [600, 591],
  [640, 600],
  [642, 640],
  [560, 668],
  [450, 684],
  [340, 695],
];
const W_FENDER: HalfW = (x) =>
  lerpTab(
    [
      [0.6, 0.068],
      [0.75, 0.06],
      [0.9, 0.03],
    ],
    x,
  );
// Chắn bùn sau đen nhám rủ xuống sau bánh + giá biển số.
const O_FLAP: Outline = [
  [1550, 630],
  [1650, 596],
  [1675, 630],
  [1738, 728],
  [1818, 822],
  [1808, 832],
  [1716, 764],
  [1648, 712],
  [1588, 670],
];
const W_FLAP: HalfW = (x) =>
  lerpTab(
    [
      [-1, 0.05],
      [-0.85, 0.07],
      [-0.7, 0.09],
    ],
    x,
  );
// Cụm đèn hậu hình mũi tên ở đuôi.
const O_TAIL: Outline = [
  [1622, 581],
  [1656, 543],
  [1726, 503],
  [1733, 512],
  [1698, 563],
  [1657, 592],
];
const W_TAIL: HalfW = (x) =>
  lerpTab(
    [
      [-0.89, 0.07],
      [-0.8, 0.11],
      [-0.76, 0.12],
    ],
    x,
  );
// Khe gió tam giác trên yếm.
const O_VENT: Outline = [
  [777, 787],
  [800, 756],
  [850, 730],
  [910, 760],
  [890, 790],
  [820, 801],
];

// Số đo lấy từ ảnh nhìn ngang (vành 17 inch, chiều dài cơ sở ~1,23 m).
const SEAT: readonly Sec[] = [
  [-0.04, 0.69, 0.05, 0.02],
  [-0.08, 0.71, 0.11, 0.045],
  [-0.2, 0.725, 0.13, 0.055],
  [-0.45, 0.74, 0.132, 0.055],
  [-0.66, 0.755, 0.115, 0.05],
  [-0.76, 0.762, 0.085, 0.04],
  [-0.795, 0.764, 0.04, 0.02],
];
const CHAIN: readonly Sec[] = [
  [-0.05, 0.31, 0.012, 0.025],
  [-0.12, 0.31, 0.022, 0.058],
  [-0.4, 0.29, 0.022, 0.054],
  [-0.62, 0.27, 0.022, 0.048],
  [-0.685, 0.268, 0.014, 0.025],
];

function Body({ color }: { color: string }) {
  const accent = accentOf(color);
  return (
    <group>
      {/* yếm hai bên màu chính: phần trên liền khối, phần dưới tách hai mảnh để lộ lòng tối phía sau bánh trước */}
      <Shell outline={O_SIDE} half={W_SIDE} inner={W_SIDE_IN} crown={0.012} bevel={0.014}>
        <Paint color={color} />
      </Shell>
      {/* mặt nạ trước màu phụ (hình chữ V nhìn từ trước) */}
      <Shell outline={O_MASK} half={W_MASK} crown={0.015} bevel={0.012}>
        <Paint color={accent} />
      </Shell>
      {/* thân giữa đen nhám: ốp cổ lái, sống xe chữ U, thân dưới yên */}
      <Shell outline={O_SPINE} half={W_SPINE} crown={0.01} bevel={0.012}>
        <Black />
      </Shell>
      {/* ốp thân sau màu phụ */}
      <Shell outline={O_REAR} half={W_REAR} bevel={0.014}>
        <Paint color={accent} />
      </Shell>
      {/* khe gió tam giác hai bên yếm (lòng tối) */}
      {[1, -1].map((s) => (
        <group key={s} scale={[1, 1, s]}>
          <Shell outline={O_VENT} half={(_x, y) => W_SIDE(0.2, y) + 0.006} inner={(_x, y) => W_SIDE(0.2, y) - 0.03} bevel={0.006}>
            <meshStandardMaterial color="#0B0C0E" roughness={0.9} />
          </Shell>
        </group>
      ))}
      {/* hai dải tem trơn dán sát mặt ốp sau (thay tem chữ của hãng – không chữ, không số) */}
      {STRIPES.map(([o, col]) => (
        <Shell key={col} outline={o} half={(x) => W_REAR(x, 0) + 0.0015} inner={(x) => W_REAR(x, 0) - 0.004} bevel={0.001}>
          <meshStandardMaterial color={col} roughness={0.3} metalness={0.55} />
        </Shell>
      ))}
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
      {/* chắn bùn trước màu phụ, mũi chìa ra trước */}
      <Shell outline={O_FENDER} half={W_FENDER} crown={0.012} bevel={0.01}>
        <Paint color={accentOf(color)} />
      </Shell>
      {/* chắn bùn sau đen nhám rủ xuống + giá biển số */}
      <Shell outline={O_FLAP} half={W_FLAP} bevel={0.008}>
        <Black />
      </Shell>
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
      {/* ốp đầu màu chính ôm tay lái, mũi chúc ra trước; mặt sau ốp đen ôm đồng hồ */}
      <Shell outline={O_HEAD} half={W_HEAD} crown={0.007} bevel={0.014}>
        <Paint color={color} />
      </Shell>
      {[1, -1].map((s) => (
        <group key={s}>
          {/* ống tay lái chui ra từ trong ốp đầu tới cụm công tắc – không hở */}
          <Seg a={[0.207, 0.984, s * 0.11]} b={[0.206, 0.984, s * 0.21]} r={0.0125}>
            <Black />
          </Seg>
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
          <RoundedBox args={[0.05, 0.048, 0.04]} radius={0.01} position={[0.208, 0.982, s * 0.183]}>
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

/** Gương chiếu hậu kiểu xe số: chân thép đen có khớp cao su ở gốc, gập ra ngoài rồi đỡ đáy mặt gương bầu dục đứng;
 *  vỏ đen khum phía trước, mặt kính sáng phản chiếu quay về người lái. */
function Mirrors() {
  return (
    <group>
      {[1, -1].map((s) => (
        <group key={s}>
          {/* khớp cao su ở gốc */}
          <Seg a={[0.246, 0.995, s * 0.142]} b={[0.245, 1.05, s * 0.15]} r={0.011}>
            <Rubber />
          </Seg>
          <Pipe
            pts={[
              [0.245, 1.045, s * 0.15],
              [0.243, 1.092, s * 0.168],
              [0.232, 1.122, s * 0.214],
              [0.212, 1.152, s * 0.256],
            ]}
            r={0.0055}
          >
            <Gloss />
          </Pipe>
          <group position={[0.205, 1.212, s * 0.27]} rotation={[0, s * 0.15, 0]}>
            {/* vỏ khum */}
            <mesh rotation={[0, 0, -Math.PI / 2]} scale={[0.068, 0.022, 0.048]}>
              <sphereGeometry args={[1, 36, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
              <Gloss />
            </mesh>
            {/* mặt kính */}
            <mesh position={[-0.0015, 0, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[0.044, 0.063, 1]}>
              <circleGeometry args={[1, 40]} />
              <meshStandardMaterial color="#EEF3F8" emissive="#B9C6D3" emissiveIntensity={0.35} roughness={0.04} metalness={0.85} side={THREE.DoubleSide} />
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
    dot(150, 230, "#0F4656", "≡");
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
      c.fillStyle = "#17432A";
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

// ── Đèn bật / tắt để trình diễn (trang Cấu tạo xe): đèn pha, xi nhan trái / phải; mặc định tắt hết (cảnh chơi dùng xi nhan riêng). ──
export type MopedTurn = "trai" | "phai" | null;
export interface MopedLights {
  head?: boolean;
  turn?: MopedTurn;
}
export const MopedLightsContext = createContext<MopedLights>({});
/** Nhịp nháy xi nhan khoảng 85 lần/phút, sáng nửa chu kỳ. */
const blinkOn = (t: number): boolean => (t * 1.42) % 1 < 0.5;

/** Bóng đèn phát sáng: `on` = sáng hẳn, `side` = nháy theo xi nhan bên đó. */
function Bulb({ at, r, color, kOff, kOn, side, on }: { at: V3; r: number; color: string; kOff: number; kOn: number; side?: "trai" | "phai"; on?: boolean }) {
  const { turn } = useContext(MopedLightsContext);
  const mat = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    if (!mat.current) return;
    const lit = on || (side !== undefined && turn === side && blinkOn(clock.elapsedTime));
    mat.current.emissiveIntensity = lit ? kOn : kOff;
  });
  return (
    <mesh position={at}>
      <sphereGeometry args={[r, 14, 10]} />
      <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={kOff} roughness={0.2} toneMapped={false} />
    </mesh>
  );
}

/** Đèn báo trên mặt đồng hồ phủ lên chỗ vẽ sẵn (toạ độ điểm ảnh của mặt đồng hồ 640×400). */
const GW = 640;
const GH = 400;
const gx = (u: number) => (u / GW - 0.5) * 0.19;
const gy = (v: number) => (0.5 - v / GH) * 0.115;
function arrowShape(s: 1 | -1): THREE.Shape {
  const x = GW / 2 + s * 250;
  return new THREE.Shape([new THREE.Vector2(gx(x + s * 22), gy(160)), new THREE.Vector2(gx(x - s * 8), gy(144)), new THREE.Vector2(gx(x - s * 8), gy(176))]);
}
function DashLamps() {
  const { head, turn } = useContext(MopedLightsContext);
  const l = useRef<THREE.Mesh>(null);
  const r = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const on = blinkOn(clock.elapsedTime);
    if (l.current) l.current.visible = turn === "trai" && on;
    if (r.current) r.current.visible = turn === "phai" && on;
  });
  const shapes = useMemo(() => [arrowShape(-1), arrowShape(1)], []);
  return (
    <group position={[-0.0045, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <mesh ref={l} visible={false} position={[0, 0, 0.0008]}>
        <shapeGeometry args={[shapes[0]]} />
        <meshBasicMaterial color="#5BFF8E" toneMapped={false} />
      </mesh>
      <mesh ref={r} visible={false} position={[0, 0, 0.0008]}>
        <shapeGeometry args={[shapes[1]]} />
        <meshBasicMaterial color="#5BFF8E" toneMapped={false} />
      </mesh>
      {/* đèn báo pha (xanh dương) sáng khi bật đèn */}
      {head && (
        <mesh position={[gx(150), gy(230), 0.0008]}>
          <circleGeometry args={[(17 / GW) * 0.19, 24]} />
          <meshBasicMaterial color="#47D8FF" toneMapped={false} />
        </mesh>
      )}
    </group>
  );
}

/** Luồng sáng đèn pha chiếu xuống mặt đường phía trước (chỉ khi bật). */
function HeadBeam() {
  const light = useMemo(() => {
    const l = new THREE.SpotLight("#FFF1D0", 45, 0, 0.75, 0.7, 0);
    l.position.set(0.37, 0.96, 0);
    l.target.position.set(1.7, 0, 0);
    l.add(l.target);
    l.target.position.sub(l.position);
    return l;
  }, []);
  return <primitive object={light} />;
}

function Dash() {
  const tex = useGaugeTexture();
  return (
    <group position={[0.205, 1.05, 0]} scale={MIRROR}>
      <group rotation={[0, 0, -1.25]}>
        {/* viền đen hình bầu dục ôm mặt đồng hồ */}
        <mesh position={[0.004, 0, 0]} rotation={[0, 0, Math.PI / 2]} scale={[0.07, 1, 0.112]}>
          <cylinderGeometry args={[1, 1, 0.012, 40]} />
          <Gloss />
        </mesh>
        <mesh position={[-0.004, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.19, 0.115]} />
          <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#FFFFFF" emissiveIntensity={0.45} roughness={0.12} transparent alphaTest={0.5} />
        </mesh>
        <DashLamps />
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
  const { head } = useContext(MopedLightsContext);
  return (
    <group>
      {head && <HeadBeam />}
      {/* đèn pha ở mặt trước ốp đầu: chóa phản xạ mạ bạc sau kính trong, viền đen, bóng halogen vàng */}
      {/* viền đen bóng ôm đèn pha */}
      <group position={[0.005, 0.002, 0]}>
        <Shell outline={O_LAMP_RIM} half={(x, y) => W_LAMP(x, y) + 0.008} crown={0.008} bevel={0.006}>
          <Gloss />
        </Shell>
      </group>
      <group position={[0.012, 0.002, 0]}>
        <Shell outline={O_LAMP} half={W_LAMP} crown={0.01} bevel={0.008}>
          <meshPhysicalMaterial
            color="#EEF2F6"
            emissive={head ? "#FFF3D6" : "#BFC8D2"}
            emissiveIntensity={head ? 2.4 : 0.25}
            roughness={0.12}
            metalness={0.35}
            clearcoat={1}
            clearcoatRoughness={0.03}
          />
        </Shell>
      </group>
      <Bulb at={[0.355, 0.968, 0]} r={0.013} color="#FFD27A" kOff={1.5} kOn={6} on={head} />
      {/* xi nhan trước trái/phải ở hai góc ốp đầu: kính trong, bóng cam */}
      {[1, -1].map((s) => (
        <group key={s} position={[0.3, 0.948, s * 0.158]} rotation={[0, s * 0.55, 0.3]}>
          <RoundedBox args={[0.02, 0.026, 0.05]} radius={0.009}>
            <meshPhysicalMaterial color="#F3E7D6" roughness={0.05} clearcoat={1} />
          </RoundedBox>
          <Bulb at={[0.006, 0, 0]} r={0.009} color="#FF8A1F" kOff={0.5} kOn={6} side={s > 0 ? "trai" : "phai"} />
        </group>
      ))}
    </group>
  );
}

function RearLights() {
  const { head } = useContext(MopedLightsContext);
  return (
    <group>
      {/* đèn hậu ôm đuôi: kính đỏ, xi nhan cam hai bên trong cụm */}
      <group position={[-0.004, 0, 0]}>
        <Shell outline={O_TAIL} half={W_TAIL} crown={0.01} bevel={0.008}>
          <meshPhysicalMaterial color="#B0141B" emissive="#E0222A" emissiveIntensity={head ? 1.8 : 0.45} roughness={0.08} clearcoat={1} />
        </Shell>
      </group>
      {[1, -1].map((s) => (
        <Bulb key={s} at={[-0.866, 0.75, s * 0.085]} r={0.013} color="#FFA43A" kOff={0.4} kOn={6} side={s > 0 ? "trai" : "phai"} />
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
  trang: "#E9EAEC",
  xanh: "#8DB0DA",
} as const;
/** Màu phụ (mặt nạ trước, ốp thân sau, chắn bùn trước) đi cùng từng màu chính, theo cách phối hai tông của xe số phổ thông. */
export const MOPED_ACCENTS: Record<keyof typeof MOPED_COLORS, string> = {
  trang: "#A3A8AF",
  xanh: "#2C3F63",
};

export function Moped({ color = MOPED_COLORS.xanh, seatOpen = false }: { color?: string; seatOpen?: boolean }) {
  return (
    <group scale={MIRROR}>
      {MOPED_PARTS.map((p) => (
        <group key={p.id}>{p.node({ color, seatOpen })}</group>
      ))}
    </group>
  );
}
