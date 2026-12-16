// Cảnh 3D BM001 (xe máy tránh ô tô đỗ). Vẽ theo dòng thời gian src/diemMu/canh/bm001.ts – cảnh không tự tính chuyển động.
// Dùng lại mô hình có sẵn: xe máy có người lái của Sa hình (buildMotorbike: xi nhan, đèn phanh, đầu ngoảnh được), ô tô Sedan của
// vehicles3d. Phố (vỉa hè, nhà phố, cây, cột đèn) dựng bằng khối đơn giản. Hệ trục thế giới: X = x (ngang, phải là dương),
// Z = −s (đi tới là −Z, đúng hướng mặt trước của xe máy Sa hình).
import { memo, useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { Html, Line, OrbitControls } from "@react-three/drei";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SafeCanvas } from "@/game/components/SafeCanvas";
import { ToonLights, ToonSky } from "@/game/components/Toon";
import { buildMotorbike, WHEEL_RADIUS, type MotorbikeRig } from "@/game/sahinh/bikeModel";
import { Sedan } from "@/vehicles3d/models";
import { GopKhoi } from "./GopKhoi";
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

// ───────────────────────── Xe (cập nhật vị trí trong vòng vẽ, không qua React) ─────────────────────────
/** Nhãn nổi trên xe; chữ/màu đổi trực tiếp qua `ref` mỗi khung hình. */
function Nhan({ spanRef, chu, mau = "#1F2937", cao = 2.3 }: { spanRef?: RefObject<HTMLSpanElement | null>; chu: string; mau?: string; cao?: number }) {
  return (
    <Html position={[0, cao, 0]} center zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
      <span
        ref={spanRef}
        style={{ background: "rgba(255,255,255,.92)", color: mau, border: `2px solid ${mau}` }}
        className="block rounded-full px-2 py-0.5 text-[12px] font-bold whitespace-nowrap shadow"
      >
        {chu}
      </span>
    </Html>
  );
}

const quayOTo = (chieu: 1 | -1) => (chieu > 0 ? Math.PI / 2 : -Math.PI / 2);
const DEN_PHANH = new THREE.MeshBasicMaterial({ color: "#FF1A1A" });

/** Thân ô tô Sedan + đèn phanh to (bật/tắt bằng visible – không dùng đèn điểm để khỏi biên dịch lại shader). */
function ThanOTo({ mau, phanhRef }: { mau: string; phanhRef?: RefObject<THREE.Group | null> }) {
  return (
    <>
      <Sedan color={mau} />
      <group ref={phanhRef} visible={false}>
        {[0.6, -0.6].map((z) => (
          <mesh key={z} position={[-2.33, 0.74, z]} material={DEN_PHANH}>
            <boxGeometry args={[0.05, 0.2, 0.4]} />
          </mesh>
        ))}
      </group>
    </>
  );
}

function useXeMay(mau: string, mu: string, simple: boolean) {
  const rig = useMemo(() => buildMotorbike({ paint: mau, helmet: mu, rider: true, layer: 0, number: null, simple, textures: false }), [mau, mu, simple]);
  useEffect(() => () => rig.dispose(), [rig]);
  return rig;
}

function datXeMay(rig: MotorbikeRig, s: number, lech: number, xiNhan: "trai" | "phai" | null, phanh: boolean, t: number) {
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
}

