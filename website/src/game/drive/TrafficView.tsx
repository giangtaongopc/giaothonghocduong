// Vẽ giao thông nền bằng InstancedMesh theo loại xe (mỗi loại 2 draw call + 2 cho đèn).
// Chỉ ĐỌC trạng thái mô phỏng; nội suy giữa bước trước và bước hiện tại để chuyển động mượt
// trên mọi tần số màn hình (mô phỏng chạy bước cố định 1/60 s).

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { prefersReducedMotion } from "@/lib/webgl";
import { angleDiff } from "../logic/geometry";
import type { TrafficSim } from "../traffic/sim";
import { VEHICLE_TYPES, type VehicleType } from "../traffic/types";
import type { Vehicle } from "../traffic/vehicle";
import { headingToRotY } from "../components/three-utils";
import { getSkin, useSkinVersion } from "../skins/store";
import { blobGeometry, blobMaterial, BLOB_Y, inkMaterial } from "../components/Toon";
import {
  createHull,
  createStyledModel,
  createVehicleModels,
  disposeVehicleModels,
  LAMPS,
  PALETTES,
  type BikeStyle,
  type CarStyle,
  type ModelKey,
  type ModelPair,
} from "./vehicleModels";
import { DetailedBikeBaker } from "./detailedBikes";
import { detailedBike, useDetailedBikesVersion } from "./detailedBikeStore";

interface Props {
  sim: TrafficSim;
  /** Số xe tối đa mỗi loại được vẽ. */
  capacity?: number;
  /** Phóng to đèn xi nhan / đèn phanh để nhìn rõ từ trên cao (trang demo). */
  markers?: boolean;
  /** Không vẽ xe này (xe người chơi khi nhìn từ góc thứ nhất – buồng lái vẽ riêng). */
  hide?: Vehicle | null;
  /** Xe đổ bóng (bậc chất lượng cao). */
  shadows?: boolean;
}

const KEYS: ModelKey[] = [...VEHICLE_TYPES, "trailer"];

/**
 * Khoá vẽ: ô tô / xe máy tách theo KIỂU XE đang bật trong giao diện xe ("car:taxi", "motorbike:xe-so"…); loại khác như
 * cũ. Chỉ kiểu được tích mới có InstancedMesh (đỡ draw call trên máy yếu).
 */
type RenderKey = string;
const styleKey = (type: "car" | "motorbike", style: string): RenderKey => `${type}:${style}`;
/** Kiểu xe của một xe: lấy theo phần bit khác của variant (màu dùng bit thấp) → kiểu và màu không đi cặp cố định. */
const styleOf = (styles: readonly string[], v: Vehicle) => styles[(v.variant >> 9) % styles.length];

const m4 = new THREE.Matrix4();
const tm4 = new THREE.Matrix4();
const lamp = new THREE.Matrix4();
const pos = new THREE.Vector3();
const scl = new THREE.Vector3();
const quat = new THREE.Quaternion();
const color = new THREE.Color();

