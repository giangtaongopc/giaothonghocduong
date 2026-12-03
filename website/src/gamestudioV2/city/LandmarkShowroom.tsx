import { useEffect, useMemo, useRef } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitImpl } from "three-stdlib";
import * as THREE from "three";
import { LANDMARKS, type LandmarkKey } from "./landmarks";
import { buildLandmarkModel, makeLandmarkMaterials } from "./landmarkModels";
import { Label } from "./CityPreview";
import { buildHoChiMinhMonument } from "../environment/hoChiMinhMonument";

/** Mục xem riêng: tượng đài Chủ tịch Hồ Chí Minh (đặt trước dãy toà, mặt tượng hướng −Z). */
export const MONUMENT_FOCUS = "tuongdai";
const MONUMENT_X = -60;

/**
 * Phòng xem toà biểu tượng GĐ4 (?xem=diadanh): các mô hình đứng cạnh nhau theo đúng tỉ lệ (kích thước mặt bằng mặc định),
 * chọn từng toà bằng nút trên trang (prop `focus`) để camera bay tới. Kéo để xoay, cuộn để phóng.
 */
const GAP = 70;

export function landmarkShowroomLayout() {
  let x = 0;
  return LANDMARKS.map((l) => {
    const [w, d] = l.defaultSize;
    const cx = x + w / 2;
    x += w + GAP;
    return { spec: l, x: cx, w, d };
  });
}

export function LandmarkShowroom({ focus }: { focus: LandmarkKey | typeof MONUMENT_FOCUS | null }) {
  const camera = useThree((s) => s.camera);
  const controls = useRef<OrbitImpl | null>(null);
  const layout = useMemo(landmarkShowroomLayout, []);
  const built = useMemo(() => {
    const mats = makeLandmarkMaterials();
    const root = new THREE.Group();
    const geos: THREE.BufferGeometry[] = [];
    for (const it of layout) {
      const g = buildLandmarkModel(it.spec.key, it.w, it.d, it.spec.height, mats, { statue: true });
      g.position.x = it.x;
      g.traverse((o) => o instanceof THREE.Mesh && geos.push(o.geometry));
      root.add(g);
    }
    const mon = buildHoChiMinhMonument();
    mon.group.position.x = MONUMENT_X;
    root.add(mon.group);
    return { root, dispose: () => (geos.forEach((g) => g.dispose()), mats.dispose(), mon.dispose()) };
  }, [layout]);
  useEffect(() => () => built.dispose(), [built]);

  const total = layout[layout.length - 1].x + layout[layout.length - 1].w / 2;
  const sunTarget = useMemo(() => new THREE.Object3D(), []);
  sunTarget.position.set(total / 2, 0, 0);
  useEffect(() => {
    camera.far = 4000;
    const it = layout.find((l) => l.spec.key === focus);
    let target: THREE.Vector3;
    if (focus === MONUMENT_FOCUS) {
      // nhìn chính diện, hơi chếch: thấy trọn tượng 4,5 m + bệ 2,7 m và dòng chữ trên bệ
      target = new THREE.Vector3(MONUMENT_X, 4.2, 0);
      camera.position.set(MONUMENT_X + 5, 4.6, -14);
    } else if (it) {
      const H = it.spec.height;
      // khoảng cách đủ thấy trọn chiều cao (fov 45°) và bề ngang mặt bằng
      const r = Math.max(it.w, it.d) * 1.5 + H * 1.15;
      target = new THREE.Vector3(it.x, H * 0.42, 0);
      camera.position.set(it.x + r * 0.45, H * 0.45 + r * 0.22, r * 0.9);
    } else {
      target = new THREE.Vector3(total / 2, 150, 0);
      camera.position.set(total / 2 - 80, 300, total * 1.15);
    }
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
    if (controls.current) {
      controls.current.target.copy(target);
      controls.current.update();
    }
  }, [camera, focus, layout, total]);

  return (
    <>
      <color attach="background" args={["#CFE6F3"]} />
      <fog attach="fog" args={["#CFE6F3", 900, 3200]} />
      <hemisphereLight args={["#DCEBFF", "#C9B48E", 0.95]} />
      <directionalLight
        position={[total / 2 + 160, 320, 260]}
        intensity={2.6}
        color="#FFF1DC"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-total / 2 - 80}
        shadow-camera-right={total / 2 + 80}
        shadow-camera-top={300}
        shadow-camera-bottom={-300}
        shadow-camera-far={1400}
        shadow-bias={-0.0008}
        target={sunTarget}
      />
      <primitive object={sunTarget} />
      <mesh rotation-x={-Math.PI / 2} position={[total / 2, -0.01, 0]} receiveShadow>
        <planeGeometry args={[total + 400, 600]} />
        <meshStandardMaterial color="#D9D4CA" roughness={0.95} />
      </mesh>
      <primitive object={built.root} />
      {layout.map((it) => (
        <group key={it.spec.key} position={[it.x, 0, 0]}>
          <Label
            text={`${it.spec.label} · ${it.spec.height.toLocaleString("vi-VN")} m`}
            y={it.spec.height + 16}
            size={Math.min(22, Math.max(6, it.spec.height * 0.045))}
          />
        </group>
      ))}
      <OrbitControls ref={controls} maxPolarAngle={Math.PI / 2.05} minDistance={10} maxDistance={2400} enableDamping />
    </>
  );
}
