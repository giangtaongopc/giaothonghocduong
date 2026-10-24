// Cảnh ĐƯỜNG TRƯỚC CỔNG TRƯỜNG 3D (tĩnh): mặt đường 2 chiều, vạch kẻ, vỉa hè, lối vào cổng trường, hàng rào, dãy
// lớp học, cột cờ, nhà phố bên kia đường, cây, biển báo (trẻ em, người đi bộ, nơi sang đường), xe bán đồ ăn sáng ở góc
// cổng (tuỳ tình huống). Hình học lấy từ street.ts để khớp đường đi của xe. Hình khối đơn giản – nhẹ cho máy yếu.
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { RoadSigns } from "@/game/components/RoadSigns";
import { makeLabelTexture } from "@/game/components/three-utils";
import type { RoadSignSpot } from "@/game/logic/roadSigns";
import { ST } from "./street";
import type { StreetOpts } from "./types";

const N = Math.PI / 2;
const S = -Math.PI / 2;

/** Biển báo: chiều lên phía Bắc (vỉa hè Đông, mặt nhìn về phía Nam) và chiều xuống phía Nam (vỉa hè Tây). */
const SIGNS: RoadSignSpot[] = [
  { kind: "tre-em", x: ST.half + 1, y: -32, face: S },
  { kind: "nguoi-di-bo", x: ST.half + 1, y: -6, face: S },
  {
    kind: "cho-qua-duong",
    x: ST.half + 1,
    y: ST.zebraY - ST.zebraW / 2 - 1.2,
    face: S,
  },
  { kind: "tre-em", x: -ST.half - 1, y: 88, face: N },
  { kind: "nguoi-di-bo", x: -ST.half - 1, y: 50, face: N },
  {
    kind: "cho-qua-duong",
    x: -ST.half - 1,
    y: ST.zebraY + ST.zebraW / 2 + 1.2,
    face: N,
  },
];

const SHOPS: { y: number; w: number; h: number; c: string }[] = [
  { y: -60, w: 12, h: 9, c: "#E8D9B5" },
  { y: -46, w: 10, h: 12, c: "#CFD8E3" },
  { y: -33, w: 11, h: 8, c: "#E3C7B8" },
  { y: -20, w: 9, h: 13, c: "#D7E3C9" },
  { y: -8, w: 11, h: 10, c: "#F2D7C9" },
  { y: 5, w: 10, h: 8, c: "#DDE7EE" },
  { y: 18, w: 12, h: 11, c: "#EAD9C2" },
  { y: 32, w: 10, h: 9, c: "#E4E9D6" },
  { y: 45, w: 11, h: 14, c: "#E8D9B5" },
  { y: 58, w: 10, h: 8, c: "#CFD8E3" },
  { y: 71, w: 12, h: 10, c: "#E3C7B8" },
];

function useMats() {
  return useMemo(() => {
    const m = (c: string) =>
      new THREE.MeshStandardMaterial({ color: c, roughness: 0.9 });
    return {
      asphalt: m("#4B5260"),
      line: m("#F4F4EE"),
      sidewalk: m("#C9C2B3"),
      ramp: m("#B8B1A3"),
      grass: m("#9CC67A"),
      fence: m("#E8E4DA"),
      rail: m("#2F6E3B"),
      wall: m("#F3DE8A"),
      roof: m("#C2553D"),
      window: m("#5C8FB8"),
      trunk: m("#7A5230"),
      leaf: m("#3F8F3A"),
      pole: m("#9AA1AE"),
      flag: m("#DA251D"),
      cart: m("#D9D2C0"),
      umbrella: m("#E5383B"),
    };
  }, []);
}

function Tree({
  x,
  y,
  m,
}: {
  x: number;
  y: number;
  m: ReturnType<typeof useMats>;
}) {
  return (
    <group position={[x, 0, -y]}>
      <mesh position={[0, 1.2, 0]} material={m.trunk}>
        <cylinderGeometry args={[0.18, 0.24, 2.4, 6]} />
      </mesh>
      <mesh position={[0, 3.3, 0]} material={m.leaf}>
        <icosahedronGeometry args={[1.7, 0]} />
      </mesh>
    </group>
  );
}

