// Mô hình low-poly (hình khối, không tải file) cho 5 loại xe thân liền ở trang chuyên đề điểm mù:
// xe tải thùng, xe trộn bê tông, xe bồn chở xăng dầu, xe đưa đón học sinh, xe khách giường nằm.
// Quy ước như Truck.tsx: gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z, thân kéo dài về +Z (= −v).
// Kích thước khớp logic/bigVehicles.ts để vùng mù (gắn làm children) nằm đúng quanh thân xe.

import { useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/webgl";
import type { BigVehicleId } from "../logic/bigVehicles";
import type { Pose } from "../logic/geometry";
import { headingToRotY, makeLabelTexture } from "./three-utils";
import type { Signal } from "./Truck";

export type RigidVehicleId = Exclude<BigVehicleId, "container">;

type V3 = [number, number, number];
type Mat = THREE.Material | THREE.Material[];

function Box({ p, s, m, cast = true, r }: { p: V3; s: V3; m: Mat; cast?: boolean; r?: V3 }) {
  return (
    <mesh position={p} rotation={r} material={m} castShadow={cast}>
      <boxGeometry args={s} />
    </mesh>
  );
}

function useMats() {
  return useMemo(() => {
    const std = (color: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) =>
      new THREE.MeshStandardMaterial({ color, roughness: 0.72, metalness: 0.05, ...extra });
    return {
      white: std("#F4F5F2"),
      silver: std("#C9CED8", { metalness: 0.25, roughness: 0.5 }),
      dark: std("#2B3140"),
      grey: std("#5B6478"),
      glass: std("#22304A", { roughness: 0.15, metalness: 0.4 }),
      chrome: std("#C9CED8", { metalness: 0.6, roughness: 0.35 }),
      tyre: std("#1B1D22", { roughness: 0.95 }),
      yellow: std("#FFC20E"),
      yellowDark: std("#E0A800"),
      blue: std("#1E5AA8"),
      coach: std("#1E6FD9"),
      coachLight: std("#3D8BF0"),
      orange: std("#F28C28"),
      red: std("#D62828"),
      light: std("#E9EEF5"),
      head: std("#FFFDF2", { emissive: "#FFF6D5", emissiveIntensity: 0.6 }),
      tail: std("#7A1214", { emissive: "#E5383B", emissiveIntensity: 0.25 }),
      signalL: std("#B86A00", { emissive: "#FF9F1C", emissiveIntensity: 0.05 }),
      signalR: std("#B86A00", { emissive: "#FF9F1C", emissiveIntensity: 0.05 }),
      reverse: std("#DADADA", { emissive: "#FFFFFF", emissiveIntensity: 0 }),
    };
  }, []);
}

type Mats = ReturnType<typeof useMats>;

function Wheel({ p, r, w, m }: { p: V3; r: number; w: number; m: Mats }) {
  return (
    <group position={p}>
      <mesh rotation={[0, 0, Math.PI / 2]} material={m.tyre} castShadow>
        <cylinderGeometry args={[r, r, w, 14]} />
      </mesh>
      <mesh rotation={[0, 0, Math.PI / 2]} material={m.chrome}>
        <cylinderGeometry args={[r * 0.48, r * 0.48, w + 0.02, 10]} />
      </mesh>
    </group>
  );
}

function Axle({ z, r, track, w, m }: { z: number; r: number; track: number; w: number; m: Mats }) {
  return (
    <>
      <Wheel p={[-track, r, z]} r={r} w={w} m={m} />
      <Wheel p={[track, r, z]} r={r} w={w} m={m} />
    </>
  );
}

/** Đèn phía trước: pha + xi nhan hai góc. */
function FrontLamps({ y, x, z = 0, m }: { y: number; x: number; z?: number; m: Mats }) {
  return (
    <>
      <Box p={[-x, y, z - 0.01]} s={[0.38, 0.16, 0.04]} m={m.head} cast={false} />
      <Box p={[x, y, z - 0.01]} s={[0.38, 0.16, 0.04]} m={m.head} cast={false} />
      <Box p={[-x - 0.26, y, z + 0.02]} s={[0.12, 0.15, 0.06]} m={m.signalL} cast={false} />
      <Box p={[x + 0.26, y, z + 0.02]} s={[0.12, 0.15, 0.06]} m={m.signalR} cast={false} />
    </>
  );
}

/** Cụm đèn sau: hậu (đỏ), xi nhan (ngoài cùng), lùi (trắng, phía trong). */
function RearLamps({ y, x, z, m }: { y: number; x: number; z: number; m: Mats }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * x, y, z]} s={[0.24, 0.15, 0.04]} m={m.tail} cast={false} />
          <Box p={[s * (x + 0.2), y, z]} s={[0.12, 0.15, 0.04]} m={s < 0 ? m.signalL : m.signalR} cast={false} />
          <Box p={[s * (x - 0.24), y, z]} s={[0.14, 0.13, 0.04]} m={m.reverse} cast={false} />
        </group>
      ))}
    </>
  );
}

