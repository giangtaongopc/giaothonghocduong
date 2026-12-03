import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitImpl } from "three-stdlib";
import { mapBounds, type P2 } from "../world/mapData";
import { CityHallTower, CityStatic, Fountain, SkyDome, useNguyenHueMap } from "../environment/NguyenHueScene";
import { landmarkPlacements } from "./landmarks";

/**
 * Trang xem thành phố GĐ2 (?xem=thanhpho): khu phố đi bộ Nguyễn Huệ → trường THPT chuyên Trần Đại Nghĩa dựng bằng bộ sinh thế giới
 * (mạng đường + mặt bằng nhà thật OSM/Overture, đồ hoạ tự dựng). Camera bay tự do; ô gần vẽ nhà chi tiết, ô xa vẽ khối.
 */
function Pin({ at, label, color }: { at: P2; label: string; color: string }) {
  return (
    <group position={[at[0], 0, at[1]]}>
      <mesh position={[0, 18, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 36, 8]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <mesh position={[0, 37, 0]}>
        <sphereGeometry args={[2.2, 16, 12]} />
        <meshBasicMaterial color={color} />
      </mesh>
      <Label text={label} y={44} />
    </group>
  );
}

/** Nhãn chữ vẽ lên canvas → sprite (không tạo React root phụ như <Html>). */
export function Label({ text, y, size = 7 }: { text: string; y: number; size?: number }) {
  const tex = useMemo(() => {
    const c = document.createElement("canvas");
    const ctx = c.getContext("2d")!;
    const font = "bold 44px system-ui, 'Segoe UI', sans-serif";
    ctx.font = font;
    const w = Math.ceil(ctx.measureText(text).width) + 48;
    c.width = w;
    c.height = 76;
    ctx.font = font;
    ctx.fillStyle = "rgba(255,255,255,0.93)";
    ctx.beginPath();
    ctx.roundRect(0, 0, w, 76, 22);
    ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 24, 40);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [text]);
  useEffect(() => () => tex.dispose(), [tex]);
  const aspect = tex.image.width / tex.image.height;
  return (
    <sprite position={[0, y, 0]} scale={[size * aspect, size, 1]}>
      <spriteMaterial map={tex} depthTest={false} transparent />
    </sprite>
  );
}

/** Mặt trời đổ bóng bám theo điểm nhìn của camera (bóng chỉ cần quanh vùng đang xem). */
function FollowSun({ target }: { target: React.RefObject<OrbitImpl | null> }) {
  const sun = useRef<THREE.DirectionalLight>(null);
  const tgt = useMemo(() => new THREE.Object3D(), []);
  useFrame(() => {
    const t = target.current?.target;
    if (!t || !sun.current) return;
    tgt.position.set(t.x, 0, t.z);
    sun.current.position.set(t.x + 60, 120, t.z + 45);
  });
  return (
    <>
      <primitive object={tgt} />
      <directionalLight
        ref={sun}
        target={tgt}
        castShadow
        color="#FFF1DC"
        intensity={2.6}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-120}
        shadow-camera-right={120}
        shadow-camera-top={120}
        shadow-camera-bottom={-120}
        shadow-camera-far={400}
        shadow-bias={-0.0006}
        shadow-normalBias={0.05}
      />
    </>
  );
}

export function CityPreview() {
  const map = useNguyenHueMap();
  const camera = useThree((s) => s.camera);
  const controls = useRef<OrbitImpl | null>(null);
  const view = useMemo(() => (map ? mapBounds(map) : null), [map]);
  const school = (map as unknown as { frame?: { schoolLocal?: P2 } } | null)?.frame?.schoolLocal ?? null;
  // ?diem=truong (khu trường) hoặc ?diem=x,z (toạ độ bản đồ) – để duyệt từng khu
  const diem = typeof window !== "undefined" ? new URLSearchParams(window.location.search).get("diem") : null;
  const xy = diem && /^-?\d+(\.\d+)?,-?\d+(\.\d+)?$/.test(diem) ? diem.split(",").map(Number) : null;
  const atSchool = diem === "truong";
  const landmarks = useMemo(() => (map ? landmarkPlacements(map.buildings) : []), [map]);
  const lm = landmarks.find((l) => l.spec.key === diem);
  const target: [number, number, number] = lm ? [lm.x, Math.min(lm.height * 0.35, 80), lm.z] : xy ? [xy[0], 0, xy[1]] : atSchool ? [205, 0, 540] : [90, 0, 330];
  useEffect(() => {
    // ?diem=opera|postoffice|cathedral|bitexco|museum: bay tới toà biểu tượng (camera nhìn vào mặt tiền)
    if (lm) {
      const r = Math.max(lm.w, lm.d, lm.height * 0.8) * 1.5;
      const fx = Math.sin(lm.rotY);
      const fz = Math.cos(lm.rotY);
      camera.position.set(lm.x + fx * r + fz * r * 0.45, Math.min(lm.height * 0.45, 160) + r * 0.3, lm.z + fz * r - fx * r * 0.45);
    } else if (xy) camera.position.set(xy[0] - 45, 40, xy[1] - 60);
    else if (atSchool) camera.position.set(150, 75, 450);
    else camera.position.set(-150, 230, 120);
    camera.far = 1600;
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- chỉ đặt camera một lần khi mở trang (và khi bản đồ vừa tải xong cho ?diem=toà)
  }, [camera, !!lm]);
  return (
    <>
      <SkyDome />
      <fog attach="fog" args={["#DCEBF3", 260, 900]} />
      <hemisphereLight args={["#DCEBFF", "#C9B48E", 0.9]} />
      <FollowSun target={controls} />
      {map && view && <CityStatic map={map} view={view} detailRadius={230} />}
      {map && <CityHallTower map={map} />}
      {map && <Fountain map={map} />}
      <Pin at={[1.5, 120]} label="Phố đi bộ Nguyễn Huệ" color="#E8613C" />
      {landmarks.map((l) => (
        <group key={l.spec.key} position={[l.x, 0, l.z]}>
          <Label text={l.spec.label} y={l.height + 8} size={l.height > 100 ? 12 : 7} />
        </group>
      ))}
      {school && <Pin at={school} label="Trường THPT chuyên Trần Đại Nghĩa (vị trí)" color="#2F6FE4" />}
      <OrbitControls ref={controls} target={target} maxPolarAngle={Math.PI / 2.15} minDistance={15} maxDistance={900} enableDamping />
    </>
  );
}
