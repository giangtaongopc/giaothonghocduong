// Hầm đường bộ (nhóm 22). Vách, vòm, đèn trần chỉ vẽ MẶT TRONG: nhìn từ trên / bên ngoài (Toàn cảnh, Trên cao, khung nhỏ) thì xuyên qua được nên
// thấy xe trong hầm; ngồi trong hầm (Mắt bạn, Theo sau, gương) thì là ống hầm kín. Sườn núi quanh cửa hầm nằm ở lớp riêng LOP_NUI, chỉ máy Mắt bạn /
// Theo sau thấy (nếu không sẽ chắn góc Toàn cảnh). Hình minh hoạ, không theo hầm thật nào.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { lechTim, laHam } from "@/diemMu/scene/ham";
import type { Pt, Scene, SceneObject } from "@/diemMu/scene/types";

/** Lớp three.js của sườn núi, tường cửa hầm. */
export const LOP_NUI = 7;
const VACH = 4.2; // vách đứng cao tới đây rồi vào vòm
type V3 = [number, number, number];

/** Nửa mặt cắt vòm: [lệch ngang, cao], từ vách trái qua đỉnh sang vách phải. */
const vom = (w: number, h: number, n = 10): Pt[] =>
  Array.from({ length: n + 1 }, (_, i): Pt => {
    const g = (Math.PI * i) / n;
    return [(w / 2) * Math.cos(g), VACH + (h - VACH) * Math.sin(g)];
  });

function luoi(tam: V3[][], mau: string, them: THREE.MeshBasicMaterialParameters = {}) {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tam.flat(2), 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau, ...them }));
}
const cong = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
/** Tứ giác quay mặt về phía `trong`. */
function tu(a: V3, b: V3, c: V3, d: V3, trong: V3): V3[][] {
  const [u, v] = [cong(b, a), cong(d, a)];
  const n: V3 = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const t = cong(trong, a);
  return n[0] * t[0] + n[1] * t[1] + n[2] * t[2] >= 0
    ? [
        [a, b, c],
        [a, c, d],
      ]
    : [
        [a, c, b],
        [a, d, c],
      ];
}

/** Dải màu vách từ dưới lên: chân vách, gạch ốp sáng, vạch xanh, bê tông. */
const DAI: [number, number, string][] = [
  [0, 0.7, "#7C858C"],
  [0.7, 2.5, "#D8DDD6"],
  [2.5, 2.75, "#3D7FBF"],
  [2.75, VACH, "#A3AAAD"],
];

