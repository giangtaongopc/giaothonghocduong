// Dòng xe kiểu đồ chơi của "Hành trình đến trường": vẽ hàng loạt theo tổ hợp xe + người lái (mỗi tổ hợp 2–3 lệnh vẽ:
// sơn / cố định / kính). Chỉ ĐỌC trạng thái mô phỏng, nội suy giữa hai bước như TrafficView dùng chung; xe ở xa thì bỏ qua.

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { headingToRotY } from "@/game/components/three-utils";
import { LAMPS, PALETTES, type ModelKey } from "@/game/drive/vehicleModels";
import { angleDiff } from "@/game/logic/geometry";
import { useSkinVersion } from "@/game/skins/store";
import type { TrafficSim } from "@/game/traffic/sim";
import type { Vehicle } from "@/game/traffic/vehicle";
import { makeBlobMesh, setBlob } from "./blobShadow";
import { buildToyTraffic, MOTO_VARIANTS, type ToyKey } from "../chars/toyTraffic";

/** Xe xa người chơi hơn mức này (m, theo từng trục) thì không vẽ. */
const VIEW = 150;

const m4 = new THREE.Matrix4();
const tm4 = new THREE.Matrix4();
const lamp = new THREE.Matrix4();
const pos = new THREE.Vector3();
const one = new THREE.Vector3(1, 1, 1);
const quat = new THREE.Quaternion();

function setPose(out: THREE.Matrix4, x: number, y: number, theta: number): THREE.Matrix4 {
  return out.makeRotationY(headingToRotY(theta)).setPosition(x, 0, -y);
}
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Tổ hợp vẽ của một xe (kiểu xe + người lái lấy theo bit cao của variant, màu theo bit thấp). */
function keyOf(v: Vehicle): ToyKey {
  if (v.type === "motorbike") return `motorbike:${(v.variant >> 9) % MOTO_VARIANTS}`;
  if (v.type === "car") return `car:${(v.variant >> 9) % 2}`;
  return v.type;
}

interface Props {
  sim: TrafficSim;
  player: { x: number; y: number };
  capacity?: number;
  shadows?: boolean;
  /** Không vẽ xe này (xe chở học sinh – vẽ riêng với người thân lái). */
  hide?: () => Vehicle | null;
}

/**
 * Bộ mô hình xe đồ chơi dựng MỘT lần cho cả phiên (dựng tốn ~1 giây JavaScript: gộp đỉnh, gộp lưới) – mỗi lần dựng lại cảnh
 * (vào màn, chuyển đoạn bản đồ) dùng lại, không dựng / giải phóng lại.
 */
let sharedModels: Record<ToyKey, ReturnType<typeof buildToyTraffic>[ToyKey]> | null = null;

