// XE TRONG CẢNH DỰNG TÌNH HUỐNG (Thuật toán E): dùng ĐÚNG bộ mô hình chi tiết của web – xe hai bánh vẽ lại (xe đạp, xe đạp
// điện, xe gắn máy, xe máy điện) có HỌC SINH ngồi lái, ô tô / xe ưu tiên của "Nhận biết các loại xe", xe lớn của chuyên đề
// Điểm mù. Luật 36 Điều 59 khoản 1: đủ 16 tuổi được lái xe gắn máy (học sinh), đủ 18 tuổi mới được cấp bằng A1 → mô tô do
// người lớn lái (áo khác, không đeo cặp).
import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import type { VehicleKind } from "../../supabase/functions/_shared/algo/yield/scene.ts";
import { RigidVehicle, type RigidVehicleId } from "@/game/components/BigVehicles";
import { Truck } from "@/game/components/Truck";
import { RiderBody } from "@/game/components/RiderModel";
import { BIG_VEHICLES } from "@/game/logic/bigVehicles";
import { ACTIVE, setHeavy } from "@/game/logic/heavy";
import { truckFromFront } from "@/game/logic/truck";
import type { Pose } from "@/game/logic/geometry";
import { CityBike } from "@/vehicles3d/bicycles";
import { EBikeScooter } from "@/vehicles3d/ebikeScooter";
import { EScooter } from "@/vehicles3d/eScooter";
import { Moped } from "@/vehicles3d/moped";
import { Ambulance, Cyclo, FireTruck, MilitaryTruck, Sedan } from "@/vehicles3d/models";

/** Xe lớn vẽ bằng mô hình Điểm mù (đặt theo cản trước). */
export const RIGID_OF: Partial<Record<VehicleKind, RigidVehicleId>> = {
  "xe-tai": "xe-tai",
  "xe-bon": "xe-bon-xang-dau",
  "xe-khach": "xe-giuong-nam",
  "xe-buyt": "xe-buyt",
};
/** Xe hai bánh / xe nhỏ: thân ngắn, đi làn sát lề. */
export const SMALL_KINDS: readonly VehicleKind[] = ["mo-to", "xe-gan-may", "xe-may-dien", "xe-dap", "xe-dap-dien", "xich-lo"];

/** Chiều dài xe (m) – xếp hàng chờ, bóng, máy quay. */
export function lengthOf(kind: VehicleKind): number {
  const rigid = RIGID_OF[kind];
  if (rigid) return BIG_VEHICLES[rigid].length;
  if (kind === "xe-container") return BIG_VEHICLES.container.length;
  if (kind === "xich-lo") return 2.6;
  if (SMALL_KINDS.includes(kind)) return 1.9;
  if (kind === "xe-chua-chay") return 7.8;
  if (kind === "xe-quan-su") return 7.2;
  if (kind === "xe-cuu-thuong") return 5.4;
  return 4.6;
}

/** Áo người lớn (lái mô tô). Mũ cùng màu xe cho dễ nhận xe nào của ai. */
const ADULT_SHIRT = "#3D5A80";

/** Dời mô hình để TÂM khung bao nằm ở gốc (mô hình mỗi bộ đặt gốc một kiểu). Chạy một lần sau khi dựng. */
function Centered({ children }: { children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useLayoutEffect(() => {
    const g = ref.current;
    if (!g) return;
    g.position.set(0, 0, 0);
    g.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(g);
    if (box.isEmpty()) return;
    const inv = new THREE.Matrix4().copy(g.parent!.matrixWorld).invert();
    const c = box.getCenter(new THREE.Vector3()).applyMatrix4(inv);
    g.position.set(-c.x, 0, -c.z);
  }, []);
  return <group ref={ref}>{children}</group>;
}

/** Xe con / xe ưu tiên / xe hai bánh: X về trước, tâm xe ở gốc. */
/** `noRider`: góc nhìn thứ nhất – mắt bạn ở chỗ đầu người lái, không vẽ người. */
function SmallBody({ kind, color, noRider }: { kind: VehicleKind; color: string; noRider?: boolean }) {
  switch (kind) {
    case "xe-dap":
      return (
        <>
          <CityBike accent={color} />
          {!noRider && <RiderBody ride="xe-dap" helmetColor={color} simpleHelmet />}
        </>
      );
    case "xe-dap-dien":
      return (
        <>
          <EBikeScooter color={color} />
          {!noRider && <RiderBody ride="xe-dap-dien" helmetColor={color} simpleHelmet />}
        </>
      );
    case "xe-gan-may":
      return (
        <>
          <Moped color={color} />
          {!noRider && <RiderBody ride="xe-may" helmetColor={color} simpleHelmet />}
        </>
      );
    case "xe-may-dien":
      return (
        <>
          <EScooter color={color} />
          {!noRider && <RiderBody ride="xe-may" helmetColor={color} simpleHelmet />}
        </>
      );
    case "mo-to":
      return (
        <>
          <Moped color={color} />
          {!noRider && <RiderBody ride="xe-may" helmetColor={color} simpleHelmet bag={false} shirt={ADULT_SHIRT} />}
        </>
      );
    case "xich-lo":
      return <Cyclo />;
    case "xe-cong-an":
      return <Sedan color="#F4F5F6" police="xanh-do" />;
    case "xe-cuu-thuong":
      return <Ambulance />;
    case "xe-chua-chay":
      return <FireTruck />;
    case "xe-quan-su":
      return <MilitaryTruck />;
    default:
      return <Sedan color={color} />;
  }
}

/** Container: dùng xe đầu kéo + sơ mi rơ moóc của chuyên đề Điểm mù (đặt loại xe lớn đang dùng khi dựng cảnh). */
function ContainerAt({ front }: { front: Pose }) {
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const before = ACTIVE.id;
    setHeavy("container");
    setReady(true);
    return () => setHeavy(before);
  }, []);
  const state = useRef(truckFromFront(front));
  state.current = truckFromFront(front);
  return ready ? <Truck stateRef={state} /> : null;
}

/**
 * Một xe trong cảnh. `front`: cản trước (toạ độ bản đồ, x Đông – y Bắc), `heading`: hướng đi (rad), `center`: tâm thân xe.
 */
export function SceneVehicle({
  kind,
  color,
  front,
  center,
  heading,
  noRider,
}: {
  kind: VehicleKind;
  color: string;
  front: { x: number; y: number };
  center: { x: number; y: number };
  heading: number;
  noRider?: boolean;
}) {
  const poseRef = useRef<Pose>({ x: front.x, y: front.y, theta: heading });
  poseRef.current = { x: front.x, y: front.y, theta: heading };
  const rigid = RIGID_OF[kind];
  if (rigid) return <RigidVehicle id={rigid} poseRef={poseRef} signal="none" spin={false} />;
  if (kind === "xe-container") return <ContainerAt front={poseRef.current} />;
  return (
    <group position={[center.x, 0, -center.y]} rotation={[0, heading, 0]}>
      <Centered>
        <SmallBody kind={kind} color={color} noRider={noRider} />
      </Centered>
    </group>
  );
}
