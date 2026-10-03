// Lớp hiển thị "ô giữ chỗ" ở nút giao (trang demo): mỗi ô đang có xe giữ tô một ô vuông trong suốt,
// cùng màu cho các xe đi cùng một làn nối. Chỉ đọc trạng thái mô phỏng.

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { TrafficSim } from "../traffic/sim";

/** Bảng màu theo làn nối (lặp vòng). */
const PALETTE = ["#FF6B6B", "#4DABF7", "#51CF66", "#FCC419", "#CC5DE8", "#FF922B", "#22B8CF", "#F06595"];

export function ReservationView({ sim }: { sim: TrafficSim }) {
  const capacity = useMemo(() => sim.junctions.reduce((a, j) => a + j.g.n * j.g.n, 0), [sim]);
  const ref = useRef<THREE.InstancedMesh>(null);
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1), []);
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }), []);
  const colors = useMemo(() => PALETTE.map((c) => new THREE.Color(c)), []);
  useEffect(
    () => () => {
      geo.dispose();
      mat.dispose();
    },
    [geo, mat],
  );
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < Math.min(capacity, 1); i++) mesh.setColorAt(i, colors[0]);
    mesh.count = 0;
  }, [capacity, colors]);

  const m4 = useMemo(() => new THREE.Matrix4(), []);
  const q = useMemo(() => new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0)), []);
  const pos = useMemo(() => new THREE.Vector3(), []);
  const scl = useMemo(() => new THREE.Vector3(), []);

  useFrame(() => {
    const mesh = ref.current;
    if (!mesh) return;
    let n = 0;
    for (const jn of sim.junctions) {
      const g = jn.g;
      const size = g.cell * 0.86;
      scl.set(size, size, 1);
      for (let c = 0; c < jn.holders.length; c++) {
        if (jn.holders[c] === 0) continue;
        const i = c % g.n;
        const j = Math.floor(c / g.n);
        pos.set(g.x0 + (i + 0.5) * g.cell, 0.1, -(g.y0 + (j + 0.5) * g.cell));
        m4.compose(pos, q, scl);
        mesh.setMatrixAt(n, m4);
        mesh.setColorAt(n, colors[jn.holderConn[c] % colors.length]);
        n++;
      }
    }
    mesh.count = n;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  });

  return <instancedMesh ref={ref} args={[geo, mat, Math.max(1, capacity)]} frustumCulled={false} renderOrder={2} />;
}
