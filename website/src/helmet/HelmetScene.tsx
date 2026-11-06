// Mũ bảo hiểm 3D kiểu "ảnh sản phẩm": vỏ nhựa bóng có độ dày thật, xốp EPS trắng dày, vải lót, viền mép cao su, kính chắn có
// chốt xoay, lưỡi trai, khe thông gió, tem hợp quy CR, dây quai + khóa gài HAI NỬA (mở / gài được). 4 loại mũ theo TCVN 5756:2017
// mục 3.1; tên bộ phận theo mục 2 / Hình 2 của tiêu chuẩn. Bấm "Bóc tách" → các lớp tách ra có đường chỉ dẫn; "Cắt đôi" → thấy
// mặt cắt các lớp như ảnh kết cấu mũ. Hình dạng là minh hoạ, không theo kích thước thử nghiệm.
import { useMemo, useRef, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Html, Lightformer, Line, OrbitControls, PerspectiveCamera } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { HELMET_PARTS, PARTS_OF, type HelmetPart, type HelmetType } from "@/content/helmet";

const INK = "#3B3340";
const HILITE = "#5A3A00"; // phát sáng nhẹ khi bộ phận đang được chọn
type V3 = [number, number, number];
const P = Math.PI;

// ── Hình học: mặt elipsoit theo (θ từ đỉnh xuống, φ quanh đầu; φ = 0 là phía trước +Z) ─────────────────────
const AX = 1.0; // nửa bề rộng
const AY = 1.0; // nửa chiều cao
const AZ = 1.16; // nửa chiều dài (mũ dài hơn rộng)

function pt(theta: number, phi: number, s: number): THREE.Vector3 {
  return new THREE.Vector3(s * AX * Math.sin(theta) * Math.sin(phi), s * AY * Math.cos(theta), s * AZ * Math.sin(theta) * Math.cos(phi));
}

/** Mép dưới của vỏ theo hướng φ – mỗi loại mũ một dáng (che trán, che tai, che gáy). */
type Edge = (phi: number) => number;
function edgeFrom(keys: readonly [number, number][]): Edge {
  return (phi) => {
    const a = Math.min(Math.abs(phi), P);
    for (let i = 1; i < keys.length; i++) {
      if (a <= keys[i][0]) {
        const [x0, y0] = keys[i - 1];
        const [x1, y1] = keys[i];
        const t = (a - x0) / (x1 - x0);
        return y0 + (y1 - y0) * t * t * (3 - 2 * t);
      }
    }
    return keys[keys.length - 1][1];
  };
}
const EDGES: Record<HelmetType, Edge> = {
  "nua-dau": edgeFrom([
    [0, 0.47 * P],
    [P, 0.53 * P],
  ]),
  "ba-phan-tu": edgeFrom([
    [0, 0.42 * P],
    [0.55, 0.44 * P],
    [1.25, 0.67 * P],
    [P, 0.66 * P],
  ]),
  "ca-dau-tai": edgeFrom([
    [0, 0.4 * P],
    [0.5, 0.42 * P],
    [0.9, 0.79 * P],
    [P, 0.74 * P],
  ]),
  "ca-dau-tai-ham": edgeFrom([
    [0, 0.4 * P],
    [0.5, 0.42 * P],
    [0.9, 0.8 * P],
    [P, 0.74 * P],
  ]),
};

