// XEM TRƯỚC 3D một giao diện xe (trang quản trị Giao diện xe): dùng ĐÚNG mô hình đang chạy trên web (Truck, RigidVehicle,
// Scooter, xe thi Sa hình, mô hình dòng xe nền), xoay 360° (kéo để xoay, lăn để phóng to). Màu / chữ đọc từ kho giao
// diện (useSkin) → trang quản trị đặt bản xem trước (setSkinPreview) là thấy ngay.
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { SafeCanvas, SceneLights } from "@/game/components/SafeCanvas";
import { Truck } from "@/game/components/Truck";
import { RigidVehicle, type RigidVehicleId } from "@/game/components/BigVehicles";
import { Scooter } from "@/game/components/Scooter";
import { makeLabelTexture } from "@/game/components/three-utils";
import { createModel, createStyledModel, type BikeStyle, type CarStyle, type ModelKey } from "@/game/drive/vehicleModels";
import { DetailedBikeBaker } from "@/game/drive/detailedBikes";
import { useDetailedBikesVersion } from "@/game/drive/detailedBikeStore";
import { ACTIVE, setHeavy, type HeavyId } from "@/game/logic/heavy";
import { BIG_VEHICLES } from "@/game/logic/bigVehicles";
import { truckFromFront, TRUCK } from "@/game/logic/truck";
import { buildMotorbike } from "@/game/sahinh/bikeModel";
import type { SkinId } from "@/game/skins/specs";
import { useSkin } from "@/game/skins/store";

const NORTH = Math.PI / 2;

/** Đặt máy quay nhìn chéo từ trên xuống, cách vật `dist` mét. */
function CameraAt({ dist, height }: { dist: number; height: number }) {
  const { camera } = useThree();
  useLayoutEffect(() => {
    camera.position.set(dist * 0.75, dist * 0.45 + height, dist * 0.75);
    camera.lookAt(0, height, 0);
  }, [camera, dist, height]);
  return null;
}

/** Xe lớn của màn chơi (container / xe tải 8,6 m): tạm chọn đúng loại xe, rời trang thì trả lại xe đang chọn. */
function HeavyPreview({ heavy }: { heavy: HeavyId }) {
  const [ready, setReady] = useState(false);
  useLayoutEffect(() => {
    const before = ACTIVE.id;
    setHeavy(heavy);
    setReady(true);
    return () => setHeavy(before);
  }, [heavy]);
  const state = useRef(truckFromFront({ x: 0, y: 0, theta: NORTH }));
  if (!ready) return null;
  state.current = truckFromFront({ x: 0, y: TRUCK.length / 2, theta: NORTH });
  return <Truck key={heavy} stateRef={state} />;
}

function RigidPreview({ id }: { id: RigidVehicleId }) {
  const pose = useRef({ x: 0, y: BIG_VEHICLES[id].length / 2, theta: NORTH });
  return <RigidVehicle id={id} poseRef={pose} />;
}

function MyBikePreview() {
  const skin = useSkin("xe-em");
  return <Scooter bodyColor={skin.colors.body} helmetColor={skin.colors.helmet} />;
}

function ExamBikePreview() {
  const skin = useSkin("xe-thi-a1");
  const rig = useMemo(() => buildMotorbike({ paint: skin.colors.paint, helmet: skin.colors.helmet, number: 1, layer: 0 }), [skin]);
  useEffect(() => () => rig.dispose(), [rig]);
  return <primitive object={rig.root} />;
}

/** Hai biển tên của trung tâm Sa hình (cổng chào chữ phát sáng, nhà điều hành). */
function CenterPreview() {
  const skin = useSkin("trung-tam-sa-hinh");
  const tex = useMemo(
    () => ({
      arch: makeLabelTexture(skin.texts.arch.text, { bg: skin.texts.arch.bg, fg: skin.texts.arch.fg, width: 2048, height: 200 }),
      building: makeLabelTexture(skin.texts.building.text, { bg: skin.texts.building.bg, fg: skin.texts.building.fg, width: 2048, height: 192 }),
    }),
    [skin],
  );
  useEffect(() => () => Object.values(tex).forEach((t) => t.dispose()), [tex]);
  return (
    <group>
      <mesh position={[0, 3.2, 0]}>
        <planeGeometry args={[10, 1]} />
        <meshBasicMaterial map={tex.arch} toneMapped={false} />
      </mesh>
      <mesh position={[0, 1.4, 0]}>
        <planeGeometry args={[10, 0.95]} />
        <meshLambertMaterial map={tex.building} />
      </mesh>
    </group>
  );
}

