// Cảnh VÒNG XOAY 3D (tĩnh): mặt đường vòng 2 làn, đảo tròn trồng hoa, 4 nhánh có vạch làn, vạch nhường đường ở chỗ
// nhập, vạch người đi bộ, vỉa hè, nhà, cây, trạm xe buýt ở lối ra phía Bắc. Hình học lấy từ roundabout.ts (RB) để
// khớp đường đi của xe. Hình khối đơn giản, gộp vật liệu – nhẹ cho máy yếu.
import { useMemo } from "react";
import * as THREE from "three";
import { RoadSigns } from "@/game/components/RoadSigns";
import { BusStop } from "@/game/components/StreetProps";
import type { RoadSignSpot } from "@/game/logic/roadSigns";
import { ARM_ANGLE, RB, type Arm } from "./roundabout";

const ARMS: Arm[] = ["dong", "bac", "tay", "nam"];
const ASPHALT = "#4B5260";
const LINE = "#F4F4EE";
const YELLOW = "#F2B705";
const SIDEWALK = "#C9C2B3";
const GRASS = "#9CC67A";

/**
 * Biển báo mỗi nhánh, bên phải chiều xe đi VÀO vòng xoay (vỉa hè), mặt biển nhìn ra ngoài nhánh (về phía xe tới):
 * cảnh báo sắp tới vòng xuyến từ xa, cảnh báo người đi bộ, biển nơi người đi bộ sang đường ngay vạch, biển vòng xuyến
 * trước chỗ nhập.
 */
const SIGN_PLAN: { kind: RoadSignSpot["kind"]; d: number }[] = [
  { kind: "canh-bao-vong-xuyen", d: 56 },
  { kind: "nguoi-di-bo", d: 40 },
  { kind: "vong-xuyen", d: 27 },
  { kind: "cho-qua-duong", d: 21 },
];
const SIGNS: RoadSignSpot[] = ARMS.flatMap((arm) => {
  const a = (ARM_ANGLE[arm] * Math.PI) / 180;
  const side = RB.half + 1.1;
  return SIGN_PLAN.map(({ kind, d }) => ({ kind, x: Math.cos(a) * d - Math.sin(a) * side, y: Math.sin(a) * d + Math.cos(a) * side, face: a }));
});

/** Đặt vật theo toạ độ bản đồ (x Đông, y Bắc) → three (x, h, −y), quay theo góc bản đồ (rad). */
function useMats() {
  return useMemo(() => {
    const m = (c: string, extra: Partial<THREE.MeshStandardMaterialParameters> = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.9, ...extra });
    return {
      asphalt: m(ASPHALT),
      line: m(LINE, { roughness: 0.6 }),
      yellow: m(YELLOW, { roughness: 0.6 }),
      sidewalk: m(SIDEWALK),
      grass: m(GRASS),
      island: m("#7FB35A"),
      curb: m("#E8E4DA"),
      flower: m("#E5383B"),
      flower2: m("#FFC20E"),
      trunk: m("#7A5230"),
      leaf: m("#3F8F3A"),
    };
  }, []);
}

/** Vạch đứt quãng theo vòng tròn bán kính r. */
function DashedRing({ r, mat, dash = 2, gap = 2, w = 0.15 }: { r: number; mat: THREE.Material; dash?: number; gap?: number; w?: number }) {
  const n = Math.floor((2 * Math.PI * r) / (dash + gap));
  const items = Array.from({ length: n }, (_, i) => (i / n) * Math.PI * 2);
  return (
    <>
      {items.map((a) => (
        <mesh key={a} position={[Math.cos(a) * r, 0.03, -Math.sin(a) * r]} rotation={[-Math.PI / 2, 0, a + Math.PI / 2]} material={mat}>
          <planeGeometry args={[dash, w]} />
        </mesh>
      ))}
    </>
  );
}

function Arm3D({ arm, m }: { arm: Arm; m: ReturnType<typeof useMats> }) {
  const a = (ARM_ANGLE[arm] * Math.PI) / 180;
  const start = RB.outer - 1.5;
  const len = RB.armLength;
  const mid = start + len / 2;
  const rotY = a; // trục nhánh dọc theo hướng a
  const along = (d: number, side: number, h = 0.01): [number, number, number] => [
    Math.cos(a) * d - Math.sin(a) * side,
    h,
    -(Math.sin(a) * d + Math.cos(a) * side),
  ];
  const zebra = Array.from({ length: 7 }, (_, i) => -RB.half + 1 + i * 2);
  return (
    <group>
      {/* mặt đường + vỉa hè hai bên */}
      <mesh position={along(mid, 0)} rotation={[-Math.PI / 2, 0, rotY]} material={m.asphalt} receiveShadow>
        <planeGeometry args={[len, RB.half * 2]} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={along(mid + 2, s * (RB.half + RB.sidewalk / 2), 0.08)} rotation={[0, rotY, 0]} material={m.sidewalk}>
          <boxGeometry args={[len - 4, 0.16, RB.sidewalk]} />
        </mesh>
      ))}
      {/* tim đường: vạch vàng kép */}
      {[-0.15, 0.15].map((o) => (
        <mesh key={o} position={along(mid + 4, o, 0.02)} rotation={[-Math.PI / 2, 0, rotY]} material={m.yellow}>
          <planeGeometry args={[len - 8, 0.12]} />
        </mesh>
      ))}
      {/* vạch chia làn ô tô / xe máy (đứt quãng) hai chiều */}
      {[-1, 1].flatMap((s) =>
        Array.from({ length: 12 }, (_, i) => (
          <mesh key={`${s}:${i}`} position={along(start + 10 + i * 5, s * RB.lane, 0.02)} rotation={[-Math.PI / 2, 0, rotY]} material={m.line}>
            <planeGeometry args={[2.5, 0.12]} />
          </mesh>
        )),
      )}
      {/* vạch người đi bộ qua đường */}
      {zebra.map((o) => (
        <mesh key={o} position={along(start + 6, o, 0.025)} rotation={[-Math.PI / 2, 0, rotY]} material={m.line}>
          <planeGeometry args={[3.2, 1]} />
        </mesh>
      ))}
      {/* vạch nhường đường (răng cưa) ở chỗ nhập – nửa đường chiều vào (bên phải chiều đi vào = phía side dương) */}
      {Array.from({ length: 7 }, (_, i) => 0.4 + i * 0.95).map((o) => (
        <mesh key={o} position={along(start + 2.2, o, 0.03)} rotation={[-Math.PI / 2, 0, rotY + Math.PI / 4]} material={m.line}>
          <planeGeometry args={[0.5, 0.5]} />
        </mesh>
      ))}
    </group>
  );
}