/** Xe máy nền (chạy đều): rig dựng một lần, luôn gắn trong cảnh, chỉ ẩn khi ra khỏi đoạn phố. */
function XeMayNen({ x, gRef }: { x: XeNen; gRef: (g: THREE.Group | null) => void }) {
  const rig = useXeMay(x.mau, "#FFD166", true);
  return (
    <group ref={gRef}>
      <group rotation={[0, x.chieu > 0 ? 0 : Math.PI, 0]}>
        <GopKhoi>
          <primitive object={rig.root} />
        </GopKhoi>
      </group>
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

// ───────────────────────── Cảnh + máy quay ─────────────────────────
export interface CanhProps {
  cd: CheDo;
  goc: GocMay;
  /** Đọc thời điểm hiện tại (giây) – cùng một đồng hồ với hình 2D và bảng bên. */
  layT: () => number;
  /** Báo FPS và số lệnh vẽ mỗi giây. */
  onPerf?: (fps: number, calls: number) => void;
}

const V = () => new THREE.Vector3();

function Canh({ cd, goc, layT, onPerf }: CanhProps) {
  const camera = useThree((s) => s.camera) as THREE.PerspectiveCamera;
  const gl = useThree((s) => s.gl);
  const xm = useXeMay("#F59E0B", "#FFFFFF", false);
  const xmG = useRef<THREE.Group>(null);
  const otoG = useRef<THREE.Group>(null);
  const otoPhanh = useRef<THREE.Group>(null);
  const otoNhan = useRef<HTMLSpanElement>(null);
  const nen = useRef(new Map<string, { g: THREE.Group; rig?: MotorbikeRig }>());
  const mat = useMemo(
    () => ({
      guongT: new THREE.MeshBasicMaterial({ color: "#2F80ED", transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide }),
      guongP: new THREE.MeshBasicMaterial({ color: "#2F80ED", transparent: true, opacity: 0.1, depthWrite: false, side: THREE.DoubleSide }),
      mu: new THREE.MeshBasicMaterial({ color: "#E11D48", transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }),
    }),
    [],
  );
  const geo = useMemo(
    () => ({
      guongT: quatGeo(GOC.guongTam - GOC.guongNua, GOC.guongTam + GOC.guongNua, GOC.guongDai, [-0.38, -0.3]),
      guongP: quatGeo(-GOC.guongTam - GOC.guongNua, -GOC.guongTam + GOC.guongNua, GOC.guongDai, [0.38, -0.3]),
      mu: quatGeo(GOC.muTu, GOC.muDen, GOC.muDai),
    }),
    [],
  );
  useEffect(
    () => () => {
      Object.values(geo).forEach((g) => g.dispose());
      Object.values(mat).forEach((m) => m.dispose());
    },
    [geo, mat],
  );

  const cam = useRef({ pos: V(), look: V(), chuyen: true, tmpP: V(), tmpL: V() });
  useEffect(() => {
    cam.current.chuyen = true;
  }, [goc, cd]);
  const perf = useRef({ n: 0, t: 0 });
  const nhanCu = useRef("");

  useFrame((_, dt) => {
    const t = layT();
    const st: TrangThai = trangThai(cd, t);
    const m = st.xeMay;
    const o = st.oTo;
    // xe máy chính
    const g = xmG.current;
    if (g) {
      g.position.set(m.x, 0, -m.s);
      g.rotation.y = m.lech;
    }
    datXeMay(xm, m.s, m.lech, m.xiNhan, m.phanh, t);
    if (xm.riderHead) {
      const dau = m.nhin === "ngoanh" ? 1.3 : m.nhin === "guong" ? 0.45 : 0;
      xm.riderHead.rotation.y += (dau - xm.riderHead.rotation.y) * Math.min(1, dt * 8);
    }
    // vùng quan sát
    mat.guongT.opacity = m.nhin === "guong" ? 0.42 : 0.16;
    mat.guongP.opacity = m.nhin === "guong" ? 0.3 : 0.1;
    const ngoanh = m.nhin === "ngoanh";
    mat.mu.color.set(ngoanh ? "#22C55E" : "#E11D48");
    mat.mu.opacity = ngoanh ? 0.45 : st.nguyHiem ? 0.55 : 0.32;
    // ô tô phía sau
    if (otoG.current) otoG.current.position.set(o.x, 0, -o.s);
    if (otoPhanh.current) otoPhanh.current.visible = o.phanh;
    const chu = o.phanh ? "Phanh gấp!" : "Ô tô phía sau";
    if (otoNhan.current && nhanCu.current !== chu) {
      nhanCu.current = chu;
      const mau = o.phanh ? "#B91C1C" : "#1D4ED8";
      otoNhan.current.textContent = chu;
      otoNhan.current.style.color = mau;
      otoNhan.current.style.borderColor = mau;
    }
    // xe nền
    for (const x of XE_NEN) {
      const e = nen.current.get(x.id);
      if (!e) continue;
      const s = sXeNen(x, t);
      e.g.visible = s > S_DAU && s < S_CUOI;
      e.g.position.set(x.x, 0, -s);
      if (e.rig) datXeMay(e.rig, s * x.chieu, 0, null, false, t);
    }
    // máy quay: bám đúng vị trí xe (không đuổi theo) – chỉ chuyển mượt lúc đổi góc
    if (goc !== "tu-do") {
      const c = cam.current;
      const pos = c.tmpP;
      const tg = c.tmpL;
      if (goc === "toan-canh") {
        const sc = (m.s + Math.max(o.s, m.s - 16)) / 2;
        pos.set(-6, 12, -sc + 17);
        tg.set(3.2, 0, -sc - 4);
      } else if (goc === "tren-cao") {
        pos.set(1.5, 60, -m.s + 5);
        tg.set(1.5, 0, -m.s - 2);
      } else {
        pos.set(o.x - 0.38, 1.42, -(o.s + 0.45));
        tg.set(o.x - 0.1, 1.0, -(o.s + 20));
      }
      if (c.chuyen) {
        const k = Math.min(1, dt * 5);
        c.pos.lerp(pos, k);
        c.look.lerp(tg, k);
        if (c.pos.distanceTo(pos) < 0.05) c.chuyen = false;
      } else {
        c.pos.copy(pos);
        c.look.copy(tg);
      }
      camera.position.copy(c.pos);
      camera.lookAt(c.look);
      const fov = goc === "tai-xe" ? 70 : goc === "tren-cao" ? 32 : 45;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
    }
    // đo FPS
    const p = perf.current;
    p.n++;
    p.t += dt;
    if (p.t >= 1) {
      onPerf?.(Math.round(p.n / p.t), gl.info.render.calls);
      p.n = 0;
      p.t = 0;
    }
  });

  return (
    <>
      <ToonSky fog={[70, 190]} />
      <ToonLights />
      <GopKhoi>
        <Pho />
      </GopKhoi>
      <VachDut x={DUONG.lan} />
      <VachDut x={-DUONG.lan} />
      <QuyDao cd={cd} />
      <group position={[XE_DO.x, 0, -(XE_DO.s0 + XE_DO.s1) / 2]} rotation={[0, quayOTo(1), 0]}>
        <GopKhoi>
          <ThanOTo mau="#C0392B" />
        </GopKhoi>
        <group rotation={[0, -quayOTo(1), 0]}>
          <Nhan chu="Ô tô đang đỗ" mau="#7F1D1D" cao={2.2} />
        </group>
      </group>
      <group ref={otoG}>
        <group rotation={[0, quayOTo(1), 0]}>
          <ThanOTo mau="#2563EB" phanhRef={otoPhanh} />
        </group>
        <Nhan spanRef={otoNhan} chu="Ô tô phía sau" mau="#1D4ED8" cao={2.2} />
      </group>
      <group ref={xmG}>
        <primitive object={xm.root} />
        <group position={[0, 0.05, 0]}>
          <mesh geometry={geo.guongT} material={mat.guongT} renderOrder={2} />
          <mesh geometry={geo.guongP} material={mat.guongP} renderOrder={2} />
          <mesh geometry={geo.mu} material={mat.mu} renderOrder={3} />
        </group>
        <Nhan chu="Xe máy" mau="#B45309" cao={2.1} />
      </group>
      {XE_NEN.map((x) =>
        x.loai === "oto" ? (
          <group
            key={x.id}
            ref={(g) => {
              if (g) nen.current.set(x.id, { g });
              else nen.current.delete(x.id);
            }}
          >
            <group rotation={[0, quayOTo(x.chieu), 0]}>
              <GopKhoi>
                <ThanOTo mau={x.mau} />
              </GopKhoi>
            </group>
          </group>
        ) : (
          <XeMayNen
            key={x.id}
            x={x}
            gRef={(g) => {
              if (g) nen.current.set(x.id, { g });
              else nen.current.delete(x.id);
            }}
          />
        ),
      )}
      {goc === "tu-do" && <OrbitControls target={[3, 0.5, -30]} enablePan maxPolarAngle={Math.PI / 2 - 0.05} minDistance={4} maxDistance={70} />}
    </>
  );
}

export function CanhMinhHoa3D(props: CanhProps) {
  return (
    <SafeCanvas
      className="h-full w-full"
      label="Cảnh 3D: xe máy tránh ô tô đỗ sát lề, ô tô đang tới phía sau"
      allowShadows={false}
      fallback={<p className="p-4 text-muted">Máy này không vẽ được hình 3D, hãy chọn hình 2D.</p>}
    >
      <Canh {...props} />
    </SafeCanvas>
  );
}
