// Mô hình low-poly (hình khối, không tải file) cho 5 loại xe thân liền ở trang chuyên đề điểm mù:
// xe tải thùng, xe trộn bê tông, xe bồn chở xăng dầu, xe đưa đón học sinh, xe khách giường nằm.
// Quy ước như Truck.tsx: gốc tại tâm cản trước trên mặt đất, đầu xe hướng −Z, thân kéo dài về +Z (= −v).
// Kích thước khớp logic/bigVehicles.ts để vùng mù (gắn làm children) nằm đúng quanh thân xe.

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/webgl";
import type { BigVehicleId } from "../logic/bigVehicles";
import { VISION_VEHICLES } from "../vision/specs";
import type { Pose } from "../logic/geometry";
import type { Banner, SkinValue } from "../skins/specs";
import { useSkin } from "../skins/store";
import { SideDecals } from "./SkinDecal";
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
function drumTexture(base = "#F4F5F2", stripe = "#D62828"): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = 256;
  c.height = 128;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, 256, 128);
    ctx.fillStyle = stripe;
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
    return {
      // biểu trưng hàng nguy hiểm: cố định (bắt buộc theo luật) – không nằm trong giao diện xe
      placard: new THREE.MeshStandardMaterial({ map: placardTexture(), transparent: true, alphaTest: 0.5, roughness: 0.6 }),
    };
  }, []);
}

type Tex = ReturnType<typeof useTextures>;

/**
 * Vật liệu theo GIAO DIỆN XE (skins) của xe đang vẽ: cabin, thùng, bồn, thân, sọc, chữ – quản trị đổi được. Xe nào
 * không có ô màu / chữ tương ứng thì dùng màu mặc định (không vẽ tới).
 */
function useSkinMats(skin: SkinValue) {
  const mats = useMemo(() => {
    const std = (color: string | undefined, fallback: string) => new THREE.MeshStandardMaterial({ color: color ?? fallback, roughness: 0.72, metalness: 0.05 });
    const col = skin.colors;
    const label = (b: Banner | undefined, fb: Banner) => {
      const v = b ?? fb;
      return new THREE.MeshStandardMaterial({ map: makeLabelTexture(v.text, { bg: v.bg, fg: v.fg }), roughness: 0.6 });
    };
    const ribs = stripeTexture(col.box ?? "#C9CED8", col.boxRib ?? "#AEB5C2", 9);
    const boxPlain = new THREE.MeshStandardMaterial({ color: col.box ?? "#C9CED8", roughness: 0.5, metalness: 0.25 });
    const ribbed = new THREE.MeshStandardMaterial({ map: ribs, roughness: 0.5, metalness: 0.25 });
    const under = new THREE.MeshStandardMaterial({ color: "#2B3140" });
    return {
      cab: std(col.cab, "#F4F5F2"),
      guard: std(col.guard, "#FFC20E"),
      tankTop: std(col.tankTop, "#F4F5F2"),
      tankBottom: std(col.tankBottom, "#1E5AA8"),
      stripe: std(col.stripe, "#F28C28"),
      body: std(col.body, "#FFC20E"),
      trim: std(col.trim, "#E9EEF5"),
      // [px, nx, py, ny, pz, nz] – hai bên có sọc
      cargoBox: [ribbed, ribbed, boxPlain, under, boxPlain, boxPlain] as THREE.Material[],
      drum: new THREE.MeshStandardMaterial({ map: drumTexture(col.drum, col.drumStripe), roughness: 0.55 }),
      noFire: label(skin.texts.noFire, { text: "CẤM LỬA", bg: "#FFFFFF", fg: "#D62828" }),
      school: label(skin.texts.school, { text: "XE ĐƯA ĐÓN HỌC SINH", bg: "#FFFFFF", fg: "#1F2A44" }),
    };
  }, [skin]);
  // đổi giao diện → bỏ vật liệu / ảnh cũ
  useEffect(
    () => () => {
      for (const v of Object.values(mats)) {
        for (const mat of Array.isArray(v) ? v : [v]) {
          (mat as THREE.MeshStandardMaterial).map?.dispose();
          mat.dispose();
        }
      }
    },
    [mats],
  );
  return mats;
}

