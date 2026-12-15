// Cảnh 3D BM001 (xe máy tránh ô tô đỗ). Vẽ theo dòng thời gian src/diemMu/canh/bm001.ts – cảnh không tự tính chuyển động.
// Dùng lại mô hình có sẵn: xe máy có người lái của Sa hình (buildMotorbike: xi nhan, đèn phanh, đầu ngoảnh được), ô tô Sedan của
// vehicles3d. Phố (vỉa hè, nhà phố, cây, cột đèn) dựng bằng khối đơn giản. Hệ trục thế giới: X = x (ngang, phải là dương),
// Z = −s (đi tới là −Z, đúng hướng mặt trước của xe máy Sa hình).
import { memo, useEffect, useLayoutEffect, useMemo, useRef, type ReactNode } from "react";
import { Html, Line, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { ToonLights, ToonSky } from "@/game/components/Toon";
import { buildMotorbike, WHEEL_RADIUS } from "@/game/sahinh/bikeModel";
import { Sedan } from "@/vehicles3d/models";
import { DUONG, GOC, quyDao, sXeNen, trangThai, XE_DO, XE_NEN, type CheDo, type TrangThai, type XeNen } from "@/diemMu/canh/bm001";

export type GocMay = "toan-canh" | "tren-cao" | "tai-xe" | "tu-do";

const S_DAU = -70;
const S_CUOI = 150;
const DAI = S_CUOI - S_DAU;
const Z_GIUA = -(S_DAU + S_CUOI) / 2;
/** số giả ngẫu nhiên cố định theo chỉ số (không dùng Math.random) */
const hat = (i: number) => {
  const v = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return v - Math.floor(v);
};

// ───────────────────────── Phố ─────────────────────────
const MAU_NHA = ["#F4D6A0", "#E9B8A3", "#BFD8D2", "#F6E7C1", "#D7C3E8", "#C9DFA8", "#F2C2C2", "#E3E1D9", "#AED6E8"];
const MAU_MAI_HIEN = ["#E5383B", "#2A9D8F", "#F4A261", "#457B9D", "#8D5A97"];

function Nha({ s, rong, cao, sau, ben, i }: { s: number; rong: number; cao: number; sau: number; ben: 1 | -1; i: number }) {
  const mat = DUONG.le + DUONG.viaHe; // mặt tiền
  const x = ben * (mat + sau / 2);
  const mau = MAU_NHA[i % MAU_NHA.length];
  const tang = Math.max(2, Math.floor(cao / 3.3));
  const xMat = ben * (mat - 0.02);
  return (
    <group position={[0, 0, -s]}>
      <mesh position={[x, cao / 2, 0]}>
        <boxGeometry args={[sau, cao, rong - 0.15]} />
        <meshLambertMaterial color={mau} />
      </mesh>
      {/* tầng trệt: cửa cuốn / cửa kính */}
      <mesh position={[xMat, 1.3, 0]} rotation={[0, ben > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
        <planeGeometry args={[rong - 0.9, 2.4]} />
        <meshLambertMaterial color={i % 3 === 0 ? "#6B7B8C" : "#3C4A5A"} />
      </mesh>
      {/* mái hiên */}
      <mesh position={[ben * (mat - 0.6), 2.85, 0]} rotation={[0, 0, ben * 0.25]}>
        <boxGeometry args={[1.3, 0.08, rong - 0.4]} />
        <meshLambertMaterial color={MAU_MAI_HIEN[i % MAU_MAI_HIEN.length]} />
      </mesh>
      {/* cửa sổ các tầng trên */}
      {Array.from({ length: tang - 1 }, (_, k) => (
        <mesh key={k} position={[xMat, 4.6 + k * 3.3, 0]} rotation={[0, ben > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <planeGeometry args={[rong * 0.55, 1.4]} />
          <meshLambertMaterial color="#8FB3CF" />
        </mesh>
      ))}
    </group>
  );
}

function DayNha({ ben }: { ben: 1 | -1 }) {
  const nha = useMemo(() => {
    const out: { s: number; rong: number; cao: number; sau: number; i: number }[] = [];
    let s = S_DAU;
    let i = ben > 0 ? 0 : 50;
    while (s < S_CUOI) {
      const rong = 4 + Math.round(hat(i) * 2);
      out.push({ s: s + rong / 2, rong, cao: 7 + Math.round(hat(i + 7) * 9), sau: 9 + hat(i + 3) * 4, i });
      s += rong;
      i++;
    }
    return out;
  }, [ben]);
  return (
    <>
      {nha.map((n) => (
        <Nha key={n.i} {...n} ben={ben} />
      ))}
    </>
  );
}

function Cay({ s, x }: { s: number; x: number }) {
  return (
    <group position={[x, 0, -s]}>
      <mesh position={[0, 1.3, 0]}>
        <cylinderGeometry args={[0.12, 0.16, 2.6, 6]} />
        <meshLambertMaterial color="#7A5235" />
      </mesh>
      <mesh position={[0, 3.3, 0]}>
        <icosahedronGeometry args={[1.5, 0]} />
        <meshLambertMaterial color="#5FAF4E" flatShading />
      </mesh>
    </group>
  );
}

function CotDen({ s, ben }: { s: number; ben: 1 | -1 }) {
  const x = ben * (DUONG.le + 0.5);
  return (
    <group position={[x, 0, -s]}>
      <mesh position={[0, 3.5, 0]}>
        <cylinderGeometry args={[0.07, 0.1, 7, 6]} />
        <meshLambertMaterial color="#5B6470" />
      </mesh>
      <mesh position={[-ben * 0.9, 6.95, 0]}>
        <boxGeometry args={[1.8, 0.08, 0.08]} />
        <meshLambertMaterial color="#5B6470" />
      </mesh>
      <mesh position={[-ben * 1.7, 6.85, 0]}>
        <boxGeometry args={[0.5, 0.12, 0.25]} />
        <meshLambertMaterial color="#F7F3E3" />
      </mesh>
    </group>
  );
}

/** Vạch đứt: các đoạn dài `dai`, chu kỳ `chuKy`. */
function VachDut({ x, dai = 3, chuKy = 9, mau = "#FFFFFF" }: { x: number; dai?: number; chuKy?: number; mau?: string }) {
  const n = Math.floor(DAI / chuKy);
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const m = new THREE.Matrix4();
    for (let i = 0; i < n; i++) {
      m.makeTranslation(x, 0.012, -(S_DAU + i * chuKy + dai / 2));
      ref.current?.setMatrixAt(i, m);
    }
    if (ref.current) ref.current.instanceMatrix.needsUpdate = true;
  }, [n, x, dai, chuKy]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, n]}>
      <boxGeometry args={[0.15, 0.005, dai]} />
      <meshBasicMaterial color={mau} />
    </instancedMesh>
  );
}

function VachLien({ x, mau, rong = 0.15 }: { x: number; mau: string; rong?: number }) {
  return (
    <mesh position={[x, 0.012, Z_GIUA]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[rong, DAI]} />
      <meshBasicMaterial color={mau} />
    </mesh>
  );
}

const Pho = memo(function Pho() {
  const le = DUONG.le;
  const vh = DUONG.viaHe;
  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, Z_GIUA]}>
        <planeGeometry args={[120, DAI + 60]} />
        <meshLambertMaterial color="#B9B4A2" />
      </mesh>
      {/* mặt đường */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, Z_GIUA]}>
        <planeGeometry args={[le * 2, DAI]} />
        <meshLambertMaterial color="#555A62" />
      </mesh>
      {/* tim đường: vạch vàng kép; vạch chia làn đứt; vạch mép đường */}
      <VachLien x={-0.12} mau="#F2C200" />
      <VachLien x={0.12} mau="#F2C200" />
      <VachDut x={DUONG.lan} />
      <VachDut x={-DUONG.lan} />
      <VachLien x={le - 0.25} mau="#FFFFFF" rong={0.12} />
      <VachLien x={-(le - 0.25)} mau="#FFFFFF" rong={0.12} />
      {/* bó vỉa + vỉa hè hai bên */}
      {([1, -1] as const).map((b) => (
        <group key={b}>
          <mesh position={[b * (le + 0.1), 0.08, Z_GIUA]}>
            <boxGeometry args={[0.2, 0.16, DAI]} />
            <meshLambertMaterial color="#D9D6CC" />
          </mesh>
          <mesh position={[b * (le + 0.2 + vh / 2), 0.075, Z_GIUA]}>
            <boxGeometry args={[vh - 0.2, 0.15, DAI]} />
            <meshLambertMaterial color="#CFC6B4" />
          </mesh>
          <DayNha ben={b} />
          {Array.from({ length: Math.floor(DAI / 14) }, (_, i) => (
            <Cay key={i} s={S_DAU + 6 + i * 14 + (b > 0 ? 0 : 7)} x={b * (le + 1.1)} />
          ))}
          {Array.from({ length: Math.floor(DAI / 28) }, (_, i) => (
            <CotDen key={i} s={S_DAU + 12 + i * 28 + (b > 0 ? 0 : 14)} ben={b} />
          ))}
        </group>
      ))}
    </>
  );
});

