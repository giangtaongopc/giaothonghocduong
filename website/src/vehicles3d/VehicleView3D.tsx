// Khung xem 3D một loại xe: dùng ĐÚNG mô hình xe lớn của chuyên đề Điểm mù (xe tải, xe bồn, xe buýt, xe giường nằm, container),
// xe máy Sa hình, xe đạp bóc tách; các xe còn lại dựng ở models.tsx. Bounds tự căn máy quay theo cỡ xe; xe xoay chậm.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Bounds, ContactShadows, Environment, Lightformer, OrbitControls, useBounds } from "@react-three/drei";
import { RigidVehicle, type RigidVehicleId } from "@/game/components/BigVehicles";
import { Truck } from "@/game/components/Truck";
import { BIG_VEHICLES } from "@/game/logic/bigVehicles";
import { ACTIVE, setHeavy } from "@/game/logic/heavy";
import { truckFromFront, TRUCK } from "@/game/logic/truck";
import { buildMotorbike } from "@/game/sahinh/bikeModel";
import { prefersReducedMotion } from "@/lib/webgl";
import type { RoadVehicleId } from "@/content/roadVehicles";
import { Ambulance, Bicycle, Cyclo, EBike, FireTruck, MilitaryTruck, PoliceMoto, Scooter, Sedan } from "./models";

const NORTH = Math.PI / 2;

function Rigid({ id }: { id: RigidVehicleId }) {
  const pose = useRef({ x: 0, y: BIG_VEHICLES[id].length / 2, theta: NORTH });
  return <RigidVehicle id={id} poseRef={pose} spin={!prefersReducedMotion()} />;
}

function Container() {
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const before = ACTIVE.id;
    setHeavy("container");
    setReady(true);
    return () => setHeavy(before);
  }, []);
  const state = useRef(truckFromFront({ x: 0, y: 0, theta: NORTH }));
  if (!ready) return null;
  state.current = truckFromFront({ x: 0, y: TRUCK.length / 2, theta: NORTH });
  return <Truck stateRef={state} />;
}

function Moto({ paint }: { paint: string }) {
  const rig = useMemo(() => buildMotorbike({ paint, rider: false, number: null, layer: 0 }), [paint]);
  useEffect(() => () => rig.dispose(), [rig]);
  return <primitive object={rig.root} />;
}

export function VehicleModel({ id }: { id: RoadVehicleId }) {
  switch (id) {
    case "xe-dap":
      return <Bicycle />;
    case "xe-dap-dien":
      return <EBike />;
    case "xich-lo":
      return <Cyclo />;
    case "xe-gan-may":
      return <Scooter color="#E9C46A" small />;
    case "xe-may-dien":
      return <Scooter color="#2A9D8F" electric />;
    case "xe-mo-to":
      return <Moto paint="#C62828" />;
    case "xe-csgt":
      return (
        <PoliceMoto>
          <Moto paint="#F2F2F2" />
        </PoliceMoto>
      );
    case "xe-con":
      return <Sedan color="#B8C1CC" />;
    case "xe-cong-an":
      return <Sedan color="#F4F5F6" police="xanh-do" />;
    case "xe-cuu-thuong":
      return <Ambulance />;
    case "xe-chua-chay":
      return <FireTruck />;
    case "xe-quan-su":
      return <MilitaryTruck />;
    case "xe-tai":
      return <Rigid id="xe-tai" />;
    case "xe-bon":
      return <Rigid id="xe-bon-xang-dau" />;
    case "xe-buyt":
      return <Rigid id="xe-buyt" />;
    case "xe-khach":
      return <Rigid id="xe-giuong-nam" />;
    case "xe-container":
      return <Container />;
  }
}

/** Căn lại máy quay sau khi xe đã vào đúng vị trí (xe lớn tự đặt vị trí ở khung hình đầu tiên). */
function Refit() {
  const api = useBounds();
  useEffect(() => {
    const t = setTimeout(() => api.refresh().clip().fit(), 250);
    return () => clearTimeout(t);
  }, [api]);
  return null;
}

export function VehicleStage3D({ id }: { id: RoadVehicleId }) {
  return (
    <>
      <ambientLight intensity={0.4} />
      <directionalLight position={[6, 10, 6]} intensity={1.4} />
      <directionalLight position={[-6, 4, -4]} intensity={0.4} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 8, 4]} scale={[14, 4, 1]} />
        <Lightformer form="rect" intensity={1.4} position={[-9, 3, 4]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
        <Lightformer form="rect" intensity={1.2} position={[9, 3, -3]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
      </Environment>
      <OrbitControls makeDefault enablePan={false} autoRotate={!prefersReducedMotion()} autoRotateSpeed={1.1} maxPolarAngle={Math.PI / 2 - 0.05} />
      <Bounds key={`bounds-${id}`} fit clip margin={1.25}>
        <VehicleModel id={id} />
        <Refit />
      </Bounds>
      {/* bóng tiếp đất chỉ vẽ ~1,5 giây đầu (vật đã đứng yên) – vẽ mỗi khung hình tốn gấp 3 lần sức máy, điện thoại khựng */}
      <ContactShadows key={`shadows-${id}`} frames={90} position={[0, 0.005, 0]} opacity={0.4} scale={30} blur={2.2} far={6} />
    </>
  );
}