/** Lưới mặt từ hàm điểm (u, v trong [0, 1]); flip = đảo chiều mặt. */
function surface(nu: number, nv: number, at: (u: number, v: number) => THREE.Vector3, flip = false): THREE.BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  for (let j = 0; j <= nv; j++)
    for (let i = 0; i <= nu; i++) {
      const p = at(i / nu, j / nv);
      pos.push(p.x, p.y, p.z);
      uv.push((i / nu) * 6, (j / nv) * 3);
    }
  const idx: number[] = [];
  for (let j = 0; j < nv; j++)
    for (let i = 0; i < nu; i++) {
      const a = j * (nu + 1) + i;
      const b = a + 1;
      const c = a + nu + 1;
      const d = c + 1;
      if (flip) idx.push(a, b, c, b, d, c);
      else idx.push(a, c, b, b, c, d);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

const merge = (gs: THREE.BufferGeometry[]) => mergeGeometries(gs.map((g) => g.toNonIndexed()))!;

/** Lớp dày: mặt ngoài (s0) + mặt trong (s1) + dải mép + (cắt đôi) hai mặt cắt. θ chạy từ t0(φ) tới t1(φ); φ trong [p0, p1]. */
function shellLayer(o: { s0: number; s1: number; t0: (phi: number) => number; t1: (phi: number) => number; p0: number; p1: number; caps: boolean }) {
  const NU = 120;
  const NV = 36;
  const phi = (u: number) => o.p0 + (o.p1 - o.p0) * u;
  const th = (u: number, v: number) => o.t0(phi(u)) + (o.t1(phi(u)) - o.t0(phi(u))) * v;
  const gs = [
    surface(NU, NV, (u, v) => pt(th(u, v), phi(u), o.s0)),
    surface(NU, NV, (u, v) => pt(th(u, v), phi(u), o.s1), true),
    surface(NU, 1, (u, v) => pt(o.t1(phi(u)), phi(u), o.s0 + (o.s1 - o.s0) * v)),
  ];
  if (o.t0(0) > 0.001) gs.push(surface(NU, 1, (u, v) => pt(o.t0(phi(u)), phi(u), o.s0 + (o.s1 - o.s0) * v), true));
  if (o.caps) {
    gs.push(surface(1, NV, (w, v) => pt(th(0, v), phi(0), o.s0 + (o.s1 - o.s0) * w), true));
    gs.push(surface(1, NV, (w, v) => pt(th(1, v), phi(1), o.s0 + (o.s1 - o.s0) * w)));
  }
  return merge(gs);
}

/** Dây quai dẹt (dải ruy băng có bề dày) đi qua các điểm. */
function ribbon(points: THREE.Vector3[], width: number, thick: number) {
  const curve = new THREE.CatmullRomCurve3(points);
  const N = 60;
  const L: THREE.Vector3[] = [];
  const R: THREE.Vector3[] = [];
  const T: THREE.Vector3[] = [];
  for (let i = 0; i <= N; i++) {
    const p = curve.getPoint(i / N);
    const t = curve.getTangent(i / N);
    const out = new THREE.Vector3(p.x, 0, p.z).normalize();
    const side = new THREE.Vector3()
      .crossVectors(t, out)
      .normalize()
      .multiplyScalar(width / 2);
    L.push(p.clone().add(side));
    R.push(p.clone().sub(side));
    T.push(
      new THREE.Vector3()
        .crossVectors(side, t)
        .normalize()
        .multiplyScalar(thick / 2),
    );
  }
  const at = (a: THREE.Vector3[], k: number) => (u: number) => {
    const i = Math.round(u * N);
    return a[i].clone().add(T[i].clone().multiplyScalar(k));
  };
  const s = (A: (u: number) => THREE.Vector3, B: (u: number) => THREE.Vector3, flip: boolean) => surface(N, 1, (u, v) => A(u).lerp(B(u), v), flip);
  return merge([s(at(L, 1), at(R, 1), false), s(at(L, -1), at(R, -1), true), s(at(L, 1), at(L, -1), true), s(at(R, 1), at(R, -1), false)]);
}

// ── Kết cấu vẽ bằng canvas (không tải ảnh ngoài) ─────────────────────────────────────────────────────────────
function canvasTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, repeat = true): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function useTextures() {
  return useMemo(() => {
    // xốp EPS: hạt xốp li ti
    const eps = canvasTexture(256, 256, (c) => {
      c.fillStyle = "#F4F3EE";
      c.fillRect(0, 0, 256, 256);
      for (let i = 0; i < 900; i++) {
        c.fillStyle = `rgba(150,150,140,${0.1 + ((i * 37) % 17) / 100})`;
        c.beginPath();
        c.arc((i * 97) % 256, (i * 53 + (i >> 3)) % 256, 3 + (i % 4), 0, Math.PI * 2);
        c.fill();
      }
    });
    // vải lót: lưới thoáng khí
    const fabric = canvasTexture(128, 128, (c) => {
      c.fillStyle = "#3A3F4B";
      c.fillRect(0, 0, 128, 128);
      c.strokeStyle = "#2A2E37";
      c.lineWidth = 3;
      for (let i = -128; i < 256; i += 16) {
        c.beginPath();
        c.moveTo(i, 0);
        c.lineTo(i + 128, 128);
        c.moveTo(i + 128, 0);
        c.lineTo(i, 128);
        c.stroke();
      }
    });
    // tem CR minh hoạ (tên tổ chức, số chứng nhận không có thật)
    const cr = canvasTexture(
      256,
      160,
      (c) => {
        c.fillStyle = "#F7F7F2";
        c.fillRect(0, 0, 256, 160);
        c.strokeStyle = "#1F2A44";
        c.lineWidth = 6;
        c.strokeRect(3, 3, 250, 154);
        c.fillStyle = "#1F2A44";
        c.beginPath();
        c.arc(80, 80, 52, 0.55 * Math.PI, 1.45 * Math.PI);
        c.arc(80, 80, 36, 1.45 * Math.PI, 0.55 * Math.PI, true);
        c.fill();
        c.beginPath();
        c.arc(80, 80, 52, -0.45 * Math.PI, 0.12 * Math.PI);
        c.arc(80, 80, 36, 0.12 * Math.PI, -0.45 * Math.PI, true);
        c.fill();
        c.fillRect(86, 80, 14, 52);
        c.beginPath();
        c.moveTo(86, 80);
        c.lineTo(136, 132);
        c.lineTo(116, 132);
        c.lineTo(86, 100);
        c.fill();
        c.font = "bold 22px Arial";
        c.fillText("TCCN-MH", 150, 70);
        c.font = "18px Arial";
        c.fillText("Số 0000/CN", 150, 100);
      },
      false,
    );
    return { eps, fabric, cr };
  }, []);
}