/** Dòng xe nền: một hàng xe, mỗi xe một màu trong bảng màu; ô tô / xe máy xen kẽ các kiểu đang tích (đúng mô hình vẽ bằng instancing). */
function FleetPreview({ id, model }: { id: SkinId; model: ModelKey }) {
  const skin = useSkin(id);
  const detailV = useDetailedBikesVersion();
  const styleSig = `${skin.styles.join(",")}|${detailV}`;
  const pairs = useMemo(
    () => (skin.styles.length > 0 ? skin.styles.map((st) => createStyledModel(st as CarStyle | BikeStyle)) : [createModel(model)]),
    [model, styleSig], // eslint-disable-line react-hooks/exhaustive-deps
  );
  useEffect(
    () => () => {
      for (const p of pairs) {
        p.paint.dispose();
        p.fixed.dispose();
      }
    },
    [pairs],
  );
  const pair = pairs[0];
  const fixedMat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), []);
  const paintMats = useMemo(() => skin.palette.map((c) => new THREE.MeshStandardMaterial({ vertexColors: true, color: c, roughness: 0.6 })), [skin]);
  useEffect(() => () => paintMats.forEach((m) => m.dispose()), [paintMats]);
  useEffect(() => () => fixedMat.dispose(), [fixedMat]);
  pair.paint.computeBoundingBox();
  const width = (pair.paint.boundingBox?.max.x ?? 1) - (pair.paint.boundingBox?.min.x ?? -1) + 1.2;
  const n = paintMats.length;
  return (
    <group>
      {model === "motorbike" && <DetailedBikeBaker styles={skin.styles} />}
      {paintMats.map((m, i) => (
        <group key={i} position={[(i - (n - 1) / 2) * width, 0, 0]}>
          <mesh geometry={pairs[i % pairs.length].paint} material={m} />
          <mesh geometry={pairs[i % pairs.length].fixed} material={fixedMat} />
        </group>
      ))}
    </group>
  );
}

const FLEET: Partial<Record<SkinId, ModelKey>> = {
  "dong-xe-may": "motorbike",
  "dong-o-to": "car",
  "dong-xe-buyt": "bus",
  "dong-xe-tai": "truck",
  "dong-xe-lon-dau": "container",
  "dong-xe-lon-thung": "trailer",
};

function Model({ id }: { id: SkinId }) {
  if (id === "container") return <HeavyPreview heavy="container" />;
  if (id === "xe-tai-man-choi") return <HeavyPreview heavy="xe-tai" />;
  if (id === "xe-tai" || id === "xe-tron-be-tong" || id === "xe-bon-xang-dau" || id === "xe-buyt" || id === "xe-giuong-nam") return <RigidPreview id={id} />;
  if (id === "xe-em") return <MyBikePreview />;
  if (id === "xe-thi-a1") return <ExamBikePreview />;
  if (id === "trung-tam-sa-hinh") return <CenterPreview />;
  const k = FLEET[id];
  return k ? <FleetPreview id={id} model={k} /> : null;
}

/** Khoảng cách máy quay theo cỡ vật. */
function frame(id: SkinId): { dist: number; height: number } {
  if (id === "xe-em" || id === "xe-thi-a1") return { dist: 4.5, height: 0.9 };
  if (id === "dong-xe-may") return { dist: 9, height: 0.8 };
  if (id === "trung-tam-sa-hinh") return { dist: 10, height: 2.2 };
  if (id.startsWith("dong-")) return { dist: 22, height: 1.2 };
  return { dist: 17, height: 1.6 };
}

export function SkinPreview({ id }: { id: SkinId }) {
  const f = frame(id);
  return (
    <SafeCanvas
      className="h-[420px] w-full overflow-hidden rounded-2xl bg-[#CFE8F5]"
      label={`Xem trước 3D: ${id}`}
      allowShadows={false}
      fallback={<p className="p-4 text-muted">Máy này không vẽ được hình 3D – vẫn sửa và lưu được, xem kết quả trên máy khác.</p>}
    >
      <color attach="background" args={["#CFE8F5"]} />
      <SceneLights target={[0, 0, 0]} />
      <hemisphereLight args={["#FFFFFF", "#7A8C6A", 0.6]} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.01, 0]}>
        <circleGeometry args={[40, 48]} />
        <meshStandardMaterial color="#9AA3B2" />
      </mesh>
      <CameraAt dist={f.dist} height={f.height} />
      <Model key={id} id={id} />
      <OrbitControls target={[0, f.height, 0]} autoRotate autoRotateSpeed={1.2} enablePan={false} minDistance={2} maxDistance={60} maxPolarAngle={Math.PI / 2 - 0.05} />
    </SafeCanvas>
  );
}
