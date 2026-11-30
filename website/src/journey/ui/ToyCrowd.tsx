// Người đi bộ kiểu đồ chơi: mỗi người là một lưới đã "nướng" có khung xương (1 lệnh vẽ / người), lưới dùng chung theo vai.
// Vị trí / tư thế cập nhật mỗi khung hình theo mô phỏng; người ở xa thì ẩn.

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { headingToRotY } from "@/game/components/three-utils";
import { bakedToy } from "../chars/bake";
import { makeBlobMesh, setBlob } from "./blobShadow";
import { pedLook } from "../chars/looks";
import type { Ped } from "../peds";

/** Người đi bộ xa hơn mức này (m) thì không vẽ. */
const PED_VIEW = 110;

export function ToyCrowd({ peds, player, shadows }: { peds: Ped[]; player: { x: number; y: number }; shadows: boolean }) {
  const toys = useMemo(
    () =>
      peds.map((q) => {
        const t = bakedToy(pedLook(q.variant), "low");
        t.mesh.castShadow = shadows;
        return t;
      }),
    [peds, shadows],
  );
  const blobs = useMemo(() => makeBlobMesh(Math.max(1, peds.length), 0.45), [peds]);
  useEffect(() => () => blobs.geometry.dispose(), [blobs]);
  useFrame(() => {
    let n = 0;
    for (let i = 0; i < peds.length; i++) {
      const q = peds[i];
      const t = toys[i];
      const far = Math.abs(q.x - player.x) > PED_VIEW || Math.abs(q.y - player.y) > PED_VIEW;
      t.root.visible = !far;
      if (far) continue;
      t.root.position.set(q.x, q.onRoad ? 0.03 : 0.16, -q.y);
      setBlob(blobs, n++, q.x, q.y, 0, 0.7, 0.7, q.onRoad ? 0.04 : 0.17);
      t.root.rotation.y = headingToRotY(q.h);
      t.pose(q.phase, q.waiting ? 0 : 0.85);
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
