// Cảnh CHÂN CẦU VƯỢT 3D: đường rộng mỗi chiều 9 m; từ y = OVER.rampY hai làn sát tim đường lên dốc cầu vượt (chỉ ô
// tô), dải phân cách, đường gom hai bên đi dưới đất cho xe máy, xe đạp điện. Biển cấm xe đạp điện ở mũi dải phân cách,
// bảng chỉ dẫn vào đường gom. Độ cao mặt cầu: street.ts groundAt (xe trên cầu được nâng theo dốc).
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoadSigns } from "@/game/components/RoadSigns";
import { makeLabelTexture } from "@/game/components/three-utils";
import type { RoadSignSpot } from "@/game/logic/roadSigns";
import { OVER } from "./street";

const S = -Math.PI / 2;
const SIGNS: RoadSignSpot[] = [
  {
    kind: "cam-xe-dap",
    x: (OVER.ramp + OVER.gom) / 2,
    y: OVER.rampY - 1.2,
    face: S,
    h: 2.2,
  },
  { kind: "cam-xe-dap", x: OVER.half + 1, y: OVER.rampY - 50, face: S },
];

export function OverpassWorld() {
  const m = useMemo(() => {
    const mk = (c: string) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
    return {
      asphalt: mk("#4B5260"),
      deck: mk("#565D6A"),
      line: mk("#F4F4EE"),
      yellow: mk("#F2B705"),
      grass: mk("#9CC67A"),
      concrete: mk("#C8C3B8"),
      walk: mk("#C9C2B3"),
    };
  }, []);
  const L = OVER.len;
  const top = (L - OVER.rampY) * OVER.grade;
  // khối dốc cầu (hình nêm) – cắt dọc theo trục đường, đùn ngang hết bề rộng hai làn lên cầu của cả hai chiều
  const wedge = useMemo(() => {
    const sh = new THREE.Shape([
      new THREE.Vector2(OVER.rampY, 0),
      new THREE.Vector2(L, top),
      new THREE.Vector2(L, 0),
    ]);
    return new THREE.ExtrudeGeometry(sh, {
      depth: OVER.ramp * 2 + 0.2,
      bevelEnabled: false,
    });
  }, [L, top]);
  useEffect(() => () => wedge.dispose(), [wedge]);
  const board = useMemo(
    () =>
      makeLabelTexture("XE MÁY, XE ĐẠP ĐIỆN → ĐƯỜNG GOM", {
        bg: "#1F4E9C",
        fg: "#FFFFFF",
        width: 1024,
        height: 160,
      }),
    [],
  );
  useEffect(() => () => board.dispose(), [board]);
  const slope = Math.atan(OVER.grade);
  const deckLen = (L - OVER.rampY) / Math.cos(slope);
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        material={m.grass}
      >
        <planeGeometry args={[400, 400]} />
      </mesh>
      {/* mặt đường dưới đất (cả bề rộng) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        material={m.asphalt}
      >
        <planeGeometry args={[OVER.half * 2, L * 2]} />
      </mesh>
      {/* tim đường vàng kép, vạch chia làn (đứt quãng) trước chân cầu */}
      {[-0.15, 0.15].map((o) => (
        <mesh
          key={o}
          position={[o, 0.02, -(OVER.rampY - L) / 2]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={m.yellow}
        >
          <planeGeometry args={[0.12, L + OVER.rampY]} />
        </mesh>
      ))}
      {Array.from({ length: 30 }, (_, i) => -L + 3 + i * 6)
        .filter((y) => y < OVER.rampY - 2)
        .flatMap((y) =>
          [-1, 1].map((sd) => (
            <mesh
              key={`${sd}:${y}`}
              position={[sd * OVER.ramp, 0.02, -y]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={m.line}
            >
              <planeGeometry args={[0.13, 3]} />
            </mesh>
          )),
        )}
      {/* vạch mép đường */}
      {[-1, 1].map((sd) => (
        <mesh
          key={sd}
          position={[sd * (OVER.half - 0.2), 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={m.line}
        >
          <planeGeometry args={[0.15, L * 2]} />
        </mesh>
      ))}
      {/* khối dốc + mặt cầu + lan can */}
      <mesh
        geometry={wedge}
        rotation={[0, Math.PI / 2, 0]}
        position={[-OVER.ramp - 0.1, 0, 0]}
        material={m.concrete}
      />
      <mesh
        position={[0, top / 2 + 0.03, -(OVER.rampY + L) / 2]}
        rotation={[-Math.PI / 2 + slope, 0, 0]}
        material={m.deck}
      >
        <planeGeometry args={[OVER.ramp * 2, deckLen]} />
      </mesh>
      {[-1, 1].map((sd) => (
        <mesh
          key={`p${sd}`}
          position={[
            sd * (OVER.ramp + 0.05),
            top / 2 + 0.5,
            -(OVER.rampY + L) / 2,
          ]}
          rotation={[slope, 0, 0]}
          material={m.concrete}
        >
          <boxGeometry args={[0.25, 1, deckLen]} />
        </mesh>
      ))}
      {/* dải phân cách giữa làn lên cầu và đường gom (mũi tại chân cầu) */}
      {[-1, 1].map((sd) => (
        <mesh
          key={`d${sd}`}
          position={[
            (sd * (OVER.ramp + OVER.gom)) / 2,
            0.2,
            -(OVER.rampY + L) / 2,
          ]}
          material={m.concrete}
        >
          <boxGeometry args={[OVER.gom - OVER.ramp, 0.4, L - OVER.rampY]} />
        </mesh>
      ))}
      {/* vỉa hè ngoài cùng */}
      {[-1, 1].map((sd) => (
        <mesh
          key={`w${sd}`}
          position={[sd * (OVER.half + 2), 0.08, 0]}
          material={m.walk}
        >
          <boxGeometry args={[4, 0.16, L * 2]} />
        </mesh>
      ))}
      {/* bảng chỉ dẫn vào đường gom (phía phải chiều đi lên Bắc) */}
      <group position={[OVER.half + 1.2, 0, -(OVER.rampY - 28)]}>
        {[-1.6, 1.6].map((dx) => (
          <mesh key={dx} position={[dx, 1.6, 0]} material={m.concrete}>
            <cylinderGeometry args={[0.06, 0.06, 3.2, 8]} />
          </mesh>
        ))}
        <mesh position={[0, 3.1, 0.05]}>
          <planeGeometry args={[4.2, 0.7]} />
          <meshBasicMaterial map={board} toneMapped={false} />
        </mesh>
      </group>
      <RoadSigns spots={SIGNS} />
    </group>
  );
}
