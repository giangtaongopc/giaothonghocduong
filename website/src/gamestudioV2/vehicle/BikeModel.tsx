import { useEffect, useMemo, type MutableRefObject } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { BIKE_SPEC, VEHICLE_ASSETS, type VehicleModel } from "../assets/registry";
import { steerAxis, type BikeState } from "./bikeKinematics";

/** Trạng thái hiển thị của xe, ghi mỗi khung hình (không render lại React). */
export interface BikeDrive {
  state: BikeState;
  /** Góc lái (rad, + = rẽ trái). */
  steer: number;
  braking: boolean;
  kickstandDown: boolean;
  /** Nghiêng sang trái (rad) – khi chống chân. */
  lean: number;
  headlight: boolean;
  /** Xi nhan đang bật (xe gắn máy): nhấp nháy ~1,5 Hz. */
  turn?: "left" | "right" | null;
}

export function createBikeDrive(state: BikeState): BikeDrive {
  return { state, steer: 0, braking: false, kickstandDown: true, lean: 0, headlight: true };
}

const AXIS = new THREE.Vector3(...steerAxis());
/** Chân chống gập: xoay thanh chống (bản lề → chân, theo build_vehicles.py) về nằm dọc càng sau, hơi chếch lên, sát bánh. */
const KICK_UP = new THREE.Quaternion().setFromUnitVectors(
  new THREE.Vector3(...BIKE_SPEC.kickstandLeg).normalize(),
  new THREE.Vector3(...BIKE_SPEC.kickstandFolded).normalize(),
);
const KICK_DOWN = new THREE.Quaternion();

/**
 * Xe đạp / xe đạp điện GLB (V8.8 ART-03). Đặt trong nhóm cùng gốc với nhân vật (cùng tỉ lệ),
 * gốc xe = gốc nhân vật khi ngồi xe; khi dắt xe nhóm cha tự dời theo BIKE_SPEC.walkBikeOffset.
 */
export function BikeModel({
  model,
  drive,
  offset = [0, 0, 0],
}: {
  model: VehicleModel;
  drive: MutableRefObject<BikeDrive>;
  offset?: readonly [number, number, number];
}) {
  const gltf = useGLTF(VEHICLE_ASSETS[model].url);
  const parts = useMemo(() => {
    const root = gltf.scene.clone(true);
    const get = (n: string) => root.getObjectByName(n) ?? null;
    const lamps: THREE.MeshStandardMaterial[] = [];
    const brakes: THREE.MeshStandardMaterial[] = [];
    const turnL: THREE.MeshStandardMaterial[] = [];
    const turnR: THREE.MeshStandardMaterial[] = [];
    root.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      // vật liệu đèn: tách riêng cho từng xe để bật/tắt không ảnh hưởng xe khác
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat?.name === "turn_lamp") {
        const own = mat.clone();
        own.emissive = new THREE.Color("#FF9A10");
        m.material = own;
        // tên node: light_turn_L_front / light_turn_R_rear… (mesh có thể là con của node cùng tên)
        let n: THREE.Object3D | null = m;
        while (n && !/^light_turn_[LR]/.test(n.name)) n = n.parent;
        (n?.name.startsWith("light_turn_L") ? turnL : turnR).push(own);
        return;
      }
      if (mat?.name === "lamp_glass" || mat?.name === "brake_lamp") {
        const own = mat.clone();
        own.emissive = new THREE.Color(mat.name === "lamp_glass" ? "#FFF1C2" : "#FF2A20");
        m.material = own;
        (mat.name === "lamp_glass" ? lamps : brakes).push(own);
      }
    });
    return {
      root,
      wheelF: get("wheel_front"),
      wheelR: get("wheel_rear"),
      steer: get("steer"),
      crank: get("crank"),
      pedalL: get("pedal_L"),
      pedalR: get("pedal_R"),
      kick: get("kickstand"),
      lamps,
      brakes,
      turnL,
      turnR,
    };
  }, [gltf.scene]);
  useEffect(
    () => () => {
      parts.lamps.forEach((m) => m.dispose());
      parts.brakes.forEach((m) => m.dispose());
      parts.turnL.forEach((m) => m.dispose());
      parts.turnR.forEach((m) => m.dispose());
    },
    [parts],
  );
  useFrame(() => {
    const d = drive.current;
    const theta = d.state.crank * Math.PI * 2;
    if (parts.wheelF) parts.wheelF.rotation.x = d.state.wheel;
    if (parts.wheelR) parts.wheelR.rotation.x = d.state.wheel;
    if (parts.crank) parts.crank.rotation.x = theta;
    if (parts.pedalL) parts.pedalL.rotation.x = -theta;
    if (parts.pedalR) parts.pedalR.rotation.x = -theta;
    if (parts.steer) parts.steer.quaternion.setFromAxisAngle(AXIS, d.steer);
    if (parts.kick) parts.kick.quaternion.copy(d.kickstandDown ? KICK_DOWN : KICK_UP);
    parts.lamps.forEach((m) => (m.emissiveIntensity = d.headlight ? 1.4 : 0));
    parts.brakes.forEach((m) => (m.emissiveIntensity = d.braking ? 2.2 : 0.25));
    const blink = Math.floor(performance.now() / 333) % 2 === 0;
    parts.turnL.forEach((m) => (m.emissiveIntensity = d.turn === "left" && blink ? 2.4 : 0.05));
    parts.turnR.forEach((m) => (m.emissiveIntensity = d.turn === "right" && blink ? 2.4 : 0.05));
    parts.root.rotation.z = -d.lean;
  });
  return (
    <group position={offset as [number, number, number]}>
      <primitive object={parts.root} />
    </group>
  );
}

export function preloadVehicles() {
  for (const v of Object.values(VEHICLE_ASSETS)) useGLTF.preload(v.url);
}