type SkinMats = ReturnType<typeof useSkinMats>;

interface ModelProps {
  m: Mats;
  t: Tex;
  /** Vật liệu theo giao diện xe (màu cabin, thùng, chữ…) */
  k: SkinMats;
  spin: boolean;
}

// ---------------------------------------------------------------------------
// Xe tải thùng kín – kích thước LẤY TỪ bảng thông số hình học (src/game/vision/specs.ts, xe tải 8,6 m của chế độ lái;
// người dùng chọn 11/11/2026) để thân xe 3D trùng vùng mù tính bằng phép dò tia. Chi tiết trang trí (đèn, thanh chắn
// hông, bình dầu) chỉ để nhìn.
// ---------------------------------------------------------------------------
const XT = VISION_VEHICLES["xe-tai"];
const XT_HW = XT.cab.halfWidth.v;
const XT_BW = XT.body.width.v / 2;
const XT_L = XT.dims.length.v;
const XT_BACK = XT.cab.back.v;
const XT_FRONT = XT.cab.front.v;
const XT_ROOF = XT.cab.roof.v;
const XT_FRONT_AXLE = XT.kinematics.frontOverhang.v;
const XT_REAR_AXLE = XT.kinematics.frontOverhang.v + XT.kinematics.wheelbase.v;
/** đáy thùng hàng (trên khung gầm) – chỉ để nhìn; vật che dò tia dùng body.bottom */
const XT_BOX_BOTTOM = 1.1;
const XT_BOX_START = XT_BACK + 0.15;

function BoxTruckModel({ m, k }: ModelProps) {
  const c = XT.cab;
  const pw = c.pillarA.width.v;
  const pd = c.pillarA.depth.v;
  const sw = c.sideWindow;
  const boxLen = XT_L - XT_BOX_START;
  const boxMid = XT_BOX_START + boxLen / 2;
  const boxH = XT.body.top.v - XT_BOX_BOTTOM;
  return (
    <>
      {/* Cabin: từ mặt cản tới nóc, giữa mặt trước và vách sau (đúng hộp cabin của phép dò tia) */}
      <Box p={[0, (0.75 + XT_ROOF) / 2, (XT_FRONT + XT_BACK) / 2]} s={[2 * XT_HW, XT_ROOF - 0.75, XT_BACK - XT_FRONT]} m={k.cab} />
      <Box p={[0, XT_ROOF + 0.05, (XT_FRONT + XT_BACK) / 2 + 0.05]} s={[2 * XT_HW - 0.1, 0.1, XT_BACK - XT_FRONT - 0.3]} m={k.cab} />
      {/* Kính chắn gió: trên mép táp-lô, giữa hai cột A; kính cửa: giữa bệ cửa và mép trên */}
      <Box
        p={[0, (c.dash.z.v + c.windshieldTop.v) / 2, XT_FRONT - 0.015]}
        s={[2 * (XT_HW - pw), c.windshieldTop.v - c.dash.z.v, 0.04]}
        m={m.glass}
        cast={false}
      />
      {[-1, 1].map((sd) => (
        <Box
          key={sd}
          p={[sd * (XT_HW + 0.005), ((sd < 0 ? sw.sillLeft.v : sw.sillRight.v) + sw.top.v) / 2, (XT_FRONT + pd + sw.back.v) / 2]}
          s={[0.03, sw.top.v - (sd < 0 ? sw.sillLeft.v : sw.sillRight.v), sw.back.v - XT_FRONT - pd]}
          m={m.glass}
          cast={false}
        />
      ))}
      <Box p={[0, 1.25, XT_FRONT - 0.02]} s={[1.5, 0.55, 0.04]} m={m.grey} cast={false} />
      <Box p={[0, 0.55, XT_FRONT + 0.03]} s={[2 * XT_HW + 0.04, 0.3, 0.26]} m={m.dark} />
      <FrontLamps y={0.95} x={XT_HW - 0.4} m={m} />
      <TruckMirrors hw={XT_HW} y={2.2} z={0.3} m={m} />
      {/* Gầm, thùng hàng */}
      <Box p={[0, 0.7, (XT_BACK + XT_L) / 2]} s={[0.9, 0.24, XT_L - XT_BACK]} m={m.dark} />
      <Box p={[0, XT_BOX_BOTTOM + boxH / 2, boxMid]} s={[2 * XT_BW, boxH, boxLen]} m={k.cargoBox} />
      <SideDecals skin="xe-tai" x={XT_BW + 0.006} y={XT_BOX_BOTTOM + boxH / 2} z={boxMid} w={3.2} h={1.3} />
      <Box p={[0, XT_BOX_BOTTOM + boxH / 2, XT_L + 0.005]} s={[0.03, boxH - 0.1, 0.012]} m={m.dark} cast={false} />
      <Box p={[-0.8, 0.62, XT_BACK + 0.7]} s={[0.32, 0.3, 0.7]} m={m.chrome} />
      {/* Thanh chắn hông vàng – đen giữa hai trục */}
      {[-1, 1].map((sd) => (
        <group key={sd}>
          <Box
            p={[sd * (XT_BW - 0.03), 0.66, (XT_FRONT_AXLE + XT_REAR_AXLE) / 2 + 0.3]}
            s={[0.04, 0.12, XT_REAR_AXLE - XT_FRONT_AXLE - 1.8]}
            m={k.guard}
            cast={false}
          />
          <Box
            p={[sd * (XT_BW - 0.03), 0.5, (XT_FRONT_AXLE + XT_REAR_AXLE) / 2 + 0.3]}
            s={[0.04, 0.1, XT_REAR_AXLE - XT_FRONT_AXLE - 1.8]}
            m={m.dark}
            cast={false}
          />
        </group>
      ))}
      <Box p={[0, 0.66, XT_L - 0.08]} s={[2 * XT_BW - 0.1, 0.14, 0.12]} m={m.dark} />
      <RearLamps y={0.8} x={XT_BW - 0.35} z={XT_L - 0.01} m={m} />
      <Axle z={XT_FRONT_AXLE} r={0.5} track={XT_HW - 0.2} w={0.3} m={m} />
      <Axle z={XT_REAR_AXLE} r={0.5} track={XT_BW - 0.3} w={0.5} m={m} />
    </>
  );
}

