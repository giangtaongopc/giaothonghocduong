// Cảnh đường đèo (nhóm 16): vách đá, sườn dốc xuống vực, núi xa. Khối thấp cạnh, gập ghềnh theo hàm băm cố định (không ngẫu nhiên) – hình minh hoạ,
// không theo đèo thật nào. Vẽ bên trong GopKhoi nên mọi mặt phải quay đúng chiều ra ngoài.
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { SceneObject } from "@/diemMu/scene/types";

type P = [number, number];
type V3 = [number, number, number];
const bam = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function hinh(tam: V3[][]): THREE.BufferGeometry {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tam.flat(2), 3));
  g.computeVertexNormals();
  return g;
}
/** Chia nhỏ các cạnh dài hơn `buoc` m. */
const chia = (p: P[], buoc: number, kin: boolean): P[] =>
  p.flatMap((a, i): P[] => {
    if (!kin && i === p.length - 1) return [a];
    const b = p[(i + 1) % p.length];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / buoc));
    return Array.from({ length: n }, (_, k): P => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  });
const dienTich = (p: P[]) => p.reduce((s, [x, y], i) => s + x * p[(i + 1) % p.length][1] - p[(i + 1) % p.length][0] * y, 0) / 2;

function Khoi3({ geo, mau }: { geo: THREE.BufferGeometry; mau: string }) {
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo}>
      <meshLambertMaterial color={mau} flatShading />
    </mesh>
  );
}

/** Vách đá: chân đúng theo `poly`, càng lên cao càng ngả vào trong; đỉnh phủ cây cỏ. */
export function VachNui({ o }: { o: SceneObject }) {
  const { da, daSam, reu, dinh, bui } = useMemo(() => {
    let p = o.poly as P[];
    if (dienTich(p) < 0) p = [...p].reverse();
    p = chia(p, 4.5, true);
    const n = p.length;
    const vao = p.map((_, i): P => {
      const [a, b] = [p[(i + n - 1) % n], p[(i + 1) % n]];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
    });
    const HANG = [
      [0, 0],
      [0.28, 0.3],
      [0.56, 0.85],
      [0.82, 1.5],
      [1, 2.6],
    ];
    const v = (i: number, k: number): V3 => {
      const j = i % n;
      const [cao, lui] = HANG[k];
      const giua = k > 0 && k < 4;
      const d = lui + (giua ? bam(j, k) * 0.7 : 0);
      const y = o.h * cao + (giua ? (bam(k, j) - 0.5) * 0.9 : 0);
      return [p[j][0] + vao[j][0] * d, y, -(p[j][1] + vao[j][1] * d)];
    };
    const nhom: V3[][][] = [[], [], []];
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 4; k++) {
        const [a, b, B, A] = [v(i, k), v(i + 1, k), v(i + 1, k + 1), v(i, k + 1)];
        const q = bam(i * 3 + 1, k * 7 + 2);
        nhom[k >= 2 && q > 0.62 ? 2 : q < 0.35 ? 1 : 0].push([a, b, B], [a, B, A]);
      }
    const vien = p.map((_, i) => v(i, 4));
    const s = new THREE.Shape(vien.map(([x, , z]) => new THREE.Vector2(x, -z)));
    return {
      da: hinh(nhom[0]),
      daSam: hinh(nhom[1]),
      reu: hinh(nhom[2]),
      dinh: new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2).translate(0, o.h, 0),
      bui: vien.filter(([x, , z], i) => i % 2 === 0 && Math.hypot(x, z) < 75).map(([x, y, z], i) => ({ x, y, z, r: 1.1 + bam(i, 5) * 1.5 })),
    };
  }, [o]);
  return (
    <>
      <Khoi3 geo={da} mau="#8F7E69" />
      <Khoi3 geo={daSam} mau="#7A6A58" />
      <Khoi3 geo={reu} mau="#6E8A4C" />
      <Khoi3 geo={dinh} mau="#6B9A4B" />
      {bui.map((b, i) => (
        <mesh key={i} position={[b.x, b.y + b.r * 0.25, b.z]} scale={[b.r, b.r * 0.75, b.r]}>
          <icosahedronGeometry args={[1, 1]} />
          <meshLambertMaterial color={i % 3 ? "#4C8A3F" : "#3B7436"} flatShading />
        </mesh>
      ))}
    </>
  );
}

