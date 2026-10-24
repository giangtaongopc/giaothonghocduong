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
import { useSkinVersion } from "../skins/store";
import { createVehicleModels, disposeVehicleModels, LAMPS, PALETTES, type ModelKey } from "./vehicleModels";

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

export function TrafficView({ sim, capacity = 96, markers = false, hide = null, shadows = false }: Props) {
  const models = useMemo(() => createVehicleModels(), []);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, metalness: 0.05 }),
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

  const paint = useRef<Partial<Record<ModelKey, THREE.InstancedMesh | null>>>({});
  const fixed = useRef<Partial<Record<ModelKey, THREE.InstancedMesh | null>>>({});
  const signals = useRef<THREE.InstancedMesh>(null);
  const brakes = useRef<THREE.InstancedMesh>(null);
  // bảng màu theo giao diện xe – quản trị đổi thì tô lại
  const skinV = useSkinVersion();
  const palette = useMemo(() => {
    const out = {} as Record<ModelKey, THREE.Color[]>;
    for (const k of KEYS) out[k] = PALETTES[k].map((c) => new THREE.Color(c));
    return out;
  }, [skinV]);

  useLayoutEffect(() => {
    // Khởi tạo instanceColor trước lần vẽ đầu (để shader biên dịch kèm màu từng xe)
    for (const k of KEYS) {
      const mesh = paint.current[k];
      if (!mesh) continue;
      for (let i = 0; i < capacity; i++) mesh.setColorAt(i, color.set("#FFFFFF"));
      mesh.count = 0;
      const f = fixed.current[k];
      if (f) f.count = 0;
    }
  }, [capacity]);

  useFrame(() => {
    const alpha = sim.alpha;
    const counts: Record<ModelKey, number> = { motorbike: 0, car: 0, bus: 0, truck: 0, container: 0, trailer: 0 };
    let nSig = 0;
    let nBrake = 0;
    const sig = signals.current;
    const brk = brakes.current;
    // Nhịp xi nhan theo thời gian mô phỏng (≈ 1,25 Hz)
    const blinkOn = steady || Math.floor(sim.time / 0.4) % 2 === 0;
    const k = markers ? 3 : 1;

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
      const i = counts[key];
      if (i >= capacity) continue;
      counts[key]++;
      const x = lerp(v.prev.x, v.pose.x, alpha);
      const y = lerp(v.prev.y, v.pose.y, alpha);
      const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * alpha;
      setPose(m4, x, y, h);
      paint.current[key]?.setMatrixAt(i, m4);
      fixed.current[key]?.setMatrixAt(i, m4);
      paint.current[key]?.setColorAt(i, colorOf(palette, key, v));

      let rearBase = m4;
      if (key === "container") {
        const j = counts.trailer++;
        const kx = lerp(v.prev.kx, v.pose.kx, alpha);
        const ky = lerp(v.prev.ky, v.pose.ky, alpha);
        const th = v.prev.th + angleDiff(v.pose.th, v.prev.th) * alpha;
        const tm = setPose(tm4, kx, ky, th);
        paint.current.trailer?.setMatrixAt(j, tm);
        fixed.current.trailer?.setMatrixAt(j, tm);
        paint.current.trailer?.setColorAt(j, colorOf(palette, "trailer", v));
        rearBase = tm;
      }

      const L = LAMPS[key];
      const roof = markers ? L.roof + 0.15 : 0;
      if (v.signal !== "none" && blinkOn && sig) {
        const sx = v.signal === "right" ? 1 : -1;
        placeLamp(sig, nSig++, m4, sx * L.front[0], markers ? roof : L.front[1], L.front[2]);
        placeLamp(sig, nSig++, L.rearOnTrailer ? rearBase : m4, sx * L.rear[0], markers ? roof : L.rear[1], L.rear[2]);
      }
      // Đèn phanh khi giảm tốc rõ rệt
      if (v.a < -1.0 && brk) {
        for (const sx of [-1, 1]) placeLamp(brk, nBrake++, L.rearOnTrailer ? rearBase : m4, sx * (L.rear[0] - 0.25), markers ? roof : L.rear[1] - 0.12, L.rear[2]);
      }
    }

    for (const key of KEYS) {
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
      {KEYS.map((key) => (
        <group key={key}>
          <instancedMesh
            ref={(m) => {
              paint.current[key] = m;
            }}
            args={[models[key].paint, mats.body, capacity]}
            frustumCulled={false}
            castShadow={shadows}
          />
          <instancedMesh
            ref={(m) => {
              fixed.current[key] = m;
            }}
            args={[models[key].fixed, mats.body, capacity]}
            frustumCulled={false}
            castShadow={shadows}
          />
        </group>
      ))}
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