// ── Bóc tách: vectơ bay ra + chỗ đặt nhãn ────────────────────────────────────────────────────────────────────
// Bóc tách kiểu "xoè ngang": vỏ sang trái, xốp ở giữa, lớp lót sang phải; quai, khóa, kính, lưỡi trai, che cằm xuống dưới –
// mỗi bộ phận đứng riêng, thấy trọn hình. lbl = độ lệch của nhãn so với điểm neo (đã bóc tách).
const EXPLODE: Record<HelmetPart, { off: V3; anchor: V3; lbl: V3 }> = {
  vo: { off: [-2.5, 0.8, 0], anchor: [0.6, 0.6, 0.5], lbl: [-1.2, 0.6, 0] },
  "thong-gio": { off: [-2.5, 0.8, 0], anchor: [0, 0.96, 0.4], lbl: [0.7, 0.7, 0] },
  "tem-cr": { off: [-2.5, 0.8, 0], anchor: [0, 0.2, -1.12], lbl: [-1.1, -0.5, 0] },
  dem: { off: [0, 0.8, 0], anchor: [0.8, 0.3, 0.3], lbl: [0.4, 1.1, 0] },
  lot: { off: [2.5, 0.8, 0], anchor: [0.72, -0.05, 0.35], lbl: [0.5, -0.9, 0] },
  quai: { off: [0, -1.1, 0.2], anchor: [0.62, -0.75, 0.3], lbl: [1.2, -0.5, 0] },
  khoa: { off: [-1.4, -1.5, 0.6], anchor: [0, -1.02, 0.66], lbl: [-1.0, -0.45, 0] },
  "luoi-trai": { off: [-2.5, -0.6, 1.0], anchor: [0, 0.05, 1.45], lbl: [-0.5, -0.7, 0] },
  kinh: { off: [2.3, -0.75, 0.6], anchor: [0.35, 0.05, 1.22], lbl: [-0.3, -0.95, 0] },
  cam: { off: [0.2, -1.65, 0.8], anchor: [0.5, -0.72, 1.05], lbl: [1.3, 0.05, 0] },
};

