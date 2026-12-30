// Tầng hầm giữ xe (nhóm 24): vách, trần có đèn, khối đất quanh dốc, cột sơn vàng đen, gương cầu lồi soi thật.
// Vách và trần chỉ vẽ MẶT TRONG: máy Toàn cảnh / Trên cao nhìn xuyên được vào lòng hầm như mô hình cắt mái, còn Mắt bạn thì thấy hầm kín.
// Hình minh hoạ, không theo tầng hầm thật nào.
import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { caoDo } from "@/diemMu/scene/engine";
import { laTangHam } from "@/diemMu/scene/ham";
import type { Pt, Scene, SceneObject } from "@/diemMu/scene/types";

type V3 = [number, number, number];
const luoi = (tam: V3[], mau: string) => {
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tam.flat(), 3));
  return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: mau }));
};
/** Dải màu vách tính từ mặt đường lên: chân vách, vạch vàng, thân vách. */
const DAI: [number, number, string][] = [
  [0, 0.95, "#5F7F92"],
  [0.95, 1.1, "#F2C230"],
  [1.1, Infinity, "#D5D9D8"],
];
const DAY_VACH = 0.22;

/** Chia nhỏ đường gấp khúc ≤ 1 m để chân vách bám theo dốc. */
function chia(duong: Pt[]): Pt[] {
  const out: Pt[] = [duong[0]];
  for (let i = 1; i < duong.length; i++) {
    const [a, b] = [duong[i - 1], duong[i]];
    const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
    for (let k = 1; k <= n; k++) out.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]);
  }
  return out;
}

function vach(o: SceneObject, scene: Scene): THREE.Group {
  const nhom = new THREE.Group();
  const d = scene.terrain ? chia(o.poly!) : o.poly!;
  const san = d.map(([x, y]) => caoDo(scene, x, y));
  for (const [z0, z1, mau] of o.mau ? ([[0, Infinity, o.mau]] as typeof DAI) : DAI) {
    const tam: V3[] = [];
    for (let i = 1; i < d.length; i++) {
      const [a, b] = [d[i - 1], d[i]];
      const cao = (s: number, z: number) => Math.min(o.h, s + z);
      const [a0, a1, b0, b1] = [cao(san[i - 1], z0), cao(san[i - 1], z1), cao(san[i], z0), cao(san[i], z1)];
      if (a1 - a0 < 1e-3 && b1 - b0 < 1e-3) continue;
      // mặt quay sang TRÁI đường đi = vào lòng hầm
      const [A, B, C, E]: V3[] = [
        [a[0], a0, -a[1]],
        [b[0], b0, -b[1]],
        [b[0], b1, -b[1]],
        [a[0], a1, -a[1]],
      ];
      tam.push(B, A, E, B, E, C);
    }
    nhom.add(luoi(tam, mau));
  }
  // mép trên của vách (chỗ cắt mái) để nhìn từ trên thấy rõ đường viền
  const mep: V3[] = [];
  for (let i = 1; i < d.length; i++) {
    const [a, b] = [d[i - 1], d[i]];
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const [nx, ny] = [((b[1] - a[1]) / L) * DAY_VACH, (-(b[0] - a[0]) / L) * DAY_VACH];
    const [za, zb] = o.matCat ? [san[i - 1] + 0.05, san[i] + 0.05] : [o.h + 0.02, o.h + 0.02];
    const [A, B, C, E]: V3[] = [
      [a[0], za, -a[1]],
      [a[0] + nx, za, -(a[1] + ny)],
      [b[0] + nx, zb, -(b[1] + ny)],
      [b[0], zb, -b[1]],
    ];
    mep.push(A, B, C, A, C, E);
  }
  nhom.add(luoi(mep, "#F4F6F7"));
  return nhom;
}

