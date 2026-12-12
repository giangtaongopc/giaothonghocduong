// Trang ẩn xem thử mô hình xe mới (không có trong menu, không lập chỉ mục). ?xe=the-thao|thong-thuong|may-dien|gan-may. /xem-mau-xe?goc=34|ngang|truoc|sau|tren|dong-ho|den|den-hau|khoa&mau=tim&yen=mo
// Góc cố định để chụp ảnh so với xe thật; không có ?goc thì kéo xoay tự do.
import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import { Canvas, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import { EBikeScooter, EBIKE_COLORS } from "@/vehicles3d/ebikeScooter";
import { CityBike, SportBike, SPORT_COLORS } from "@/vehicles3d/bicycles";
import { EScooter, ESCOOTER_COLORS } from "@/vehicles3d/eScooter";
import { Moped, MOPED_COLORS, MopedLightsContext, type MopedTurn } from "@/vehicles3d/moped";
import { ExplodeModel, ExplodeStage } from "@/explode/kit";
import { VEHICLES } from "@/explode/vehicles";
import { DetailedBikeBaker } from "@/game/drive/detailedBikes";
import { useDetailedBikesVersion } from "@/game/drive/detailedBikeStore";
import { createHull, createStyledModel, type BikeStyle } from "@/game/drive/vehicleModels";

const VIEWS: Record<string, [number, number, number]> = {
  "34": [1.9, 1.15, 1.75],
  ngang: [0, 0.6, 2.9],
  truoc: [2.9, 0.75, 0],
  sau: [-2.0, 1.15, 1.5],
  "34-trai": [1.7, 1.1, -1.9],
  "dong-ho": [-0.25, 1.45, 0.0],
  den: [1.5, 0.85, 0.7],
  "den-hau": [-1.55, 0.75, 0.55],
  khoa: [-0.2, 1.0, -0.25],
  tren: [0.01, 3.2, 0.01],
  "ben-trai": [0, 0.6, -2.9],
  "dum-sau": [-0.25, 0.5, -0.85],
  "sau-phai": [-0.9, 0.55, 1.1],
  "may-trai": [0.1, 0.45, -1.1],
  "tren-sau": [-1.0, 1.55, 0.55],
  guong: [0.3, 1.2, 1.0],
};

function Cam({ goc, k = 1 }: { goc: string | null; k?: number }) {
  const { camera } = useThree();
  useEffect(() => {
    const p = VIEWS[goc ?? "34"] ?? VIEWS["34"];
    camera.position.set(p[0] * k, p[1] * k, p[2] * k);
    const look: Record<string, [number, number, number]> = {
      "dong-ho": [0.3, 1.0, 0],
      den: [0.55, 0.65, 0],
      "den-hau": [-0.8, 0.58, 0],
      khoa: [0.28, 0.7, 0],
      "dum-sau": [-0.48, 0.3, 0],
      "sau-phai": [-0.4, 0.3, 0],
      "may-trai": [-0.1, 0.3, 0],
      "tren-sau": [-0.3, 0.62, 0],
      guong: [0.22, 1.08, 0],
    };
    camera.lookAt(...(look[goc ?? ""] ?? [0, 0.55, 0]));
  }, [camera, goc, k]);
  return null;
}

/** ?goc=anh: máy ảnh song song nhìn bên trái xe, cùng khung với ảnh nhìn ngang 2048×1366 dùng làm mẫu xe số
 *  (tâm bánh trước ở điểm ảnh 452,936; 853,8 điểm ảnh/m – khoảng cách hai trục 1,224 m) để chồng ảnh so dáng. */
function PhotoCam() {
  const W = 2048 / 853.8 / 2;
  const H = 1366 / 853.8 / 2;
  const cx = 0.612 - (1024 - 452) / 853.8;
  const cy = 0.279 + (936 - 683) / 853.8;
  const set = useThree((st) => st.set);
  useEffect(() => {
    const cam = new THREE.OrthographicCamera(-W, W, H, -H, 0.1, 20);
    cam.position.set(cx, cy, -5);
    cam.lookAt(cx, cy, 0);
    cam.updateProjectionMatrix();
    set({ camera: cam });
  }, [set, W, H, cx, cy]);
  return null;
}

export default function VehiclePreview() {
  const [q] = useSearchParams();
  const goc = q.get("goc");
  const mau = q.get("mau") as keyof typeof EBIKE_COLORS | null;
  useEffect(() => {
    const m = document.createElement("meta");
    m.name = "robots";
    m.content = "noindex";
    document.head.appendChild(m);
    return () => m.remove();
  }, []);
  if (q.get("xe") === "dong-xe-may") return <FleetDev goc={goc} />;
  const boc = q.get("boc");
  if (boc !== null)
    return (
      <MopedLightsContext.Provider value={{ head: q.get("den") === "1", turn: (q.get("xinhan") as MopedTurn) ?? null }}>
        <ExplodePreview boc={boc} xe={q.get("xe")} chon={q.get("chon")} dem={q.get("dem") === "1"} />
      </MopedLightsContext.Provider>
    );
  return (
    <div style={{ position: "fixed", inset: 0, background: "#F4F5F7", zIndex: 60 }}>
      <Canvas
        camera={{ fov: 32, position: VIEWS["34"] }}
        dpr={[1, 2]}
        gl={{ antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }}
        aria-label="Mô hình 3D xe đạp điện"
      >
        <color attach="background" args={["#F4F5F7"]} />
        <ambientLight intensity={0.45} />
        <directionalLight position={[4, 6, 4]} intensity={1.4} />
        <directionalLight position={[-4, 3, -3]} intensity={0.5} />
        <Environment resolution={256} frames={1}>
          <Lightformer form="rect" intensity={3} position={[0, 6, 3]} scale={[10, 3, 1]} />
          <Lightformer form="rect" intensity={1.5} position={[-6, 2, 3]} rotation-y={Math.PI / 2} scale={[8, 3, 1]} />
          <Lightformer form="rect" intensity={1.3} position={[6, 2, -2]} rotation-y={-Math.PI / 2} scale={[8, 3, 1]} />
        </Environment>
        <MopedLightsContext.Provider value={{ head: q.get("den") === "1", turn: (q.get("xinhan") as MopedTurn) ?? null }}>
          {q.get("xe") === "the-thao" ? (
            <SportBike accent={q.get("mau") === "do" ? SPORT_COLORS.do : SPORT_COLORS.xanh} />
          ) : q.get("xe") === "thong-thuong" ? (
            <CityBike />
          ) : q.get("xe") === "gan-may" ? (
            <Moped color={MOPED_COLORS[(q.get("mau") as keyof typeof MOPED_COLORS) ?? "xanh"] ?? MOPED_COLORS.xanh} seatOpen={q.get("yen") === "mo"} />
          ) : q.get("xe") === "may-dien" ? (
            <EScooter color={ESCOOTER_COLORS[(q.get("mau") as keyof typeof ESCOOTER_COLORS) ?? "do"] ?? ESCOOTER_COLORS.do} seatOpen={q.get("yen") === "mo"} />
          ) : (
            <EBikeScooter color={(mau && EBIKE_COLORS[mau]) || EBIKE_COLORS.tim} seatOpen={q.get("yen") === "mo"} />
          )}
        </MopedLightsContext.Provider>
        <ContactShadows position={[0, 0.002, 0]} opacity={0.45} scale={4} blur={2} far={1.5} frames={60} />
        {goc === "anh" ? (
          <PhotoCam />
        ) : goc ? (
          <Cam goc={goc} k={q.get("xe") === "may-dien" || q.get("xe") === "gan-may" ? 1.2 : 1} />
        ) : (
          <OrbitControls makeDefault target={[0, 0.55, 0]} enablePan={false} />
        )}
      </Canvas>
    </div>
  );
}

/** Khung bóc tách như trang Cấu tạo xe. ?boc=0 nguyên chiếc, ?boc=1 bóc sẵn, ?boc=2 nguyên chiếc rồi 2 giây sau bóc (như bấm nút). */
function ExplodePreview({ boc, xe, chon, dem }: { boc: string; xe: string | null; chon: string | null; dem: boolean }) {
  const v = VEHICLES.find((x) => x.id === (xe ?? "xe-dap-dien"))!;
  const [open, setOpen] = useState(boc === "1");
  useEffect(() => {
    if (boc !== "2") return;
    const t = setTimeout(() => setOpen(true), 2000);
    return () => clearTimeout(t);
  }, [boc]);
  return (
    <div style={{ position: "fixed", inset: 0, background: "#FFF8E7", zIndex: 60 }}>
      <Canvas gl={{ preserveDrawingBuffer: true }}>
        <ExplodeStage
          camera={boc === "1" && v.explodedCamera ? v.explodedCamera : v.camera}
          target={v.target}
          exploded={open}
          explodedCamera={v.explodedCamera}
          realistic={v.realistic}
          night={dem}
        >
          <ExplodeModel parts={v.parts} exploded={open} picked={chon} onPick={() => {}} />
        </ExplodeStage>
      </Canvas>
    </div>
  );
}

const FLEET_STYLES: BikeStyle[] = ["tay-ga", "xe-so", "xe-dap-dien"];
const FLEET_COLORS = ["#E63946", "#1D3557", "#F1FAEE", "#457B9D", "#2A9D8F", "#E9C46A"];

/** Dòng xe máy nền (mô hình chi tiết đã nướng, vẽ đúng cách TrafficView: sơn theo màu từng xe + phần cố định + viền). ?xe=dong-xe-may */
function FleetDev({ goc }: { goc: string | null }) {
  const v = useDetailedBikesVersion();
  const models = FLEET_STYLES.map((st) => ({ pair: createStyledModel(st), hull: createHull(st) }));
  void v;
  const ink = new THREE.MeshBasicMaterial({ color: "#1B2233", side: THREE.BackSide });
  return (
    <div style={{ position: "fixed", inset: 0, background: "#F4F5F7", zIndex: 60 }}>
      <Canvas
        camera={{ fov: 32, position: goc === "tren" ? [0.01, 9, 0.01] : goc === "ngang" ? [9, 1.1, 0.6] : [5.5, 2.6, 6] }}
        dpr={[1, 2]}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        <color attach="background" args={["#F4F5F7"]} />
        <ambientLight intensity={0.9} />
        <directionalLight position={[4, 6, 4]} intensity={1.6} />
        <DetailedBikeBaker styles={FLEET_STYLES} />
        {models.map((m, i) =>
          [0, 1].map((k) => (
            <group key={i + "-" + k} position={[(i - 1) * 1.6, 0, (k - 0.5) * 2.6 - 0.9]}>
              <mesh geometry={m.pair.paint}>
                <meshLambertMaterial vertexColors color={FLEET_COLORS[(i * 2 + k) % FLEET_COLORS.length]} />
              </mesh>
              <mesh geometry={m.pair.fixed}>
                <meshLambertMaterial vertexColors />
              </mesh>
              <mesh geometry={m.hull} material={ink} />
            </group>
          )),
        )}
        <OrbitControls makeDefault target={[0, 0.6, 0]} />
      </Canvas>
    </div>
  );
}
