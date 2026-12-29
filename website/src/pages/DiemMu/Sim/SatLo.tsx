// Cảnh sạt lở (nhóm 17): đá rơi, đống đất sạt, máy xúc, công nhân công trường. Khối thấp cạnh, gập ghềnh theo hàm băm cố định (không ngẫu nhiên) –
// hình minh hoạ, không theo hãng máy hay nơi thật nào.
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { SceneObject } from "@/diemMu/scene/types";

type V3 = [number, number, number];
const bam = (a: number, b: number) => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};
function Hop({ p, s, mau, r = [0, 0, 0] }: { p: V3; s: V3; mau: string; r?: V3 }) {
  return (
    <mesh position={p} rotation={r}>
      <boxGeometry args={s} />
      <meshLambertMaterial color={mau} />
    </mesh>
  );
}

/** Tảng đá méo cạnh, đáy nằm trên mặt đất; `hat` để mỗi tảng một dáng. */
function TangDa({ p, s, hat, mau }: { p: V3; s: V3; hat: number; mau: string }) {
  const geo = useMemo(() => {
    const g = new THREE.IcosahedronGeometry(1, 1);
    const v = g.getAttribute("position");
    for (let i = 0; i < v.count; i++) {
      const k = 0.78 + 0.34 * bam(Math.round(v.getX(i) * 50) + hat, Math.round(v.getY(i) * 50) * 3 + Math.round(v.getZ(i) * 50));
      v.setXYZ(i, v.getX(i) * k, Math.max(-0.55, v.getY(i) * k), v.getZ(i) * k);
    }
    g.computeVertexNormals();
    return g;
  }, [hat]);
  useEffect(() => () => geo.dispose(), [geo]);
  return (
    <mesh geometry={geo} position={[p[0], p[1] + s[1] * 0.35, p[2]]} scale={[s[0] / 2, s[1] * 0.65, s[2] / 2]} rotation={[0, bam(hat, 3) * 6, 0]}>
      <meshLambertMaterial color={mau} flatShading />
    </mesh>
  );
}
const MAU_DA = ["#8A7F73", "#76695C", "#9B9084"];

/** Đá rơi trên mặt đường: một tảng, kích thước l × w × h. */
export function DaRoi({ o, i }: { o: SceneObject; i: number }) {
  return <TangDa p={[o.x, o.z0 ?? 0, -o.y]} s={[o.l, o.h, o.w]} hat={i + 1} mau={MAU_DA[i % 3]} />;
}

/** Đống đất đá sạt: viền `poly`, đỉnh ở (x, y) cao `h` m, có đá tảng và cây đổ lẫn trong đất. */
export function DongDat({ o }: { o: SceneObject }) {
  const { dat, sam, da } = useMemo(() => {
    const p = o.poly!;
    const n = p.length;
    const VONG = [
      [1, 0],
      [0.78, 0.34],
      [0.52, 0.66],
      [0.25, 0.92],
      [0, 1],
    ];
    const v = (i: number, k: number): V3 => {
      const j = i % n;
      const [r, cao] = VONG[k];
      const giua = k > 0 && k < 4;
      const rr = r + (giua ? (bam(j, k) - 0.5) * 0.12 : 0);
      return [o.x + (p[j][0] - o.x) * rr, o.h * cao * (giua ? 0.82 + 0.36 * bam(k, j + 4) : 1), -(o.y + (p[j][1] - o.y) * rr)];
    };
    const nhom: V3[][][] = [[], []];
    const them = (k: number, a: V3, b: V3, c: V3) => {
      const ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]);
      nhom[k].push(ny >= 0 ? [a, b, c] : [a, c, b]);
    };
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 4; k++) {
        const s = bam(i * 5 + 1, k * 3 + 2) < 0.35 ? 1 : 0;
        them(s, v(i, k), v(i + 1, k), v(i + 1, k + 1));
        if (k < 3) them(s, v(i, k), v(i + 1, k + 1), v(i, k + 1));
      }
    const hinh = (t: V3[][]) => {
      const g = new THREE.BufferGeometry();
      g.setAttribute("position", new THREE.Float32BufferAttribute(t.flat(2), 3));
      g.computeVertexNormals();
      return g;
    };
    return {
      dat: hinh(nhom[0]),
      sam: hinh(nhom[1]),
      da: Array.from({ length: 13 }, (_, i) => {
        const q = v(Math.floor(bam(i, 7) * n), 1 + (i % 3));
        const c = 0.35 + bam(i, 9) * 0.65;
        return { p: [q[0], Math.max(0, q[1] - 0.12), q[2]] as V3, s: [c * 1.2, c * 0.8, c] as V3 };
      }),
    };
  }, [o]);
  useEffect(() => () => [dat, sam].forEach((g) => g.dispose()), [dat, sam]);
  return (
    <>
      {(
        [
          [dat, "#A0713F"],
          [sam, "#7F5730"],
        ] as const
      ).map(([g, m]) => (
        <mesh key={m} geometry={g}>
          <meshLambertMaterial color={m} flatShading />
        </mesh>
      ))}
      {da.map((d, i) => (
        <TangDa key={i} p={d.p} s={d.s} hat={i + 20} mau={MAU_DA[i % 3]} />
      ))}
      <Hop p={[o.x - 1.1, o.h * 0.75, -o.y - 0.7]} s={[2.6, 0.16, 0.16]} r={[0.2, 0.7, 0.28]} mau="#6B4A2B" />
    </>
  );
}

