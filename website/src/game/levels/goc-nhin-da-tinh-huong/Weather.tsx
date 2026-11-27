// Trời mưa cho tình huống động: hạt mưa (vệt sáng rơi nghiêng) bám quanh camera đang xem, trời u ám, tầm nhìn ngắn lại.
// Camera gương vẽ lại cùng cảnh nên mưa hiện cả trong gương. Chỉ là hình vẽ – phép tính tầm nhìn từ ghế lái giữ nguyên.

import { useEffect, useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/** Số vệt mưa và khối không gian quanh camera (m). */
const DROPS = 1400;
const HALF = 16;
const TOP = 14;
const SPEED = 13;
const STREAK = 0.55;
/** Gió thổi nghiêng vệt mưa (m/s theo trục x của cảnh). */
const WIND = 1.6;

/** Đưa v về khoảng [−HALF, HALF) theo chu kỳ 2·HALF. */
const wrap = (v: number) => ((((v + HALF) % (2 * HALF)) + 2 * HALF) % (2 * HALF)) - HALF;

export function Rain({ count = DROPS }: { count?: number }) {
  const { camera } = useThree();
  const [seed] = useState(() => {
    // Vị trí ban đầu giả ngẫu nhiên có hạt giống – không ảnh hưởng mô phỏng, chỉ để mưa trông tự nhiên
    let a = 12345;
    const r = () => (a = (a * 1103515245 + 12345) >>> 0) / 4294967296;
    return Array.from({ length: count }, () => [r() * 2 - 1, r(), r() * 2 - 1] as const);
  });
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(new Float32Array(count * 6), 3));
    return g;
  }, [count]);
  const mat = useMemo(() => new THREE.LineBasicMaterial({ color: "#D3DDE8", transparent: true, opacity: 0.55, depthWrite: false }), []);
  const lines = useMemo(() => {
    const l = new THREE.LineSegments(geo, mat);
    l.frustumCulled = false;
    return l;
  }, [geo, mat]);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  const time = useRef(0);
  useFrame((_, dt) => {
    time.current += Math.min(dt, 0.1);
    const t = time.current;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    const cx = camera.position.x;
    const cz = camera.position.z;
    for (let i = 0; i < count; i++) {
      const [sx, sy, sz] = seed[i];
      // Mỗi hạt rơi vòng lặp trong khối quanh camera (toạ độ tương đối, cuộn theo camera để luôn có mưa quanh người xem)
      const y = TOP - ((sy * TOP + t * SPEED) % TOP);
      // Hạt có vị trí cố định trong không gian (trôi theo gió), lặp lại theo ô 2·HALF – hiện trong khối quanh camera
      const x = cx + wrap(sx * HALF + t * WIND - cx);
      const z = cz + wrap(sz * HALF - cz);
      const k = i * 6;
      arr[k] = x;
      arr[k + 1] = y;
      arr[k + 2] = z;
      arr[k + 3] = x - (WIND / SPEED) * STREAK;
      arr[k + 4] = y - STREAK;
      arr[k + 5] = z;
    }
    pos.needsUpdate = true;
  });
  return <primitive object={lines} />;
}

/**
 * Ánh sáng trời mưa ban ngày: trời xám, sương mờ gần hơn, không có nắng gắt (không đổ bóng) – vẫn đủ sáng để lòng cabin
 * và đường không tối sầm. Nhìn từ trên cao (top): camera ở xa hơn tầm sương → đẩy sương ra xa.
 */
export function RainLights({ top }: { top?: boolean }) {
  return (
    <>
      <color attach="background" args={["#A3AEBA"]} />
      <fog attach="fog" args={["#A3AEBA", top ? 140 : 26, top ? 420 : 110]} />
      <hemisphereLight args={["#E1E7EE", "#7A838E", 1.6]} />
      <ambientLight intensity={0.35} color="#DDE4EC" />
      <directionalLight position={[20, 40, 15]} intensity={1.05} color="#EEF2F6" />
    </>
  );
}
