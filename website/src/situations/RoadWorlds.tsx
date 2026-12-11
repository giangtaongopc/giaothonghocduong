// Cảnh 3D NGÃ BA CHỮ T và KHÚC CUA KHUẤT (tĩnh). Hình học lấy từ roads.ts để khớp đường đi của xe. Hình khối đơn giản,
// nhẹ cho máy yếu. Vạch tim đường màu vàng, vạch dừng / vạch mép màu trắng (QCVN 41 Phụ lục G – minh hoạ).
import { useMemo } from "react";
import * as THREE from "three";
import { KC, NB } from "./roads";
import { TOON } from "@/game/theme";

const YELLOW_LINE = TOON.lineYellow;

function useMats() {
  return useMemo(() => {
    const m = (c: string) => new THREE.MeshLambertMaterial({ color: c });
    return {
      asphalt: m(TOON.asphalt),
      branch: m(TOON.asphaltDark),
      white: m(TOON.line),
      yellow: m(YELLOW_LINE),
      walk: m(TOON.sidewalk),
      grass: m(TOON.grass),
      wall: m("#D9CBB0"),
      roof: m("#B5543C"),
      leaf: m("#3F8F4A"),
      trunk: m("#7A5A3A"),
      rail: m("#C8CDD3"),
    };
  }, []);
}

type Mats = ReturnType<typeof useMats>;

/** Dải phẳng nằm trên mặt đất dọc theo đường gấp khúc (x, y bản đồ) – bề rộng w, độ cao y. */
function Ribbon({ pts, w, y, mat, dash }: { pts: readonly { x: number; y: number }[]; w: number; y: number; mat: THREE.Material; dash?: [number, number] }) {
  const geo = useMemo(() => {
    const pos: number[] = [];
    const idx: number[] = [];
    // chia theo độ dài cung để vẽ nét đứt
    let s = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[i + 1];
      const len = Math.hypot(b.x - a.x, b.y - a.y);
      const mid = s + len / 2;
      s += len;
      if (dash && mid % (dash[0] + dash[1]) > dash[0]) continue;
      const nx = (-(b.y - a.y) / len) * (w / 2);
      const ny = ((b.x - a.x) / len) * (w / 2);
      const k = pos.length / 3;
      pos.push(a.x + nx, y, -(a.y + ny), a.x - nx, y, -(a.y - ny), b.x + nx, y, -(b.y + ny), b.x - nx, y, -(b.y - ny));
      idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [pts, w, y, dash]);
  return <mesh geometry={geo} material={mat} />;
}

function Tree({ x, y, m, s = 1 }: { x: number; y: number; m: Mats; s?: number }) {
  return (
    <group position={[x, 0, -y]} scale={s}>
      <mesh position={[0, 1.2, 0]} material={m.trunk}>
        <cylinderGeometry args={[0.15, 0.2, 2.4, 6]} />
      </mesh>
      <mesh position={[0, 3.4, 0]} material={m.leaf}>
        <icosahedronGeometry args={[1.8, 0]} />
      </mesh>
    </group>
  );
}

function House({ x, y, w, d, h, c, m }: { x: number; y: number; w: number; d: number; h: number; c: string; m: Mats }) {
  return (
    <group position={[x, 0, -y]}>
      <mesh position={[0, h / 2, 0]}>
        <boxGeometry args={[w, h, d]} />
        <meshLambertMaterial color={c} />
      </mesh>
      <mesh position={[0, h + 0.25, 0]} material={m.roof}>
        <boxGeometry args={[w + 0.4, 0.5, d + 0.4]} />
      </mesh>
    </group>
  );
}

function line(x0: number, y0: number, x1: number, y1: number, n = 2): { x: number; y: number }[] {
  const k = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / n) + 1);
  return Array.from({ length: k }, (_, i) => ({ x: x0 + ((x1 - x0) * i) / (k - 1), y: y0 + ((y1 - y0) * i) / (k - 1) }));
}

const COLORS = ["#E8D9B5", "#CFD8E3", "#E3C7B8", "#D7E3C9", "#F2D7C9", "#DDE7EE", "#EAD9C2"];

