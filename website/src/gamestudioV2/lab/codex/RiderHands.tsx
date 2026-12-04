import { useEffect, useMemo, useRef, type RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import * as T from "three";
import { elbowPosition } from "../../character/armIk";
import type { RideSession } from "./rideSession";

const up = new T.Vector3(0, 1, 0);
const elbowPole = new T.Vector3(0, -1, 0.4);
const glove = new T.MeshStandardMaterial({ color: "#26445b", roughness: 0.74 });
const sleeve = new T.MeshStandardMaterial({ color: "#cc6844", roughness: 0.86 });
const sleeveProfile = [[0, -0.58], [0.04, -0.5], [0.054, -0.33], [0.052, 0.15],
  [0.04, 0.47], [0.024, 0.54], [0, 0.56]].map(([r, y]) => new T.Vector2(r, y));

export interface PhoneTap {
  until: number;
  x: number;
  y: number;
}

function finger(length: number, radius: number) {
  const segment = length / 3;
  const bones = [new T.Bone(), new T.Bone(), new T.Bone()];
  bones[0].add(bones[1]);
  bones[1].add(bones[2]);
  bones[1].position.y = segment;
  bones[2].position.y = segment;
  const profile = [[0, 0], [radius, 0.008], [radius, segment], [radius * 0.86, 2 * segment],
    [radius * 0.65, length - 0.005], [0, length]].map(([r, y]) => new T.Vector2(r, y));
  const geometry = new T.LatheGeometry(profile, 9);
  const indices: number[] = [], weights: number[] = [];
  const attribute = geometry.attributes.position;
  for (let vertex = 0; vertex < attribute.count; vertex++) {
    const level = Math.min(2, Math.max(0, attribute.getY(vertex) / segment - 0.5));
    const low = Math.floor(level);
    indices.push(low, Math.min(low + 1, 2), 0, 0);
    weights.push(1 - (level - low), level - low, 0, 0);
  }
  geometry.setAttribute("skinIndex", new T.Uint16BufferAttribute(indices, 4));
  geometry.setAttribute("skinWeight", new T.Float32BufferAttribute(weights, 4));
  const mesh = new T.SkinnedMesh(geometry, glove);
  mesh.add(bones[0]);
  mesh.bind(new T.Skeleton(bones));
  mesh.frustumCulled = false;
  return { mesh, bones };
}

function Arm({ side, root, phone, holding, controls, visible, tapUntil }: {
  side: number;
  root: RefObject<T.Group | null>;
  phone: RefObject<T.Group | null>;
  holding: boolean;
  controls: RefObject<Set<string>>;
  visible: boolean;
  tapUntil: RefObject<PhoneTap>;
}) {
  const palm = useRef<T.Group>(null);
  const upper = useRef<T.Mesh>(null);
  const lower = useRef<T.Mesh>(null);
  const steering = useRef<T.Object3D | null>(null);
  const gripPoint = useMemo(() => new T.Vector3(), []);
  const shoulder = useMemo(() => new T.Vector3(side * 0.24, 0.96, 0.39), [side]);
  const phoneElbow = useMemo(() => new T.Vector3(side * 0.72, -0.36, 0.1), [side]);
  const points = useMemo(() => ({
    wrist: shoulder.clone(), goal: new T.Vector3(), elbow: new T.Vector3(), segment: new T.Vector3(),
    fingertip: new T.Vector3(), touch: new T.Vector3(),
  }), [shoulder]);
  const fingers = useMemo(() => [0.063, 0.082, 0.089, 0.079, 0.062].map((length, i) => {
    const rig = finger(length, i === 0 ? 0.012 : 0.0095);
    rig.mesh.position.set((i === 0 ? -0.035 : -0.025 + (i - 1) * 0.017) * side, i === 0 ? 0.022 : 0.068, 0);
    rig.mesh.rotation.z = i === 0 ? side * 0.64 : 0;
    return rig;
  }), [side]);
  useEffect(() => () => fingers.forEach(({ mesh }) => {
    mesh.geometry.dispose();
    mesh.skeleton.dispose();
  }), [fingers]);

  const poseSleeve = (mesh: T.Mesh, a: T.Vector3, b: T.Vector3) => {
    points.segment.copy(b).sub(a);
    mesh.position.copy(a).lerp(b, 0.5);
    mesh.scale.y = points.segment.length();
    mesh.quaternion.setFromUnitVectors(up, points.segment.normalize());
  };

  useFrame((_, dt) => {
    if (!root.current || !palm.current || !upper.current || !lower.current) return;
    if (!steering.current) {
      const node = root.current.getObjectByName("steer");
      if (!node) return;
      steering.current = node;
      // Trung điểm tay nắm từ build_vehicles.py, đổi sang hệ tọa độ GLB.
      gripPoint.set(-side * 0.2175, 0.665, 0.1775).sub(node.position);
    }
    const phoneHand = holding && phone.current;
    const tap = tapUntil.current;
    const tapping = side === 1 && !!phoneHand && performance.now() < tap.until;
    const goal = points.goal;
    if (phoneHand) {
      goal.copy(phoneHand.position);
      goal.x += side * 0.105; goal.y -= 0.09; goal.z += 0.025;
      if (tapping) {
        const tip = fingers[1].bones[2];
        const reach = root.current.worldToLocal(tip.localToWorld(points.fingertip.set(0, 0.082 / 3, 0)))
          .sub(palm.current.position);
        points.touch.copy(phoneHand.position);
        points.touch.x += tap.x;
        points.touch.y += tap.y;
        points.touch.z += 0.019;
        goal.lerp(points.touch.sub(reach), 0.92);
      }
    } else {
      root.current.worldToLocal(steering.current.localToWorld(goal.copy(gripPoint)));
      goal.y += 0.01; goal.z += 0.055;
    }
    const blend = 1 - Math.exp(-18 * dt);
    points.wrist.lerp(goal, blend);
    elbowPosition(shoulder, points.wrist, 0.33, 0.32, phoneHand ? phoneElbow : elbowPole, points.elbow);
    poseSleeve(upper.current, shoulder, points.elbow);
    poseSleeve(lower.current, points.elbow, points.wrist);
    palm.current.position.copy(points.wrist);
    const throttle = side === 1 && controls.current.has("KeyW");
    palm.current.rotation.x = T.MathUtils.lerp(palm.current.rotation.x, phoneHand ? 0.15 : -1.35 - Number(throttle) * 0.22, blend);
    palm.current.rotation.y = T.MathUtils.lerp(palm.current.rotation.y, phoneHand ? -side * 0.55 : side * 0.13, blend);
    const brake = controls.current.has("Space") || controls.current.has("KeyS");
    const thumbControl = side === -1 && ["KeyH", "KeyQ", "KeyE"].some((key) => controls.current.has(key));
    fingers.forEach(({ bones }, index) => {
      const curl = index === 1 && tapping ? 0.12 : index === 0 && thumbControl ? 0.28 : phoneHand ? 0.5 : brake && index < 3 ? 0.45 : 0.83;
      bones.forEach((bone, joint) => {
        bone.rotation.x = T.MathUtils.lerp(bone.rotation.x, -curl * (joint === 2 ? 0.75 : 1), blend);
      });
    });
  });

  return (
    <group visible={visible}>
      {[upper, lower].map((ref, index) => <mesh key={index} ref={ref} material={sleeve}>
        <latheGeometry args={[sleeveProfile, 12]} />
      </mesh>)}
      <group ref={palm}>
        <mesh material={glove} position={[0, 0.036, 0]} scale={[0.042, 0.048, 0.022]}>
          <sphereGeometry args={[1, 16, 12]} />
        </mesh>
        {fingers.map(({ mesh }, i) => <primitive key={i} object={mesh} />)}
      </group>
    </group>
  );
}

export function RiderHands(props: Omit<Parameters<typeof Arm>[0], "side" | "holding"> & { position: RideSession["phone"] }) {
  const holding = props.position === "hand";
  return <><Arm {...props} side={-1} holding={holding} /><Arm {...props} side={1} holding={holding} /></>;
}
