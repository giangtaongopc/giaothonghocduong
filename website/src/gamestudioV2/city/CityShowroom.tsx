import { Suspense, useEffect, useMemo } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import { CITY_BUILDINGS, WALL_PALETTE } from "./buildingLibrary";
import { CityBuildings, type BuildingInstance } from "./CityBuildings";

/**
 * Phòng xem thư viện nhà (?xem=nha): 24 mẫu xếp thành dãy phố, mỗi mẫu 3 căn 3 màu tường khác nhau
 * (kiểm tra tô màu theo mặt nạ + vẽ hàng loạt). Kéo để xoay, lăn chuột / chụm ngón để phóng to.
 */
export function CityShowroom() {
  const camera = useThree((st) => st.camera);
  useEffect(() => {
    camera.position.set(-25, 48, 120);
    camera.far = 600;
    camera.updateProjectionMatrix();
  }, [camera]);
  const items = useMemo(() => {
    const out: BuildingInstance[] = [];
    const perRow = 8;
    let x = 0;
    let row = 0;
    CITY_BUILDINGS.models.forEach((m, i) => {
      if (i > 0 && i % perRow === 0) {
        row += 1;
        x = 0;
      }
      for (let k = 0; k < 3; k++)
        out.push({
          model: m.name,
          x: x + m.width / 2,
          z: row * 40 + k * 10,
          rotY: 0,
          sx: 1,
          sz: 1,
          color: WALL_PALETTE[(i * 3 + k) % WALL_PALETTE.length],
        });
      x += m.width + 3;
    });
    return out;
  }, []);
  return (
    <>
      <color attach="background" args={["#CFE6F3"]} />
      <hemisphereLight args={["#DCEBFF", "#C9B48E", 0.9]} />
      <directionalLight
        position={[40, 60, 80]}
        intensity={2.6}
        color="#FFF1DC"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-90}
        shadow-camera-right={90}
        shadow-camera-top={90}
        shadow-camera-bottom={-90}
      />
      <mesh rotation-x={-Math.PI / 2} position={[45, -0.01, 45]} receiveShadow>
        <planeGeometry args={[220, 200]} />
        <meshStandardMaterial color="#D9D4CA" roughness={0.95} />
      </mesh>
      <Suspense fallback={null}>
        <CityBuildings items={items} />
      </Suspense>
      <OrbitControls target={[45, 4, 45]} maxPolarAngle={Math.PI / 2.1} minDistance={8} maxDistance={220} />
    </>
  );
}
