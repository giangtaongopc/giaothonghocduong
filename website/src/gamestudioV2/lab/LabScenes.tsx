/**
 * Các cảnh xem mô hình cho /game-3d-lab: nhân vật (chọn clip, hiện xương) và xe (tay lái, phanh, chân chống, xi nhan,
 * điểm neo tay nắm). Dùng lại đúng StudentCharacter / BikeModel của game chính – Codex học cách nạp GLB, xương, node tại đây.
 */
import { Suspense, useEffect, useRef, type MutableRefObject } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { StudentCharacter, type CharacterPose } from "../character/StudentCharacter";
import { BikeModel, createBikeDrive, type BikeDrive } from "../vehicle/BikeModel";
import { advanceBike, createBikeState } from "../vehicle/bikeKinematics";
import { BIKE_SPEC, type CharacterClip, type CharacterModel, type VehicleModel } from "../assets/registry";

/** Tỉ lệ hiển thị nhân vật + xe trong game chính (GameStudioV2.tsx CHAR_SCALE). */
export const LAB_SCALE = 1.3;

function Stage({ target = [0, 0.8, 0] as [number, number, number], distance = 3.2 }) {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    camera.position.set(distance * 0.75, target[1] + 0.6, distance);
    camera.lookAt(...target);
  }, [camera, distance, target]);
  return (
    <>
      <color attach="background" args={["#CFE6F3"]} />
      <hemisphereLight args={["#DCEBFF", "#C9B48E", 1.1]} />
      <directionalLight position={[4, 7, 5]} intensity={2.2} castShadow shadow-mapSize={[1024, 1024]} />
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[5, 64]} />
        <meshStandardMaterial color="#E6E1D7" roughness={0.9} />
      </mesh>
      <gridHelper args={[10, 20, "#b8b0a0", "#d6cfc2"]} position={[0, 0.002, 0]} />
      <OrbitControls target={target} enableDamping minDistance={0.4} maxDistance={12} maxPolarAngle={Math.PI / 2.02} />
    </>
  );
}

/** Gắn SkeletonHelper khi lưới có xương đã nạp xong; báo danh sách xương ra ngoài. */
function SkeletonOverlay({ root, show, onBones }: { root: MutableRefObject<THREE.Group | null>; show: boolean; onBones?: (names: string[]) => void }) {
  const scene = useThree((s) => s.scene);
  const helper = useRef<THREE.SkeletonHelper | null>(null);
  const reported = useRef(false);
  useFrame(() => {
    const g = root.current;
    if (!g) return;
    if (!reported.current) {
      const names: string[] = [];
      g.traverse((o) => {
        if ((o as THREE.Bone).isBone) names.push(o.name);
      });
      if (names.length) {
        reported.current = true;
        onBones?.(names);
      }
    }
    if (show && !helper.current && reported.current) {
      const h = new THREE.SkeletonHelper(g);
      const m = h.material as THREE.LineBasicMaterial;
      m.depthTest = false;
      m.transparent = true;
      h.renderOrder = 10;
      helper.current = h;
      scene.add(h);
    }
    if (!show && helper.current) {
      scene.remove(helper.current);
      helper.current.dispose();
      helper.current = null;
    }
  });
  useEffect(
    () => () => {
      if (helper.current) {
        scene.remove(helper.current);
        helper.current.dispose();
      }
    },
    [scene],
  );
  return null;
}

export function CharacterScene({
  model,
  clip,
  helmet,
  showBones,
  onBones,
}: {
  model: CharacterModel;
  clip: CharacterClip;
  helmet: boolean;
  showBones: boolean;
  onBones: (names: string[]) => void;
}) {
  const pose = useRef<CharacterPose>({ x: 0, z: 0, heading: 0, speed: 0 });
  const root = useRef<THREE.Group | null>(null);
  return (
    <>
      <Stage target={[0, 0.85, 0]} distance={2.6} />
      <group ref={root}>
        <Suspense fallback={null}>
          {/* key: đổi nhân vật → dựng lại để báo lại danh sách xương */}
          <StudentCharacter key={model} model={model} pose={pose} clip={clip} helmet={helmet} strapped={helmet} />
        </Suspense>
      </group>
      <SkeletonOverlay key={model} root={root} show={showBones} onBones={onBones} />
    </>
  );
}

export interface VehicleControls {
  steerDeg: number;
  braking: boolean;
  kickstand: boolean;
  headlight: boolean;
  turn: "left" | "right" | null;
  spin: boolean;
}

/** Điểm neo trong không gian mô hình xe (toạ độ three, chưa nhân tỉ lệ) – nguồn BIKE_SPEC / bike_spec.py. */
export const VEHICLE_ANCHORS: readonly { id: string; label: string; pos: readonly [number, number, number]; color: string; note: string }[] = [
  {
    id: "gripL",
    label: "Tay nắm trái",
    pos: BIKE_SPEC.gripL,
    color: "#06b6d4",
    note: "BIKE_SPEC.gripL – đo trên XE ĐẠP (bike_spec.py); xe đạp điện / xe gắn máy lệch, phải đo lại",
  },
  {
    id: "gripR",
    label: "Tay nắm phải",
    pos: [-BIKE_SPEC.gripL[0], BIKE_SPEC.gripL[1], BIKE_SPEC.gripL[2]],
    color: "#f97316",
    note: "suy ra đối xứng gripL – chưa đo, Codex kiểm lại từng xe",
  },
  { id: "barInnerR", label: "Ghi-đông trong (dắt xe nặng)", pos: BIKE_SPEC.barInnerR, color: "#a855f7", note: "BIKE_SPEC.barInnerR (thiết kế)" },
];

function VehicleRig({ model, ctl, rider, anchors }: { model: VehicleModel; ctl: MutableRefObject<VehicleControls>; rider: boolean; anchors: boolean }) {
  const drive = useRef<BikeDrive>(createBikeDrive(createBikeState()));
  const pose = useRef<CharacterPose>({ x: 0, z: 0, heading: 0, speed: 0 });
  useFrame((_, dt) => {
    const c = ctl.current;
    const d = drive.current;
    if (c.spin) advanceBike(d.state, 2.5 * Math.min(dt, 0.1), LAB_SCALE, model === "bike");
    d.steer = (c.steerDeg * Math.PI) / 180;
    d.braking = c.braking;
    d.kickstandDown = c.kickstand;
    d.lean = c.kickstand && !rider ? (BIKE_SPEC.footdownLeanDeg * Math.PI) / 180 : 0;
    d.headlight = c.headlight;
    d.turn = model === "moto" ? c.turn : null;
  });
  return (
    <>
      <group scale={LAB_SCALE}>
        <BikeModel model={model} drive={drive} />
        {anchors &&
          VEHICLE_ANCHORS.map((a) => (
            <mesh key={a.id} position={a.pos as [number, number, number]} renderOrder={5}>
              <sphereGeometry args={[0.022, 16, 12]} />
              <meshBasicMaterial color={a.color} depthTest={false} transparent opacity={0.9} />
            </mesh>
          ))}
      </group>
      {rider && <StudentCharacter model="male" pose={pose} helmet strapped clip={model === "bike" ? "BikePedal" : "BikeSit"} phase={null} />}
    </>
  );
}

export function VehicleScene(props: { model: VehicleModel; ctl: MutableRefObject<VehicleControls>; rider: boolean; anchors: boolean }) {
  return (
    <>
      <Stage target={[0, 0.6, 0]} distance={2.4} />
      <Suspense fallback={null}>
        <VehicleRig key={props.model} {...props} />
      </Suspense>
    </>
  );
}