function Part({ id, explode, onPick, children }: { id: HelmetPart; explode: { current: number }; onPick: (p: HelmetPart) => void; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  const o = EXPLODE[id].off;
  useFrame(() => ref.current?.position.set(o[0] * explode.current, o[1] * explode.current, o[2] * explode.current));
  return (
    <group
      ref={ref}
      onClick={(e) => {
        e.stopPropagation();
        onPick(id);
      }}
    >
      {children}
    </group>
  );
}

export interface HelmetViewProps {
  type: HelmetType;
  exploded: boolean;
  /** Cắt đôi mũ để thấy mặt cắt các lớp. */
  cut: boolean;
  /** Khóa quai đang mở (hai nửa tách ra). */
  unbuckled: boolean;
  color: string;
  picked: HelmetPart | null;
  onPick: (p: HelmetPart) => void;
}

export function HelmetModel({ type, exploded, cut, unbuckled, color, picked, onPick }: HelmetViewProps) {
  const tex = useTextures();
  const edge = EDGES[type];
  const parts = PARTS_OF[type];
  const has = (p: HelmetPart) => parts.includes(p);
  const glow = (p: HelmetPart) => (picked === p ? HILITE : "#000000");
  const explode = useRef(0);
  const slide = useRef(0);
  const male = useRef<THREE.Group>(null);
  useFrame((_, dt) => {
    explode.current = THREE.MathUtils.damp(explode.current, exploded ? 1 : 0, 4.5, dt);
    slide.current = THREE.MathUtils.damp(slide.current, unbuckled || exploded ? 1 : 0, 6, dt);
    male.current?.position.set((exploded ? 0.45 : 0.3) * slide.current, -0.04 * slide.current, 0);
  });

  const geo = useMemo(() => {
    // cắt đôi: giữ nửa bên trái (x < 0) → φ từ −π tới 0
    const [p0, p1] = cut ? [-P, 0] : [-P, P];
    const zero = () => 0;
    const shell = shellLayer({ s0: 1.0, s1: 0.95, t0: zero, t1: edge, p0, p1, caps: cut });
    const eps = shellLayer({ s0: 0.948, s1: 0.8, t0: zero, t1: (f) => edge(f) - 0.035 * P, p0, p1, caps: cut });
    const liner = shellLayer({ s0: 0.798, s1: 0.77, t0: zero, t1: (f) => edge(f) - 0.01 * P, p0, p1, caps: cut });
    // viền mép cao su bọc quanh mép vỏ
    const N = 160;
    const rimPts: THREE.Vector3[] = [];
    for (let i = 0; i <= (cut ? N : N - 1); i++) {
      const f = p0 + ((p1 - p0) * i) / N;
      rimPts.push(pt(edge(f), f, 0.975));
    }
    const rim = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rimPts, !cut), 220, 0.04, 10, !cut);
    // kính chắn: mặt cong phía trước, ngoài vỏ
    const visorBottom = type === "ca-dau-tai-ham" ? 0.66 * P : type === "ca-dau-tai" ? 0.64 * P : 0.6 * P;
    const visor = shellLayer({
      s0: 1.075,
      s1: 1.06,
      t0: () => 0.3 * P,
      t1: (f) => visorBottom - 0.04 * Math.abs(f),
      p0: -0.85,
      p1: cut ? 0 : 0.85,
      caps: false,
    });
    // lưỡi trai: dải nhô ra phía trước từ mép vỏ
    const peak = surface(48, 6, (u, v) => {
      const f = -0.85 + (cut ? 0.85 : 1.7) * u;
      const e = pt(edge(f), f, 1.0);
      const out = new THREE.Vector3(Math.sin(f), 0, Math.cos(f) * 1.1).multiplyScalar(0.42 * v * Math.cos(f * 1.2) ** 2);
      return e.add(out).add(new THREE.Vector3(0, -0.06 * v, 0));
    });
    // bảo vệ cằm (mũ che cả đầu, tai và hàm)
    const chin = shellLayer({ s0: 1.0, s1: 0.9, t0: () => 0.62 * P, t1: () => 0.84 * P, p0: -1.05, p1: cut ? 0 : 1.05, caps: cut });
    // dây quai: từ mặt trong hai bên tai vòng xuống dưới cằm, nối vào hai nửa khóa
    const sideTop = (sgn: number) => pt(edge((sgn * P) / 2) - 0.06 * P, (sgn * P) / 2, 0.77);
    const strapL = ribbon(
      [sideTop(-1), new THREE.Vector3(-0.78, -0.55, 0.12), new THREE.Vector3(-0.42, -0.95, 0.45), new THREE.Vector3(-0.17, -1.03, 0.62)],
      0.11,
      0.02,
    );
    const strapR = ribbon(
      [sideTop(1), new THREE.Vector3(0.78, -0.55, 0.12), new THREE.Vector3(0.42, -0.95, 0.45), new THREE.Vector3(0.22, -1.02, 0.62)],
      0.11,
      0.02,
    );
    return { shell, eps, liner, rim, visor, peak, chin, strapL, strapR };
  }, [edge, type, cut]);

  return (
    <group>
      <Part id="vo" explode={explode} onPick={onPick}>
        <mesh geometry={geo.shell}>
          <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} emissive={glow("vo")} />
        </mesh>
        <mesh geometry={geo.rim}>
          <meshStandardMaterial color="#1E1E22" roughness={0.6} emissive={glow("vo")} />
        </mesh>
      </Part>
      {has("thong-gio") && (
        <Part id="thong-gio" explode={explode} onPick={onPick}>
          {[-0.3, 0, 0.3].map((f) => {
            if (cut && f > 0.01) return null;
            const p = pt(0.2 * P, f, 1.004);
            const n = p.clone().normalize();
            const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), n);
            return (
              <mesh key={f} position={p} quaternion={q} scale={[1, 3.4, 1]}>
                <sphereGeometry args={[0.045, 16, 10]} />
                <meshStandardMaterial color="#1E1E22" roughness={0.5} emissive={glow("thong-gio")} />
              </mesh>
            );
          })}
        </Part>
      )}
      {has("tem-cr") && (
        <Part id="tem-cr" explode={explode} onPick={onPick}>
          <mesh position={pt(0.6 * P, P, 1.008)} rotation={[0.2, P, 0]}>
            <planeGeometry args={[0.34, 0.21]} />
            <meshStandardMaterial map={tex.cr} roughness={0.5} emissive={glow("tem-cr")} side={THREE.DoubleSide} />
          </mesh>
        </Part>
      )}
      <Part id="dem" explode={explode} onPick={onPick}>
        <mesh geometry={geo.eps}>
          <meshStandardMaterial map={tex.eps} roughness={0.95} side={THREE.DoubleSide} emissive={glow("dem")} />
        </mesh>
      </Part>
      <Part id="lot" explode={explode} onPick={onPick}>
        <mesh geometry={geo.liner}>
          <meshStandardMaterial map={tex.fabric} roughness={1} side={THREE.DoubleSide} emissive={glow("lot")} />
        </mesh>
      </Part>
      <Part id="quai" explode={explode} onPick={onPick}>
        <mesh geometry={geo.strapL}>
          <meshStandardMaterial color="#20232B" roughness={0.85} emissive={glow("quai")} />
        </mesh>
        {!cut && (
          <mesh geometry={geo.strapR}>
            <meshStandardMaterial color="#20232B" roughness={0.85} emissive={glow("quai")} />
          </mesh>
        )}
      </Part>
      <Part id="khoa" explode={explode} onPick={onPick}>
        <group position={[-0.04, -1.03, 0.64]} rotation={[0.35, 0.25, 0.08]}>
          {/* nửa cái (ổ khóa, nút bấm đỏ) – gắn dây bên trái */}
          <mesh position={[-0.1, 0, 0]}>
            <boxGeometry args={[0.2, 0.11, 0.06]} />
            <meshStandardMaterial color="#26282E" roughness={0.45} emissive={glow("khoa")} />
          </mesh>
          <mesh position={[-0.12, 0, 0.032]}>
            <boxGeometry args={[0.07, 0.06, 0.012]} />
            <meshStandardMaterial color="#E5383B" roughness={0.4} />
          </mesh>
          {/* nửa đực (lưỡi gài 3 chân) – gắn dây bên phải, trượt ra khi mở khóa */}
          <group ref={male}>
            <mesh position={[0.06, 0, 0]}>
              <boxGeometry args={[0.13, 0.08, 0.035]} />
              <meshStandardMaterial color="#3A3D45" roughness={0.45} emissive={glow("khoa")} />
            </mesh>
            {[0.028, -0.028, 0].map((y) => (
              <mesh key={y} position={[-0.04, y, 0]}>
                <boxGeometry args={[0.1, 0.016, 0.028]} />
                <meshStandardMaterial color="#3A3D45" roughness={0.45} emissive={glow("khoa")} />
              </mesh>
            ))}
            <mesh position={[0.15, 0, 0]}>
              <boxGeometry args={[0.05, 0.11, 0.03]} />
              <meshStandardMaterial color="#3A3D45" roughness={0.45} emissive={glow("khoa")} />
            </mesh>
          </group>
        </group>
      </Part>
      {has("luoi-trai") && (
        <Part id="luoi-trai" explode={explode} onPick={onPick}>
          <mesh geometry={geo.peak}>
            <meshPhysicalMaterial color="#2B2E36" roughness={0.25} clearcoat={1} side={THREE.DoubleSide} emissive={glow("luoi-trai")} />
          </mesh>
        </Part>
      )}
      {has("kinh") && (
        <Part id="kinh" explode={explode} onPick={onPick}>
          <mesh geometry={geo.visor} renderOrder={2}>
            <meshPhysicalMaterial
              color="#BFD7E6"
              roughness={0.05}
              transparent
              opacity={0.38}
              clearcoat={1}
              side={THREE.DoubleSide}
              emissive={glow("kinh")}
              depthWrite={false}
            />
          </mesh>
          {[-1, 1].map((sgn) =>
            cut && sgn > 0 ? null : (
              <mesh key={sgn} position={pt(0.43 * P, sgn * 1.32, 1.07)} rotation={[0, 0, (sgn * P) / 2]}>
                <cylinderGeometry args={[0.085, 0.085, 0.04, 28]} />
                <meshPhysicalMaterial color="#2B2E36" roughness={0.3} clearcoat={1} emissive={glow("kinh")} />
              </mesh>
            ),
          )}
        </Part>
      )}
      {has("cam") && (
        <Part id="cam" explode={explode} onPick={onPick}>
          <mesh geometry={geo.chin}>
            <meshPhysicalMaterial color={color} roughness={0.32} clearcoat={1} clearcoatRoughness={0.08} side={THREE.DoubleSide} emissive={glow("cam")} />
          </mesh>
        </Part>
      )}
      {exploded &&
        parts.map((p) => {
          const e = EXPLODE[p];
          const a: V3 = [e.anchor[0] + e.off[0], e.anchor[1] + e.off[1], e.anchor[2] + e.off[2]];
          const label: V3 = [a[0] + e.lbl[0], a[1] + e.lbl[1], a[2] + e.lbl[2]];
          return (
            <group key={`l-${p}`}>
              <Line points={[a, label]} color={INK} lineWidth={1.4} dashed dashSize={0.08} gapSize={0.05} />
              <mesh position={a}>
                <sphereGeometry args={[0.04, 12, 8]} />
                <meshBasicMaterial color={INK} />
              </mesh>
              <Html position={label} center zIndexRange={[20, 0]}>
                <button
                  type="button"
                  onClick={() => onPick(p)}
                  className={`whitespace-nowrap rounded-full border-2 px-2 py-0.5 text-xs font-bold shadow-card ${picked === p ? "border-ink bg-primary" : "border-ink/70 bg-white"}`}
                >
                  {HELMET_PARTS[p].name}
                </button>
              </Html>
            </group>
          );
        })}
    </group>
  );
}

