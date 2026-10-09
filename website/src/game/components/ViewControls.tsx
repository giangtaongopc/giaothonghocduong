// Camera xoay quanh một điểm cho người chơi tự điều khiển (camera-controls qua drei): kéo để xoay 360°, chụm hai
// ngón / lăn chuột để lại gần – ra xa. Không cho kéo lệch tâm (tâm xoay luôn là chỗ đang xem).
// Đổi `poseKey` → camera bay tới `pose`; `command` → xoay / phóng to theo nút bấm trên màn hình.

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { CameraControls, CameraControlsImpl } from "@react-three/drei";
import * as THREE from "three";
import { useViewOffset, type CameraPose } from "./CameraRig";

const { ACTION } = CameraControlsImpl;

export type ViewCommandKind = "left" | "right" | "in" | "out";
export interface ViewCommand {
  /** Tăng mỗi lần bấm – cùng một nút bấm hai lần vẫn chạy hai lần. */
  id: number;
  kind: ViewCommandKind;
}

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

/** Mỗi lần bấm xoay 45°; mỗi lần bấm phóng to / thu nhỏ đổi khoảng cách 1,5 lần. */
const ROTATE_STEP = Math.PI / 4;
const ZOOM_STEP = 1.5;

export function ViewControls({ pose, poseKey, command, instant = false, offset, onUserControl, constrain }: Props) {
  const ref = useRef<CameraControlsImpl>(null);
  const placed = useRef(false);
  const target = useMemo(() => new THREE.Vector3(), []);
  useViewOffset(offset);

  // Chạy sau camera-controls (ưu tiên −1): sửa vị trí camera rồi quay lại nhìn tâm xoay
  useFrame(({ camera }) => {
    const c = ref.current;
    if (!c || !constrain) return;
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
    if (command.kind === "left") void c.rotate(-ROTATE_STEP, 0, smooth);
    else if (command.kind === "right") void c.rotate(ROTATE_STEP, 0, smooth);
    else if (command.kind === "in") void c.dollyTo(c.distance / ZOOM_STEP, smooth);
    else void c.dollyTo(c.distance * ZOOM_STEP, smooth);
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
      onControlStart={onUserControl}
    />
  );
}