function Tree({ x, y, m, s = 1 }: { x: number; y: number; m: ReturnType<typeof useMats>; s?: number }) {
  return (
    <group position={[x, 0, -y]} scale={s}>
      <mesh position={[0, 1.2, 0]} material={m.trunk}>
        <cylinderGeometry args={[0.18, 0.24, 2.4, 6]} />
      </mesh>
      <mesh position={[0, 3.2, 0]} material={m.leaf} castShadow>
        <icosahedronGeometry args={[1.6, 0]} />
      </mesh>
    </group>
  );
}

const BUILDINGS: { x: number; y: number; w: number; d: number; h: number; c: string }[] = [
  { x: 34, y: 34, w: 18, d: 16, h: 12, c: "#E8D9B5" },
  { x: -34, y: 34, w: 16, d: 18, h: 9, c: "#CFD8E3" },
  { x: -34, y: -34, w: 18, d: 16, h: 15, c: "#E3C7B8" },
  { x: 36, y: -34, w: 20, d: 14, h: 8, c: "#D7E3C9" },
  { x: 58, y: 30, w: 14, d: 12, h: 18, c: "#C9D3E8" },
  { x: -58, y: -30, w: 14, d: 12, h: 11, c: "#EAD9C2" },
];

export function RoundaboutWorld({ busStop = { x: RB.half + 2.2, y: 44 }, showSigns = true }: { busStop?: { x: number; y: number }; showSigns?: boolean }) {
  const m = useMats();
  const flowers = useMemo(() => Array.from({ length: 28 }, (_, i) => (i / 28) * Math.PI * 2), []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={m.grass} receiveShadow>
        <planeGeometry args={[260, 260]} />
      </mesh>
      {/* mặt đường vòng xoay */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={m.asphalt} receiveShadow>
        <ringGeometry args={[RB.island, RB.outer, 96]} />
      </mesh>
      {/* vạch chia 2 làn trong vòng + mép ngoài */}
      <DashedRing r={(RB.inner + RB.ring) / 2 + 0.3} mat={m.line} />
      {/* đảo tròn: bó vỉa, cỏ, hoa, cây giữa */}
      <mesh position={[0, 0.12, 0]} material={m.curb}>
        <cylinderGeometry args={[RB.island, RB.island, 0.24, 64]} />
      </mesh>
      <mesh position={[0, 0.26, 0]} material={m.island}>
        <cylinderGeometry args={[RB.island - 0.4, RB.island - 0.4, 0.06, 64]} />
      </mesh>
      {flowers.map((a, i) => (
        <mesh key={a} position={[Math.cos(a) * (RB.island - 1.2), 0.45, -Math.sin(a) * (RB.island - 1.2)]} material={i % 2 ? m.flower : m.flower2}>
          <sphereGeometry args={[0.4, 8, 6]} />
        </mesh>
      ))}
      <Tree x={0} y={0} m={m} s={1.6} />
      {ARMS.map((a) => (
        <Arm3D key={a} arm={a} m={m} />
      ))}
      {/* vỉa hè bo quanh các góc giữa hai nhánh */}
      {[45, 135, 225, 315].map((d) => {
        const a = (d * Math.PI) / 180;
        const r = RB.outer + 9;
        return (
          <mesh key={d} position={[Math.cos(a) * r, 0.08, -Math.sin(a) * r]} rotation={[0, a, 0]} material={m.sidewalk}>
            <boxGeometry args={[14, 0.16, 14]} />
          </mesh>
        );
      })}
      {BUILDINGS.map((b) => (
        <mesh key={`${b.x}:${b.y}`} position={[b.x, b.h / 2, -b.y]} castShadow>
          <boxGeometry args={[b.w, b.h, b.d]} />
          <meshStandardMaterial color={b.c} roughness={0.85} />
        </mesh>
      ))}
      {[
        [24, 22],
        [-24, 22],
        [-24, -22],
        [24, -22],
        [24, 48],
        [-24, -48],
        [-48, 24],
        [48, -24],
      ].map(([x, y]) => (
        <Tree key={`${x}:${y}`} x={x} y={y} m={m} />
      ))}
      {showSigns && <RoadSigns spots={SIGNS} />}
      {/* trạm xe buýt ở lối ra phía Bắc, vỉa hè phía Đông (tình huống xe buýt tấp trạm) */}
      <BusStop at={busStop} sign={{ x: busStop.x - 1.4, y: busStop.y - 4 }} />
    </group>
  );
}
