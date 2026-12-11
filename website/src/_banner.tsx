// Trang dựng BANNER (không đưa lên web): cảnh 3D đúng luật bằng engine của dự án + chữ tiếng Việt bằng HTML.
// Xe tải đi đúng làn bên phải chiều Bắc, dừng chờ sau vạch, bật xi nhan phải; 4 vùng mù theo số đo xe tải (bigVehicles.ts);
// xe đạp điện dừng ở vạch, ngoài mọi vùng mù (storySteps.test.ts kiểm cho cả 6 loại xe).
import { createRoot } from "react-dom/client";
import { useRef } from "react";
import { Canvas, useThree } from "@react-three/fiber";
import { useEffect } from "react";
import "./styles/index.css";
import { World, type LightState } from "@/game/components/World";
import { RigidVehicle } from "@/game/components/BigVehicles";
import { Scooter } from "@/game/components/Scooter";
import { ZoneMeshes, useZoneFade, useZoneMaterials } from "@/game/components/BlindZoneMeshes";
import { SceneLights } from "@/game/components/SafeCanvas";
import { headingToRotY } from "@/game/components/three-utils";
import { BIG_VEHICLES } from "@/game/logic/bigVehicles";
import { toWorld } from "@/game/logic/geometry";
import { FRONT_BIKE, STORY_FRONT } from "@/pages/Topic/storySteps";

const v = BIG_VEHICLES["xe-tai"];
const bike = toWorld({ u: FRONT_BIKE.u, v: FRONT_BIKE.v }, STORY_FRONT);

function Cam() {
  const { camera } = useThree();
  const q = new URLSearchParams(location.search);
  useEffect(() => {
    // nhìn chéo từ phía sau bên trái, cao – thấy rõ xe tải, 4 vùng mù và xe đạp điện ở vạch
    const cx = Number(q.get("cx") ?? -16);
    const cy = Number(q.get("cy") ?? 26);
    const cz = -STORY_FRONT.y + Number(q.get("cz") ?? 24);
    camera.position.set(cx, cy, cz);
    camera.lookAt(Number(q.get("lx") ?? 4), 0, -STORY_FRONT.y + Number(q.get("lz") ?? 1));
  }, [camera]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

function Scene() {
  const light = useRef<LightState>("red");
  const pose = useRef(STORY_FRONT);
  const mats = useZoneMaterials();
  useZoneFade(mats, () => 1, false);
  return (
    <>
      <color attach="background" args={["#CFE8F5"]} />
      <SceneLights target={[STORY_FRONT.x, 0, -STORY_FRONT.y + 5]} />
      <Cam />
      <World lightRef={light} />
      <RigidVehicle id="xe-tai" poseRef={pose} signal="right" spin={false}>
        <ZoneMeshes polygons={v.zones} mats={mats} />
      </RigidVehicle>
      <Scooter position={[bike.x, 0, -bike.y]} rotationY={headingToRotY(STORY_FRONT.theta)} />
    </>
  );
}

const QS = new URLSearchParams(location.search);
const BW = Number(QS.get("w") ?? 1920);
const BH = Number(QS.get("h") ?? 640);
/** chữ co theo chiều cao banner (thiết kế gốc cao 640) */
const k = BH / 640;
const px = (n: number) => Math.round(n * k);

function Banner() {
  if (QS.get("bare"))
    return (
      <div style={{ width: BW, height: BH }}>
        <Canvas shadows dpr={1} camera={{ fov: 32, near: 0.5, far: 600 }} gl={{ preserveDrawingBuffer: true }}>
          <Scene />
        </Canvas>
      </div>
    );
  return (
    <div style={{ width: BW, height: BH, position: "relative", overflow: "hidden", fontFamily: "'Be Vietnam Pro', sans-serif", zoom: 1 }}>
      <div style={{ position: "absolute", left: px(720), top: 0, right: 0, bottom: 0 }}>
        <Canvas shadows dpr={Number(new URLSearchParams(location.search).get("dpr") ?? 2)} camera={{ fov: 32, near: 0.5, far: 600 }} gl={{ preserveDrawingBuffer: true }}>
          <Scene />
        </Canvas>
      </div>
      {/* dải chuyển màu nối phần chữ với cảnh */}
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 0, width: px(1000), background: "linear-gradient(90deg,#FFFDF5 0%,#FFFDF5 76%,rgba(255,253,245,0) 100%)" }} />
      <div style={{ position: "absolute", left: px(80), top: px(70), width: px(720), color: "#1F2A44" }}>
        <p style={{ display: "flex", alignItems: "center", gap: px(18), fontWeight: 800, letterSpacing: 2, fontSize: px(24), margin: 0 }}>
          <img src="/_banner-logo.png" alt="" style={{ width: px(92), height: px(92), borderRadius: "50%", background: "#fff", boxShadow: "0 4px 14px rgba(31,42,68,.18)" }} />
          GIAOTHONGHOCDUONG.COM
        </p>
        <h1 style={{ fontWeight: 900, fontSize: px(92), lineHeight: 1.05, margin: `${px(14)}px 0 ${px(18)}px` }}>Giao Thông Học Đường</h1>
        <p style={{ fontSize: px(28), lineHeight: 1.35, margin: 0, fontWeight: 600 }}>Học luật giao thông bằng game 3D – hiểu điểm mù xe lớn, đi học an toàn mỗi ngày</p>
        <ul style={{ listStyle: "none", padding: 0, margin: `${px(26)}px 0 0`, fontSize: px(27), lineHeight: 1.6, fontWeight: 600 }}>
          <li>🚦 Tình huống trên đường đến trường</li>
          <li>🛵 Thi sa hình A1 mô phỏng</li>
          <li>🏆 Bảng xếp hạng &amp; huy hiệu thành tích</li>
        </ul>

      </div>
      {/* chú thích vùng mù trong cảnh */}
      <div style={{ position: "absolute", right: px(36), bottom: px(54), background: "rgba(31,42,68,.88)", color: "#fff", borderRadius: px(16), padding: `${px(12)}px ${px(18)}px`, fontSize: px(20), fontWeight: 700 }}>
        <span style={{ display: "inline-block", width: 16, height: 16, background: "#E5383B", borderRadius: 4, marginRight: 8, verticalAlign: -2 }} />
        Vùng đỏ: điểm mù của xe tải – tài xế không nhìn thấy
      </div>
      <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: px(22), background: `repeating-linear-gradient(135deg,#FFC20E 0 ${px(26)}px,#1F2A44 ${px(26)}px ${px(52)}px)` }} />
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<Banner />);