/** Sườn dốc: nửa đầu `poly` là mép trên (cao độ mặt đường), nửa sau (đảo chiều) là chân dốc thấp hơn `h` m. */
export function TaLuy({ o }: { o: SceneObject }) {
  const geo = useMemo(() => {
    const p = o.poly as P[];
    const m = p.length / 2;
    const tren = p.slice(0, m);
    const duoi = p.slice(m).reverse();
    const hang: [P, P][] = [];
    for (let i = 0; i + 1 < m; i++) {
      const s = Math.max(1, Math.ceil(Math.hypot(tren[i + 1][0] - tren[i][0], tren[i + 1][1] - tren[i][1]) / 9));
      for (let k = 0; k < s; k++) {
        const tron = (a: P, b: P): P => [a[0] + ((b[0] - a[0]) * k) / s, a[1] + ((b[1] - a[1]) * k) / s];
        hang.push([tron(tren[i], tren[i + 1]), tron(duoi[i], duoi[i + 1])]);
      }
    }
    hang.push([tren[m - 1], duoi[m - 1]]);
    const v = (i: number, k: number): V3 => {
      const [a, b] = hang[i];
      const u = [0, 0.35, 0.7, 1][k] + (k === 1 || k === 2 ? (bam(i, k) - 0.5) * 0.16 : 0);
      return [a[0] + (b[0] - a[0]) * u, -o.h * [0, 0.3, 0.72, 1.02][k] + (k === 1 || k === 2 ? (bam(k, i) - 0.5) * 0.9 : 0), -(a[1] + (b[1] - a[1]) * u)];
    };
    const tam: V3[][] = [];
    const them = (a: V3, b: V3, c: V3) => {
      const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      tam.push(ny >= 0 ? [a, b, c] : [a, c, b]);
    };
    for (let i = 0; i + 1 < hang.length; i++)
      for (let k = 0; k < 3; k++) {
        them(v(i, k), v(i + 1, k), v(i + 1, k + 1));
        them(v(i, k), v(i + 1, k + 1), v(i, k + 1));
      }
    return hinh(tam);
  }, [o]);
  return <Khoi3 geo={geo} mau={o.mau ?? "#7F9A5B"} />;
}

/** Núi xa: chóp nhiều cạnh gập ghềnh, chìm dần vào sương mờ của cảnh. */
export function NuiXa({ o }: { o: SceneObject }) {
  const geo = useMemo(() => {
    const N = 11;
    const v = (i: number, k: number): V3 => {
      const j = i % N;
      const a = (j / N) * Math.PI * 2;
      const r = (o.l / 2) * [1, 0.62, 0.28, 0][k] * (0.82 + 0.36 * bam(j + o.x, k + 1));
      return [r * Math.cos(a), o.h * [0, 0.42, 0.78, 1][k] + (k === 1 || k === 2 ? (bam(k + o.y, j) - 0.5) * o.h * 0.14 : 0), -r * Math.sin(a)];
    };
    const tam: V3[][] = [];
    for (let i = 0; i < N; i++)
      for (let k = 0; k < 3; k++) {
        tam.push([v(i, k), v(i + 1, k), v(i + 1, k + 1)]);
        if (k < 2) tam.push([v(i, k), v(i + 1, k + 1), v(i, k + 1)]);
      }
    return hinh(tam).translate(o.x, o.z0 ?? 0, -o.y);
  }, [o]);
  return <Khoi3 geo={geo} mau="#6F9271" />;
}