/** Máy quay: khi bóc tách tự bay ra nhìn chính diện (các bộ phận dàn ngang), khi ráp lại về góc nhìn chéo ban đầu. */
const VIEW_ASSEMBLED = new THREE.Vector3(3.2, 1.4, 4.0);
const VIEW_EXPLODED = new THREE.Vector3(0.6, 1.3, 10.5);
function CamDistance({ exploded }: { exploded: boolean }) {
  const left = useRef(0);
  const last = useRef(exploded);
  useFrame(({ camera }, dt) => {
    if (last.current !== exploded) {
      last.current = exploded;
      left.current = 1.4;
    }
    if (left.current <= 0) return;
    left.current -= dt;
    const goal = exploded ? VIEW_EXPLODED : VIEW_ASSEMBLED;
    camera.position.lerp(goal, 1 - Math.exp(-4 * dt));
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export function HelmetStage(props: HelmetViewProps) {
  return (
    <>
      <PerspectiveCamera makeDefault position={[3.2, 1.4, 4.0]} fov={38} near={0.1} far={100} />
      <OrbitControls enablePan={false} minDistance={3} maxDistance={15} target={[0, 0, 0]} />
      <CamDistance exploded={props.exploded} />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 6, 4]} intensity={1.4} />
      {/* ánh sáng phản chiếu dựng sẵn (không tải ảnh môi trường từ mạng) */}
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 2]} scale={[8, 3, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-5, 1, 3]} rotation-y={P / 2} scale={[6, 2, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[5, 1, -2]} rotation-y={-P / 2} scale={[6, 2, 1]} />
        <Lightformer form="ring" intensity={1} position={[0, 2, -5]} scale={3} />
      </Environment>
      <HelmetModel {...props} />
      {/* bóng đổ chỉ khi mũ đang ráp – lúc bóc tách các bộ phận lơ lửng nên bỏ bóng; chỉ vẽ ~1,5 giây đầu cho nhẹ máy */}
      {!props.exploded && <ContactShadows frames={90} position={[0, -1.25, 0]} opacity={0.35} scale={8} blur={2.5} far={3} />}
    </>
  );
}
