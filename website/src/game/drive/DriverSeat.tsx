// "Nhìn từ ghế tài xế": camera đặt đúng mắt tài xế trong cabin xe container (theo tư thế xe lúc đó – cả khi xe đang
// chạy, đang rẽ). Lòng cabin che phần dưới kính chắn gió (vì sao bạn sát mũi xe bị khuất), 3 gương vẽ bằng camera phụ
// như chế độ lái xe. Hình học lấy từ truckCabin.ts – cùng dữ liệu với phép tính "tài xế có thấy bạn" (driverView.ts).
// Dùng ở màn "Đặt đúng vị trí" (nút "Ghế tài xế") và màn "Ngồi ghế tài xế" (người chơi tự nhìn quanh, phóng to gương).

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { useFBO } from "@react-three/drei";
import * as THREE from "three";
import { cabinGeometry, CLUSTER_TILT, clusterPos, WHEEL_TILT, wheelCenter, wheelGeometry } from "./cabinModel";
import { LAYER_MIRROR_ONLY } from "./layers";
import { flipHorizontally, makeMirrorCamera, mirrorAspect, mirrorFrame } from "./mirrorRig";
import { renderMirrors, type MirrorView } from "./rigShared";
import { cabinFov, fullCanvasFov, TRUCK_CABIN } from "./truckCabin";
import { headingToRotY } from "../components/three-utils";
import { tractorFrame, type TruckState } from "../logic/truck";

/** Lớp chỉ camera chính thấy: lòng cabin, mặt gương (camera gương không được thấy chính chúng). */
export const LAYER_CAB_INSIDE = 4;
/** Ảnh gương mặc định (px theo cạnh dài) – nhỏ cho nhẹ, gương trên màn hình cũng nhỏ. */
const MIRROR_RES = 320;
/** Góc nhìn dọc tối đa của camera chính (độ). */
const MAX_FOV = 112;

const CFG = TRUCK_CABIN;
const RAD = Math.PI / 180;
const tmpScale = new THREE.Vector3();

/**
 * Hướng nhìn do người chơi điều khiển (độ): yaw dương = quay sang phải, pitch dương = ngẩng lên, fov = góc nhìn dọc
 * của phần màn hình còn trống.
 */
export interface SeatLook {
  yaw: number;
  pitch: number;
  fov: number;
}

interface Props {
  stateRef: { current: TruckState };
  /** Phần màn hình còn trống (tỉ lệ bề ngang, chiều cao) – không bị thanh trên / bảng chữ che. */
  visible: { x: number; y: number };
  /**
   * Hướng nhìn đọc mỗi khung hình. Không có: nhìn thẳng như tài xế đang lái (màn hình dọc thì lùi mắt về sau và quay
   * sang phải để thấy cả gương phải).
   */
  lookRef?: { current: SeatLook };
  /** Độ phân giải ảnh gương (px theo cạnh dài). */
  mirrorRes?: number;
  /** Số gương vẽ lại mỗi khung hình (các gương thay phiên – máy yếu). Mặc định: cả 3 gương mỗi khung hình. */
  mirrorsPerFrame?: number;
}

