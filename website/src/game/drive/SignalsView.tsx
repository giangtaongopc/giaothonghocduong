// Cột đèn tín hiệu ở nút giao: chân cột trên vỉa hè sau vạch dừng, cần vươn ra giữa các làn, đầu đèn
// quay mặt về phía xe đang tới. Màu đèn đọc từ mô phỏng mỗi khung hình (chỉ đọc, không điều khiển).

import { useEffect, useMemo } from "react";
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

export function SignalsView({ sim, spots, markers = false }: Props) {
  const groups = useMemo(() => [...new Set(spots.map((s) => `${s.junction}|${s.group}`))], [spots]);
  // Mỗi nhóm đèn một bộ vật liệu: hai cột cùng nhóm luôn cùng màu
  const mats = useMemo(() => {
    const m = new Map<string, Record<LightColor, THREE.MeshBasicMaterial> & { halo: THREE.MeshBasicMaterial }>();
    for (const g of groups) {
      m.set(g, {
        red: new THREE.MeshBasicMaterial({ color: COLORS.red.off, toneMapped: false }),
        yellow: new THREE.MeshBasicMaterial({ color: COLORS.yellow.off, toneMapped: false }),
        green: new THREE.MeshBasicMaterial({ color: COLORS.green.off, toneMapped: false }),
        halo: new THREE.MeshBasicMaterial({ color: COLORS.red.on, toneMapped: false, transparent: true, opacity: 0.85 }),
      });
    }
    return m;
  }, [groups]);
  const shared = useMemo(
    () => ({
      pole: new THREE.MeshStandardMaterial({ color: "#3A4150", roughness: 0.8 }),
      housing: new THREE.MeshStandardMaterial({ color: "#1F2A44", roughness: 0.7 }),
      poleGeo: new THREE.CylinderGeometry(0.12, 0.15, 5.6, 8),
      armGeo: new THREE.BoxGeometry(1, 0.14, 0.14),
      headGeo: new THREE.BoxGeometry(0.55, 1.45, 0.45),
      lampGeo: new THREE.CylinderGeometry(0.17, 0.17, 0.05, 16),
      haloGeo: new THREE.CircleGeometry(1.6, 24),
    }),
    [],
  );
  useEffect(
    () => () => {
      for (const m of mats.values()) Object.values(m).forEach((x) => x.dispose());
      shared.pole.dispose();
      shared.housing.dispose();
      shared.poleGeo.dispose();
      shared.armGeo.dispose();
      shared.headGeo.dispose();
      shared.lampGeo.dispose();
      shared.haloGeo.dispose();
    },
    [mats, shared],
  );

  useFrame(() => {
    for (const jn of sim.junctions) {
      for (const g of jn.g.plan.groups) {
        const m = mats.get(`${jn.g.id}|${g}`);
        if (!m) continue;
        const color = jn.lightOfGroup(g).color;
        for (const c of ORDER) m[c].color.set(c === color ? COLORS[c].on : COLORS[c].off);
        m.halo.color.set(COLORS[color].on);
      }
    }
  });

  return (
    <group>
      {spots.map((s, i) => {
        const m = mats.get(`${s.junction}|${s.group}`);
        if (!m) return null;
        const armLen = Math.hypot(s.hx - s.x, s.hy - s.y);
        const armRot = Math.atan2(s.hy - s.y, s.hx - s.x);
        return (
          <group key={i}>
            <mesh geometry={shared.poleGeo} material={shared.pole} position={[s.x, 2.8, -s.y]} />
            {/* Cần đèn: hộp dài 1 m kéo giãn theo chiều dài, xoay theo hướng từ chân cột tới đầu đèn */}
            <mesh
              geometry={shared.armGeo}
              material={shared.pole}
              position={[(s.x + s.hx) / 2, 5.45, -(s.y + s.hy) / 2]}
              rotation={[0, armRot, 0]}
              scale={[armLen, 1, 1]}
            />
            <group position={[s.hx, 4.75, -s.hy]} rotation={[0, headingToRotY(s.rot), 0]}>
              <mesh geometry={shared.headGeo} material={shared.housing} />
              {ORDER.map((c, k) => (
                <mesh key={c} geometry={shared.lampGeo} material={m[c]} position={[0, 0.45 - k * 0.45, 0.24]} rotation={[Math.PI / 2, 0, 0]} />
              ))}
            </group>
            {markers && <mesh geometry={shared.haloGeo} material={m.halo} position={[s.hx, 6.4, -s.hy]} rotation={[-Math.PI / 2, 0, 0]} />}
          </group>
        );
      })}
    </group>
  );
}