export function ToyTraffic({ sim, player, capacity = 60, shadows = false, hide }: Props) {
  const models = useMemo(() => (sharedModels ??= buildToyTraffic()), []);
  const keys = useMemo(() => Object.keys(models), [models]);
  const mats = useMemo(
    () => ({
      body: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.55, metalness: 0.02 }),
      glass: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.08, transparent: true, opacity: 0.55, depthWrite: false }),
      signal: new THREE.MeshBasicMaterial({ color: "#FFA21A", toneMapped: false }),
      brake: new THREE.MeshBasicMaterial({ color: "#FF2B2B", toneMapped: false }),
    }),
    [],
  );
  const lampGeo = useMemo(() => new THREE.SphereGeometry(0.1, 8, 6), []);
  // bóng mờ giả dưới gầm từng xe (xe không tự đổ bóng thật – nhẹ máy, có cả trên điện thoại)
  const blobs = useMemo(() => makeBlobMesh(capacity * 8, 0.55), [capacity]);
  useEffect(() => () => blobs.geometry.dispose(), [blobs]);
  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose());
      lampGeo.dispose();
    },
    [mats, lampGeo],
  );
  const skinV = useSkinVersion();
  const palette = useMemo(() => {
    const out = {} as Record<ModelKey, THREE.Color[]>;
    for (const k of Object.keys(PALETTES) as ModelKey[]) out[k] = PALETTES[k].map((c) => new THREE.Color(c));
    return out;
  }, [skinV]);

  const paint = useRef<Record<ToyKey, THREE.InstancedMesh | null>>({});
  const fixed = useRef<Record<ToyKey, THREE.InstancedMesh | null>>({});
  const glass = useRef<Record<ToyKey, THREE.InstancedMesh | null>>({});
  const signals = useRef<THREE.InstancedMesh>(null);
  const brakes = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const white = new THREE.Color("#FFFFFF");
    for (const k of keys) {
      const p = paint.current[k];
      if (p) {
        for (let i = 0; i < capacity; i++) p.setColorAt(i, white);
        p.count = 0;
      }
      if (fixed.current[k]) fixed.current[k]!.count = 0;
      if (glass.current[k]) glass.current[k]!.count = 0;
    }
  }, [keys, capacity]);

  useFrame(() => {
    const alpha = sim.alpha;
    const counts: Record<ToyKey, number> = {};
    for (const k of keys) counts[k] = 0;
    const hidden = hide?.() ?? null;
    const sig = signals.current;
    const brk = brakes.current;
    const maxLamps = capacity * 4;
    let nSig = 0;
    let nBrake = 0;
    const blinkOn = Math.floor(sim.time / 0.4) % 2 === 0;
    const place = (mesh: THREE.InstancedMesh | null, i: number, base: THREE.Matrix4, lx: number, ly: number, lz: number) => {
      if (!mesh || i >= maxLamps) return;
      pos.set(lx, ly, lz).applyMatrix4(base);
      quat.setFromRotationMatrix(base);
      lamp.compose(pos, quat, one);
      mesh.setMatrixAt(i, lamp);
    };
    let nBlob = 0;
    for (const v of sim.vehicles) {
      if (v === hidden) continue;
      if (Math.abs(v.pose.x - player.x) > VIEW || Math.abs(v.pose.y - player.y) > VIEW) continue;
      const k = keyOf(v);
      const i = counts[k];
      if (i === undefined || i >= capacity) continue;
      counts[k] = i + 1;
      const h = v.prev.h + angleDiff(v.pose.h, v.prev.h) * alpha;
      const vx = lerp(v.prev.x, v.pose.x, alpha);
      const vy = lerp(v.prev.y, v.pose.y, alpha);
      setPose(m4, vx, vy, h);
      // gốc xe ở cản trước → tâm bóng lùi nửa thân xe
      const half = (v.type === "container" ? Math.min(v.spec.length, 6) : v.spec.length) / 2;
      setBlob(blobs, nBlob++, vx - Math.cos(h) * half, vy - Math.sin(h) * half, headingToRotY(h), v.spec.width * 1.25, half * 2 * 1.1);
      paint.current[k]?.setMatrixAt(i, m4);
      fixed.current[k]?.setMatrixAt(i, m4);
      glass.current[k]?.setMatrixAt(i, m4);
      const pal = palette[v.type];
      paint.current[k]?.setColorAt(i, pal[v.variant % pal.length]);
      let rear = m4;
      if (v.type === "container") {
        const j = counts.trailer++;
        const th = v.prev.th + angleDiff(v.pose.th, v.prev.th) * alpha;
        const tm = setPose(tm4, lerp(v.prev.kx, v.pose.kx, alpha), lerp(v.prev.ky, v.pose.ky, alpha), th);
        paint.current.trailer?.setMatrixAt(j, tm);
        fixed.current.trailer?.setMatrixAt(j, tm);
        const tp = palette.trailer;
        paint.current.trailer?.setColorAt(j, tp[(v.variant >> 5) % tp.length]);
        rear = tm;
      }
      const L = LAMPS[v.type];
      if (v.signal !== "none" && blinkOn && sig) {
        const sx = v.signal === "right" ? 1 : -1;
        place(sig, nSig++, m4, sx * L.front[0], L.front[1], L.front[2]);
        place(sig, nSig++, L.rearOnTrailer ? rear : m4, sx * L.rear[0], L.rear[1], L.rear[2]);
      }
      if (v.a < -1.0 && brk)
        for (const sx of [-1, 1]) place(brk, nBrake++, L.rearOnTrailer ? rear : m4, sx * Math.max(0.05, L.rear[0] - 0.25), L.rear[1] - 0.05, L.rear[2]);
    }
    for (const k of keys) {
      for (const ref of [paint, fixed, glass]) {
        const m = ref.current[k];
        if (!m) continue;
        m.count = counts[k];
        m.instanceMatrix.needsUpdate = true;
        if (m.instanceColor) m.instanceColor.needsUpdate = true;
      }
    }
    blobs.count = nBlob;
    blobs.instanceMatrix.needsUpdate = true;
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
      {keys.map((k) => (
        <group key={k}>
          <instancedMesh ref={(m) => void (paint.current[k] = m)} args={[models[k].paint, mats.body, capacity]} frustumCulled={false} castShadow={shadows} />
          <instancedMesh ref={(m) => void (fixed.current[k] = m)} args={[models[k].fixed, mats.body, capacity]} frustumCulled={false} castShadow={shadows} />
          {models[k].glass && (
            <instancedMesh ref={(m) => void (glass.current[k] = m)} args={[models[k].glass!, mats.glass, capacity]} frustumCulled={false} renderOrder={2} />
          )}
        </group>
      ))}
      <instancedMesh ref={signals} args={[lampGeo, mats.signal, capacity * 4]} frustumCulled={false} />
      <instancedMesh ref={brakes} args={[lampGeo, mats.brake, capacity * 4]} frustumCulled={false} />
      <primitive object={blobs} />
    </group>
  );
}