function tran(o: SceneObject): THREE.Group {
  const nhom = new THREE.Group();
  const z = o.z0 ?? 2.75;
  const g = new THREE.ShapeGeometry(new THREE.Shape(o.poly!.map(([x, y]) => new THREE.Vector2(x, y))));
  // xoay cho mặt nhìn XUỐNG: (x, y) → (x, z, −y) rồi đảo chiều tam giác
  g.rotateX(-Math.PI / 2).translate(0, z, 0);
  const ix = g.getIndex()!;
  for (let i = 0; i < ix.count; i += 3) {
    const [b, c] = [ix.getX(i + 1), ix.getX(i + 2)];
    ix.setX(i + 1, c);
    ix.setX(i + 2, b);
  }
  nhom.add(new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: "#8E9599" })));
  // đèn tuýp: cứ 5 m một bóng dài 1,8 m, chạy theo các đường `den`
  const den: V3[] = [];
  const mang: V3[] = [];
  for (const d of o.den ?? []) {
    let du = 1.5;
    for (let i = 1; i < d.length; i++) {
      const [a, b] = [d[i - 1], d[i]];
      const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      const [cx, cy] = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
      for (; du < L; du += 5) {
        const p = (t: number, n: number, ha: number): V3 => [a[0] + cx * (du + t) - cy * n, z - ha, -(a[1] + cy * (du + t) + cx * n)];
        const o4 = (r: number, l: number, ha: number): V3[] => [p(-l, r, ha), p(l, -r, ha), p(-l, -r, ha), p(-l, r, ha), p(l, r, ha), p(l, -r, ha)];
        mang.push(...o4(0.2, 1, 0.04));
        den.push(...o4(0.09, 0.9, 0.07));
      }
      du -= L;
    }
  }
  if (den.length) nhom.add(luoi(mang, "#C9CFD2"), luoi(den, "#FFFDF0"));
  return nhom;
}

/** Khối đất, sân ngang mặt đất ở hai bên dốc hầm: thành bên màu đất, mặt trên màu `mau`. */
function dat(o: SceneObject): THREE.Group {
  const s = new THREE.Shape(o.poly!.map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: o.h, bevelEnabled: false }).rotateX(-Math.PI / 2);
  const m = new THREE.Mesh(g, [new THREE.MeshLambertMaterial({ color: o.mau ?? "#B9B4A7" }), new THREE.MeshLambertMaterial({ color: "#A58F72" })]);
  return new THREE.Group().add(m);
}

const DUNG: Record<string, (o: SceneObject, scene: Scene) => THREE.Group> = { vach_tang_ham: vach, tran_tang_ham: tran, khoi_dat: dat };

function Khoi({ o, scene }: { o: SceneObject; scene: Scene }) {
  const g = useMemo(() => DUNG[o.kieu!](o, scene), [o, scene]);
  useEffect(
    () => () =>
      g.traverse((x) => {
        const m = x as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry.dispose();
        for (const c of [m.material].flat()) c.dispose();
      }),
    [g],
  );
  return <primitive object={g} />;
}

/** Cột hầm: thân bê tông, chân sơn sọc vàng đen cho dễ thấy. */
export function CotHam({ o }: { o: SceneObject }) {
  const soc = 5;
  return (
    <group position={[o.x, 0, -o.y]} rotation={[0, o.rot, 0]}>
      <mesh position={[0, o.h / 2, 0]}>
        <boxGeometry args={[o.l, o.h, o.w]} />
        <meshLambertMaterial color="#C4C9CB" />
      </mesh>
      {Array.from({ length: soc }, (_, k) => (
        <mesh key={k} position={[0, 0.12 + k * 0.24, 0]}>
          <boxGeometry args={[o.l + 0.03, 0.24, o.w + 0.03]} />
          <meshLambertMaterial color={k % 2 ? "#23272B" : "#F2C230"} />
        </mesh>
      ))}
    </group>
  );
}