export function DriverSeat({ stateRef, visible, lookRef, mirrorRes = MIRROR_RES, mirrorsPerFrame }: Props) {
  const { gl, scene, camera, size } = useThree();
  const nextMirror = useRef(0);
  const cab = useRef<THREE.Group>(null);
  const eye = useRef<THREE.Object3D>(null);

  const cabinGeo = useMemo(() => cabinGeometry(CFG), []);
  const wheelGeo = useMemo(() => wheelGeometry(), []);
  const cabinMat = useMemo(() => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75, metalness: 0.05 }), []);

  const dims = CFG.mirrors.map((m, i) => {
    const a = mirrorAspect(m);
    const long = i === 2 ? Math.round(mirrorRes * 0.75) : mirrorRes;
    return a >= 1 ? [long, Math.round(long / a)] : [Math.round(long * a), long];
  });
  const fbo0 = useFBO(dims[0][0], dims[0][1], { samples: 0 });
  const fbo1 = useFBO(dims[1][0], dims[1][1], { samples: 0 });
  const fbo2 = useFBO(dims[2][0], dims[2][1], { samples: 0 });
  const mirrors = useMemo(() => {
    const fbos = [fbo0, fbo1, fbo2];
    return CFG.mirrors.map((m, i) => {
      const cam = makeMirrorCamera(m, CFG.eye);
      // Gương thấy mọi vật ngoài đường + vỏ đầu kéo của chính xe (camera chính không thấy vỏ này)
      cam.layers.set(0);
      cam.layers.enable(LAYER_MIRROR_ONLY);
      const f = mirrorFrame(m, CFG.eye);
      const fbo = fbos[i];
      flipHorizontally(fbo.texture);
      const mat = new THREE.MeshBasicMaterial({ map: fbo.texture, color: m.id === "convex" ? "#C9CDD4" : "#D9DDE3" });
      const [w, h] = m.size ?? [0.2, 0.3];
      const pos = new THREE.Vector3(...m.center).addScaledVector(f.normal, 0.002);
      const view: MirrorView = { cam, fbo, center: m.center, camQuat: f.camera };
      return { spec: m, view, mat, pos, quat: f.surface, geo: new THREE.PlaneGeometry(w, h) };
    });
  }, [fbo0, fbo1, fbo2]);
  const views = useMemo(() => mirrors.map((m) => m.view), [mirrors]);

  useEffect(
    () => () => {
      cabinGeo.dispose();
      wheelGeo.dispose();
      cabinMat.dispose();
      for (const m of mirrors) {
        m.mat.dispose();
        m.geo.dispose();
      }
    },
    [cabinGeo, wheelGeo, cabinMat, mirrors],
  );

  // Camera chính ngồi trong cabin: mặt phẳng gần sát mắt, góc nhìn đủ rộng để phần màn hình còn trống (bên trái
  // bảng chữ / phía trên bảng dưới) thấy cả kính chắn gió lẫn gương. Trả lại như cũ khi rời ghế tài xế.
  const visW = size.width * visible.x;
  const visH = size.height * visible.y;
  const portrait = visW < visH;
  const steered = !!lookRef;
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const prev = { fov: cam.fov, near: cam.near };
    if (!steered) {
      const vis = THREE.MathUtils.degToRad(cabinFov(CFG, visW / visH));
      cam.fov = Math.min(MAX_FOV, THREE.MathUtils.radToDeg(2 * Math.atan(Math.tan(vis / 2) / visible.y)));
    }
    cam.near = 0.05;
    cam.layers.enable(LAYER_CAB_INSIDE);
    cam.updateProjectionMatrix();
    return () => {
      cam.fov = prev.fov;
      cam.near = prev.near;
      cam.layers.disable(LAYER_CAB_INSIDE);
      cam.updateProjectionMatrix();
    };
  }, [camera, visW, visH, visible.y, steered]);

  // Chạy sau khi cảnh tính tư thế xe (ưu tiên −1): đặt cabin theo đầu kéo, camera vào mắt tài xế, vẽ lại gương
  useFrame(() => {
    const g = cab.current;
    const a = eye.current;
    if (!g || !a) return;
    const tf = tractorFrame(stateRef.current);
    g.position.set(tf.x, 0, -tf.y);
    g.rotation.set(0, headingToRotY(tf.theta), 0);
    const look = lookRef?.current;
    if (look) {
      // Người chơi tự nhìn quanh: mắt luôn ở đúng chỗ tài xế ngồi (cùng chỗ với phép tính tầm nhìn)
      a.position.set(CFG.eye[0], CFG.eye[1], CFG.eye[2]);
      a.rotation.set(look.pitch * RAD, -look.yaw * RAD, 0, "YXZ");
      const cam = camera as THREE.PerspectiveCamera;
      const fov = fullCanvasFov(look.fov, visible.y);
      if (Math.abs(cam.fov - fov) > 1e-4) {
        cam.fov = fov;
        cam.updateProjectionMatrix();
      }
    } else {
      a.position.set(CFG.eye[0], CFG.eye[1], CFG.eye[2] + (portrait ? CFG.portraitBack : 0));
      a.rotation.set(CFG.pitch * RAD, -(portrait ? CFG.portraitYaw : CFG.yaw) * RAD, 0, "YXZ");
    }
    g.updateMatrixWorld(true);
    a.matrixWorld.decompose(camera.position, camera.quaternion, tmpScale);
    camera.updateMatrixWorld(true);
    // Gương dùng lại bóng đổ của khung hình chính – không tính lại bóng cho từng gương
    const auto = gl.shadowMap.autoUpdate;
    gl.shadowMap.autoUpdate = false;
    nextMirror.current = renderMirrors(gl, scene, g, views, mirrorsPerFrame ?? views.length, mirrorsPerFrame ? nextMirror.current : 0);
    gl.shadowMap.autoUpdate = auto;
  });

  const inside = (o: THREE.Object3D | null) => o?.layers.set(LAYER_CAB_INSIDE);
  const wc = wheelCenter(CFG);
  const cp = clusterPos(CFG);
  return (
    <group ref={cab}>
      <object3D ref={eye} />
      <mesh ref={inside} geometry={cabinGeo} material={cabinMat} />
      <group position={wc} rotation={[WHEEL_TILT, 0, 0]}>
        <mesh ref={inside} geometry={wheelGeo} material={cabinMat} />
      </group>
      <mesh ref={inside} position={[cp[0], cp[1], cp[2] + 0.035]} rotation={[CLUSTER_TILT, 0, 0]}>
        <circleGeometry args={[0.075, 32]} />
        <meshBasicMaterial color="#F5F5F0" toneMapped={false} />
      </mesh>
      {mirrors.map((m) => (
        <mesh key={m.spec.id} ref={inside} geometry={m.geo} material={m.mat} position={m.pos} quaternion={m.quat} />
      ))}
    </group>
  );
}