// ---------------------------------------------------------------------------
// Xe trộn bê tông 3 trục (dài 9,6 m): cabin cao, thùng trộn nghiêng, luôn quay
// ---------------------------------------------------------------------------
function Drum({ k, spin }: { k: SkinMats; spin: boolean }) {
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
      <mesh ref={ref} geometry={geo} material={k.drum} castShadow />
    </group>
  );
}

function MixerModel({ m, k, spin }: ModelProps) {
  return (
    <>
      <Box p={[0, 2.3, 1.15]} s={[2.45, 2.3, 2.1]} m={k.cab} />
      <Box p={[0, 3.5, 1.3]} s={[2.3, 0.12, 1.6]} m={k.cab} />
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
      <Drum k={k} spin={spin} />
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

function TankerModel({ m, t, k }: ModelProps) {
  const tank = useTankGeometry(1.2, 1.0, 6.7);
  return (
    <>
      <Box p={[0, 2.05, 1.1]} s={[2.42, 2.1, 2.0]} m={k.cab} />
      <Box p={[0, 3.15, 1.2]} s={[2.25, 0.1, 1.5]} m={k.cab} />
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
      <mesh geometry={tank.top} position={[0, 2.25, 2.55]} material={k.tankTop} castShadow />
      <mesh geometry={tank.bottom} position={[0, 2.25, 2.55]} material={k.tankBottom} castShadow />
      <Box p={[-1.205, 2.25, 5.9]} s={[0.03, 0.14, 6.7]} m={k.stripe} cast={false} />
      <Box p={[1.205, 2.25, 5.9]} s={[0.03, 0.14, 6.7]} m={k.stripe} cast={false} />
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
          <mesh position={[s * 1.12, 2.66, 5.6]} rotation={[0, (s * Math.PI) / 2, s * 0.48, "ZYX"]} material={k.noFire}>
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
          <Box p={[s * 1.22, 0.82, 4.1]} s={[0.04, 0.12, 3.3]} m={k.guard} cast={false} />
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
function BusModel({ m, k }: ModelProps) {
  return (
    <>
      <Box p={[0, 1.62, 3.76]} s={[2.3, 2.34, 7.42]} m={k.body} />
      <Box p={[0, 0.72, 0.04]} s={[2.28, 0.55, 0.06]} m={m.dark} />
      <Box p={[0, 1.85, 0.025]} s={[2.12, 1.25, 0.04]} m={m.glass} cast={false} />
      <mesh position={[0, 2.62, 0.02]} rotation={[0, Math.PI, 0]} material={k.school}>
        <planeGeometry args={[1.9, 0.26]} />
      </mesh>
      {/* Cửa sổ hai bên; bên phải có cửa lên xuống ở phía trước */}
      <Box p={[-1.155, 1.95, 4.05]} s={[0.03, 0.95, 6.2]} m={m.glass} cast={false} />
      <Box p={[1.155, 1.95, 4.6]} s={[0.03, 0.95, 5.1]} m={m.glass} cast={false} />
      <Box p={[1.155, 1.45, 1.25]} s={[0.03, 1.95, 0.9]} m={m.glass} cast={false} />
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 1.162, 2.6, 4.3]} rotation={[0, (s * Math.PI) / 2, 0]} material={k.school}>
          <planeGeometry args={[2.6, 0.24]} />
        </mesh>
      ))}
      <Box p={[0, 2.92, 3.4]} s={[1.5, 0.26, 2.4]} m={m.light} />
      <SideDecals skin="xe-buyt" x={1.153} y={1.15} z={4.4} w={3.2} h={0.5} />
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
function SleeperModel({ m, k }: ModelProps) {
  return (
    <>
      <Box p={[0, 2.15, 6.1]} s={[2.5, 3.4, 12.1]} m={k.body} />
      <Box p={[0, 3.86, 6.1]} s={[2.42, 0.06, 11.9]} m={k.trim} cast={false} />
      {[-1, 1].map((s) => (
        <group key={s}>
          <Box p={[s * 1.255, 1.85, 6.9]} s={[0.03, 0.62, 9.6]} m={m.glass} cast={false} />
          <Box p={[s * 1.255, 2.95, 6.9]} s={[0.03, 0.62, 9.6]} m={m.glass} cast={false} />
          <Box p={[s * 1.26, 2.4, 6.6]} s={[0.02, 0.12, 10.6]} m={k.trim} cast={false} />
          <Box p={[s * 1.256, 0.92, 6.4]} s={[0.02, 0.7, 5.5]} m={k.stripe} cast={false} />
        </group>
      ))}
      <SideDecals skin="xe-giuong-nam" x={1.262} y={0.95} z={6.6} w={4.5} h={0.62} />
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
  const k = useSkinMats(useSkin(id));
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
      <Model m={m} t={t} k={k} spin={spin} />
      {children}
    </group>
  );
}

/**
 * Chỉ THÂN xe (không tự đặt vị trí) – để gắn vào nhóm đầu xe của Truck.tsx ở màn chơi (GĐ5 vùng mù hình học: màn chơi
 * chọn được cả 6 xe). Gốc cản trước, đầu xe hướng −Z như RigidVehicle.
 */
export function RigidVehicleBody({ id, signal = "none", spin = true }: { id: RigidVehicleId; signal?: Signal; spin?: boolean }) {
  const m = useMats();
  const t = useTextures();
  const k = useSkinMats(useSkin(id));
  const [steady] = useState(prefersReducedMotion);
  useFrame(({ clock }) => {
    const on = steady || Math.floor(clock.elapsedTime / 0.4) % 2 === 0;
    m.signalL.emissiveIntensity = (signal === "left" || signal === "reverse") && on ? 2.2 : 0.05;
    m.signalR.emissiveIntensity = (signal === "right" || signal === "reverse") && on ? 2.2 : 0.05;
    m.reverse.emissiveIntensity = signal === "reverse" ? 1.8 : 0;
  });
  const Model = MODELS[id];
  return <Model m={m} t={t} k={k} spin={spin && !steady} />;
}
