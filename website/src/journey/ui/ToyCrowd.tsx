// Người đi bộ kiểu đồ chơi: mỗi người là một lưới đã "nướng" có khung xương (1 lệnh vẽ / người), lưới dùng chung theo vai.
// Vị trí / tư thế cập nhật mỗi khung hình theo mô phỏng; người ở xa thì ẩn.

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { headingToRotY } from "@/game/components/three-utils";
import { angleDiff } from "@/game/logic/geometry";
import { bakedToy } from "../chars/bake";
import { makeBlobMesh, setBlob } from "./blobShadow";
import { pedLook } from "../chars/looks";
import type { Ped } from "../peds";

/** Người đi bộ xa hơn mức này (m) thì không vẽ. */
const PED_VIEW = 110;

export function ToyCrowd({
  peds,
  player,
  timing,
  shadows,
}: {
  peds: Ped[];
  player: { x: number; y: number };
  timing: { alpha: number };
  shadows: boolean;
}) {
  const toys = useMemo(
    () =>
      peds.map((q) => {
        const t = bakedToy(pedLook(q.variant), "low");
        t.mesh.castShadow = shadows;
        return t;
      }),
    [peds, shadows],
  );
  // Codex — bắt đầu: trạng thái trình bày riêng giúp dừng/đi và đổi hướng không bật tức thời theo tick.
  const visual = useMemo(() => peds.map((q) => ({ motion: q.waiting ? 0 : 0.85, h: q.h })), [peds]);
  // Codex — kết thúc.
  const blobs = useMemo(() => makeBlobMesh(Math.max(1, peds.length), 0.45), [peds]);
  useEffect(() => () => blobs.geometry.dispose(), [blobs]);
  useFrame((_, dtRaw) => {
    const dt = Math.min(dtRaw, 0.1);
    // Codex — bắt đầu: đọc alpha trực tiếp mỗi khung; prop số nguyên thủy có thể bị giữ từ lần React render trước.
    const alpha = timing.alpha;
    // Codex — kết thúc.
    // Codex — bắt đầu: hệ số theo thời gian, không phụ thuộc màn hình đang chạy 30 hay 60 FPS.
    const motionK = 1 - Math.exp(-9 * dt);
    const turnK = 1 - Math.exp(-11 * dt);
    // Codex — kết thúc.
    let n = 0;
    for (let i = 0; i < peds.length; i++) {
      const q = peds[i];
      const t = toys[i];
      // Codex — bắt đầu: nội suy từ tick mô phỏng trước để người đi bộ không nhảy ở màn hình 30 FPS.
      const x = q.prev.x + (q.x - q.prev.x) * alpha;
      const y = q.prev.y + (q.y - q.prev.y) * alpha;
      const h = q.prev.h + angleDiff(q.h, q.prev.h) * alpha;
      const phase = q.prev.phase + (q.phase - q.prev.phase) * alpha;
      const v = visual[i];
      v.motion += ((q.waiting ? 0 : 0.85) - v.motion) * motionK;
      v.h += angleDiff(h, v.h) * turnK;
      // Codex — kết thúc.
      const far = Math.abs(x - player.x) > PED_VIEW || Math.abs(y - player.y) > PED_VIEW;
      t.root.visible = !far;
      if (far) continue;
      t.root.position.set(x, q.onRoad ? 0.03 : 0.16, -y);
      setBlob(blobs, n++, x, y, 0, 0.7, 0.7, q.onRoad ? 0.04 : 0.17);
      t.root.rotation.y = headingToRotY(v.h);
      t.pose(phase, v.motion);
    }
    blobs.count = n;
    blobs.instanceMatrix.needsUpdate = true;
  });
  return (
    <>
      {toys.map((t, i) => (
        <primitive key={i} object={t.root} />
      ))}
      <primitive object={blobs} />
    </>
  );
}