// ───────────────────────── Xe ─────────────────────────
function Nhan({ chu, mau = "#1F2937", cao = 2.3 }: { chu: string; mau?: string; cao?: number }) {
  return (
    <Html position={[0, cao, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
      <span
        style={{ background: "rgba(255,255,255,.92)", color: mau, border: `2px solid ${mau}` }}
        className="block rounded-full px-2 py-0.5 text-[12px] font-bold whitespace-nowrap shadow"
      >
        {chu}
      </span>
    </Html>
  );
}

function OTo({
  s,
  x,
  mau,
  chieu = 1,
  phanh = false,
  nhan,
  mauNhan,
}: {
  s: number;
  x: number;
  mau: string;
  chieu?: 1 | -1;
  phanh?: boolean;
  nhan?: string;
  mauNhan?: string;
}) {
  return (
    <group position={[x, 0, -s]} rotation={[0, chieu > 0 ? Math.PI / 2 : -Math.PI / 2, 0]}>
      <Sedan color={mau} />
      {phanh && (
        <>
          {[0.6, -0.6].map((z) => (
            <mesh key={z} position={[-2.33, 0.74, z]}>
              <boxGeometry args={[0.05, 0.18, 0.36]} />
              <meshBasicMaterial color="#FF1A1A" />
            </mesh>
          ))}
          <pointLight position={[-2.8, 0.8, 0]} color="#FF2A2A" intensity={6} distance={4} />
        </>
      )}
      {nhan && (
        <group rotation={[0, chieu > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <Nhan chu={nhan} mau={mauNhan} cao={2.2} />
        </group>
      )}
    </group>
  );
}

function XeMayRig({
  s,
  x,
  lech = 0,
  mau,
  mu = "#F2F2F2",
  simple = false,
  xiNhan = null,
  phanh = false,
  dau = 0,
  t,
  chieu = 1,
  children,
}: {
  s: number;
  x: number;
  lech?: number;
  mau: string;
  mu?: string;
  simple?: boolean;
  xiNhan?: "trai" | "phai" | null;
  phanh?: boolean;
  /** góc quay đầu người lái (rad, dương = sang trái) */
  dau?: number;
  t: number;
  chieu?: 1 | -1;
  children?: ReactNode;
}) {
  const rig = useMemo(() => buildMotorbike({ paint: mau, helmet: mu, rider: true, layer: 0, number: null, simple, textures: false }), [mau, mu, simple]);
  useEffect(() => () => rig.dispose(), [rig]);
  const dauRef = useRef(dau);
  dauRef.current = dau;
  useLayoutEffect(() => {
    const quay = s / WHEEL_RADIUS;
    rig.rearWheel.rotation.x = -quay;
    rig.frontWheel.rotation.x = 0.45 - quay;
    rig.lean.rotation.z = lech * 0.9;
    rig.steer.rotation.y = lech * 0.8;
    const nhay = t % 0.66 < 0.33;
    rig.signalL.emissiveIntensity = xiNhan === "trai" && nhay ? 2.8 : 0;
    rig.signalR.emissiveIntensity = xiNhan === "phai" && nhay ? 2.8 : 0;
    rig.brake.emissiveIntensity = phanh ? 2.4 : 0.35;
    rig.head.emissiveIntensity = 1.2;
  });
  // đầu người lái quay mượt
  useFrame((_, dt) => {
    if (!rig.riderHead) return;
    const h = rig.riderHead.rotation;
    h.y += (dauRef.current - h.y) * Math.min(1, dt * 8);
  });
  return (
    <group position={[x, 0, -s]} rotation={[0, chieu > 0 ? lech : Math.PI + lech, 0]}>
      <primitive object={rig.root} />
      {children}
    </group>
  );
}

// ───────────────────────── Vùng quan sát ─────────────────────────
/** Hình quạt trên mặt đất trong hệ trục của xe máy (+Z = phía sau, −X = bên trái). Góc tính từ hướng thẳng ra sau, dương = sang trái. */
function quatGeo(a0: number, a1: number, r: number, goc: [number, number] = [0, 0]): THREE.BufferGeometry {
  const n = 18;
  const pts: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = (k: number) => {
      const a = a0 + ((a1 - a0) * k) / n;
      return [goc[0] - Math.sin(a) * r, 0, goc[1] + Math.cos(a) * r];
    };
    pts.push(goc[0], 0, goc[1], ...p(i), ...p(i + 1));
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
  g.computeVertexNormals();
  return g;
}

function VungQuanSat({ st }: { st: TrangThai }) {
  const geo = useMemo(
    () => ({
      guongTrai: quatGeo(GOC.guongTam - GOC.guongNua, GOC.guongTam + GOC.guongNua, GOC.guongDai, [-0.38, -0.3]),
      guongPhai: quatGeo(-GOC.guongTam - GOC.guongNua, -GOC.guongTam + GOC.guongNua, GOC.guongDai, [0.38, -0.3]),
      muTrai: quatGeo(GOC.muTu, GOC.muDen, GOC.muDai),
    }),
    [],
  );
  useEffect(() => () => Object.values(geo).forEach((g) => g.dispose()), [geo]);
  const { nhin } = st.xeMay;
  const daNgoanh = nhin === "ngoanh";
  return (
    <group position={[0, 0.05, 0]}>
      <mesh geometry={geo.guongTrai} renderOrder={2}>
        <meshBasicMaterial color="#2F80ED" transparent opacity={nhin === "guong" ? 0.42 : 0.16} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.guongPhai} renderOrder={2}>
        <meshBasicMaterial color="#2F80ED" transparent opacity={nhin === "guong" ? 0.3 : 0.1} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.muTrai} renderOrder={3}>
        <meshBasicMaterial
          color={daNgoanh ? "#22C55E" : "#E11D48"}
          transparent
          opacity={daNgoanh ? 0.45 : st.nguyHiem ? 0.55 : 0.32}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

// ───────────────────────── Máy quay ─────────────────────────
function MayQuay({ goc, st }: { goc: GocMay; st: TrangThai }) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const stRef = useRef(st);
  stRef.current = st;
  const look = useRef(new THREE.Vector3());
  const init = useRef(false);
  useEffect(() => {
    init.current = false;
  }, [goc]);
  useFrame((_, dt) => {
    if (goc === "tu-do") return;
    const { xeMay: m, oTo: o } = stRef.current;
    const sm = m.s;
    const pos = new THREE.Vector3();
    const tg = new THREE.Vector3();
    if (goc === "toan-canh") {
      // trên mặt đường, phía sau bên trái, nhìn chéo xuống: thấy cả xe máy, ô tô sau, ô tô đỗ và vùng mù
      const sc = (sm + Math.max(o.s, sm - 16)) / 2;
      pos.set(-6, 12, -sc + 17);
      tg.set(3.2, 0, -sc - 4);
    } else if (goc === "tren-cao") {
      pos.set(1.5, 60, -sm + 5);
      tg.set(1.5, 0, -sm - 2);
    } else {
      // mắt tài xế ô tô phía sau (ghế lái bên trái xe)
      pos.set(o.x - 0.38, 1.42, -(o.s + 0.45));
      tg.set(o.x - 0.1, 1.0, -(o.s + 20));
    }
    const k = init.current ? Math.min(1, dt * 4) : 1;
    init.current = true;
    camera.position.lerp(pos, k);
    look.current.lerp(tg, k);
    camera.lookAt(look.current);
    const fov = goc === "tai-xe" ? 70 : goc === "tren-cao" ? 32 : 45;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });
  return goc === "tu-do" ? (
    <OrbitControls target={[st.xeMay.x - 1, 0.5, -st.xeMay.s]} enablePan maxPolarAngle={Math.PI / 2 - 0.05} minDistance={4} maxDistance={70} />
  ) : null;
}

// ───────────────────────── Cảnh ─────────────────────────
function XeNenView({ x, t }: { x: XeNen; t: number }) {
  const s = sXeNen(x, t);
  if (s < S_DAU || s > S_CUOI) return null;
  return x.loai === "oto" ? (
    <OTo s={s} x={x.x} mau={x.mau} chieu={x.chieu} />
  ) : (
    <XeMayRig s={s} x={x.x} mau={x.mau} mu="#FFD166" simple t={t} chieu={x.chieu} />
  );
}

function QuyDao({ cd }: { cd: CheDo }) {
  const q = useMemo(() => quyDao(cd), [cd]);
  const toV = (p: [number, number]) => [p[1], 0.06, -p[0]] as [number, number, number];
  return (
    <>
      <Line points={q.xeMay.map(toV)} color="#F59E0B" lineWidth={3} dashed dashSize={0.8} gapSize={0.5} />
      <Line points={q.oTo.map(toV)} color="#2563EB" lineWidth={3} dashed dashSize={0.8} gapSize={0.5} />
    </>
  );
}

export function CanhMinhHoa3D({ cd, t, goc, nhan = true }: { cd: CheDo; t: number; goc: GocMay; nhan?: boolean }) {
  const st = trangThai(cd, t);
  const m = st.xeMay;
  const o = st.oTo;
  const dau = m.nhin === "ngoanh" ? 1.3 : m.nhin === "guong" ? 0.45 : 0;
  return (
    <SafeCanvas
      className="h-full w-full"
      label="Cảnh 3D: xe máy tránh ô tô đỗ sát lề, ô tô đang tới phía sau"
      allowShadows={false}
      fallback={<p className="p-4 text-muted">Máy này không vẽ được hình 3D, hãy chọn hình 2D.</p>}
    >
      <ToonSky fog={[70, 190]} />
      <ToonLights />
      <Pho />
      <QuyDao cd={cd} />
      {/* ô tô đang đỗ sát lề phải */}
      <OTo s={(XE_DO.s0 + XE_DO.s1) / 2} x={XE_DO.x} mau="#C0392B" nhan={nhan ? "Ô tô đang đỗ" : undefined} mauNhan="#7F1D1D" />
      {/* ô tô cùng chiều phía sau */}
      <OTo
        s={o.s}
        x={o.x}
        mau="#2563EB"
        phanh={o.phanh}
        nhan={nhan ? (o.phanh ? "Phanh gấp!" : "Ô tô phía sau") : undefined}
        mauNhan={o.phanh ? "#B91C1C" : "#1D4ED8"}
      />
      {/* xe máy */}
      <XeMayRig s={m.s} x={m.x} lech={m.lech} mau="#F59E0B" mu="#FFFFFF" xiNhan={m.xiNhan} phanh={m.phanh} dau={dau} t={t}>
        <VungQuanSat st={st} />
        {nhan && <Nhan chu="Xe máy" mau="#B45309" cao={2.1} />}
      </XeMayRig>
      {XE_NEN.map((x) => (
        <XeNenView key={x.id} x={x} t={t} />
      ))}
      <MayQuay goc={goc} st={st} />
    </SafeCanvas>
  );
}