const VANG = "#FFC20E";
const SAM = "#2B3140";
/** Máy xúc bánh xích (dài 6 × rộng 2,6 × cao 3,2 m kể cả ca-bin), tay cần chìa về +X; thân trên quay qua lại chậm khi đang làm việc. */
export function MayXuc({ L, W, H, layT }: { L: number; W: number; H: number; layT: () => number }) {
  const tren = useRef<THREE.Group>(null);
  useFrame(() => {
    if (tren.current) tren.current.rotation.y = 0.16 * Math.sin(layT() * 0.55);
  });
  return (
    <group scale={[L / 6, H / 3.2, W / 2.6]}>
      {[-0.98, 0.98].map((z) => (
        <group key={z} position={[0, 0, z]}>
          <Hop p={[0, 0.45, 0]} s={[3.1, 0.86, 0.6]} mau={SAM} />
          {[-1.55, 1.55].map((x) => (
            <mesh key={x} position={[x, 0.45, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.43, 0.43, 0.6, 14]} />
              <meshLambertMaterial color={SAM} />
            </mesh>
          ))}
          {[-1.1, -0.37, 0.37, 1.1].map((x) => (
            <mesh key={x} position={[x, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.2, 0.2, 0.64, 10]} />
              <meshLambertMaterial color="#6C757D" />
            </mesh>
          ))}
        </group>
      ))}
      <Hop p={[0, 0.72, 0]} s={[1.7, 0.4, 1.4]} mau={SAM} />
      <group ref={tren}>
        <Hop p={[-0.55, 1.5, 0]} s={[3.3, 1.05, 2.4]} mau={VANG} />
        <Hop p={[-2.1, 1.42, 0]} s={[0.55, 1.1, 2.4]} mau={SAM} />
        <Hop p={[-1.2, 2.08, -0.35]} s={[1.5, 0.16, 1.4]} mau="#E0A800" />
        {/* ca-bin bên trái người lái */}
        <Hop p={[0.45, 2.35, -0.72]} s={[1.35, 1.6, 0.95]} mau={VANG} />
        <Hop p={[0.5, 2.5, -0.72]} s={[1.3, 1, 1]} mau="#33506B" />
        <Hop p={[0.45, 3.14, -0.72]} s={[1.45, 0.12, 1.05]} mau={SAM} />
        {/* cần chính – tay cần – gầu */}
        <Hop p={[2.05, 2.75, 0.3]} s={[2.9, 0.44, 0.36]} r={[0, 0, 0.62]} mau={VANG} />
        <Hop p={[3.85, 3.35, 0.3]} s={[1.6, 0.38, 0.34]} r={[0, 0, -0.35]} mau={VANG} />
        <Hop p={[4.7, 2.15, 0.3]} s={[0.32, 2.1, 0.3]} r={[0, 0, 0.12]} mau="#E0A800" />
        <Hop p={[2.3, 2.3, 0.3]} s={[1.9, 0.14, 0.14]} r={[0, 0, 0.8]} mau="#ADB5BD" />
        <group position={[4.62, 0.95, 0.3]} rotation={[0, 0, 0.25]}>
          <Hop p={[0.22, 0.05, 0]} s={[0.1, 0.8, 1]} mau="#495057" />
          <Hop p={[-0.15, -0.32, 0]} s={[0.8, 0.1, 1]} mau="#495057" />
          {[-0.46, 0.46].map((z) => (
            <Hop key={z} p={[-0.12, -0.05, z]} s={[0.72, 0.6, 0.08]} mau="#495057" />
          ))}
          {[-0.36, -0.12, 0.12, 0.36].map((z) => (
            <Hop key={z} p={[-0.62, -0.32, z]} s={[0.2, 0.07, 0.09]} mau="#ADB5BD" />
          ))}
        </group>
      </group>
    </group>
  );
}