/** NGÃ BA CHỮ T: đường chính Đông – Tây, đường nhánh từ phía Nam. Nhà ở hai góc che bớt tầm nhìn từ đường nhánh. */
export function NgaBaWorld() {
  const m = useMats();
  const L = NB.len;
  const H = NB.half;
  const B = NB.branchHalf;
  const sw = NB.sidewalk;
  const houses = useMemo(() => {
    const out: { x: number; y: number; w: number; d: number; h: number; c: string }[] = [];
    let k = 11;
    // phía Bắc đường chính: một dãy nhà liền
    for (let x = -L; x < L; x += 9) out.push({ x: x + 4.5, y: H + sw + 5, w: 8.6, d: 9, h: 6 + (k = (k * 7 + 3) % 13) / 2, c: COLORS[k % COLORS.length] });
    // phía Nam: hai bên đường nhánh, sát góc → che tầm nhìn sang hai phía khi còn xa vạch dừng
    for (const side of [-1, 1])
      for (let x = B + sw + 0.5; x < L; x += 9)
        out.push({ x: side * (x + 4.5), y: -(H + sw + 5), w: 8.6, d: 9, h: 6 + (k = (k * 5 + 1) % 11) / 2, c: COLORS[k % COLORS.length] });
    for (const side of [-1, 1])
      for (let y = H + sw + 10; y < 90; y += 9)
        out.push({ x: side * (B + sw + 5), y: -(y + 4.5), w: 9, d: 8.6, h: 5 + (k = (k * 3 + 5) % 9) / 2, c: COLORS[k % COLORS.length] });
    return out;
  }, [L, H, B, sw]);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={m.grass}>
        <planeGeometry args={[400, 400]} />
      </mesh>
      {/* đường chính + đường nhánh */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]} material={m.asphalt}>
        <planeGeometry args={[2 * L, 2 * H]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, (H + 100) / 2]} material={m.branch}>
        <planeGeometry args={[2 * B, 100 - H]} />
      </mesh>
      {/* vỉa hè (ngắt ở miệng đường nhánh) */}
      <mesh position={[0, 0.08, -(H + sw / 2)]} material={m.walk}>
        <boxGeometry args={[2 * L, 0.16, sw]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh position={[side * (B + (L - B) / 2), 0.08, H + sw / 2]} material={m.walk}>
            <boxGeometry args={[L - B, 0.16, sw]} />
          </mesh>
          <mesh position={[side * (B + sw / 2), 0.08, (H + sw + 100) / 2]} material={m.walk}>
            <boxGeometry args={[sw, 0.16, 100 - H - sw]} />
          </mesh>
        </group>
      ))}
      {/* tim đường chính: vàng, đứt nét (liền đoạn gần ngã ba) */}
      <Ribbon pts={line(-L, 0, -14, 0)} w={0.15} y={0.02} mat={m.yellow} dash={[3, 6]} />
      <Ribbon pts={line(14, 0, L, 0)} w={0.15} y={0.02} mat={m.yellow} dash={[3, 6]} />
      <Ribbon pts={line(-14, 0, 14, 0)} w={0.15} y={0.02} mat={m.yellow} />
      {/* vạch phân làn ô tô / xe máy (trắng, đứt) */}
      {[-1, 1].map((side) => (
        <Ribbon key={side} pts={line(-L, side * NB.laneSplit, L, side * NB.laneSplit)} w={0.12} y={0.02} mat={m.white} dash={[2, 4]} />
      ))}
      {/* đường nhánh: tim vàng + vạch dừng trắng (chiều đi lên) */}
      <Ribbon pts={line(0, -100, 0, -H - 0.2)} w={0.12} y={0.021} mat={m.yellow} dash={[2, 4]} />
      <Ribbon pts={line(0.1, NB.stopY, B - 0.1, NB.stopY)} w={0.4} y={0.022} mat={m.white} />
      {houses.map((h) => (
        <House key={`${h.x}:${h.y}`} {...h} m={m} />
      ))}
      {[-60, -35, 30, 55, 85].map((x) => (
        <Tree key={x} x={x} y={H + sw - 0.8} m={m} />
      ))}
    </group>
  );
}

