import { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

interface Props {
  pose: CameraPose;
  /** Tốc độ bám (lớn = nhanh). */
  lambda?: number;
  /** Nhảy thẳng tới vị trí (khi giảm chuyển động). */
  instant?: boolean;
  /** Dịch khung hình (tỉ lệ chiều cao/rộng) để chừa chỗ cho bảng chữ đè lên canvas. */
  offset?: { x: number; y: number };
}

/** Dịch khung hình (tỉ lệ chiều rộng / chiều cao) để chừa chỗ cho bảng chữ đè lên canvas. */
export function useViewOffset(offset?: { x: number; y: number }) {
  const { camera, size } = useThree();
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    if (offset && (offset.x !== 0 || offset.y !== 0)) {
      cam.setViewOffset(size.width, size.height, -offset.x * size.width, offset.y * size.height, size.width, size.height);
    } else {
      cam.clearViewOffset();
    }
    cam.updateProjectionMatrix();
  }, [camera, size.width, size.height, offset?.x, offset?.y, offset]);
}

/** Camera bay mượt tới tư thế đích. */
export function CameraRig({ pose, lambda = 2.5, instant = false, offset }: Props) {
  const { camera } = useThree();
  const look = useRef(new THREE.Vector3(...pose.target));
  const first = useRef(true);
  useViewOffset(offset);

  useFrame((_, dt) => {
    const [px, py, pz] = pose.position;
    const [tx, ty, tz] = pose.target;
    if (instant || first.current) {
      camera.position.set(px, py, pz);
      look.current.set(tx, ty, tz);
      first.current = false;
    } else {
      const d = Math.min(dt, 0.1);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, px, lambda, d);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, py, lambda, d);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, pz, lambda, d);
      look.current.x = THREE.MathUtils.damp(look.current.x, tx, lambda, d);
      look.current.y = THREE.MathUtils.damp(look.current.y, ty, lambda, d);
      look.current.z = THREE.MathUtils.damp(look.current.z, tz, lambda, d);
    }
    camera.lookAt(look.current);
  });

  return null;
}

/** Khoảng cách camera để một hình cầu bán kính r lọt khung (tính cả màn hình dọc). */
export function fitDistance(radius: number, fovDeg: number, aspect: number): number {
  const vf = THREE.MathUtils.degToRad(fovDeg);
  const hf = 2 * Math.atan(Math.tan(vf / 2) * aspect);
  return radius / Math.sin(Math.min(vf, hf) / 2);
}