function taoHam(o: SceneObject): THREE.Group {
  const nhom = new THREE.Group();
  const tim = o.poly!;
  const [w, h] = [o.w, o.h];
  const duong = (s: number) => lechTim(tim, s);
  const v = (p: Pt, z: number): V3 => [p[0], z, -p[1]];
  const giua = (i: number): V3 => {
    const [a, b] = [tim[i], tim[i + 1]];
    return [(a[0] + b[0]) / 2, 2.5, -(a[1] + b[1]) / 2];
  };
  const dai = (s0: number, z0: number, s1: number, z1: number, bo?: (i: number) => boolean) => {
    const [p, q] = [duong(s0), duong(s1)];
    return tim.slice(1).flatMap((_, i) => (bo?.(i) ? [] : tu(v(p[i], z0), v(p[i + 1], z0), v(q[i + 1], z1), v(q[i], z1), giua(i))));
  };
  for (const [z0, z1, mau] of DAI)
    nhom.add(
      luoi(
        [1, -1].flatMap((b) => dai((b * w) / 2, z0, (b * w) / 2, z1)),
        mau,
      ),
    );
  const m = vom(w, h);
  // vòm: giữa sáng hơn hai bên một chút cho thấy dáng cong
  m.slice(1).forEach(([s1, z1], i) => {
    const k = 0.62 + 0.3 * Math.sin((Math.PI * (i + 0.5)) / (m.length - 1));
    nhom.add(luoi(dai(m[i][0], m[i][1], s1, z1), "#" + new THREE.Color("#6A747B").multiplyScalar(k).getHexString()));
  });
  // mặt đường, lề trong hầm tối hơn bên ngoài
  const [t, p] = [duong(w / 2), duong(-w / 2)];
  const san = luoi(
    tim.slice(1).flatMap((_, i) => tu(v(t[i], 0.19), v(t[i + 1], 0.19), v(p[i + 1], 0.19), v(p[i], 0.19), [giua(i)[0], 3, giua(i)[2]])),
    "#0B1118",
    { transparent: true, opacity: 0.34, depthWrite: false },
  );
  san.renderOrder = 1;
  nhom.add(san);
  // hai dãy đèn trần
  const den: V3[][] = [];
  let du = 0;
  for (let i = 0; i < tim.length - 1; i++) {
    const [a, b] = [tim[i], tim[i + 1]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [cx, cy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    for (; du < L; du += 6)
      for (const s of [-1.75, 1.75]) {
        const z = h - 0.42;
        const x = (d: number, n: number): V3 => [a[0] + cx * (du + d) - cy * (s + n), z, -(a[1] + cy * (du + d) + cx * (s + n))];
        den.push(...tu(x(0, 0.22), x(2.4, 0.22), x(2.4, -0.22), x(0, -0.22), [a[0], 0, -a[1]]));
      }
    du -= L;
  }
  nhom.add(luoi(den, "#FFF6D6", { fog: false }));

  for (const dau of ["dau", "cuoi"] as const) {
    const i = dau === "dau" ? 0 : tim.length - 1;
    const k = dau === "dau" ? 1 : tim.length - 2;
    // hướng từ cửa đi VÀO trong hầm
    const L = Math.hypot(tim[k][0] - tim[i][0], tim[k][1] - tim[i][1]) || 1;
    const vao: Pt = [(tim[k][0] - tim[i][0]) / L, (tim[k][1] - tim[i][1]) / L];
    // bên trái theo chiều xe chạy luôn là phía ống hầm kia
    const chieu = dau === "dau" ? 1 : -1;
    const trai: Pt = [-vao[1] * chieu, vao[0] * chieu];
    const tai = (s: number, z: number, sau = 0): V3 => [tim[i][0] + trai[0] * s + vao[0] * sau, z, -(tim[i][1] + trai[1] * s + vao[1] * sau)];
    const ngoai = tai(0, 3, -30);
    const matCat: Pt[] = [[w / 2, 0], ...m, [-w / 2, 0]];
    if (!o.cua?.includes(dau)) {
      // hầm còn chạy tiếp: hết đoạn dựng thì là khoảng tối
      const c = tai(0, 2.5);
      nhom.add(
        luoi(
          matCat.slice(1).flatMap((q, j) => tu(c, tai(...matCat[j]), tai(...q), tai(...q), tai(0, 2.5, 5))),
          "#14191D",
          { fog: false },
        ),
      );
      continue;
    }
    // viền bê tông quanh cửa hầm
    const rong = (d: number): Pt[] => [[w / 2 + d, 0], ...vom(w + 2 * d, h + d), [-w / 2 - d, 0]];
    const [r0, r1] = [matCat, rong(0.75)];
    nhom.add(
      luoi(
        r0.slice(1).flatMap((q, j) => tu(tai(...r0[j], -0.25), tai(...r1[j], -0.25), tai(...r1[j + 1], -0.25), tai(...q, -0.25), ngoai)),
        "#D9DDDF",
        { side: THREE.DoubleSide },
      ),
    );
    // tường cửa hầm + sườn núi (lớp riêng)
    const nui = new THREE.Group();
    const tam = (vien: Pt[], sau: number, mau: string, lo?: Pt[]) => {
      const sh = new THREE.Shape(vien.map(([s, z]) => new THREE.Vector2(s, z)));
      if (lo) sh.holes.push(new THREE.Path(lo.map(([s, z]) => new THREE.Vector2(s, z))));
      const g = new THREE.ShapeGeometry(sh);
      const pos = g.getAttribute("position");
      for (let j = 0; j < pos.count; j++) pos.setXYZ(j, ...tai(pos.getX(j), pos.getY(j), sau));
      nui.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau, side: THREE.DoubleSide })));
    };
    const S = w / 2 + 0.8; // tới giữa khối đất ngăn hai ống
    tam(
      [
        [S, 0],
        [S, 10.5],
        [-S - 9, 10.5],
        [-S - 13, 7],
        [-S - 17, 0],
      ],
      -0.12,
      "#B5AFA2",
      matCat,
    );
    const doi = (k0: number, cao: number, mau: string, sau: number) =>
      tam(
        [
          [S, 0],
          ...Array.from({ length: 26 }, (_, j): Pt => {
            const u = j / 25;
            const s = S - u * 95;
            return [s, Math.max(0, cao * (1 - u ** 1.7) + 1.6 * Math.sin(j * 1.3 + k0) * (1 - u))];
          }),
        ],
        sau,
        mau,
        matCat,
      );
    doi(0, 24, "#7FA763", 1.5);
    doi(2, 34, "#6B9456", 14);
    nui.traverse((x) => x.layers.set(LOP_NUI));
    nhom.add(nui);
  }
  return nhom;
}