/** Gương xe tải: cần ngang + mặt gương hai bên cửa cabin. */
function TruckMirrors({ hw, y, z, m }: { hw: number; y: number; z: number; m: Mats }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * (hw + 0.15), y + 0.12, z]} s={[0.3, 0.05, 0.05]} m={m.dark} cast={false} />
          <Box p={[s * (hw + 0.32), y, z + 0.03]} s={[0.07, 0.52, 0.24]} m={m.dark} />
        </group>
      ))}
    </>
  );
}

/** Gương "tai thỏ" của xe buýt, xe khách: vươn từ góc nóc ra trước kính rồi buông xuống. */
function BusMirrors({ hw, top, m }: { hw: number; top: number; m: Mats }) {
  return (
    <>
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * (hw - 0.02), top - 0.15, -0.22]} s={[0.06, 0.06, 0.5]} m={m.dark} cast={false} />
          <Box p={[s * (hw + 0.06), top - 0.45, -0.46]} s={[0.05, 0.62, 0.05]} m={m.dark} cast={false} />
          <Box p={[s * (hw + 0.08), top - 0.92, -0.46]} s={[0.1, 0.5, 0.24]} m={m.dark} />
        </group>
      ))}
    </>
  );
}

/** Texture sọc ngang (thùng nhôm xe tải). */
function stripeTexture(base: string, dark: string, repeatY: number): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 4;
  c.height = 32;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 4, 32);
    ctx.fillStyle = dark;
    ctx.fillRect(0, 0, 4, 6);
    ctx.fillStyle = "rgba(255,255,255,0.35)";
    ctx.fillRect(0, 6, 4, 2);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, repeatY);
  return tex;
}

/** Texture thùng trộn: nền trắng, sọc đỏ chéo (quấn quanh thùng thành vòng xoắn). */
function drumTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#F4F5F2";
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = "#D62828";
    for (const x0 of [-128, 0, 128, 256]) {
      ctx.beginPath();
      ctx.moveTo(x0, 128);
      ctx.lineTo(x0 + 40, 128);
      ctx.lineTo(x0 + 128 + 40, 0);
      ctx.lineTo(x0 + 128, 0);
      ctx.closePath();
      ctx.fill();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.repeat.set(2, 1);
  return tex;
}