export function SchoolStreetWorld({ opts }: { opts: StreetOpts }) {
  const m = useMats();
  const L = ST.len;
  const sw = ST.sidewalk;
  const g0 = ST.gateY - ST.gateW / 2;
  const g1 = ST.gateY + ST.gateW / 2;
  // "none": đường trục không có trường – nhà phố hai bên, không vạch qua đường, không biển trẻ em
  const school = opts.school !== "none";
  const name = opts.school === "tieu-hoc" ? "TRƯỜNG TIỂU HỌC" : "TRƯỜNG THPT";
  const sign = useMemo(
    () =>
      makeLabelTexture(name, {
        bg: "#1F4E9C",
        fg: "#FFFFFF",
        width: 1024,
        height: 160,
      }),
    [name],
  );
  useEffect(() => () => sign.dispose(), [sign]);
  const dashes = useMemo(
    () =>
      Array.from({ length: Math.floor((2 * L) / 6) }, (_, i) => -L + 3 + i * 6),
    [L],
  );
  const zebra = useMemo(
    () => Array.from({ length: 12 }, (_, i) => -ST.half + 0.5 + i),
    [],
  );
  // vỉa hè phía Đông bị ngắt ở lối vào cổng trường
  const eastWalks: [number, number][] = school
    ? [
        [-L, g0],
        [g1, L],
      ]
    : [[-L, L]];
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
        <planeGeometry args={[ST.half * 2, L * 2]} />
      </mesh>
      {/* tim đường (đứt quãng), vạch chia làn ô tô / xe máy (đứt quãng), vạch mép đường (liền) */}
      {dashes.flatMap((y) =>
        [0, ST.laneSplit, -ST.laneSplit].map((x) =>
          school && Math.abs(y - ST.zebraY) < 4 ? null : (
            <mesh
              key={`${x}:${y}`}
              position={[x, 0.02, -y]}
              rotation={[-Math.PI / 2, 0, 0]}
              material={m.line}
            >
              <planeGeometry args={[x === 0 ? 0.15 : 0.12, 3]} />
            </mesh>
          ),
        ),
      )}
      {[-1, 1].map((s) => (
        <mesh
          key={s}
          position={[s * (ST.half - 0.2), 0.02, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
          material={m.line}
        >
          <planeGeometry args={[0.15, L * 2]} />
        </mesh>
      ))}
      {/* vạch người đi bộ qua đường trước cổng trường */}
      {school &&
        zebra.map((x) => (
          <mesh
            key={x}
            position={[x, 0.025, -ST.zebraY]}
            rotation={[-Math.PI / 2, 0, 0]}
            material={m.line}
          >
            <planeGeometry args={[0.55, ST.zebraW]} />
          </mesh>
        ))}
      {/* vỉa hè hai bên + lối vào cổng (bậc thấp) */}
      <mesh position={[-ST.half - sw / 2, 0.08, 0]} material={m.sidewalk}>
        <boxGeometry args={[sw, 0.16, L * 2]} />
      </mesh>
      {eastWalks.map(([a, b]) => (
        <mesh
          key={a}
          position={[ST.half + sw / 2, 0.08, -(a + b) / 2]}
          material={m.sidewalk}
        >
          <boxGeometry args={[sw, 0.16, b - a]} />
        </mesh>
      ))}
      {school && (
        <>
          <mesh
            position={[ST.half + sw / 2 + 3, 0.03, -ST.gateY]}
            material={m.ramp}
          >
            <boxGeometry args={[sw + 6, 0.06, ST.gateW]} />
          </mesh>
          {/* hàng rào trường (phía Đông), ngắt ở cổng */}
          {[
            [-40, g0],
            [g1, 100],
          ].map(([a, b]) => (
            <group key={a}>
              <mesh
                position={[ST.half + sw + 0.6, 0.5, -(a + b) / 2]}
                material={m.fence}
              >
                <boxGeometry args={[0.3, 1, b - a]} />
              </mesh>
              <mesh
                position={[ST.half + sw + 0.6, 1.6, -(a + b) / 2]}
                material={m.rail}
              >
                <boxGeometry args={[0.1, 1.2, b - a]} />
              </mesh>
            </group>
          ))}
          {/* cổng trường: hai trụ + biển tên */}
          {[g0 - 0.4, g1 + 0.4].map((y) => (
            <mesh
              key={y}
              position={[ST.half + sw + 0.6, 1.8, -y]}
              material={m.fence}
            >
              <boxGeometry args={[0.8, 3.6, 0.8]} />
            </mesh>
          ))}
          <mesh
            position={[ST.half + sw + 0.6, 3.9, -ST.gateY]}
            material={m.rail}
          >
            <boxGeometry args={[0.6, 1, ST.gateW + 1.6]} />
          </mesh>
          <mesh
            position={[ST.half + sw + 0.28, 3.9, -ST.gateY]}
            rotation={[0, -Math.PI / 2, 0]}
          >
            <planeGeometry args={[ST.gateW + 1.2, 0.85]} />
            <meshBasicMaterial map={sign} toneMapped={false} />
          </mesh>
          {/* dãy lớp học + mái, cột cờ trong sân */}
          <mesh position={[34, 4.5, -32]} material={m.wall}>
            <boxGeometry args={[12, 9, 56]} />
          </mesh>
          <mesh position={[34, 9.3, -32]} material={m.roof}>
            <boxGeometry args={[13, 0.6, 57]} />
          </mesh>
          {Array.from({ length: 9 }, (_, i) => 10 + i * 6).flatMap((y) =>
            [2.4, 6.2].map((h) => (
              <mesh
                key={`${y}:${h}`}
                position={[27.95, h, -y]}
                rotation={[0, -Math.PI / 2, 0]}
                material={m.window}
              >
                <planeGeometry args={[2.6, 1.6]} />
              </mesh>
            )),
          )}
          <mesh position={[20, 5, -ST.gateY]} material={m.pole}>
            <cylinderGeometry args={[0.07, 0.07, 10, 8]} />
          </mesh>
          <mesh
            position={[20, 9.2, -ST.gateY + 0.8]}
            rotation={[0, Math.PI / 2, 0]}
            material={m.flag}
          >
            <planeGeometry args={[1.6, 1.1]} />
          </mesh>
        </>
      )}
      {/* nhà phố bên kia đường */}
      {SHOPS.map((b) => (
        <mesh key={b.y} position={[-ST.half - sw - 1 - b.w / 2, b.h / 2, -b.y]}>
          <boxGeometry args={[b.w, b.h, 11.5]} />
          <meshStandardMaterial color={b.c} roughness={0.85} />
        </mesh>
      ))}
      {!school &&
        SHOPS.map((b) => (
          <mesh
            key={`e${b.y}`}
            position={[ST.half + sw + 1 + b.w / 2, b.h / 2, -(b.y + 6)]}
          >
            <boxGeometry args={[b.w, b.h * 0.9, 11.5]} />
            <meshStandardMaterial color={b.c} roughness={0.85} />
          </mesh>
        ))}
      {[-55, -40, -25, -12, 44, 60, 76, 92].map((y) => (
        <Tree key={`e${y}`} x={ST.half + sw - 0.9} y={y} m={m} />
      ))}
      {[-50, -28, -2, 40, 66].map((y) => (
        <Tree key={`w${y}`} x={-ST.half - sw + 0.9} y={y} m={m} />
      ))}
      {/* xe đẩy bán đồ ăn sáng ở góc cổng, sát vạch qua đường */}
      {opts.cart && (
        <group
          position={[ST.half + 1.6, 0.16, -(ST.zebraY - ST.zebraW / 2 - 4.5)]}
        >
          <mesh position={[0, 0.55, 0]} material={m.cart}>
            <boxGeometry args={[1.1, 1.1, 1.8]} />
          </mesh>
          <mesh position={[0, 1.6, 0]} material={m.pole}>
            <cylinderGeometry args={[0.03, 0.03, 2.2, 6]} />
          </mesh>
          <mesh position={[0, 2.6, 0]} material={m.umbrella}>
            <coneGeometry args={[1.6, 0.6, 10]} />
          </mesh>
        </group>
      )}
      {school && <RoadSigns spots={SIGNS} />}
    </group>
  );
}
