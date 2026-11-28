// Người đi bộ vẽ hàng loạt: mỗi bộ phận (chân, thân, tay, đầu, mắt, tóc / nón lá / mũ) là MỘT InstancedMesh cho cả đám
// đông (~12 lệnh vẽ thay vì ~13 lệnh / người). Ma trận cập nhật mỗi khung hình theo mô phỏng; người ở xa thì ẩn.

import { useEffect, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { headingToRotY } from "@/game/components/three-utils";
import type { Ped } from "../peds";
import type { PersonLook } from "./Person";

/** Người đi bộ xa hơn mức này (m) thì không vẽ. */
const PED_VIEW = 110;
const SKIN = "#E8BE98";

const base = new THREE.Matrix4();
const part = new THREE.Matrix4();
const tmp = new THREE.Matrix4();
const rotX = new THREE.Matrix4();
const zero = new THREE.Matrix4().makeScale(0, 0, 0);

export function Crowd({ peds, looks, player, shadows }: { peds: Ped[]; looks: PersonLook[]; player: { x: number; y: number }; shadows: boolean }) {
  const built = useMemo(() => {
    const n = peds.length;
    const geo = {
      leg: new THREE.CapsuleGeometry(0.06, 0.62, 2, 6),
      arm: new THREE.CapsuleGeometry(0.05, 0.5, 2, 6),
      torso: new THREE.CapsuleGeometry(0.17, 0.32, 2, 8),
      head: new THREE.SphereGeometry(0.135, 10, 8),
      eye: new THREE.SphereGeometry(0.02, 4, 3),
      hair: new THREE.SphereGeometry(0.142, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.55),
      cone: new THREE.ConeGeometry(0.3, 0.17, 12, 1, true),
      helmet: new THREE.SphereGeometry(0.16, 10, 5, 0, Math.PI * 2, 0, Math.PI * 0.5),
    };
    const mk = (g: THREE.BufferGeometry, count: number, mat: THREE.Material, cast = false) => {
      const m = new THREE.InstancedMesh(g, mat, count);
      m.frustumCulled = false;
      m.castShadow = cast;
      m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
      return m;
    };
    const white = (o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color: "#FFFFFF", roughness: 0.8, ...o });
    const mats = [
      white(),
      white(),
      white(),
      white({ color: SKIN }),
      white({ color: "#1A1A1A", roughness: 0.3 }),
      white(),
      white({ color: "#E9D8A6", side: THREE.DoubleSide }),
      white(),
    ];
    const M = {
      leg: mk(geo.leg, n * 2, mats[0], shadows),
      torso: mk(geo.torso, n, mats[1], shadows),
      arm: mk(geo.arm, n * 2, mats[2]),
      head: mk(geo.head, n, mats[3]),
      eye: mk(geo.eye, n * 2, mats[4]),
      hair: mk(geo.hair, n, mats[5]),
      cone: mk(geo.cone, n, mats[6]),
      helmet: mk(geo.helmet, n, mats[7]),
    };
    const c = new THREE.Color();
    peds.forEach((_, i) => {
      const lk = looks[i];
      M.leg.setColorAt(i * 2, c.set(lk.pants));
      M.leg.setColorAt(i * 2 + 1, c.set(lk.pants));
      M.torso.setColorAt(i, c.set(lk.shirt));
      M.arm.setColorAt(i * 2, c.set(lk.shirt));
      M.arm.setColorAt(i * 2 + 1, c.set(lk.shirt));
      M.hair.setColorAt(i, c.set(lk.hair ?? "#1C1C1C"));
      M.helmet.setColorAt(i, c.set(lk.hatColor ?? "#E5383B"));
    });
    for (const m of Object.values(M)) if (m.instanceColor) m.instanceColor.needsUpdate = true;
    return { geo, mats, M };
  }, [peds, looks, shadows]);
  useEffect(
    () => () => {
      Object.values(built.geo).forEach((g) => g.dispose());
      built.mats.forEach((m) => m.dispose());
    },
    [built],
  );

  useFrame(() => {
    const { M } = built;
    const put = (mesh: THREE.InstancedMesh, i: number, lx: number, ly: number, lz: number, sx = 1, sy = 1, sz = 1, swing = 0, pivotY = 0) => {
      part.makeTranslation(lx, ly, lz);
      if (swing) part.multiply(rotX.makeRotationX(swing)).multiply(tmp.makeTranslation(0, pivotY, 0));
      if (sx !== 1 || sy !== 1 || sz !== 1) part.multiply(tmp.makeScale(sx, sy, sz));
      mesh.setMatrixAt(i, tmp.multiplyMatrices(base, part));
    };
    peds.forEach((q, i) => {
      const far = Math.abs(q.x - player.x) > PED_VIEW || Math.abs(q.y - player.y) > PED_VIEW;
      if (far) {
        for (const [m, k] of [
          [M.leg, 2],
          [M.arm, 2],
          [M.eye, 2],
          [M.torso, 1],
          [M.head, 1],
          [M.hair, 1],
          [M.cone, 1],
          [M.helmet, 1],
        ] as const)
          for (let j = 0; j < k; j++) m.setMatrixAt(i * k + j, zero);
        return;
      }
      base.makeRotationY(headingToRotY(q.h));
      base.setPosition(q.x, q.onRoad ? 0.03 : 0.16, -q.y);
      const a = q.waiting ? 0 : Math.sin(q.phase) * 0.5;
      put(M.leg, i * 2, -0.09, 0.84, 0, 1, 1, 1, a, -0.4);
      put(M.leg, i * 2 + 1, 0.09, 0.84, 0, 1, 1, 1, -a, -0.4);
      put(M.torso, i, 0, 1.12, 0, 1.05, 1, 0.72);
      put(M.arm, i * 2, -0.23, 1.36, 0, 1, 1, 1, -a * 0.8, -0.27);
      put(M.arm, i * 2 + 1, 0.23, 1.36, 0, 1, 1, 1, a * 0.8, -0.27);
      put(M.head, i, 0, 1.58, 0);
      put(M.eye, i * 2, -0.045, 1.6, -0.125);
      put(M.eye, i * 2 + 1, 0.045, 1.6, -0.125);
      const hat = looks[i].hat ?? "none";
      if (hat === "non-la") put(M.cone, i, 0, 1.73, 0);
      else M.cone.setMatrixAt(i, zero);
      if (hat === "helmet") put(M.helmet, i, 0, 1.62, 0.01);
      else M.helmet.setMatrixAt(i, zero);
      if (hat === "none") put(M.hair, i, 0, 1.6, 0.012);
      else M.hair.setMatrixAt(i, zero);
    });
    for (const m of Object.values(M)) m.instanceMatrix.needsUpdate = true;
  });

  return (
    <>
      {Object.values(built.M).map((m, i) => (
        <primitive key={i} object={m} />
      ))}
    </>
  );
}
