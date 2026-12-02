import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { CITY_BUILDINGS } from "./buildingLibrary";
import { makeBuildingMaterial, useBuildingGeometries } from "./CityBuildings";
import type { BackBlock, HousePlacement } from "./worldGen";

/**
 * Lớp vẽ thành phố GĐ2 theo ô (mặc định 120 m):
 *  - ô gần camera (≤ detailRadius): nhà mẫu chi tiết (InstancedMesh mỗi mẫu / ô, có đổ bóng);
 *  - ô xa: mỗi căn thay bằng khối hộp cùng kích thước + màu tường (1 lần vẽ / ô);
 *  - khối phía sau mặt tiền luôn là hộp.
 * Chuyển chi tiết ↔ hộp theo khoảng cách camera mỗi khung (chỉ bật/tắt visible, không dựng lại).
 */
const ROOF = new THREE.Color("#8E949B");

/** Hộp đơn vị đáy tại y = 0: tường tô màu (wallMask 1), mái xám (wallMask 0), bỏ mặt đáy. */
export function makeUnitBox(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(1, 1, 1).toNonIndexed();
  g.translate(0, 0.5, 0);
  const pos = g.getAttribute("position");
  const nor = g.getAttribute("normal");
  const keep: number[] = [];
  for (let i = 0; i < pos.count; i += 3) if (nor.getY(i) > -0.5) keep.push(i);
  const out = new THREE.BufferGeometry();
  const P: number[] = [];
  const N: number[] = [];
  const C: number[] = [];
  const M: number[] = [];
  for (const i of keep)
    for (let k = 0; k < 3; k++) {
      P.push(pos.getX(i + k), pos.getY(i + k), pos.getZ(i + k));
      N.push(nor.getX(i + k), nor.getY(i + k), nor.getZ(i + k));
      const top = nor.getY(i + k) > 0.5;
      C.push(...(top ? [ROOF.r, ROOF.g, ROOF.b] : [1, 1, 1]));
      M.push(top ? 0 : 1);
    }
  out.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute("normal", new THREE.Float32BufferAttribute(N, 3));
  out.setAttribute("color", new THREE.Float32BufferAttribute(C, 3));
  out.setAttribute("wallMask", new THREE.Float32BufferAttribute(M, 1));
  g.dispose();
  return out;
}

interface Cell {
  cx: number;
  cz: number;
  detail: THREE.Group;
  far: THREE.Group;
  /** khối phía sau mặt tiền – luôn hiện */
  always: THREE.Group;
}

export function CityLayer({
  houses,
  backs,
  cellSize = 120,
  detailRadius = 210,
  shadows = true,
}: {
  houses: readonly HousePlacement[];
  backs: readonly BackBlock[];
  cellSize?: number;
  detailRadius?: number;
  shadows?: boolean;
}) {
  const geos = useBuildingGeometries();
  const material = useMemo(makeBuildingMaterial, []);
  const box = useMemo(makeUnitBox, []);
  const built = useMemo(() => {
    const dims = new Map(CITY_BUILDINGS.models.map((m) => [m.name, m]));
    const cells = new Map<string, { cx: number; cz: number; houses: HousePlacement[]; backs: BackBlock[] }>();
    const cellOf = (x: number, z: number) => {
      const i = Math.floor(x / cellSize);
      const j = Math.floor(z / cellSize);
      const k = `${i},${j}`;
      let c = cells.get(k);
      if (!c) cells.set(k, (c = { cx: (i + 0.5) * cellSize, cz: (j + 0.5) * cellSize, houses: [], backs: [] }));
      return c;
    };
    houses.forEach((h) => cellOf(h.x, h.z).houses.push(h));
    backs.forEach((b) => cellOf(b.x, b.z).backs.push(b));
    const m4 = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const up = new THREE.Vector3(0, 1, 0);
    const col = new THREE.Color();
    const meshes: THREE.InstancedMesh[] = [];
    const out: Cell[] = [];
    const boxMesh = (list: { x: number; z: number; rotY: number; w: number; d: number; h: number; color: string }[], cast: boolean) => {
      const im = new THREE.InstancedMesh(box, material, list.length);
      list.forEach((b, i) => {
        q.setFromAxisAngle(up, b.rotY);
        m4.compose(new THREE.Vector3(b.x, 0, b.z), q, new THREE.Vector3(b.w, b.h, b.d));
        im.setMatrixAt(i, m4);
        im.setColorAt(i, col.set(b.color));
      });
      im.castShadow = cast && shadows;
      im.receiveShadow = shadows;
      im.computeBoundingSphere();
      meshes.push(im);
      return im;
    };
    for (const c of cells.values()) {
      const detail = new THREE.Group();
      const far = new THREE.Group();
      const byModel = new Map<string, HousePlacement[]>();
      c.houses.forEach((h) => (byModel.get(h.model) ?? byModel.set(h.model, []).get(h.model)!).push(h));
      for (const [name, list] of byModel) {
        const geo = geos.get(name);
        if (!geo) continue;
        const im = new THREE.InstancedMesh(geo, material, list.length);
        list.forEach((h, i) => {
          q.setFromAxisAngle(up, h.rotY);
          m4.compose(new THREE.Vector3(h.x, 0, h.z), q, new THREE.Vector3(h.sx, 1, h.sz));
          im.setMatrixAt(i, m4);
          im.setColorAt(i, col.set(h.color));
        });
        im.castShadow = shadows;
        im.receiveShadow = shadows;
        im.computeBoundingSphere();
        meshes.push(im);
        detail.add(im);
      }
      // bản xa của các căn: hộp theo kích thước mẫu (lùi tâm về giữa thân nhà, bỏ phần nhô mặt tiền)
      if (c.houses.length)
        far.add(
          boxMesh(
            c.houses.map((h) => {
              const m = dims.get(h.model)!;
              return { x: h.x, z: h.z, rotY: h.rotY, w: m.width * h.sx * 0.96, d: m.depth * h.sz * 0.8, h: m.height * 0.9, color: h.color };
            }),
            false,
          ),
        );
      const always = new THREE.Group();
      if (c.backs.length) always.add(boxMesh([...c.backs], true));
      out.push({ cx: c.cx, cz: c.cz, detail, far, always });
    }
    // nhóm gốc tạo CÙNG lần tính với các ô: StrictMode gọi useMemo 2 lần và giữ kết quả đầu – nếu tạo gốc ở memo riêng,
    // lần gọi thứ hai sẽ "kéo" các nhóm con sang gốc khác và gốc được giữ lại bị rỗng.
    const root = new THREE.Group();
    for (const c of out) root.add(c.detail, c.far, c.always);
    return { cells: out, meshes, root };
  }, [houses, backs, cellSize, geos, material, box, shadows]);
  const root = built.root;

  useEffect(
    () => () => {
      built.meshes.forEach((m) => m.dispose());
    },
    [built],
  );
  useEffect(
    () => () => {
      material.dispose();
      box.dispose();
    },
    [material, box],
  );

  useFrame(({ camera }) => {
    const r2 = detailRadius * detailRadius;
    for (const c of built.cells) {
      const dx = c.cx - camera.position.x;
      const dz = c.cz - camera.position.z;
      const near = dx * dx + dz * dz < r2;
      c.detail.visible = near;
      c.far.visible = !near;
    }
  });

  return <primitive object={root} />;
}
