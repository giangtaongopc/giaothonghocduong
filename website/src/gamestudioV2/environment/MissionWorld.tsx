/**
 * Thế giới quanh người chơi khi làm nhiệm vụ từ nhà (M1): ô bản đồ 400 m tải theo vị trí người chơi (FarCityLayer – nhà,
 * đường, mặt đất từ dữ liệu OSM / Overture), mặt đất nền, vạch tuyến chỉ đường trên mặt đất (chặng hiện tại) và cột sáng
 * đánh dấu điểm đến. Vùng lõi Nguyễn Huệ → TĐN vẫn do NguyenHueScene vẽ chi tiết.
 */
import { useEffect, useMemo, type MutableRefObject } from "react";
import * as THREE from "three";
import { FarCityLayer } from "../city/FarCityLayer";
import { journeyToLocal, type MapFrame, type StreamConfig } from "../city/farCity";
import type { V2Actor } from "../walkSim";
import type { MissionPlan } from "../world/missionPlan";

/** Sương mù xa ~360 m → chỉ cần ô trong ~520 m (nhẹ hơn trang xem thành phố). */
export const MISSION_STREAM: StreamConfig = { load: 520, unload: 760, near: 320 };

const RIBBON_MAT = new THREE.MeshBasicMaterial({ color: "#FFD23F", transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide });
const BEAM_MAT = new THREE.MeshBasicMaterial({ color: "#FFE066", transparent: true, opacity: 0.35, depthWrite: false });
const RING_MAT = new THREE.MeshBasicMaterial({ color: "#FFC21A", transparent: true, opacity: 0.75, depthWrite: false, side: THREE.DoubleSide });

/** Dải phẳng rộng w dọc đường gấp khúc (toạ độ cảnh x, z), nổi trên mặt đất y. */
export function ribbonGeometry(pts: readonly [number, number][], w: number, y = 0.08): THREE.BufferGeometry {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)];
    const b = pts[Math.min(pts.length - 1, i + 1)];
    let dx = b[0] - a[0];
    let dz = b[1] - a[1];
    const L = Math.hypot(dx, dz) || 1;
    dx /= L;
    dz /= L;
    const nx = -dz * (w / 2);
    const nz = dx * (w / 2);
    pos.push(pts[i][0] + nx, y, pts[i][1] + nz, pts[i][0] - nx, y, pts[i][1] - nz);
    if (i > 0) {
      const k = i * 2;
      idx.push(k - 2, k - 1, k, k - 1, k + 1, k);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

/** Dời đường gấp khúc (đông/bắc) sang bên phải chiều đi `d` m (giữ điểm đầu / cuối – cửa nhà, điểm đến). */
export function rightOffset(pts: readonly { x: number; y: number }[], d: number): { x: number; y: number }[] {
  return pts.map((p, i) => {
    if (i === 0 || i === pts.length - 1) return p;
    const a = pts[i - 1];
    const b = pts[i + 1];
    const L = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    // phải của hướng (dx, dy) trên mặt đông/bắc = (dy, −dx)
    return { x: p.x + ((b.y - a.y) / L) * d, y: p.y - ((b.x - a.x) / L) * d };
  });
}

export function MissionWorld({
  frame,
  plan,
  leg,
  actor,
  stream = MISSION_STREAM,
}: {
  frame: MapFrame;
  plan: MissionPlan;
  leg: number;
  actor: MutableRefObject<V2Actor>;
  stream?: StreamConfig;
}) {
  const toLocal = useMemo(() => journeyToLocal(frame), [frame]);
  const l = plan.legs[Math.min(leg, plan.legs.length - 1)];
  // vạch dời sang PHẢI chiều đi (đi bên phải theo luật): xe 2 m từ tim đường, đi bộ 3,5 m (gần vỉa hè) – ước lượng, minh họa
  const side = plan.mode === "walk" ? 3.5 : 2;
  const ribbon = useMemo(
    () =>
      ribbonGeometry(
        rightOffset(l.route.pts, side).map((p) => toLocal([p.x, p.y])),
        1.3,
      ),
    [l, toLocal, side],
  );
  useEffect(() => () => ribbon.dispose(), [ribbon]);
  const [dx, dz] = toLocal([l.to.x, l.to.y]);
  return (
    <>
      <FarCityLayer frame={frame} cfg={stream} focus={() => [actor.current.x, actor.current.z]} />
      {/* nền ngoài vùng lõi – thấp hơn mặt đất lõi để không chồng */}
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.05, 0]} receiveShadow>
        <planeGeometry args={[24000, 24000]} />
        <meshStandardMaterial color="#D6CFC2" roughness={1} />
      </mesh>
      <mesh geometry={ribbon} material={RIBBON_MAT} renderOrder={2} />
      <group position={[dx, 0, dz]}>
        <mesh material={BEAM_MAT} position={[0, 20, 0]}>
          <cylinderGeometry args={[1.4, 1.4, 40, 20, 1, true]} />
        </mesh>
        <mesh material={RING_MAT} rotation-x={-Math.PI / 2} position={[0, 0.1, 0]}>
          <ringGeometry args={[2.2, 3, 40]} />
        </mesh>
      </group>
    </>
  );
}