export function Ham({ o }: { o: SceneObject }) {
  const g = useMemo(() => taoHam(o), [o]);
  useEffect(
    () => () =>
      g.traverse((x) => {
        const m = x as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        (m.material as THREE.Material).dispose();
      }),
    [g],
  );
  return <primitive object={g} />;
}
export const HamCuaCanh = ({ scene }: { scene: Scene }) => (
  <>
    {scene.objects.filter(laHam).map((o, i) => (
      <Ham key={i} o={o} />
    ))}
  </>
);

/** Bật lớp núi cho máy Mắt bạn / Theo sau. */
export function useLopNui(bat: boolean) {
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    if (bat) camera.layers.enable(LOP_NUI);
    return () => camera.layers.disable(LOP_NUI);
  }, [camera, bat]);
}

/** Khoảng tối trước mắt khi vào hầm: các màn đen ngang lòng hầm, đặt đúng ở quãng nhìn (vật gần hơn đứng trước màn nên thấy được). */
export function ManToi({ scene, lop, mat, quang }: { scene: Scene; lop: number; mat: () => [number, number]; quang: () => number }) {
  const cua = scene.moiTruong!.cua!;
  const ham = scene.objects.filter(laHam);
  const g = useRef<THREE.Group>(null);
  useEffect(() => {
    g.current?.traverse((o) => o.layers.set(lop));
  }, [lop]);
  useFrame(() => {
    const [x] = mat();
    const R = quang();
    g.current?.children.forEach((m, i) => {
      if (i < MAN.length) m.position.x = Math.max(cua.x + 0.3 + i * 0.25, x + R * MAN[i][0]);
    });
  });
  const tam = (o: SceneObject): Pt => o.poly![0];
  return (
    <group ref={g}>
      {MAN.map(([, op], i) => (
        <mesh key={i} position={[cua.x + 1, ham[0].h / 2, -tam(ham[0])[1]]} rotation={[0, -Math.PI / 2, 0]} renderOrder={14 - i}>
          <planeGeometry args={[ham[0].w, ham[0].h]} />
          <meshBasicMaterial color="#05080B" transparent opacity={op} depthWrite={false} fog={false} />
        </mesh>
      ))}
      {ham.slice(1).map((o, i) => (
        <mesh key={"k" + i} position={[cua.x + 0.6, o.h / 2, -tam(o)[1]]} rotation={[0, -Math.PI / 2, 0]} renderOrder={10}>
          <planeGeometry args={[o.w, o.h]} />
          <meshBasicMaterial color="#05080B" fog={false} />
        </mesh>
      ))}
    </group>
  );
}
/** [tỉ lệ quãng nhìn, độ đậm] của từng màn đen. */
const MAN: [number, number][] = [
  [0.55, 0.28],
  [0.75, 0.45],
  [0.9, 0.7],
  [1, 0.985],
];