/** Biểu trưng hàng nguy hiểm loại chất lỏng dễ cháy: hình thoi đỏ, ngọn lửa trắng, số 3. */
function placardTexture(): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 256;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.translate(128, 128);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(-86, -86, 172, 172);
    ctx.fillStyle = "#D62828";
    ctx.fillRect(-78, -78, 156, 156);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#FFFFFF";
    ctx.beginPath();
    ctx.moveTo(128, 50);
    ctx.bezierCurveTo(152, 88, 170, 104, 162, 134);
    ctx.bezierCurveTo(156, 156, 140, 164, 128, 164);
    ctx.bezierCurveTo(110, 164, 94, 150, 94, 130);
    ctx.bezierCurveTo(94, 110, 108, 100, 110, 80);
    ctx.bezierCurveTo(120, 94, 122, 104, 124, 114);
    ctx.bezierCurveTo(132, 92, 136, 74, 128, 50);
    ctx.fill();
    ctx.font = `800 46px "Be Vietnam Pro", system-ui, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("3", 128, 206);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function useTextures() {
  return useMemo(() => {
    const ribs = stripeTexture("#C9CED8", "#AEB5C2", 9);
    const silver = new THREE.MeshStandardMaterial({ color: "#C9CED8", roughness: 0.5, metalness: 0.25 });
    const ribbed = new THREE.MeshStandardMaterial({ map: ribs, roughness: 0.5, metalness: 0.25 });
    const under = new THREE.MeshStandardMaterial({ color: "#2B3140" });
    const label = (text: string, bg: string, fg: string) => new THREE.MeshStandardMaterial({ map: makeLabelTexture(text, { bg, fg }), roughness: 0.6 });
    return {
      // [px, nx, py, ny, pz, nz] – hai bên có sọc
      cargoBox: [ribbed, ribbed, silver, under, silver, silver] as THREE.Material[],
      drum: new THREE.MeshStandardMaterial({ map: drumTexture(), roughness: 0.55 }),
      placard: new THREE.MeshStandardMaterial({ map: placardTexture(), transparent: true, alphaTest: 0.5, roughness: 0.6 }),
      noFire: label("CẤM LỬA", "#FFFFFF", "#D62828"),
      school: label("XE ĐƯA ĐÓN HỌC SINH", "#FFFFFF", "#1F2A44"),
    };
  }, []);
}

type Tex = ReturnType<typeof useTextures>;

interface ModelProps {
  m: Mats;
  t: Tex;
  spin: boolean;
}

// ---------------------------------------------------------------------------
// Xe tải thùng kín (dài 6,2 m, rộng 2,0 m)
// ---------------------------------------------------------------------------
function BoxTruckModel({ m, t }: ModelProps) {
  return (
    <>
      <Box p={[0, 1.55, 0.88]} s={[1.96, 1.6, 1.66]} m={m.white} />
      <Box p={[0, 2.4, 0.95]} s={[1.86, 0.1, 1.4]} m={m.white} />
      <Box p={[0, 1.92, 0.035]} s={[1.78, 0.72, 0.04]} m={m.glass} cast={false} />
      <Box p={[-0.985, 1.95, 0.55]} s={[0.03, 0.62, 0.78]} m={m.glass} cast={false} />
      <Box p={[0.985, 1.95, 0.55]} s={[0.03, 0.62, 0.78]} m={m.glass} cast={false} />
      <Box p={[0, 1.2, 0.03]} s={[1.4, 0.4, 0.04]} m={m.grey} cast={false} />
      <Box p={[0, 0.72, 0.13]} s={[2.0, 0.28, 0.26]} m={m.dark} />
      <FrontLamps y={0.98} x={0.6} m={m} />
      <TruckMirrors hw={0.98} y={1.95} z={0.3} m={m} />
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 0.9, 0.6, 1.1]} s={[0.16, 0.08, 0.5]} m={m.dark} cast={false} />
      ))}
      {/* Gầm, thùng hàng */}
      <Box p={[0, 0.66, 3.9]} s={[0.85, 0.22, 4.6]} m={m.dark} />
      <Box p={[0, 1.95, 4.05]} s={[2.0, 2.1, 4.3]} m={t.cargoBox} />
      <Box p={[0, 1.95, 6.205]} s={[0.03, 1.95, 0.012]} m={m.dark} cast={false} />
      <Box p={[-0.75, 0.62, 2.4]} s={[0.32, 0.3, 0.7]} m={m.chrome} />
      {/* Thanh chắn hông vàng – đen */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * 0.97, 0.66, 2.95]} s={[0.04, 0.12, 1.7]} m={m.yellow} cast={false} />
          <Box p={[s * 0.97, 0.5, 2.95]} s={[0.04, 0.1, 1.7]} m={m.dark} cast={false} />
        </group>
      ))}
      <Box p={[0, 0.66, 6.12]} s={[1.9, 0.14, 0.12]} m={m.dark} />
      <RearLamps y={0.8} x={0.66} z={6.19} m={m} />
      <Axle z={1.15} r={0.4} track={0.82} w={0.25} m={m} />
      <Axle z={4.55} r={0.4} track={0.78} w={0.45} m={m} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Xe trộn bê tông 3 trục (dài 9,6 m): cabin cao, thùng trộn nghiêng, luôn quay
// ---------------------------------------------------------------------------
function Drum({ t, spin }: { t: Tex; spin: boolean }) {
  const geo = useMemo(() => {
    const prof: [number, number][] = [
      [0.01, -3.05],
      [0.45, -3.0],
      [0.95, -2.4],
      [1.15, -1.2],
      [1.15, 0.4],
      [0.95, 1.8],
      [0.55, 2.8],
      [0.42, 3.0],
      [0.01, 3.02],
    ];
    const g = new THREE.LatheGeometry(
      prof.map(([x, y]) => new THREE.Vector2(x, y)),
      28,
    );
    g.rotateX(Math.PI / 2); // trục thùng → trục Z (miệng thùng về phía đuôi xe)
    return g;
  }, []);
  const ref = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (spin && ref.current) ref.current.rotation.z += Math.min(dt, 0.1) * 1.1;
  });
  return (
    <group position={[0, 2.45, 5.55]} rotation={[-0.17, 0, 0]}>
      <mesh ref={ref} geometry={geo} material={t.drum} castShadow />
    </group>
  );
}

function MixerModel({ m, t, spin }: ModelProps) {
  return (
    <>
      <Box p={[0, 2.3, 1.15]} s={[2.45, 2.3, 2.1]} m={m.white} />
      <Box p={[0, 3.5, 1.3]} s={[2.3, 0.12, 1.6]} m={m.white} />
      <Box p={[0, 2.75, 0.085]} s={[2.2, 0.95, 0.04]} m={m.glass} cast={false} />
      <Box p={[-1.235, 2.7, 0.75]} s={[0.03, 0.9, 1.0]} m={m.glass} cast={false} />
      <Box p={[1.235, 2.7, 0.75]} s={[0.03, 0.9, 1.0]} m={m.glass} cast={false} />
      <Box p={[0, 1.72, 0.085]} s={[1.7, 0.7, 0.04]} m={m.grey} cast={false} />
      <Box p={[0, 0.88, 0.2]} s={[2.5, 0.52, 0.4]} m={m.dark} />
      <FrontLamps y={1.08} x={0.75} m={m} />
      <TruckMirrors hw={1.25} y={2.55} z={0.42} m={m} />
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 1.12, 0.78, 1.3]} s={[0.3, 0.1, 0.6]} m={m.dark} cast={false} />
      ))}
      {/* Gầm, giá đỡ thùng trộn */}
      <Box p={[0, 1.0, 5.65]} s={[1.05, 0.3, 7.0]} m={m.dark} />
      <Box p={[0, 1.7, 2.75]} s={[1.2, 1.1, 0.4]} m={m.dark} />
      <Box p={[0, 1.9, 8.55]} s={[1.6, 1.5, 0.35]} m={m.dark} />
      <Drum t={t} spin={spin} />
      {/* Phễu nạp và máng đổ bê tông phía sau */}
      <mesh position={[0, 3.55, 8.85]} material={m.grey} castShadow>
        <cylinderGeometry args={[0.55, 0.25, 0.6, 12]} />
      </mesh>
      <Box p={[0, 2.35, 9.25]} s={[0.42, 0.1, 0.9]} r={[0.6, 0, 0]} m={m.grey} />
      <Box p={[0.75, 2.4, 9.05]} s={[0.05, 2.5, 0.05]} m={m.chrome} cast={false} />
      <Box p={[1.0, 2.4, 9.05]} s={[0.05, 2.5, 0.05]} m={m.chrome} cast={false} />
      {[-1, 1].map((s) => (
        <Box key={s} p={[s * 0.95, 1.12, 7.3]} s={[0.62, 0.08, 2.5]} m={m.dark} cast={false} />
      ))}
      <Box p={[0, 0.75, 9.45]} s={[2.3, 0.16, 0.14]} m={m.dark} />
      <RearLamps y={0.95} x={0.85} z={9.53} m={m} />
      <Axle z={1.5} r={0.52} track={1.0} w={0.32} m={m} />
      <Axle z={6.62} r={0.52} track={0.95} w={0.55} m={m} />
      <Axle z={7.98} r={0.52} track={0.95} w={0.55} m={m} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Xe bồn chở xăng dầu 3 trục (dài 9,5 m): bồn elip trắng – xanh, sọc cam, biểu trưng hàng nguy hiểm
// ---------------------------------------------------------------------------
function useTankGeometry(a: number, b: number, len: number) {
  return useMemo(() => {
    const half = (from: number, to: number) => {
      const s = new THREE.Shape();
      const n = 20;
      for (let i = 0; i <= n; i++) {
        const k = from + ((to - from) * i) / n;
        const x = a * Math.cos(k);
        const y = b * Math.sin(k);
        if (i === 0) s.moveTo(x, y);
        else s.lineTo(x, y);
      }
      s.closePath();
      return new THREE.ExtrudeGeometry(s, { depth: len, bevelEnabled: false, curveSegments: 1 });
    };
    return { top: half(0, Math.PI), bottom: half(Math.PI, 2 * Math.PI) };
  }, [a, b, len]);
}

function TankerModel({ m, t }: ModelProps) {
  const tank = useTankGeometry(1.2, 1.0, 6.7);
  return (
    <>
      <Box p={[0, 2.05, 1.1]} s={[2.42, 2.1, 2.0]} m={m.white} />
      <Box p={[0, 3.15, 1.2]} s={[2.25, 0.1, 1.5]} m={m.white} />
      <Box p={[0, 2.5, 0.085]} s={[2.15, 0.85, 0.04]} m={m.glass} cast={false} />
      <Box p={[-1.22, 2.45, 0.7]} s={[0.03, 0.8, 0.95]} m={m.glass} cast={false} />
      <Box p={[1.22, 2.45, 0.7]} s={[0.03, 0.8, 0.95]} m={m.glass} cast={false} />
      <Box p={[0, 1.55, 0.085]} s={[1.6, 0.6, 0.04]} m={m.grey} cast={false} />
      <Box p={[0, 0.82, 0.2]} s={[2.45, 0.44, 0.4]} m={m.dark} />
      <FrontLamps y={1.02} x={0.72} m={m} />
      <TruckMirrors hw={1.22} y={2.35} z={0.4} m={m} />
      {/* Biểu trưng hàng nguy hiểm ở đầu xe */}
      <mesh position={[0.62, 1.62, 0.06]} rotation={[0, Math.PI, 0]} material={t.placard}>
        <planeGeometry args={[0.42, 0.42]} />
      </mesh>
      <Box p={[0, 0.95, 5.6]} s={[1.05, 0.28, 7.0]} m={m.dark} />
      {/* Bồn chứa */}
      <mesh geometry={tank.top} position={[0, 2.25, 2.55]} material={m.white} castShadow />
      <mesh geometry={tank.bottom} position={[0, 2.25, 2.55]} material={m.blue} castShadow />
      <Box p={[-1.205, 2.25, 5.9]} s={[0.03, 0.14, 6.7]} m={m.orange} cast={false} />
      <Box p={[1.205, 2.25, 5.9]} s={[0.03, 0.14, 6.7]} m={m.orange} cast={false} />
      {[3.6, 5.2, 6.8, 8.4].map((z) => (
        <mesh key={z} position={[0, 3.28, z]} material={m.silver}>
          <cylinderGeometry args={[0.28, 0.28, 0.12, 12]} />
        </mesh>
      ))}
      {[-0.45, 0.45].map((x) => (
        <Box key={x} p={[x, 3.42, 5.9]} s={[0.04, 0.04, 6.3]} m={m.chrome} cast={false} />
      ))}
      <Box p={[0.55, 2.35, 9.32]} s={[0.05, 1.9, 0.05]} m={m.chrome} cast={false} />
      <Box p={[0.85, 2.35, 9.32]} s={[0.05, 1.9, 0.05]} m={m.chrome} cast={false} />
      {/* Biểu trưng + chữ CẤM LỬA hai bên (nghiêng theo mặt bồn elip) và phía sau */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <mesh position={[s * 1.18, 2.0, 8.4]} rotation={[0, (s * Math.PI) / 2, -s * 0.3, "ZYX"]} material={t.placard}>
            <planeGeometry args={[0.6, 0.6]} />
          </mesh>
          <mesh position={[s * 1.12, 2.66, 5.6]} rotation={[0, (s * Math.PI) / 2, s * 0.48, "ZYX"]} material={t.noFire}>
            <planeGeometry args={[1.8, 0.42]} />
          </mesh>
        </group>
      ))}
      <mesh position={[-0.45, 2.0, 9.26]} material={t.placard}>
        <planeGeometry args={[0.6, 0.6]} />
      </mesh>
      {/* Thanh chắn hông vàng – đen */}
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * 1.22, 0.82, 4.1]} s={[0.04, 0.12, 3.3]} m={m.yellow} cast={false} />
          <Box p={[s * 1.22, 0.66, 4.1]} s={[0.04, 0.1, 3.3]} m={m.dark} cast={false} />
        </group>
      ))}
      <Box p={[0, 0.72, 9.4]} s={[2.3, 0.16, 0.14]} m={m.dark} />
      <RearLamps y={0.92} x={0.85} z={9.48} m={m} />
      <Axle z={1.45} r={0.52} track={1.0} w={0.32} m={m} />
      <Axle z={6.3} r={0.52} track={0.95} w={0.55} m={m} />
      <Axle z={7.6} r={0.52} track={0.95} w={0.55} m={m} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Xe đưa đón học sinh (dài 7,5 m): sơn vàng, đầu bằng, cửa lên xuống bên phải
// ---------------------------------------------------------------------------
function BusModel({ m, t }: ModelProps) {
  return (
    <>
      <Box p={[0, 1.62, 3.76]} s={[2.3, 2.34, 7.42]} m={m.yellow} />
      <Box p={[0, 0.72, 0.04]} s={[2.28, 0.55, 0.06]} m={m.dark} />
      <Box p={[0, 1.85, 0.025]} s={[2.12, 1.25, 0.04]} m={m.glass} cast={false} />
      <mesh position={[0, 2.62, 0.02]} rotation={[0, Math.PI, 0]} material={t.school}>
        <planeGeometry args={[1.9, 0.26]} />
      </mesh>
      {/* Cửa sổ hai bên; bên phải có cửa lên xuống ở phía trước */}
      <Box p={[-1.155, 1.95, 4.05]} s={[0.03, 0.95, 6.2]} m={m.glass} cast={false} />
      <Box p={[1.155, 1.95, 4.6]} s={[0.03, 0.95, 5.1]} m={m.glass} cast={false} />
      <Box p={[1.155, 1.45, 1.25]} s={[0.03, 1.95, 0.9]} m={m.glass} cast={false} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.162, 2.6, 4.3]} rotation={[0, (s * Math.PI) / 2, 0]} material={t.school}>
          <planeGeometry args={[2.6, 0.24]} />
        </mesh>
      ))}
      <Box p={[0, 2.92, 3.4]} s={[1.5, 0.26, 2.4]} m={m.light} />
      <FrontLamps y={0.82} x={0.72} m={m} />
      <BusMirrors hw={1.15} top={2.79} m={m} />
      <Box p={[0, 2.0, 7.475]} s={[1.8, 0.8, 0.02]} m={m.glass} cast={false} />
      <Box p={[0, 0.6, 7.45]} s={[2.3, 0.25, 0.1]} m={m.dark} />
      <RearLamps y={1.0} x={0.78} z={7.48} m={m} />
      <Axle z={1.45} r={0.42} track={0.95} w={0.28} m={m} />
      <Axle z={5.6} r={0.42} track={0.92} w={0.36} m={m} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Xe khách giường nằm (dài 12,2 m, cao gần 4 m): hai hàng cửa sổ cho hai tầng giường
// ---------------------------------------------------------------------------
function SleeperModel({ m }: ModelProps) {
  return (
    <>
      <Box p={[0, 2.15, 6.1]} s={[2.5, 3.4, 12.1]} m={m.coach} />
      <Box p={[0, 3.86, 6.1]} s={[2.42, 0.06, 11.9]} m={m.light} cast={false} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * 1.255, 1.85, 6.9]} s={[0.03, 0.62, 9.6]} m={m.glass} cast={false} />
          <Box p={[s * 1.255, 2.95, 6.9]} s={[0.03, 0.62, 9.6]} m={m.glass} cast={false} />
          <Box p={[s * 1.26, 2.4, 6.6]} s={[0.02, 0.12, 10.6]} m={m.light} cast={false} />
          <Box p={[s * 1.256, 0.92, 6.4]} s={[0.02, 0.7, 5.5]} m={m.coachLight} cast={false} />
        </group>
      ))}
      <Box p={[0, 2.45, 0.03]} s={[2.3, 1.9, 0.04]} m={m.glass} cast={false} />
      <Box p={[0, 3.6, 0.04]} s={[2.2, 0.3, 0.04]} m={m.dark} cast={false} />
      <Box p={[-1.255, 2.3, 1.0]} s={[0.03, 1.1, 1.3]} m={m.glass} cast={false} />
      <Box p={[1.255, 1.8, 1.0]} s={[0.03, 2.4, 0.9]} m={m.glass} cast={false} />
      <Box p={[0, 0.78, 0.04]} s={[2.45, 0.6, 0.06]} m={m.dark} />
      <FrontLamps y={0.98} x={0.78} m={m} />
      <BusMirrors hw={1.25} top={3.3} m={m} />
      <Box p={[0, 3.97, 3.2]} s={[1.6, 0.18, 2.2]} m={m.silver} />
      <Box p={[0, 1.6, 12.16]} s={[1.8, 0.9, 0.02]} m={m.dark} cast={false} />
      <RearLamps y={1.15} x={0.85} z={12.17} m={m} />
      <Axle z={2.6} r={0.52} track={1.0} w={0.34} m={m} />
      <Axle z={8.8} r={0.52} track={0.92} w={0.55} m={m} />
    </>
  );
}

const MODELS: Record<RigidVehicleId, (p: ModelProps) => ReactNode> = {
  "xe-tai": BoxTruckModel,
  "xe-tron-be-tong": MixerModel,
  "xe-bon-xang-dau": TankerModel,
  "xe-buyt": BusModel,
  "xe-giuong-nam": SleeperModel,
};

interface Props {
  id: RigidVehicleId;
  /** Khung cản trước, đọc mỗi khung hình (không gây render lại React). */
  poseRef: { current: Pose };
  signal?: Signal;
  /** Thùng trộn có quay không (tắt khi giảm chuyển động). */
  spin?: boolean;
  children?: ReactNode;
}

export function RigidVehicle({ id, poseRef, signal = "none", spin = true, children }: Props) {
  const m = useMats();
  const t = useTextures();
  // Giảm chuyển động: xi nhan sáng liên tục thay vì nhấp nháy (như Truck.tsx)
  const [steady] = useState(prefersReducedMotion);
  const group = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const p = poseRef.current;
    if (group.current) {
      group.current.position.set(p.x, 0, -p.y);
      group.current.rotation.y = headingToRotY(p.theta);
    }
    const on = steady || Math.floor(clock.elapsedTime / 0.4) % 2 === 0;
    const blinkL = signal === "left" || signal === "reverse";
    const blinkR = signal === "right" || signal === "reverse";
    m.signalL.emissiveIntensity = blinkL && on ? 2.2 : 0.05;
    m.signalR.emissiveIntensity = blinkR && on ? 2.2 : 0.05;
    m.reverse.emissiveIntensity = signal === "reverse" ? 1.8 : 0;
  });

  const Model = MODELS[id];
  return (
    <group ref={group}>
      <Model m={m} t={t} spin={spin} />
      {children}
    </group>
  );
}
