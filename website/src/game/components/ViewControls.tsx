// Camera xoay quanh một điểm cho người chơi tự điều khiển (camera-controls qua drei): kéo để xoay 360°, chụm hai
// ngón / lăn chuột để lại gần – ra xa. Không cho kéo lệch tâm (tâm xoay luôn là chỗ đang xem).
// Đổi `poseKey` → camera bay tới `pose`; `command` → xoay / phóng to theo nút bấm trên màn hình.

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import * as THREE from "three";
import { useViewOffset, type CameraPose } from "./CameraRig";

const { ACTION } = CameraControlsImpl;

/** Xoay trái / phải, ngẩng lên / cúi xuống, lại gần / ra xa, tự quay một vòng quanh tâm. */
export type ViewCommandKind = "left" | "right" | "up" | "down" | "in" | "out" | "orbit";
/** `id` tăng mỗi lần bấm – cùng một nút bấm hai lần vẫn chạy hai lần. */
export type ViewCommand =
  | { id: number; kind: ViewCommandKind }
  /** Quay tới góc phương vị / góc nghiêng cho trước (nút góc nhìn nhanh) theo đường ngắn nhất. */
  | { id: number; kind: "preset"; azimuth: number; polar: number };

interface Props {
  pose: CameraPose;
  /** Khoá của tư thế: đổi khoá thì camera bay tới `pose` (kể cả khi `pose` giữ nguyên – nút "đặt lại"). */
  poseKey: string;
  command?: ViewCommand | null;
  /** Không bay mượt (giảm chuyển động). */
  instant?: boolean;
  offset?: { x: number; y: number };
  /** Người chơi vừa tự kéo / chụm / lăn chuột. */
  onUserControl?: () => void;
  /**
   * Sửa vị trí camera mỗi khung hình (ví dụ không cho chui vào vật thể): nhận vị trí camera và tâm xoay, sửa thẳng
   * vào vị trí camera, trả về true nếu có sửa.
   */
  constrain?: (camera: THREE.Vector3, target: THREE.Vector3) => boolean;
}

/** Mỗi lần bấm xoay 45°, ngẩng / cúi 15°; mỗi lần bấm phóng to / thu nhỏ đổi khoảng cách 1,5 lần. */
const ROTATE_STEP = Math.PI / 4;
const TILT_STEP = Math.PI / 12;
const ZOOM_STEP = 1.5;
/** Tự quay một vòng quanh tâm hết chừng này giây. */
const ORBIT_SECONDS = 9;

export function ViewControls({ pose, poseKey, command, instant = false, offset, onUserControl, constrain }: Props) {
  const ref = useRef<CameraControlsImpl>(null);
  const placed = useRef(false);
  const target = useMemo(() => new THREE.Vector3(), []);
  useViewOffset(offset);

  // Đang tự quay một vòng: phần góc còn phải quay (rad)
  const orbitLeft = useRef(0);
  const invalidate = useThree((s) => s.invalidate);

  // Chạy sau camera-controls (ưu tiên −1): quay tiếp vòng tự quay, sửa vị trí camera rồi quay lại nhìn tâm xoay
  useFrame(({ camera }, dt) => {
    const c = ref.current;
    if (!c) return;
    if (orbitLeft.current > 0) {
      const step = Math.min(orbitLeft.current, (2 * Math.PI * Math.min(dt, 0.1)) / ORBIT_SECONDS);
      void c.rotate(step, 0, false);
      orbitLeft.current -= step;
      invalidate();
    }
    if (!constrain) return;
    c.getTarget(target);
    if (constrain(camera.position, target)) camera.lookAt(target);
  });

  // Bay tới tư thế mới khi khoá đổi (lần đầu đặt ngay, không bay)
  useEffect(() => {
    const c = ref.current;
    if (!c) return;
    const [px, py, pz] = pose.position;
    const [tx, ty, tz] = pose.target;
    void c.setLookAt(px, py, pz, tx, ty, tz, placed.current && !instant);
    placed.current = true;
    // Chỉ bay lại khi khoá đổi – `pose` mới đi kèm khoá mới
  }, [poseKey]);

  // Lệnh đã chạy (dựng lại cảnh – ví dụ đổi 2D → 3D – không chạy lại lệnh cũ)
  const done = useRef(command?.id);
  useEffect(() => {
    const c = ref.current;
    if (!c || !command || command.id === done.current) return;
    done.current = command.id;
    const smooth = !instant;
    orbitLeft.current = 0;
    switch (command.kind) {
      case "left":
        void c.rotate(-ROTATE_STEP, 0, smooth);
        break;
      case "right":
        void c.rotate(ROTATE_STEP, 0, smooth);
        break;
      case "up":
        void c.rotate(0, -TILT_STEP, smooth);
        break;
      case "down":
        void c.rotate(0, TILT_STEP, smooth);
        break;
      case "in":
        void c.dollyTo(c.distance / ZOOM_STEP, smooth);
        break;
      case "out":
        void c.dollyTo(c.distance * ZOOM_STEP, smooth);
        break;
      case "orbit":
        orbitLeft.current = 2 * Math.PI;
        invalidate();
        break;
      case "preset": {
        // Đường ngắn nhất tới góc phương vị đích
        c.normalizeRotations();
        let a = command.azimuth;
        while (a - c.azimuthAngle > Math.PI) a -= 2 * Math.PI;
        while (a - c.azimuthAngle < -Math.PI) a += 2 * Math.PI;
        void c.rotateTo(a, command.polar, smooth);
        break;
      }
    }
  }, [command?.id]);

  return (
    <CameraControls
      ref={ref}
      minDistance={3}
      maxDistance={110}
      // Không xuống sát mặt đường, không lật qua đỉnh
      minPolarAngle={0.05}
      maxPolarAngle={1.45}
      smoothTime={instant ? 0 : 0.35}
      draggingSmoothTime={0.08}
      mouseButtons={{ left: ACTION.ROTATE, middle: ACTION.DOLLY, right: ACTION.NONE, wheel: ACTION.DOLLY }}
      touches={{ one: ACTION.TOUCH_ROTATE, two: ACTION.TOUCH_DOLLY, three: ACTION.NONE }}
      onControlStart={() => {
        // Người chơi tự kéo → dừng vòng tự quay
        orbitLeft.current = 0;
        onUserControl?.();
      }}
    />
  );
}
