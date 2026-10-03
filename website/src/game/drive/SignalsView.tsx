// Cột đèn tín hiệu ở nút giao: chân cột trên vỉa hè sau vạch dừng, cần vươn ra giữa các làn, đầu đèn
// quay mặt về phía xe đang tới. Màu đèn đọc từ mô phỏng mỗi khung hình (chỉ đọc, không điều khiển).
// Vẽ bằng InstancedMesh: mọi cột chung 7 draw call (chân, cần, hộp đèn, 3 màu bóng đèn, vòng đánh dấu) –
// quan trọng vì chế độ lái còn vẽ lại cảnh trong 2 gương chiếu hậu.

import { useEffect, useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { headingToRotY } from "../components/three-utils";
import type { TrafficSim } from "../traffic/sim";
import type { LightColor } from "../traffic/signals";
import type { SignalSpot } from "./roadLayout";

const COLORS: Record<LightColor, { on: string; off: string }> = {
  red: { on: "#E5383B", off: "#4A1416" },
  yellow: { on: "#FFC20E", off: "#4A3B0E" },
  green: { on: "#2BA84A", off: "#123D1D" },
};
const ORDER: LightColor[] = ["red", "yellow", "green"];

interface Props {
  sim: TrafficSim;
  spots: SignalSpot[];
  /** Vòng màu lớn phía trên đầu đèn để nhìn rõ từ trên cao (trang demo). */
  markers?: boolean;
}

const m4 = new THREE.Matrix4();
const head = new THREE.Matrix4();
const local = new THREE.Matrix4();
const q = new THREE.Quaternion();
const e = new THREE.Euler();
const v3 = new THREE.Vector3();
const one = new THREE.Vector3(1, 1, 1);

export function SignalsView({ sim, spots, markers = false }: Props) {
  const res = useMemo(
    () => ({
      pole: new THREE.MeshStandardMaterial({ color: "#3A4150", roughness: 0.8 }),
      housing: new THREE.MeshStandardMaterial({ color: "#1F2A44", roughness: 0.7 }),
      lamp: new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false }),
      halo: new THREE.MeshBasicMaterial({ color: "#FFFFFF", toneMapped: false, transparent: true, opacity: 0.85 }),
      poleGeo: new THREE.CylinderGeometry(0.12, 0.15, 5.6, 8),
      armGeo: new THREE.BoxGeometry(1, 0.14, 0.14),
      headGeo: new THREE.BoxGeometry(0.55, 1.45, 0.45),
      lampGeo: new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16),
      haloGeo: new THREE.CircleGeometry(1.6, 24),
      on: Object.fromEntries(ORDER.map((c) => [c, new THREE.Color(COLORS[c].on)])) as Record<LightColor, THREE.Color>,
      off: Object.fromEntries(ORDER.map((c) => [c, new THREE.Color(COLORS[c].off)])) as Record<LightColor, THREE.Color>,
    }),
    [],
  );
  useEffect(
    () => () => {
      for (const x of [res.pole, res.housing, res.lamp, res.halo, res.poleGeo, res.armGeo, res.headGeo, res.lampGeo, res.haloGeo]) x.dispose();
    },
    [res],
  );

  const poles = useRef<THREE.InstancedMesh>(null);
  const arms = useRef<THREE.InstancedMesh>(null);
  const heads = useRef<THREE.InstancedMesh>(null);
  const lamps = useRef<Partial<Record<LightColor, THREE.InstancedMesh | null>>>({});
  const halos = useRef<THREE.InstancedMesh>(null);
  /** Màu đang hiển thị của từng cột – chỉ ghi lại màu khi đèn đổi. */
  const shown = useRef<(LightColor | null)[]>([]);
  const n = spots.length;

  useLayoutEffect(() => {
    spots.forEach((s, i) => {
      poles.current?.setMatrixAt(i, m4.makeTranslation(s.x, 2.8, -s.y));
      // Cần đèn: hộp dài 1 m kéo giãn theo chiều dài, xoay theo hướng từ chân cột tới đầu đèn
      const armLen = Math.hypot(s.hx - s.x, s.hy - s.y);
      q.setFromEuler(e.set(0, Math.atan2(s.hy - s.y, s.hx - s.x), 0));
      arms.current?.setMatrixAt(i, m4.compose(v3.set((s.x + s.hx) / 2, 5.45, -(s.y + s.hy) / 2), q, new THREE.Vector3(armLen, 1, 1)));
      q.setFromEuler(e.set(0, headingToRotY(s.rot), 0));
      head.compose(v3.set(s.hx, 4.75, -s.hy), q, one);
      heads.current?.setMatrixAt(i, head);
      ORDER.forEach((c, k) => {
        q.setFromEuler(e.set(Math.PI / 2, 0, 0));
        local.compose(v3.set(0, 0.45 - k * 0.45, 0.24), q, one);
        lamps.current[c]?.setMatrixAt(i, m4.multiplyMatrices(head, local));
        lamps.current[c]?.setColorAt(i, res.off[c]);
      });
      q.setFromEuler(e.set(-Math.PI / 2, 0, 0));
      halos.current?.setMatrixAt(i, m4.compose(v3.set(s.hx, 6.4, -s.hy), q, one));
      halos.current?.setColorAt(i, res.on.red);
    });
    for (const mesh of [poles.current, arms.current, heads.current, halos.current, ...ORDER.map((c) => lamps.current[c])]) {
      if (!mesh) continue;
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
      mesh.computeBoundingSphere();
    }
    shown.current = spots.map(() => null);
  }, [spots, res, markers]);

  useFrame(() => {
    let changed = false;
    spots.forEach((s, i) => {
      const jn = sim.junctions.find((j) => j.g.id === s.junction);
      if (!jn) return;
      const color = jn.lightOfGroup(s.group).color;
      if (shown.current[i] === color) return;
      shown.current[i] = color;
      changed = true;
      for (const c of ORDER) lamps.current[c]?.setColorAt(i, c === color ? res.on[c] : res.off[c]);
      halos.current?.setColorAt(i, res.on[color]);
    });
    if (!changed) return;
    for (const c of ORDER) {
      const ic = lamps.current[c]?.instanceColor;
      if (ic) ic.needsUpdate = true;
    }
    if (halos.current?.instanceColor) halos.current.instanceColor.needsUpdate = true;
  });

  if (n === 0) return null;
  return (
    <group>
      <instancedMesh ref={poles} args={[res.poleGeo, res.pole, n]} />
      <instancedMesh ref={arms} args={[res.armGeo, res.pole, n]} />
      <instancedMesh ref={heads} args={[res.headGeo, res.housing, n]} />
      {ORDER.map((c) => (
        <instancedMesh
          key={c}
          ref={(m) => {
            lamps.current[c] = m;
          }}
          args={[res.lampGeo, res.lamp, n]}
        />
      ))}
      {markers && <instancedMesh ref={halos} args={[res.haloGeo, res.halo, n]} />}
    </group>
  );
}
