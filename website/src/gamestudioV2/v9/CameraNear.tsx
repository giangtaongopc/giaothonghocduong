import { useEffect } from "react";
import { useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * SafeCanvas dùng chung đặt near = 0,5 m (hợp cảnh thành phố). Cảnh cận của V9 (mặt, bàn tay, buồng lái góc nhìn thứ nhất)
 * cần near nhỏ, nếu không mặt phẳng cắt gần khoét vào mặt / tay khi đầu gật hoặc tay đưa lại gần camera.
 */
export function CameraNear({ near = 0.03 }: { near?: number }) {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    const prev = cam.near;
    cam.near = near;
    cam.updateProjectionMatrix();
    return () => {
      cam.near = prev;
      cam.updateProjectionMatrix();
    };
  }, [camera, near]);
  return null;
}