/** Đánh dấu hình phụ của trang (mảng tím, vệt đường đi): không hiện trong gương cầu. */
export const HINH_PHU = { phu: true };
const R_GUONG = 0.5;
/** Mặt gương hơi phồng; ảnh lật ngang như soi gương. */
function hinhGuong(): THREE.BufferGeometry {
  const g = new THREE.CircleGeometry(R_GUONG, 40);
  const [p, uv] = [g.getAttribute("position"), g.getAttribute("uv")];
  for (let i = 0; i < p.count; i++) uv.setXY(i, 0.5 - p.getX(i) / (2 * R_GUONG), 0.5 + p.getY(i) / (2 * R_GUONG));
  return g;
}
/** Gương cầu lồi: `rot` = hướng mặt gương nhìn ra, `h` = độ cao tâm gương. Ảnh trong gương chụp thật từ chỗ gương, góc rộng, tâm ảnh theo hướng `soi`. */
function GuongCau({ o }: { o: SceneObject }) {
  const { gl, scene } = useThree();
  const nhom = useRef<THREE.Group>(null);
  const khung = useRef(0);
  const { cam, anh, geo } = useMemo(() => {
    const cam = new THREE.PerspectiveCamera(60, 1, 0.3, 90);
    const [c, s] = [Math.cos(o.rot), Math.sin(o.rot)];
    cam.position.set(o.x + c * 0.15, o.h, -(o.y + s * 0.15));
    const soi = o.soi ?? o.rot;
    cam.lookAt(o.x + Math.cos(soi) * 10, o.h - 1.2, -(o.y + Math.sin(soi) * 10));
    cam.updateMatrixWorld();
    return { cam, anh: new THREE.WebGLRenderTarget(320, 320, { samples: 2 }), geo: hinhGuong() };
  }, [o]);
  useEffect(
    () => () => {
      anh.dispose();
      geo.dispose();
    },
    [anh, geo],
  );
  useFrame(() => {
    // soi lại cách một khung hình: ảnh nhỏ, mắt không nhận ra
    if (khung.current++ % 2 || !nhom.current) return;
    // nhãn chữ, vệt đường đi là hình phụ của trang, không có thật nên không hiện trong gương
    const an: THREE.Object3D[] = [nhom.current];
    scene.traverse((x) => {
      if (((x as THREE.Sprite).isSprite || x.userData.phu) && x.visible) an.push(x);
    });
    for (const x of an) x.visible = false;
    const truoc = gl.getRenderTarget();
    gl.setRenderTarget(anh);
    gl.render(scene, cam);
    gl.setRenderTarget(truoc);
    for (const x of an) x.visible = true;
  });
  return (
    <group ref={nhom} position={[o.x, o.h, -o.y]} rotation={[0, o.rot + Math.PI / 2, 0]}>
      {/* mặt gương quay về +z của nhóm, hơi cúi xuống */}
      <group rotation={[0.12, 0, 0]}>
        <mesh geometry={geo}>
          <meshBasicMaterial map={anh.texture} toneMapped={false} />
        </mesh>
        <mesh>
          <torusGeometry args={[R_GUONG + 0.03, 0.055, 10, 40]} />
          <meshLambertMaterial color="#F76707" />
        </mesh>
        <mesh position={[0, 0, -0.06]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[R_GUONG + 0.06, R_GUONG * 0.7, 0.1, 32]} />
          <meshLambertMaterial color="#E8590C" />
        </mesh>
      </group>
      <mesh position={[0, 0, -0.25]}>
        <boxGeometry args={[0.08, 0.08, 0.4]} />
        <meshLambertMaterial color="#868E96" />
      </mesh>
    </group>
  );
}

export const TangHamCuaCanh = ({ scene }: { scene: Scene }) => (
  <>{scene.objects.filter(laTangHam).map((o, i) => (o.kieu === "guong_cau" ? <GuongCau key={i} o={o} /> : <Khoi key={i} o={o} scene={scene} />))}</>
);