/** KHÚC CUA KHUẤT: đường 2 chiều cua trái 90°, phía trong cua có tường rào + cây che tầm nhìn, phía ngoài có lan can. */
export function KhucCuaWorld() {
  const m = useMats();
  const center = useMemo(() => {
    const pts: { x: number; y: number }[] = [];
    for (let y = -KC.len; y < 0; y += 2) pts.push({ x: 0, y });
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * (Math.PI / 2);
      pts.push({ x: -KC.r + KC.r * Math.cos(a), y: KC.r * Math.sin(a) });
    }
    for (let x = -KC.r - 2; x > -KC.r - KC.len; x -= 2) pts.push({ x, y: KC.r });
    return pts;
  }, []);
  const offset = (d: number) =>
    center.map((p, i) => {
      const q = center[Math.min(i + 1, center.length - 1)];
      const o = center[Math.max(i - 1, 0)];
      const dx = q.x - o.x;
      const dy = q.y - o.y;
      const l = Math.hypot(dx, dy) || 1;
      return { x: p.x + (dy / l) * d, y: p.y - (dx / l) * d };
    });
  const edgeR = useMemo(() => offset(KC.half - 0.25), [center]); // eslint-disable-line react-hooks/exhaustive-deps
  const edgeL = useMemo(() => offset(-(KC.half - 0.25)), [center]); // eslint-disable-line react-hooks/exhaustive-deps
  // tường rào phía trong cua (che khuất): cung bán kính r − half − 3
  const wall = useMemo(() => {
    const out: { x: number; y: number; a: number }[] = [];
    const R = KC.r - KC.half - 3.2;
    for (let i = 0; i <= 14; i++) {
      const a = 0.08 + (i / 14) * (Math.PI / 2 - 0.16);
      out.push({ x: -KC.r + R * Math.cos(a), y: R * Math.sin(a), a });
    }
    return out;
  }, []);
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]} material={m.grass}>
        <planeGeometry args={[420, 420]} />
      </mesh>
      <Ribbon pts={center} w={2 * KC.half + 2 * KC.shoulder} y={0.004} mat={m.walk} />
      <Ribbon pts={center} w={2 * KC.half} y={0.008} mat={m.asphalt} />
      {/* vạch tim đường liền, màu vàng (không được lấn làn, đè vạch) + vạch mép trắng */}
      <Ribbon pts={center} w={0.15} y={0.02} mat={m.yellow} />
      <Ribbon pts={edgeR} w={0.12} y={0.02} mat={m.white} />
      <Ribbon pts={edgeL} w={0.12} y={0.02} mat={m.white} />
      {/* tường rào + cây phía trong cua */}
      {wall.map((w, i) => (
        <mesh key={i} position={[w.x, 1.4, -w.y]} rotation={[0, w.a, 0]} material={m.wall}>
          <boxGeometry args={[0.3, 2.8, 2.3]} />
        </mesh>
      ))}
      {wall
        .filter((_, i) => i % 2 === 0)
        .map((w, i) => (
          <Tree key={i} x={-KC.r + (KC.r - KC.half - 8) * Math.cos(w.a)} y={(KC.r - KC.half - 8) * Math.sin(w.a)} m={m} s={1.3} />
        ))}
      <House x={-KC.r + 8} y={10} w={10} d={10} h={7} c="#E3C7B8" m={m} />
      <House x={-KC.r - 2} y={6} w={9} d={8} h={6} c="#CFD8E3" m={m} />
      {/* lan can phòng hộ phía ngoài cua */}
      {Array.from({ length: 22 }, (_, i) => {
        const a = (i / 21) * (Math.PI / 2);
        const R = KC.r + KC.half + KC.shoulder + 0.4;
        return (
          <mesh key={i} position={[-KC.r + R * Math.cos(a), 0.55, -R * Math.sin(a)]} rotation={[0, a, 0]} material={m.rail}>
            <boxGeometry args={[0.12, 0.35, 2.6]} />
          </mesh>
        );
      })}
      {[-90, -70, -50, -30].map((y) => (
        <Tree key={y} x={-(KC.half + KC.shoulder + 3)} y={y} m={m} />
      ))}
      {[-60, -40].map((y) => (
        <House key={y} x={KC.half + KC.shoulder + 8} y={y} w={9} d={10} h={6} c="#EAD9C2" m={m} />
      ))}
    </group>
  );
}
