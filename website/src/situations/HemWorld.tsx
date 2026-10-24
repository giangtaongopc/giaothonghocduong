// Cảnh KHU DÂN CƯ 3D (tĩnh): đường hẹp 2 chiều, vỉa hè hẹp, dãy nhà ống sát mép đường (tường che khuất miệng hẻm), hẻm
// bên phải và bên trái, quán ăn sáng có mái che, dây điện, cây. Hình học lấy từ street.ts (HEM) để khớp đường đi của xe.
import { useMemo } from "react";
import * as THREE from "three";
import { HEM } from "./street";

const COLORS = [
  "#E8D9B5",
  "#CFD8E3",
  "#E3C7B8",
  "#D7E3C9",
  "#F2D7C9",
  "#DDE7EE",
  "#EAD9C2",
  "#E4E9D6",
  "#F3DE8A",
];

interface House {
  x: number;
  y: number;
  w: number;
  h: number;
  c: string;
}

/** Dãy nhà một bên đường (side = 1 Đông, −1 Tây), chừa miệng hẻm tại `gapY`. */
function row(side: 1 | -1, gapY: number, seed: number): House[] {
  const out: House[] = [];
  let y = -HEM.len;
  let k = seed;
  while (y < HEM.len) {
    k = (k * 1103515245 + 12345) >>> 0;
    const w = 4 + (k % 4);
    if (y + w > gapY - HEM.alleyW / 2 && y < gapY + HEM.alleyW / 2) {
      y = gapY + HEM.alleyW / 2;
      continue;
    }
    out.push({
      x: side * (HEM.half + HEM.sidewalk + 5),
      y: y + w / 2,
      w,
      h: 7 + ((k >> 5) % 9),
      c: COLORS[(k >> 9) % COLORS.length],
    });
    y += w;
  }
  return out;
}

export function HemWorld() {
  const m = useMemo(() => {
    const mk = (c: string) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
    return {
      asphalt: mk("#4B5260"),
      alley: mk("#5A606B"),
      line: mk("#F4F4EE"),
      walk: mk("#C9C2B3"),
      grass: mk("#9CC67A"),
      awning: mk("#E5383B"),
      wire: mk("#2B2B2B"),
      pole: mk("#8A919E"),
      sign: mk("#1E6FD9"),
    };
  }, []);
  const houses = useMemo(
    () => [...row(1, HEM.alleyEastY, 7), ...row(-1, HEM.alleyWestY, 19)],
    [],
  );
  const L = HEM.len;
  const dashes = useMemo(
    () =>
      Array.from(
        { length: Math.floor((2 * L) / 5) },
        (_, i) => -L + 2.5 + i * 5,
      ),
    [L],
  );
  const walkX = HEM.half + HEM.sidewalk / 2;
  return (
    <group>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, -0.02, 0]}
        material={m.grass}
      >
        <planeGeometry args={[300, 300]} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.005, 0]}
        material={m.asphalt}
      >
        <planeGeometry args={[HEM.half * 2, L * 2]} />
      </mesh>
      {/* tim đường đứt quãng */}
      {dashes.map((y) => (
        <mesh
          key={y}
          position={[0, 0.02, -y]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={m.line}
        >
          <planeGeometry args={[0.13, 2.2]} />
        </mesh>
      ))}
      {/* hai miệng hẻm: mặt đường hẻm chạy vào giữa dãy nhà */}
      {[
        [1, HEM.alleyEastY],
        [-1, HEM.alleyWestY],
      ].map(([side, y]) => (
        <mesh
          key={y}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[side * (HEM.half + 15), 0.008, -y]}
          material={m.alley}
        >
          <planeGeometry args={[30, HEM.alleyW]} />
        </mesh>
      ))}
      {/* vỉa hè hẹp hai bên (ngắt ở miệng hẻm) */}
      {(
        [
          [1, HEM.alleyEastY],
          [-1, HEM.alleyWestY],
        ] as const
      ).flatMap(([side, gy]) =>
        [
          [-L, gy - HEM.alleyW / 2],
          [gy + HEM.alleyW / 2, L],
        ].map(([a, b]) => (
          <mesh
            key={`${side}:${a}`}
            position={[side * walkX, 0.08, -(a + b) / 2]}
            material={m.walk}
          >
            <boxGeometry args={[HEM.sidewalk, 0.16, b - a]} />
          </mesh>
        )),
      )}
      {/* dãy nhà ống sát vỉa hè – tường che khuất miệng hẻm */}
      {houses.map((h) => (
        <mesh key={`${h.x}:${h.y}`} position={[h.x, h.h / 2, -h.y]}>
          <boxGeometry args={[10, h.h, h.w - 0.1]} />
          <meshStandardMaterial color={h.c} roughness={0.85} />
        </mesh>
      ))}
      {/* quán ăn sáng: mái che đỏ gắn vào mặt tiền một nhà bên phải, vươn ra trên vỉa hè */}
      <mesh position={[HEM.half + HEM.sidewalk + 0.1, 2.7, -8]} rotation={[0, 0, 0.18]} material={m.awning}>
        <boxGeometry args={[1.5, 0.08, 6]} />
      </mesh>
      {/* cột điện + dây điện vắt ngang (khu dân cư) */}
      {[-40, 0, 40, 80].map((y) => (
        <group key={y}>
          <mesh position={[-(HEM.half + 0.5), 4, -y]} material={m.pole}>
            <cylinderGeometry args={[0.12, 0.15, 8, 8]} />
          </mesh>
          <mesh
            position={[0, 7.4, -y]}
            rotation={[0, 0, Math.PI / 2]}
            material={m.wire}
          >
            <cylinderGeometry args={[0.02, 0.02, HEM.half * 2 + 6, 4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