/** Ma trận model: gốc tại (x, y) trên mặt đường, hướng theta (quy ước 2D → three: (x, 0, −y)). */
function setPose(out: THREE.Matrix4, x: number, y: number, theta: number): THREE.Matrix4 {
  return out.makeRotationY(headingToRotY(theta)).setPosition(x, 0, -y);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

// Bóng xe: bóng tròn mờ (vẽ instancing) thay bóng đổ thật – `shadows` giữ cho tương thích, không còn đổ bóng thật cho xe.
export function TrafficView({ sim, capacity = 96, markers = false, hide = null }: Props) {
  const models = useMemo(() => createVehicleModels(), []);
  // kiểu ô tô / xe máy đang bật (giao diện xe "dong-o-to" / "dong-xe-may")
  const skinV = useSkinVersion();
  const carStyles = getSkin("dong-o-to").styles as CarStyle[];
  const bikeStyles = getSkin("dong-xe-may").styles as BikeStyle[];
  // xe hai bánh chi tiết nướng xong → dựng lại (lần đầu tạm dùng khối hộp cũ trong vài khung hình)
  const detailV = useDetailedBikesVersion();
  const styleSig = `${carStyles.join(",")}|${bikeStyles.join(",")}|${detailV}`;
  const styled = useMemo(() => {
    const out: Record<RenderKey, ModelPair> = {};
    for (const st of carStyles) out[styleKey("car", st)] = createStyledModel(st);
    for (const st of bikeStyles) out[styleKey("motorbike", st)] = createStyledModel(st);
    return out;
  }, [styleSig]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(
    () => () => {
      for (const pair of Object.values(styled)) {
        pair.paint.dispose();
        pair.fixed.dispose();
      }
    },
    [styled],
  );
  /** Vỏ viền (kiểu hoạt hình) + cỡ bóng tròn của từng khoá vẽ. */
  const hulls = useMemo(() => {
    const out: Record<RenderKey, { geo: THREE.BufferGeometry; blob: { w: number; l: number; z: number } }> = {};
    const add = (rk: RenderKey, key: Parameters<typeof createHull>[0], pair: ModelPair) => {
      pair.paint.computeBoundingBox();
      pair.fixed.computeBoundingBox();
      const b = pair.paint.boundingBox!.clone().union(pair.fixed.boundingBox!);
      out[rk] = { geo: createHull(key), blob: { w: (b.max.x - b.min.x) * 1.35, l: (b.max.z - b.min.z) * 1.15, z: (b.max.z + b.min.z) / 2 } };
    };
    for (const st of carStyles) add(styleKey("car", st), st, styled[styleKey("car", st)]);
    for (const st of bikeStyles) add(styleKey("motorbike", st), st, styled[styleKey("motorbike", st)]);
    for (const k of KEYS) if (k !== "car" && k !== "motorbike") add(k, k, models[k]);
    return out;
  }, [styled, models]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(
    () => () => {
      for (const h of Object.values(hulls)) h.geo.dispose();
    },
    [hulls],
  );
  /** Mọi khoá vẽ + mô hình tương ứng. */
  const drawKeys = useMemo(() => {
    const list: [RenderKey, ModelPair][] = Object.entries(styled);
    for (const k of KEYS) if (k !== "car" && k !== "motorbike") list.push([k, models[k]]);
    return list;
  }, [styled, models]);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshLambertMaterial({ vertexColors: true }),
      signal: new THREE.MeshBasicMaterial({ color: "#FFA21A", toneMapped: false }),
      brake: new THREE.MeshBasicMaterial({ color: "#FF2B2B", toneMapped: false }),
    }),
    [],
  );
  const lampGeo = useMemo(() => new THREE.BoxGeometry(0.26, 0.16, 0.26), []);
  // Giảm chuyển động: xi nhan sáng liên tục
  const [steady] = useState(prefersReducedMotion);
  useEffect(
    () => () => {
      disposeVehicleModels(models);
      mats.body.dispose();
      mats.signal.dispose();
      mats.brake.dispose();
      lampGeo.dispose();
    },
    [models, mats, lampGeo],
  );

  const paint = useRef<Partial<Record<RenderKey, THREE.InstancedMesh | null>>>({});
  const hull = useRef<Partial<Record<RenderKey, THREE.InstancedMesh | null>>>({});
  const blobs = useRef<THREE.InstancedMesh>(null);
  const fixed = useRef<Partial<Record<RenderKey, THREE.InstancedMesh | null>>>({});
  const signals = useRef<THREE.InstancedMesh>(null);
  const brakes = useRef<THREE.InstancedMesh>(null);
  // bảng màu theo giao diện xe – quản trị đổi thì tô lại
  const palette = useMemo(() => {
    const out = {} as Record<ModelKey, THREE.Color[]>;
    for (const k of KEYS) out[k] = PALETTES[k].map((c) => new THREE.Color(c));
    return out;
  }, [skinV]);

  useLayoutEffect(() => {
    if (blobs.current) blobs.current.count = 0;
    // Khởi tạo instanceColor trước lần vẽ đầu (để shader biên dịch kèm màu từng xe)
    for (const [k] of drawKeys) {
      const mesh = paint.current[k];
      if (!mesh) continue;
      for (let i = 0; i < capacity; i++) mesh.setColorAt(i, color.set("#FFFFFF"));
      mesh.count = 0;
      const f = fixed.current[k];
      if (f) f.count = 0;
      const h = hull.current[k];
      if (h) h.count = 0;
    }
  }, [capacity, drawKeys]);

  useFrame(() => {
    const alpha = sim.alpha;
    const counts: Record<RenderKey, number> = {};
    for (const [k] of drawKeys) counts[k] = 0;
    let nSig = 0;
    let nBrake = 0;
    let nBlob = 0;
    const blob = blobs.current;
    const maxBlobs = capacity * 4;
    const placeBlob = (base: THREE.Matrix4, b: { w: number; l: number; z: number }) => {
      if (!blob || nBlob >= maxBlobs) return;
      pos.set(0, BLOB_Y, b.z).applyMatrix4(base);
      quat.setFromRotationMatrix(base);
      lamp.compose(pos, quat, scl.set(b.w, 1, b.l));
      blob.setMatrixAt(nBlob++, lamp);
    };
    const sig = signals.current;
    const brk = brakes.current;
    // Nhịp xi nhan theo thời gian mô phỏng (≈ 1,25 Hz)
    const blinkOn = steady || Math.floor(sim.time / 0.4) % 2 === 0;
    // cỡ bóng đèn (khối gốc 0,26 m): đặt đúng chỗ đèn thật trên xe; trang nhìn từ trên cao chỉ to hơn chút cho dễ thấy
    const lampScale = (t: VehicleType) => (t === "motorbike" ? (markers ? 0.42 : 0.3) : markers ? 1.35 : 1);
    let k = 1;

    const maxLamps = capacity * 4;
    const placeLamp = (mesh: THREE.InstancedMesh | null, i: number, base: THREE.Matrix4, lx: number, ly: number, lz: number) => {
      if (!mesh || i >= maxLamps) return;
      pos.set(lx, ly, lz).applyMatrix4(base);
      quat.setFromRotationMatrix(base);
      lamp.compose(pos, quat, scl.set(k, k, k));
      mesh.setMatrixAt(i, lamp);
    };

    for (const v of sim.vehicles) {
      if (v === hide) continue;
      const key: VehicleType = v.type;
      const rk: RenderKey = key === "car" ? styleKey("car", styleOf(carStyles, v)) : key === "motorbike" ? styleKey("motorbike", styleOf(bikeStyles, v)) : key;
      const i = counts[rk] ?? 0;
      if (i >= capacity) continue;
      counts[rk] = i + 1;
      const x = lerp(v.prev.x, v.pose.x, alpha);
      const y = lerp(v.prev.y, v.pose.y, alpha);
      const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * alpha;
      setPose(m4, x, y, h);
      paint.current[rk]?.setMatrixAt(i, m4);
      fixed.current[rk]?.setMatrixAt(i, m4);
      hull.current[rk]?.setMatrixAt(i, m4);
      paint.current[rk]?.setColorAt(i, colorOf(palette, key, v));
      if (hulls[rk]) placeBlob(m4, hulls[rk].blob);

      let rearBase = m4;
      if (key === "container") {
        const j = counts.trailer++;
        const kx = lerp(v.prev.kx, v.pose.kx, alpha);
        const ky = lerp(v.prev.ky, v.pose.ky, alpha);
        const th = v.prev.th + angleDiff(v.pose.th, v.prev.th) * alpha;
        const tm = setPose(tm4, kx, ky, th);
        paint.current.trailer?.setMatrixAt(j, tm);
        fixed.current.trailer?.setMatrixAt(j, tm);
        hull.current.trailer?.setMatrixAt(j, tm);
        if (hulls.trailer) placeBlob(tm, hulls.trailer.blob);
        paint.current.trailer?.setColorAt(j, colorOf(palette, "trailer", v));
        rearBase = tm;
      }

      const bikeL = key === "motorbike" ? detailedBike(styleOf(bikeStyles, v))?.lamps : undefined;
      const L = bikeL ? { ...LAMPS.motorbike, ...bikeL } : LAMPS[key];
      k = lampScale(key);
      if (v.signal !== "none" && blinkOn && sig) {
        const sx = v.signal === "right" ? 1 : -1;
        placeLamp(sig, nSig++, m4, sx * L.front[0], L.front[1], L.front[2]);
        placeLamp(sig, nSig++, L.rearOnTrailer ? rearBase : m4, sx * L.rear[0], L.rear[1], L.rear[2]);
      }
      // Đèn phanh khi giảm tốc rõ rệt (xe máy: một đèn hậu giữa)
      if (v.a < -1.0 && brk) {
        if (key === "motorbike") placeLamp(brk, nBrake++, m4, 0, L.rear[1] + 0.02, L.rear[2] + 0.04);
        else for (const sx of [-1, 1]) placeLamp(brk, nBrake++, L.rearOnTrailer ? rearBase : m4, sx * (L.rear[0] - 0.25), L.rear[1] - 0.12, L.rear[2]);
      }
    }

    for (const [key] of drawKeys) {
      const p = paint.current[key];
      const f = fixed.current[key];
      if (p) {
        p.count = counts[key];
        p.instanceMatrix.needsUpdate = true;
        if (p.instanceColor) p.instanceColor.needsUpdate = true;
      }
      if (f) {
        f.count = counts[key];
        f.instanceMatrix.needsUpdate = true;
      }
      const h = hull.current[key];
      if (h) {
        h.count = counts[key];
        h.instanceMatrix.needsUpdate = true;
      }
    }
    if (blob) {
      blob.count = nBlob;
      blob.instanceMatrix.needsUpdate = true;
    }
    if (sig) {
      sig.count = Math.min(nSig, maxLamps);
      sig.instanceMatrix.needsUpdate = true;
    }
    if (brk) {
      brk.count = Math.min(nBrake, maxLamps);
      brk.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group>
      <DetailedBikeBaker styles={bikeStyles} />
      {drawKeys.map(([key, model]) => (
        <group key={key}>
          <instancedMesh
            ref={(m) => {
              paint.current[key] = m;
            }}
            args={[model.paint, mats.body, capacity]}
            frustumCulled={false}
            castShadow={false}
          />
          <instancedMesh
            ref={(m) => {
              fixed.current[key] = m;
            }}
            args={[model.fixed, mats.body, capacity]}
            frustumCulled={false}
            castShadow={false}
          />
          {hulls[key] && (
            <instancedMesh
              ref={(m) => {
                hull.current[key] = m;
              }}
              args={[hulls[key].geo, inkMaterial(), capacity]}
              frustumCulled={false}
            />
          )}
        </group>
      ))}
      {/* bóng tròn mờ dưới mọi xe – hiện ở mọi mức chất lượng */}
      <instancedMesh ref={blobs} args={[blobGeometry(), blobMaterial(), capacity * 4]} frustumCulled={false} renderOrder={1} />
      <instancedMesh ref={signals} args={[lampGeo, mats.signal, capacity * 4]} frustumCulled={false} />
      <instancedMesh ref={brakes} args={[lampGeo, mats.brake, capacity * 4]} frustumCulled={false} />
    </group>
  );
}

function colorOf(palette: Record<ModelKey, THREE.Color[]>, key: ModelKey, v: Vehicle): THREE.Color {
  const list = palette[key];
  // Thùng container lấy màu theo phần bit khác của variant để đầu kéo và thùng không cùng tông
  const idx = key === "trailer" ? v.variant >> 5 : v.variant;
  return list[idx % list.length];
}