/**
 * Công nhân: áo cam phản quang, mũ bảo hộ, mặt hướng +X. Có `raHieu` (giây) là người cầm cờ gác đường: dang hai tay bắt dừng tới lúc đó, rồi hạ
 * một tay, tay kia vẫy cho đi. `omLop`: hai tay ôm chiếc lốp trước ngực (nhóm 18). `csgt`: cảnh sát giao thông, cầm gậy chỉ huy thay cờ.
 * `gacChan`: người gác chắn đường sắt, áo xanh, đai phản quang, mũ xanh.
 */
export function CongNhan({ raHieu, layT, omLop, csgt, gacChan }: { raHieu?: number; layT: () => number; omLop?: boolean; csgt?: boolean; gacChan?: boolean }) {
  const ao = csgt ? "#D9AE55" : gacChan ? "#2563B0" : "#F76707";
  const mu = csgt ? "#F8F9FA" : gacChan ? "#1B3F7A" : "#FFD43B";
  const trai = useRef<THREE.Group>(null);
  const phai = useRef<THREE.Group>(null);
  const gac = raHieu !== undefined;
  useFrame(() => {
    if (!gac) return;
    const t = layT();
    const k = Math.min(1, Math.max(0, (t - raHieu) / 0.4));
    // góc quanh trục X (hướng mặt): 0 = buông xuôi, π/2 = dang ngang
    if (trai.current) trai.current.rotation.x = (Math.PI / 2) * (1 - k) + 0.12 * k;
    if (phai.current) phai.current.rotation.x = -Math.PI / 2 - k * (0.35 + 0.4 * Math.sin(t * 5));
  });
  const co = csgt ? (
    <group position={[0, -0.6, 0]}>
      {[0, 1, 2, 3].map((k) => (
        <Hop key={k} p={[0.05 + k * 0.13, 0, 0]} s={[0.13, 0.045, 0.045]} mau={k % 2 ? "#E03131" : "#F8F9FA"} />
      ))}
    </group>
  ) : (
    <group position={[0, -0.6, 0]}>
      <Hop p={[0.18, 0, 0]} s={[0.62, 0.03, 0.03]} mau="#F1F3F5" />
      <Hop p={[0.36, -0.17, 0]} s={[0.36, 0.32, 0.02]} mau="#E03131" />
    </group>
  );
  return (
    <group>
      {[-0.1, 0.1].map((z) => (
        <group key={z}>
          <Hop p={[0, 0.42, z]} s={[0.16, 0.76, 0.14]} mau={csgt ? ao : "#33415C"} />
          <Hop p={[0.04, 0.05, z]} s={[0.27, 0.1, 0.14]} mau="#212529" />
        </group>
      ))}
      <mesh position={[0, 1.07, 0]}>
        <capsuleGeometry args={[0.19, 0.32, 4, 10]} />
        <meshLambertMaterial color={ao} />
      </mesh>
      {(csgt ? [0.86] : [0.96, 1.16]).map((y) => (
        <mesh key={y} position={[0, y, 0]}>
          <cylinderGeometry args={[0.197, 0.197, 0.055, 14]} />
          <meshLambertMaterial color={csgt ? "#5C3D1E" : "#F8F9A0"} />
        </mesh>
      ))}
      <mesh position={[0, 1.46, 0]}>
        <sphereGeometry args={[0.13, 12, 10]} />
        <meshLambertMaterial color="#E8B98F" />
      </mesh>
      <mesh position={[0, 1.5, 0]}>
        <sphereGeometry args={[0.158, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshLambertMaterial color={mu} />
      </mesh>
      <mesh position={[0.04, 1.505, 0]}>
        <cylinderGeometry args={[0.185, 0.185, 0.02, 14]} />
        <meshLambertMaterial color={mu} />
      </mesh>
      {([-1, 1] as const).map((b) => (
        <group key={b} ref={b < 0 ? trai : phai} position={[0, 1.27, b * 0.22]} rotation={[gac ? (-b * Math.PI) / 2 : -b * 0.12, 0, omLop ? 1.05 : 0]}>
          <mesh position={[0, -0.27, 0]}>
            <capsuleGeometry args={[0.055, 0.42, 3, 8]} />
            <meshLambertMaterial color={ao} />
          </mesh>
          <mesh position={[0, -0.56, 0]}>
            <sphereGeometry args={[0.055, 8, 6]} />
            <meshLambertMaterial color="#E8B98F" />
          </mesh>
          {gac && (!csgt || b > 0) && co}
        </group>
      ))}
      {omLop && (
        <group position={[0.42, 0.98, 0]} rotation={[0, 0, Math.PI / 2]}>
          <mesh>
            <cylinderGeometry args={[0.33, 0.33, 0.22, 20]} />
            <meshLambertMaterial color="#1B1E24" />
          </mesh>
          <mesh>
            <cylinderGeometry args={[0.19, 0.19, 0.24, 16]} />
            <meshLambertMaterial color="#CED4DA" />
          </mesh>
        </group>
      )}
    </group>
  );
}
